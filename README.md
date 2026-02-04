# SellMyCybertruck.com — Simple Mobile Lead Form

This is a **mobile-first, dumb-simple** landing page + form that collects:
- VIN (validated, 17 digits)
- Title/loan status
- Foundation Series (yes/no)
- Name
- Mobile number
- Location
- 2 screenshots (Tesla app + in-truck touchscreen)

It uploads screenshots to **Cloudinary** (unsigned upload) and then sends you an email via a **Vercel Serverless Function** using **Resend**.

---

## 1) Create Cloudinary (for screenshot uploads)

1. Create a free Cloudinary account.
2. Find your **Cloud Name** in the dashboard.
3. Go to **Settings → Upload → Upload presets**
4. Create an **Unsigned** preset. Example name: `sellmycybertruck_unsigned`
5. (Recommended) Restrict formats to images (jpg/png/heic/webp) and set a folder like `sellmycybertruck/leads`.

Now edit `index.html` and set:

```js
cloudinaryCloudName: "YOUR_CLOUDINARY_CLOUD_NAME",
cloudinaryUploadPreset: "YOUR_UNSIGNED_UPLOAD_PRESET",
```

---

## 2) Create Resend (for email notifications)

1. Create a Resend account
2. Create an API key

In Vercel, set environment variables:

- `RESEND_API_KEY` = your key
- `LEADS_TO_EMAIL` = `contact@onlyusedtesla.com` (or whatever inbox you want)

Optional:
- `LEADS_FROM_EMAIL` (default: `Sell My Cybertruck <onboarding@resend.dev>`)  
  If you verify your domain in Resend, you can set this to something like `Sell My Cybertruck <contact@onlyusedtesla.com>`.

---

## 3) Deploy to Vercel (recommended)

### Fastest path

1. Create a GitHub repo (e.g. `sellmycybertruck-site`)
2. Upload these files to the repo:
   - `index.html`
   - `styles.css`
   - `app.js`
   - `api/lead.js`
   - `package.json`
3. In Vercel:
   - **New Project** → Import your GitHub repo
   - Add env vars: `RESEND_API_KEY`, `LEADS_TO_EMAIL`
   - Deploy

### Connect your domain

In Vercel Project → **Settings → Domains**:
- Add `sellmycybertruck.com`
- Follow Vercel’s DNS instructions (A record / CNAME depending on your DNS provider)

---

## 4) Local testing (optional)

You can open `index.html` directly in your browser to test the UI.

For the `/api/lead` endpoint locally you’d typically run via Vercel dev tooling, but you can skip local API testing and deploy directly.

---

## Notes

- Phone validation is basic (10 digits). If you want true SMS verification/OTP, we can add Twilio.
- Screenshots are stored in Cloudinary. The email includes links.
- The YouTube embed is privacy-enhanced (`youtube-nocookie.com`) and starts at 14 seconds.

