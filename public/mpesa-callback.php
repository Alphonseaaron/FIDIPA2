<?php
/**
 * FIDIPA Native cPanel M-Pesa Daraja Callback Receiver
 * Receives asynchronous Lipa na M-Pesa Online STK Push results from Safaricom,
 * updates local transaction status for frontend polling, and emails a confirmation
 * summary to fidipakenya@gmail.com when a contribution completes.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

$raw = file_get_contents('php://input');
$data = is_string($raw) ? json_decode($raw, true) : null;
$callback = is_array($data) ? ($data['Body']['stkCallback'] ?? null) : null;

if (!is_array($callback) || empty($callback['CheckoutRequestID'])) {
    http_response_code(200);
    echo json_encode(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
    exit;
}

// Load config (if present) for storage_dir & notify_email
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
    if (!is_dir($storageDir)) {
        @mkdir($storageDir, 0750, true);
    }
}

$checkoutRequestId = preg_replace('/[^A-Za-z0-9_\-]/', '', (string)$callback['CheckoutRequestID']);
$resultCode = (int)($callback['ResultCode'] ?? -1);
$resultDesc = trim((string)($callback['ResultDesc'] ?? ''));

$meta = [];
$items = $callback['CallbackMetadata']['Item'] ?? [];
if (is_array($items)) {
    foreach ($items as $item) {
        if (is_array($item) && isset($item['Name'])) {
            $meta[(string)$item['Name']] = $item['Value'] ?? null;
        }
    }
}

$receipt = isset($meta['MpesaReceiptNumber']) ? (string)$meta['MpesaReceiptNumber'] : null;
$paidAmount = isset($meta['Amount']) ? (int)round((float)$meta['Amount']) : null;
$txDate = isset($meta['TransactionDate']) ? (string)$meta['TransactionDate'] : null;

$status = 'failed';
if ($resultCode === 0) {
    $status = 'completed';
} elseif ($resultCode === 1032) {
    $status = 'cancelled';
}

if ($checkoutRequestId !== '') {
    $filePath = $storageDir . DIRECTORY_SEPARATOR . $checkoutRequestId . '.json';
    $record = [];
    if (is_file($filePath)) {
        $existing = json_decode((string)@file_get_contents($filePath), true);
        if (is_array($existing)) {
            $record = $existing;
        }
    }

    $alreadyNotified = !empty($record['notified']);
    $record['checkoutRequestId'] = $checkoutRequestId;
    $record['status'] = $status;
    $record['resultCode'] = $resultCode;
    $record['resultDesc'] = $resultDesc;
    $record['receipt'] = $receipt;
    if ($paidAmount !== null) {
        $record['amount'] = $paidAmount;
    }
    if ($txDate !== null) {
        $record['transactionDate'] = $txDate;
    }
    $record['updatedAt'] = gmdate('c');

    // Notify fidipakenya@gmail.com once on completed donation
    if ($status === 'completed' && !$alreadyNotified) {
        $notifyEmail = trim((string)($config['notify_email'] ?? 'fidipakenya@gmail.com'));
        if (filter_var($notifyEmail, FILTER_VALIDATE_EMAIL)) {
            $rawHost = strtolower((string)($_SERVER['SERVER_NAME'] ?? $_SERVER['HTTP_HOST'] ?? 'fidipa.org'));
            $domain = preg_replace('/^www\./', '', explode(':', $rawHost)[0]);
            if (!$domain || !preg_match('/^[a-z0-9.-]+\.[a-z]{2,}$/', $domain)) {
                $domain = 'fidipa.org';
            }
            $fromAddress = 'no-reply@' . $domain;
            $amtDisplay = 'KES ' . number_format((int)($record['amount'] ?? 0));
            $cause = (string)($record['cause'] ?? 'General Fund');
            $donor = (string)($record['donorName'] ?? 'Anonymous supporter');
            $ref = (string)($record['accountReference'] ?? 'FIDIPA');
            $phoneMasked = (string)($record['phoneMasked'] ?? 'M-Pesa');

            $subject = '=?UTF-8?B?' . base64_encode("[FIDIPA M-Pesa] {$amtDisplay} received — {$receipt}") . '?=';
            $body = implode("\r\n", [
                'New M-Pesa Contribution Confirmed — FIDIPA (fidipa.org)',
                '=======================================================',
                '',
                "Amount:        {$amtDisplay}",
                "M-Pesa Code:   " . ($receipt ?: 'Confirmed'),
                "Cause:         {$cause}",
                "Account Ref:   {$ref}",
                "Supporter:     " . ($donor !== '' ? $donor : 'Anonymous supporter'),
                "Phone:         {$phoneMasked}",
                "Recorded:      " . gmdate('Y-m-d H:i:s') . ' UTC',
                '',
                'This notification was sent automatically upon Safaricom Daraja STK callback verification.',
            ]);
            $headers = implode("\r\n", [
                'MIME-Version: 1.0',
                'Content-Type: text/plain; charset=UTF-8',
                'Content-Transfer-Encoding: 8bit',
                "From: FIDIPA Website <{$fromAddress}>",
                'X-Auto-Response-Suppress: All',
                'X-Mailer: FIDIPA-cPanel-Mpesa',
            ]);
            @mail($notifyEmail, $subject, $body, $headers, '-f' . $fromAddress);
            $record['notified'] = true;
        }
    }

    @file_put_contents($filePath, json_encode($record, JSON_PRETTY_PRINT));
}

http_response_code(200);
echo json_encode(['ResultCode' => 0, 'ResultDesc' => 'Accepted']);
