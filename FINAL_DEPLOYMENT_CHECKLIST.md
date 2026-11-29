# Healing Tabernacle Ministries — Final Deployment Checklist

This archive contains the latest preserved website plus the updates described in `WORLD_CLASS_PLATFORM_UPDATES.md`. It has passed static source checks, but it has not been deployed or live-tested in Firebase, Vercel or Flutterwave.

## Before production

1. Follow `PRODUCTION_SETUP_GUIDE.md` to configure staff roles, Firebase App Check, anonymous authentication for testimony uploads, Flutterwave secrets/webhook and the backup bucket/IAM permissions.
2. Add the official church phone, email, WhatsApp and social links in `js/config.js` or the Firebase site settings.
3. Add the official Equippers TV / YouTube livestream embed URL and schedule.
4. Confirm all branch names, pastor names, locations and map links with church leadership.
5. Test visitor prayer submissions, member prayer history, contact message follow-up and testimony moderation.
6. Test administrator-only publishing and audio/PDF uploads; confirm changes appear on public pages.
7. Test Flutterwave test-mode payments and verify server-side confirmation and webhook processing before using live keys.
8. Confirm the donation reconciliation page lists verified transactions only.
9. Confirm the daily Firestore export completes and test a restore into a separate staging project.
10. Test all public pages, forms, navigation, media and staff dashboards on Android and desktop.

## Completed static checks

- 256 HTML pages retained, including 46 branch index pages.
- No missing local references found in the automated scan.
- All standalone JavaScript files passed `node --check`.
- All JSON files parsed successfully.

## Important

Do not publish private Firebase service-account keys, Flutterwave secret keys, webhook hashes or other credentials in public JavaScript. Configure them only through Firebase Functions secrets or the relevant secure provider dashboard.
