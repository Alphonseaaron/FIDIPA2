<?php
/**
 * FIDIPA Native cPanel M-Pesa STK Status Polling Endpoint
 * Returns the live status of an initiated CheckoutRequestID from callback storage,
 * falling back to Safaricom Daraja STK Push Query when still pending.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate');

$checkoutRequestId = trim((string)($_GET['checkoutRequestId'] ?? ''));
if (!preg_match('/^[A-Za-z0-9_\-]{8,90}$/', $checkoutRequestId)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid CheckoutRequestID.']);
    exit;
}

// Load config if available
$config = [];
foreach ([dirname(__DIR__) . DIRECTORY_SEPARATOR . 'mpesa-config.php', __DIR__ . DIRECTORY_SEPARATOR . 'mpesa-config.php'] as $cfgPath) {
    if (is_file($cfgPath) && is_readable($cfgPath)) {
        $loaded = require $cfgPath;
        if (is_array($loaded)) {
            $config = $loaded;
            break;
        }
    }
}

$storageDir = trim((string)($config['storage_dir'] ?? ''));
if ($storageDir === '' || !is_dir($storageDir)) {
    $storageDir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'fidipa_mpesa_tx';
}

$filePath = $storageDir . DIRECTORY_SEPARATOR . $checkoutRequestId . '.json';
$record = null;
if (is_file($filePath)) {
    $decoded = json_decode((string)@file_get_contents($filePath), true);
    if (is_array($decoded)) {
        $record = $decoded;
    }
}

if (!$record) {
    http_response_code(404);
    echo json_encode(['ok' => false, 'status' => 'unknown', 'error' => 'Transaction session not found.']);
    exit;
}

// If callback already finalized the transaction, return immediately
if (($record['status'] ?? 'pending') !== 'pending') {
    echo json_encode([
        'ok' => true,
        'status' => $record['status'],
        'receipt' => $record['receipt'] ?? null,
        'amount' => $record['amount'] ?? null,
        'cause' => $record['cause'] ?? null,
        'resultDesc' => $record['resultDesc'] ?? null,
    ]);
    exit;
}

// Optional live Daraja STK Push Query fallback if pending for >8 seconds
$createdTs = isset($record['createdAt']) ? strtotime((string)$record['createdAt']) : time();
$canQuery = (time() - (int)$createdTs) >= 8
    && function_exists('curl_init')
    && !empty($config['consumer_key'])
    && !empty($config['consumer_secret'])
    && !empty($config['shortcode'])
    && !empty($config['passkey']);

if ($canQuery) {
    $env = strtolower((string)($config['environment'] ?? 'sandbox')) === 'production' ? 'production' : 'sandbox';
    $baseUrl = $env === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke';

    $tokenCurl = curl_init($baseUrl . '/oauth/v1/generate?grant_type=client_credentials');
    curl_setopt_array($tokenCurl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 12,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_HTTPHEADER => [
            'Authorization: Basic ' . base64_encode($config['consumer_key'] . ':' . $config['consumer_secret']),
            'Accept: application/json',
        ],
    ]);
    $tokenRaw = curl_exec($tokenCurl);
    curl_close($tokenCurl);
    $tokenData = is_string($tokenRaw) ? json_decode($tokenRaw, true) : null;
    $accessToken = is_array($tokenData) ? (string)($tokenData['access_token'] ?? '') : '';

    if ($accessToken !== '') {
        $shortcode = preg_replace('/\D+/', '', (string)$config['shortcode']);
        $tz = new DateTimeZone('Africa/Nairobi');
        $timestamp = (new DateTimeImmutable('now', $tz))->format('YmdHis');
        $password = base64_encode($shortcode . $config['passkey'] . $timestamp);

        $qCurl = curl_init($baseUrl . '/mpesa/stkpushquery/v1/query');
        curl_setopt_array($qCurl, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $accessToken,
                'Content-Type: application/json',
                'Accept: application/json',
            ],
            CURLOPT_POSTFIELDS => json_encode([
                'BusinessShortCode' => $shortcode,
                'Password' => $password,
                'Timestamp' => $timestamp,
                'CheckoutRequestID' => $checkoutRequestId,
            ]),
        ]);
        $qRaw = curl_exec($qCurl);
        curl_close($qCurl);
        $qData = is_string($qRaw) ? json_decode($qRaw, true) : null;

        if (is_array($qData) && isset($qData['ResultCode'])) {
            $rc = (string)$qData['ResultCode'];
            $desc = (string)($qData['ResultDesc'] ?? '');
            if ($rc === '0') {
                $record['status'] = 'completed';
                $record['resultDesc'] = $desc !== '' ? $desc : 'Payment confirmed by Safaricom M-Pesa.';
                @file_put_contents($filePath, json_encode($record, JSON_PRETTY_PRINT));
            } elseif ($rc === '1032') {
                $record['status'] = 'cancelled';
                $record['resultDesc'] = 'You cancelled the M-Pesa prompt on your phone.';
                @file_put_contents($filePath, json_encode($record, JSON_PRETTY_PRINT));
            } elseif ($rc !== '' && $rc !== '4999') {
                $record['status'] = 'failed';
                $record['resultDesc'] = $desc !== '' ? $desc : 'The M-Pesa transaction could not be completed.';
                @file_put_contents($filePath, json_encode($record, JSON_PRETTY_PRINT));
            }
        }
    }
}

echo json_encode([
    'ok' => true,
    'status' => $record['status'] ?? 'pending',
    'receipt' => $record['receipt'] ?? null,
    'amount' => $record['amount'] ?? null,
    'cause' => $record['cause'] ?? null,
    'resultDesc' => $record['resultDesc'] ?? 'Waiting for confirmation on your phone.',
]);
