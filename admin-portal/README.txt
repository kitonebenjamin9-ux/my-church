HEALING TABERNACLE MINISTRIES — ADMIN & PASTOR DASHBOARD
========================================================

WHAT IS INCLUDED
- Wider responsive dashboard layout for desktop, tablet and Android.
- Separate Pastor Portal and Administrator Portal entry choices.
- Pastor message centre with editable suggested reply:
  “May the Lord strengthen you and your family. We are praying with you. God bless you.”
- Reply history, mark handled, reopen, status counts and message search/filter.
- Pastor daily briefing and recent activity view.
- Administrator sections for website content, media/podcast/PDF queue, sermons,
  Equippers TV, testimonies, giving reconciliation, members, events and reports.
- Login history screen, demo failed-login lockout, cookie notice and CAPTCHA-style
  confirmation control.
- Local JSON backup/restore and emergency website mode settings.
- Firestore rules and Firebase Cloud Functions examples for secure pastor replies,
  email delivery status and handled/reopened actions.

OPEN THE DASHBOARD
1. Extract this ZIP.
2. Open index.html in a modern browser.
3. Choose Pastor Portal or Administrator Portal.
4. Demo password: HTM-demo-2026
5. Enter a display name and tick the “not a robot” confirmation.

IMPORTANT — DEMO VS PRODUCTION
This ZIP is a dashboard starter, not the complete public church website and not yet
connected to your live Firebase project. The browser demo stores sample records in
localStorage. Demo sign-in, CAPTCHA-style checkbox, rate limit, replies, notifications,
local backup and emergency mode are NOT production security or live services.
Do not publish it as a secure administration portal until the steps below are done.

FIREBASE SETUP
1. In Firebase Console, open project: healing-tabernacle-centre-nabw.
2. Create a Firebase Web App and copy its Web App config into js/config.js.
3. Set useFirebase to true only after Firebase SDK/Auth/Firestore/Storage integration
   has been completed. This starter intentionally does not pretend that this wiring
   has already happened.
4. Enable Firebase Authentication. Create each staff account and set its users/{uid}
   Firestore profile role to exactly 'admin' or 'pastor'. Do not let users choose
   their own staff role. Assign roles only through a trusted admin process/custom
   claims and secure rules.
5. Deploy the included Firestore rules:
   firebase deploy --only firestore:rules
6. Install Cloud Functions dependencies from the functions folder and deploy:
   cd functions
   npm install
   cd ..
   firebase functions:secrets:set SENDGRID_API_KEY
   firebase deploy --only functions
7. In functions/index.js replace FROM_EMAIL with your verified SendGrid sender email.
   Configure the provider domain and sender verification before testing email delivery.
8. Connect your public prayer/contact forms to create visitorMessages documents with
   fields: name, email, message, type, status:'new', createdAt. Use the same collection
   and IDs in the admin message centre. Integrate callable functions replyToVisitor
   and setMessageHandled for reply and status actions. Do not send email from browser
   JavaScript or expose provider secrets.
9. Implement Firebase Auth in the portal and enforce role permissions server-side.
   Pastor should only read visitor messages, reply, mark handled and reopen. Admin
   manages website content and system settings. Do not rely on hiding menu items.
10. For real uploads, implement Firebase Storage uploads with size/type validation.
    For verified donations use payment-provider webhooks/Cloud Functions. For backups
    use scheduled server-side exports to protected Cloud Storage. For real emergency
    mode, have the public website read a protected maintenance flag from Firestore.
11. Configure real CAPTCHA (e.g. reCAPTCHA Enterprise/App Check as appropriate),
    server-side login throttling/monitoring, cookie consent policy, audit logs and
    automated backup retention before going live.

ROLE DESIGN
- Pastor: view messages, reply, mark handled/reopen, view daily briefing, reports and
  appropriate records. No public website content editing.
- Administrator: manage website content, media, records and system operations.
- Enforce this design in Firestore Rules and Cloud Functions, not just the UI.

TEST BEFORE LAUNCH
[ ] Admin login and pastor login use real Firebase Authentication.
[ ] Pastor cannot edit public website content.
[ ] Admin content changes appear on the public website.
[ ] Pastor reply is saved and email delivery status is accurate.
[ ] Mark handled and reopen update Firestore immediately.
[ ] Prayer requests and contact messages arrive in the portal.
[ ] Podcast audio, video testimonies and PDFs upload to Firebase Storage.
[ ] Testimony approval controls public visibility.
[ ] Payment reconciliation uses verified provider transactions only.
[ ] Backups can be restored and access is restricted.
[ ] Emergency mode changes the actual public website.
[ ] Firestore/Storage rules are tested and mobile layout works on Android.
