# Healing Tabernacle Ministries — Production Setup Guide

This package preserves the existing static website and Firebase architecture. The features below are implemented in code but require church-owned accounts, keys, Firebase configuration and live testing before they can be called production-ready.

## 1. Deploy the website and Firebase rules/functions

Use the Firebase CLI from the project root (the folder containing `firebase.json`):

```bash
firebase login
firebase use healing-tabernacle-centre-nabw
cd functions && npm install && cd ..
firebase deploy --only firestore:rules,storage,functions,hosting
```

The site can continue to be hosted on Vercel. Firebase Hosting deployment is optional if you use Vercel for the public website. If deploying from Windows PowerShell, run these commands in PowerShell or the VS Code terminal, not inside a browser.

## 2. Staff accounts and permissions

1. Create each staff account in Firebase Authentication.
2. In Firestore, create `users/{AUTH_UID}` for each account (the document ID must be the exact Firebase Auth UID).
3. Set `role` to exactly `admin` or `pastor`.
4. Do not let users choose their own role. The login role selector is only a request; Firebase verifies the stored role.
5. Administrators can publish website content and upload audio/PDF media. Pastors can view submissions and handle pastoral messages but have read-only access to public website content.

## 3. Enable CAPTCHA / App Check

Also enable **Anonymous** sign-in under Firebase Authentication → Sign-in method. The public video-testimony form uses a temporary anonymous Firebase identity so an uploader can retrieve their own uploaded file while unapproved testimony files remain private to the uploader and staff.


1. Create a reCAPTCHA Enterprise site key for the production web domain.
2. Paste the site key into `RECAPTCHA_ENTERPRISE_SITE_KEY` in `js/firebase.js`.
3. Register the web app in Firebase App Check and test token generation.
4. Enable App Check enforcement for Firestore and Cloud Storage only after the site has been tested with valid tokens.
5. Test public contact, prayer and testimony submissions, plus member sign-in, on desktop and mobile.

The code intentionally does not display a fake CAPTCHA when the real key is missing. Firebase Authentication's own abuse protection remains important; App Check is an additional control.

## 4. International donations (Flutterwave hosted checkout)

The site now contains a hosted-checkout flow. Card and other payment methods shown to donors depend on Flutterwave's country coverage, merchant approval and dashboard settings. Do not promise a payment method until it appears in your live account.

1. Open a Flutterwave account for the church and complete the required business/KYC verification.
2. Test with Flutterwave test credentials first.
3. Set the server-side secret key (never paste it into HTML or JavaScript):

```bash
firebase functions:secrets:set FLW_SECRET_KEY
```

4. Generate a long random webhook secret hash and save it:

```bash
firebase functions:secrets:set FLW_WEBHOOK_HASH
```

5. In Flutterwave dashboard, configure the webhook URL:

`https://us-central1-healing-tabernacle-centre-nabw.cloudfunctions.net/flutterwaveWebhook`

Use the exact same secret hash in the Flutterwave webhook settings and `FLW_WEBHOOK_HASH`.
6. Deploy functions again. Test a successful payment, a cancelled payment, a failed payment, a currency mismatch and a webhook retry. Only server-verified donations are counted as confirmed.
7. The checkout CORS allowlist currently includes `https://healingtabernacleministries.vercel.app`. If the public site moves to another domain, update `ALLOWED_SITE_ORIGINS` in `functions/index.js` and redeploy.
8. The payment result page and admin reconciliation page must be tested with real test-mode transactions before enabling live keys.

Flutterwave docs: https://developer.flutterwave.com/docs/quickstart, https://developer.flutterwave.com/docs/collections-inflow/flutterwave-standard, https://developer.flutterwave.com/docs/webhooks, https://developer.flutterwave.com/docs/transaction-verification.

## 5. Daily Firestore backups

The scheduled export runs daily at 02:30 Africa/Kampala after configuration. Create a private Google Cloud Storage bucket in the same Google Cloud project, then set the `BACKUP_BUCKET` parameter when Firebase CLI prompts during deployment. Grant the Cloud Functions runtime service account:

- `roles/datastore.importExportAdmin`
- `roles/storage.objectAdmin` on the backup bucket

Keep the bucket private, enable retention/versioning according to the church's retention policy, and periodically test a restore into a separate staging Firebase project. A backup is not complete until a restore has been tested.

## 6. Church details that still need the church to supply

- Official phone, email and WhatsApp number
- Official Facebook, Instagram, YouTube and TikTok URLs
- Correct YouTube/Equippers TV live embed URL and stream schedule
- Final branch pastor names, branch addresses and map coordinates
- Approved payment account details for MTN, Airtel and bank transfers
- Flutterwave merchant/KYC approval and live keys
- Approved privacy notice, data-retention period and safeguarding contact

These values have intentionally not been invented or replaced with fake information.

## 7. Before launch test checklist

- [ ] Public visitor can submit a prayer request without signing in.
- [ ] Signed-in member can see only their own prayer request history.
- [ ] Pastor can view and update prayer/contact follow-up without changing website content.
- [ ] Administrator can publish a content change and see it on the public website.
- [ ] Administrator can upload podcast audio and PDFs; files appear in the public media library.
- [ ] Video testimony uploads are pending until an administrator approves them.
- [ ] Unapproved testimony files are not publicly readable through Storage rules.
- [ ] Contact, prayer, testimony and event notifications appear for staff.
- [ ] Admin activity log records successful staff sign-ins and CMS changes.
- [ ] App Check works before enforcement is enabled.
- [ ] Flutterwave test checkout, server verification and webhook all work; failed/cancelled payments remain unconfirmed.
- [ ] Donation reconciliation totals include verified transactions only.
- [ ] Daily Firestore export completes and a restore has been tested.
- [ ] All forms, menus, videos and dashboards work on Android mobile and desktop.
- [ ] Verify all contact details, branch data, social links and livestream URL before public launch.
