<?php
/**
 * FIDIPA M-Pesa Daraja API Configuration Template
 * ----------------------------------------------------------------------
 * SETUP ON cPanel (fidipa.org):
 *   1. Copy this file to `mpesa-config.php` in `public_html/` (or even
 *      better, one level above `public_html/` for extra isolation).
 *   2. Fill in your Safaricom Daraja Portal credentials below.
 *   3. NEVER commit `mpesa-config.php` to GitHub (it is gitignored and
 *      blocked from direct browser download in `.htaccess`).
 * ----------------------------------------------------------------------
 */

declare(strict_types=1);

return [
    // 'sandbox' for Daraja testing, 'production' for live Paybill STK Push
    'environment' => 'sandbox',

    // From https://developer.safaricom.co.ke/ -> My Apps
    'consumer_key' => 'YOUR_DARAJA_CONSUMER_KEY',
    'consumer_secret' => 'YOUR_DARAJA_CONSUMER_SECRET',

    // FIDIPA's M-Pesa Paybill Shortcode (use 174379 for Daraja Sandbox testing)
    'shortcode' => '000000',

    // Lipa na M-Pesa Online Passkey from Safaricom Daraja
    'passkey' => 'YOUR_DARAJA_LIPA_NA_MPESA_PASSKEY',

    // Default Paybill Account Reference (max 12 alphanumeric characters)
    'account_reference' => 'FIDIPA',

    // Must be HTTPS on your live cPanel domain (Daraja requires public HTTPS)
    'callback_url' => 'https://fidipa.org/mpesa-callback.php',

    // Email address notified whenever a contribution completes
    'notify_email' => 'fidipakenya@gmail.com',

    // Optional private directory for temporary STK status records
    // Defaults to system temp dir if empty
    'storage_dir' => '',
];
