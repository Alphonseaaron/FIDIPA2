<?php
/**
 * FIDIPA Native cPanel Inquiry Mailer
 * Zero external dependencies — runs natively on cPanel Apache + PHP.
 * Delivers contact form inquiries directly to fidipakenya@gmail.com
 * with SPF/DKIM/DMARC-aligned From & Return-Path headers and visitor Reply-To.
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
    echo json_encode([
        'ok' => false,
        'error' => 'Method not allowed. Please submit the inquiry form via POST.',
    ]);
    exit;
}

// Parse JSON body or standard form POST
$rawInput = file_get_contents('php://input');
$payload = [];
if (is_string($rawInput) && trim($rawInput) !== '') {
    $decoded = json_decode($rawInput, true);
    if (is_array($decoded)) {
        $payload = $decoded;
    }
}
if (empty($payload)) {
    $payload = $_POST;
}

// 1. Silent honeypot check for automated bots
$honeypot = trim((string)($payload['website'] ?? ''));
if ($honeypot !== '') {
    http_response_code(200);
    echo json_encode([
        'ok' => true,
        'message' => 'Thank you. Your inquiry has been received by FIDIPA.',
    ]);
    exit;
}

// 2. Lightweight per-IP rate limiting (max 5 submissions per 10 minutes)
$clientIp = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rateFile = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'fidipa_rl_' . md5($clientIp) . '.json';
$now = time();
$windowSeconds = 600;
$maxRequests = 5;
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
        'error' => 'Too many messages sent in a short time. Please wait a few minutes or call +254 735 443 379.',
    ]);
    exit;
}

// 3. Sanitize and prevent CRLF email header injection
$cleanHeaderValue = static function (string $val): string {
    return trim((string)preg_replace('/[\r\n\t]+/', ' ', $val));
};

$name = $cleanHeaderValue((string)($payload['name'] ?? ''));
$email = $cleanHeaderValue((string)($payload['email'] ?? ''));
$organization = $cleanHeaderValue((string)($payload['organization'] ?? ''));
$topic = $cleanHeaderValue((string)($payload['topic'] ?? 'General Inquiry'));
$message = trim((string)($payload['message'] ?? ''));

$errors = [];
if (mb_strlen($name) < 2 || mb_strlen($name) > 120) {
    $errors['name'] = 'Please enter your full name (2–120 characters).';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 160) {
    $errors['email'] = 'Please enter a valid email address.';
}
if (mb_strlen($message) < 10 || mb_strlen($message) > 4000) {
    $errors['message'] = 'Please enter a message of at least 10 characters.';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        'ok' => false,
        'error' => 'Please check the highlighted fields and try again.',
        'fields' => $errors,
    ]);
    exit;
}

// 4. Construct SPF/DKIM/DMARC-aligned email to fidipakenya@gmail.com
$recipient = 'fidipakenya@gmail.com';
$rawHost = strtolower((string)($_SERVER['SERVER_NAME'] ?? $_SERVER['HTTP_HOST'] ?? 'fidipa.org'));
$hostNoPort = explode(':', $rawHost)[0];
$domain = preg_replace('/^www\./', '', $hostNoPort);
if (!$domain || !preg_match('/^[a-z0-9.-]+\.[a-z]{2,}$/', $domain)) {
    $domain = 'fidipa.org';
}

$fromAddress = 'no-reply@' . $domain;
$encodedSubject = '=?UTF-8?B?' . base64_encode("[FIDIPA Website] {$topic} — {$name}") . '?=';
$safeDisplayName = str_replace(['"', '\\'], '', $name);

$utcDate = gmdate('Y-m-d H:i:s') . ' UTC';
$bodyLines = [
    'New Website Inquiry — FIDIPA (fidipa.org)',
    '==========================================',
    '',
    "From:         {$name}",
    "Email:        {$email}",
];
if ($organization !== '') {
    $bodyLines[] = "Organization: {$organization}";
}
$bodyLines = array_merge($bodyLines, [
    "Topic:        {$topic}",
    "Submitted:    {$utcDate}",
    '',
    'Message:',
    '------------------------------------------',
    $message,
    '------------------------------------------',
    '',
    'Reply directly to this email to respond to ' . $name . ' (' . $email . ').',
]);
$emailBody = implode("\r\n", $bodyLines);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    "From: FIDIPA Website <{$fromAddress}>",
    "Reply-To: \"{$safeDisplayName}\" <{$email}>",
    'X-Auto-Response-Suppress: All',
    'X-Mailer: FIDIPA-cPanel-Mailer',
];

$envelopeParam = '-f' . $fromAddress;
$sent = @mail($recipient, $encodedSubject, $emailBody, implode("\r\n", $headers), $envelopeParam);

if (!$sent) {
    // Retry without 5th parameter in case safe-mode/host disables -f
    $sent = @mail($recipient, $encodedSubject, $emailBody, implode("\r\n", $headers));
}

if ($sent) {
    $timestamps[] = $now;
    @file_put_contents($rateFile, json_encode($timestamps));
    http_response_code(200);
    echo json_encode([
        'ok' => true,
        'channel' => 'cpanel-php',
        'message' => 'Your inquiry has been delivered to fidipakenya@gmail.com. Our team typically responds within 2 business days.',
    ]);
    exit;
}

http_response_code(500);
echo json_encode([
    'ok' => false,
    'error' => 'The server mail transport could not deliver the message automatically. Please use direct email below.',
]);
