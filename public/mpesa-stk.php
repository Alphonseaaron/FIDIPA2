<?php
/**
 * FIDIPA Native cPanel M-Pesa STK Push Endpoint (Safaricom Daraja API)
 * Zero external dependencies — runs natively on cPanel Apache + PHP + cURL.
 * Initiates a Lipa na M-Pesa Online (CustomerPayBillOnline) STK prompt to the donor's phone.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed. Use POST.']);
    exit;
}

// Parse JSON body
$raw = file_get_contents('php://input');
$payload = is_string($raw) && trim($raw) !== '' ? json_decode($raw, true) : null;
if (!is_array($payload)) {
    $payload = $_POST;
}

// 1. Silent honeypot check
if (trim((string)($payload['website'] ?? '')) !== '') {
    http_response_code(200);
    echo json_encode(['ok' => true, 'message' => 'Request processed.']);
    exit;
}

// 2. Per-IP rate limit (max 6 STK prompts per 10 minutes)
$clientIp = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rateFile = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'fidipa_stk_rl_' . md5($clientIp) . '.json';
$now = time();
$windowSeconds = 600;
$maxRequests = 6;
$timestamps = [];

if (is_file($rateFile)) {
    $stored = json_decode((string)@file_get_contents($rateFile), true);
    if (is_array($stored)) {
        $timestamps = array_values(array_filter($stored, static function ($ts) use ($now, $windowSeconds): bool {
            return is_int($ts) && ($now - $ts) < $windowSeconds;
        }));
    }
}

if (count($timestamps) >= $maxRequests) {
    http_response_code(429);
    echo json_encode([
        'ok' => false,
        'code' => 'RATE_LIMITED',
        'error' => 'Too many M-Pesa prompts requested in a short time. Please wait a few minutes or pay manually via Paybill.',
    ]);
    exit;
}

// 3. Validate & normalize Kenyan phone number and amount
$rawPhone = preg_replace('/[\s\-()+]+/', '', trim((string)($payload['phone'] ?? '')));
$phone = '';
if (preg_match('/^0([71]\d{8})$/', (string)$rawPhone, $m)) {
    $phone = '254' . $m[1];
} elseif (preg_match('/^254([71]\d{8})$/', (string)$rawPhone, $m)) {
    $phone = '254' . $m[1];
} elseif (preg_match('/^([71]\d{8})$/', (string)$rawPhone, $m)) {
    $phone = '254' . $m[1];
}

$amount = (int)round((float)($payload['amount'] ?? 0));
$cause = trim((string)preg_replace('/[\r\n\t]+/', ' ', (string)($payload['cause'] ?? 'General Fund')));
$accountCode = strtoupper((string)preg_replace('/[^A-Za-z0-9\-]/', '', (string)($payload['accountRef'] ?? 'FIDIPA')));
$donorName = trim((string)preg_replace('/[\r\n\t]+/', ' ', (string)($payload['donorName'] ?? '')));

$errors = [];
if ($phone === '') {
    $errors['phone'] = 'Enter a valid Kenyan M-Pesa number (e.g. 0712 345 678 or 0112 345 678).';
}
if ($amount < 10 || $amount > 150000) {
    $errors['amount'] = 'Enter a contribution between KES 10 and KES 150,000.';
}
if (mb_strlen($donorName) > 100) {
    $errors['donorName'] = 'Donor name must be 100 characters or fewer.';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'code' => 'VALIDATION_ERROR',
        'error' => 'Please review the highlighted fields.',
        'fields' => $errors,
    ]);
    exit;
}

// 4. Load Daraja configuration (check parent directory first for tighter cPanel security)
$config = null;
$configPaths = [
    dirname(__DIR__) . DIRECTORY_SEPARATOR . 'mpesa-config.php',
    __DIR__ . DIRECTORY_SEPARATOR . 'mpesa-config.php',
];
foreach ($configPaths as $cfgPath) {
    if (is_file($cfgPath) && is_readable($cfgPath)) {
        $loaded = require $cfgPath;
        if (is_array($loaded)) {
            $config = $loaded;
            break;
        }
    }
}

$isPlaceholder = !$config
    || empty($config['consumer_key'])
    || empty($config['consumer_secret'])
    || empty($config['passkey'])
    || empty($config['shortcode'])
    || str_starts_with((string)$config['consumer_key'], 'YOUR_')
    || str_starts_with((string)$config['passkey'], 'YOUR_')
    || (string)$config['shortcode'] === '000000';

if ($isPlaceholder) {
    http_response_code(503);
    echo json_encode([
        'ok' => false,
        'code' => 'NOT_CONFIGURED',
        'error' => 'Automatic M-Pesa STK Push is ready and awaiting Safaricom Daraja API keys on fidipa.org. You can contribute right now using the M-Pesa Paybill instructions below.',
    ]);
    exit;
}

if (!function_exists('curl_init')) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'code' => 'CURL_MISSING',
        'error' => 'PHP cURL extension is not enabled on this server. Please use manual M-Pesa Paybill below.',
    ]);
    exit;
}

$env = strtolower((string)($config['environment'] ?? 'sandbox')) === 'production' ? 'production' : 'sandbox';
$baseUrl = $env === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';

$consumerKey = trim((string)$config['consumer_key']);
$consumerSecret = trim((string)$config['consumer_secret']);
$shortcode = preg_replace('/\D+/', '', (string)$config['shortcode']);
$passkey = trim((string)$config['passkey']);
$defaultAccount = strtoupper((string)preg_replace('/[^A-Za-z0-9\-]/', '', (string)($config['account_reference'] ?? 'FIDIPA')));
$accountRef = substr($accountCode !== '' ? $accountCode : $defaultAccount, 0, 12);
$callbackUrl = trim((string)($config['callback_url'] ?? 'https://fidipa.org/mpesa-callback.php'));

// 5. Fetch Daraja OAuth Access Token
$tokenCurl = curl_init($baseUrl . '/oauth/v1/generate?grant_type=client_credentials');
curl_setopt_array($tokenCurl, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 20,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_HTTPHEADER => [
        'Authorization: Basic ' . base64_encode($consumerKey . ':' . $consumerSecret),
        'Accept: application/json',
    ],
]);
$tokenRaw = curl_exec($tokenCurl);
$tokenHttp = (int)curl_getinfo($tokenCurl, CURLINFO_HTTP_CODE);
$tokenErr = curl_error($tokenCurl);
curl_close($tokenCurl);

$tokenData = is_string($tokenRaw) ? json_decode($tokenRaw, true) : null;
$accessToken = is_array($tokenData) ? (string)($tokenData['access_token'] ?? '') : '';

if ($tokenHttp < 200 || $tokenHttp >= 300 || $accessToken === '') {
    http_response_code(502);
    echo json_encode([
        'ok' => false,
        'code' => 'OAUTH_FAILED',
        'error' => 'Could not authenticate with Safaricom M-Pesa right now. Please try again or use manual Paybill below.',
        'detail' => $env === 'sandbox' ? ($tokenErr ?: (string)$tokenRaw) : null,
    ]);
    exit;
}

// 6. Send Lipa na M-Pesa Online STK Push (CustomerPayBillOnline)
$tz = new DateTimeZone('Africa/Nairobi');
$timestamp = (new DateTimeImmutable('now', $tz))->format('YmdHis');
$password = base64_encode($shortcode . $passkey . $timestamp);

$stkPayload = [
    'BusinessShortCode' => $shortcode,
    'Password' => $password,
    'Timestamp' => $timestamp,
    'TransactionType' => 'CustomerPayBillOnline',
    'Amount' => $amount,
    'PartyA' => $phone,
    'PartyB' => $shortcode,
    'PhoneNumber' => $phone,
    'CallBackURL' => $callbackUrl,
    'AccountReference' => $accountRef !== '' ? $accountRef : 'FIDIPA',
    'TransactionDesc' => 'FIDIPA Support',
];

$stkCurl = curl_init($baseUrl . '/mpesa/stkpush/v1/processrequest');
curl_setopt_array($stkCurl, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 25,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . $accessToken,
        'Content-Type: application/json',
        'Accept: application/json',
    ],
    CURLOPT_POSTFIELDS => json_encode($stkPayload),
]);
$stkRaw = curl_exec($stkCurl);
$stkHttp = (int)curl_getinfo($stkCurl, CURLINFO_HTTP_CODE);
$stkErr = curl_error($stkCurl);
curl_close($stkCurl);

$stkData = is_string($stkRaw) ? json_decode($stkRaw, true) : null;
$responseCode = is_array($stkData) ? (string)($stkData['ResponseCode'] ?? '') : '';
$checkoutRequestId = is_array($stkData) ? (string)($stkData['CheckoutRequestID'] ?? '') : '';

if ($stkHttp >= 200 && $stkHttp < 300 && $responseCode === '0' && $checkoutRequestId !== '') {
    // Record rate limit hit
    $timestamps[] = $now;
    @file_put_contents($rateFile, json_encode($timestamps));

    // Persist pending checkout record for status polling & callback correlation
    $storageDir = trim((string)($config['storage_dir'] ?? ''));
    if ($storageDir === '' || !is_dir($storageDir)) {
        $storageDir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'fidipa_mpesa_tx';
        if (!is_dir($storageDir)) {
            @mkdir($storageDir, 0750, true);
        }
    }

    $safeId = preg_replace('/[^A-Za-z0-9_\-]/', '', $checkoutRequestId);
    if ($safeId !== '') {
        $record = [
            'checkoutRequestId' => $safeId,
            'merchantRequestId' => (string)($stkData['MerchantRequestID'] ?? ''),
            'status' => 'pending',
            'amount' => $amount,
            'cause' => $cause,
            'accountReference' => $accountRef,
            'donorName' => $donorName,
            'phoneMasked' => substr($phone, 0, 6) . '***' . substr($phone, -3),
            'createdAt' => gmdate('c'),
            'updatedAt' => gmdate('c'),
            'receipt' => null,
            'resultDesc' => 'Waiting for M-Pesa PIN confirmation on donor phone.',
        ];
        @file_put_contents(
            $storageDir . DIRECTORY_SEPARATOR . $safeId . '.json',
            json_encode($record, JSON_PRETTY_PRINT)
        );
    }

    http_response_code(200);
    echo json_encode([
        'ok' => true,
        'environment' => $env,
        'checkoutRequestId' => $checkoutRequestId,
        'customerMessage' => (string)($stkData['CustomerMessage'] ?? 'Success. Check your phone to complete M-Pesa payment.'),
        'amount' => $amount,
        'accountReference' => $accountRef,
        'phoneMasked' => '+' . substr($phone, 0, 6) . '***' . substr($phone, -3),
    ]);
    exit;
}

http_response_code(502);
echo json_encode([
    'ok' => false,
    'code' => 'STK_FAILED',
    'error' => is_array($stkData) && !empty($stkData['errorMessage'])
        ? (string)$stkData['errorMessage']
        : 'Safaricom M-Pesa could not send the prompt right now. Please try again or use manual Paybill below.',
    'detail' => $env === 'sandbox' ? ($stkErr ?: (string)$stkRaw) : null,
]);
