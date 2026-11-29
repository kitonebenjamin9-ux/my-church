# Healing Tabernacle Ministries — International Website Refresh

## What is included
- Refreshed global colour system: deep navy, warm champagne gold, ivory and cool neutral backgrounds.
- Wider 1440px public-site container, improved cards, buttons, spacing and responsive breakpoints.
- New temporary worship hero photograph and 12-second MP4 motion background for the homepage (poster fallback included). Replace `assets/images/hero-worship.jpg` and `assets/videos/home-hero-loop.mp4` with church-owned media later.
- Rebuilt About page with the supplied church history: founded in 2003 by twelve families in a rented hall; mission, vision, beliefs and leadership.
- Removed the public Gallery page and Gallery navigation/footer links.
- Added Next Steps and Giving & Stewardship pages.
- Reframed Sermons as a Previous Sunday Services archive; added a real Firebase-authenticated Administrator-only manager at `admin-sunday-services.html`. The homepage latest-service feature and public archive read published `sermons` Firestore documents with `title`, `serviceDate`, `preacher`, `videoUrl`, `thumbnailUrl`, `notesUrl`, `description`, and `published`.
- Added the uploaded Admin/Pastor dashboard starter into `/admin-portal/`, with a wider responsive layout.
- Preserved the existing Firebase login and current site admin dashboard entry.

## Important before hosting
This is a hostable front-end package, but it is not a claim that external services are already connected. Add Firebase web app configuration, verify Firestore/Storage rules, deploy Cloud Functions, and test roles using real accounts. The newly included `/admin-portal/` dashboard is explicitly a local demo/setup starter: its localStorage sign-in, local backup, demo CAPTCHA and sample records are NOT production security and must not be exposed as a secure staff portal until it is wired to Firebase Authentication, Firestore, Storage and server-side permissions. The existing `/admin-login.html` remains the intended Firebase staff login route.

Real donations must remain disabled or clearly marked pending until a payment provider is configured and server-side webhook verification is tested. Do not collect card details directly in this static website. Email receipts, scheduled backups, CAPTCHA/App Check, audit logs and maintenance mode also require backend configuration.

## Previous Sunday services workflow
Administrators should publish one record per Sunday service. Suggested fields: `title`, `serviceDate`, `preacher`, `description`, `videoUrl`, `thumbnailUrl`, `notesUrl`, `published`. The public Sermons page displays published records in descending service-date order.

## Reference websites reviewed for design patterns
- Life.Church — https://www.life.church/ and https://www.life.church/giving/ : clear giving pathways, campaign-specific giving, non-cash options and financial accountability information.
- Hillsong Church — https://hillsong.com/ : global-region navigation, concise welcome statement, worship/media resources and editorial-style sections.
- Elevation Church — https://www.elevationchurch.org/ : clear newcomer paths, watch-sermon focus, physical/online experience choices and ministry discovery.

These references informed patterns only. No logos, copyrighted text or site code were copied.

## Final test checklist
1. Open `index.html` using a local web server and confirm hero video plays; verify poster fallback.
2. Test desktop, tablet and Android mobile navigation, dropdowns and page width.
3. Check all public links and forms; remove or configure any sample contact details before launch.
4. Configure Firebase and test admin/pastor roles with separate accounts.
5. Confirm public page changes only appear after authorised publishing.
6. Publish a Sunday service and confirm it appears on Sermons.
7. Upload podcast audio, approved video testimonies and PDFs using Firebase Storage.
8. Test giving only with payment-provider sandbox credentials and verified webhook events.
9. Test backups and restoration, Firestore/Storage rules, CAPTCHA/App Check and privacy/cookie settings.
10. Deploy to staging first, then production after the checks pass.
