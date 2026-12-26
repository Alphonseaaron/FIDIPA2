# FIDIPA Website — React + shadcn/ui + Framer Motion Static Build for cPanel

The FIDIPA website is built with **React 18, TypeScript, Vite, Tailwind CSS (shadcn/ui design system), Framer Motion, Lucide React**, and **self-hosted fonts** (`@fontsource`) — compiling directly into `new_static_site/` as a **zero-dependency cPanel upload** with a native cPanel PHP inquiry mailer (`send-inquiry.php`).

## Local Development & Building

```bash
npm install
npm run dev      # Start local Vite dev server
npm run build    # Type-check & compile production files directly into new_static_site/
```

## Live Client Staging Preview (Netlify)

This repository includes a preconfigured [`netlify.toml`](netlify.toml) for one-click client previews:

- **Option A — Connect GitHub to Netlify (Auto-updates on every push):**
  1. Sign in at `https://app.netlify.com/` → **Add new site → Import an existing project → GitHub**.
  2. Choose **`Alphonseaaron/FIDIPA2`** — Netlify automatically detects `npm run build` and publishes `new_static_site/` via `netlify.toml`.
  3. Click **Deploy site** and share the generated `https://<site-name>.netlify.app` preview link with your client.
- **Option B — Instant Drag-and-Drop (Netlify Drop):**
  1. Open `https://app.netlify.com/drop`.
  2. Drag the local **`netlify_preview/`** folder directly onto the page for an instant live preview link.

> Note: Netlify hosts static previews only (PHP does not run on Netlify). Native `send-inquiry.php` delivery activates automatically once uploaded to cPanel (`fidipa.org`).

## Live Staging Preview (GitHub Pages)

Every push to `main` triggers [deploy-pages.yml](.github/workflows/deploy-pages.yml) to build the static bundle and publish a clean client-review preview to the `gh-pages` branch:

- **Preview URL:** `https://alphonseaaron.github.io/FIDIPA2/`
- If the preview URL does not appear automatically after the first push, open **Settings → Pages** on GitHub, set **Build and deployment → Source** to **Deploy from a branch**, pick **`gh-pages`** / **`/ (root)`**, and click **Save**.
- Note: GitHub Pages hosts static files only (PHP does not run on GitHub Pages); native `send-inquiry.php` delivery activates automatically once uploaded to cPanel (`fidipa.org`).

## Deploying to cPanel (`public_html/`)

No Node.js, external CDN, or paid mail service is required on cPanel:

1. Open `new_static_site/` on your computer.
2. Select all files and folders **inside** `new_static_site/` (`index.html`, `favicon.ico`, `send-inquiry.php`, `.htaccess`, `assets/`) and zip them into `fidipa-website.zip`.
3. In **cPanel → File Manager**, open `public_html/`.
4. Upload `fidipa-website.zip` and click **Extract** directly into `public_html/`.
5. Delete `fidipa-website.zip` once extracted and visit `https://fidipa.org/`.

## Enabling Live M-Pesa Paybill STK Push on cPanel (`fidipa.org`)

The site includes a zero-dependency Safaricom Daraja PHP backend (`mpesa-stk.php`, `mpesa-callback.php`, `mpesa-status.php`):

1. Replace the placeholder Paybill number in `src/data/fidipaData.ts` (`MPESA_CONFIG.paybill` and set `isPlaceholder: false`) and run `npm run build`.
2. On cPanel, upload the contents of `new_static_site/` into `public_html/`.
3. Copy `public/mpesa-config.example.php` to **`mpesa-config.php`** on cPanel (placed either one directory above `public_html/` or inside `public_html/` — direct browser access is denied in `.htaccess`) and fill in your Safaricom Daraja `consumer_key`, `consumer_secret`, `shortcode` (Paybill), `passkey`, and `environment` (`'sandbox'` for testing, `'production'` for live).
4. Ensure `https://fidipa.org/mpesa-callback.php` is reachable over HTTPS — Safaricom posts completed payment receipts there automatically and emails a confirmation to `fidipakenya@gmail.com`.

## Ensuring Contact Form Delivery to `fidipakenya@gmail.com`

`send-inquiry.php` runs natively on cPanel PHP and sends contact inquiries directly to `fidipakenya@gmail.com` using SPF/DKIM-aligned headers (`From: no-reply@fidipa.org` + `Reply-To:` set to the visitor's email so clicking **Reply** in Gmail replies directly to the sender).

To ensure messages land in Gmail's Primary Inbox (and never Spam):
1. In cPanel, open **Email Deliverability** for `fidipa.org`.
2. Ensure **SPF** and **DKIM** both show **Valid** (click **Repair** / **Install Suggested Record** if flagged).
3. Test submitting the inquiry form on `https://fidipa.org/#contact` — the email arrives directly at `fidipakenya@gmail.com`.
