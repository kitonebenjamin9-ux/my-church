# Phase 3 verification report

## Package checks completed
- Source archive: `Healing-Tabernacle-International-Platform-Upgrade.zip`.
- Added six pages: Equippers TV, Bible & Discipleship, Donor Portal, Church Finder, Visitor & Member Centre, and Admin Communication Centre.
- Retained the existing 46 branch index pages.
- Parsed all six new HTML pages successfully.
- Checked the new pages' local script, stylesheet and image references; no missing local references were reported.
- Ran Node syntax checks across the website JavaScript files and Cloud Functions source; all passed.
- Parsed `firestore.indexes.json` as valid JSON.
- Checked Firestore rules brace balance and reviewed the modified registration, donation and learning-progress match blocks.
- Repacked the ZIP and verified the archive with Python's ZIP integrity check (`testzip()` returned no corrupt entry).

## Not tested / requires the church's live environment
- Firebase Authentication, Firestore permissions, App Check, Cloud Functions and Storage against the production project.
- Flutterwave checkout, live webhook verification, and actual donor-history records.
- The live Equippers TV broadcast URL.
- Actual branch addresses, pastor contacts, service times and exact map pins.
- Email/SMS provider delivery.
- Full browser interaction and device testing on the production domain.

## Important production actions
1. Review and deploy `firestore.rules` and `firestore.indexes.json` through the Firebase project after making a backup.
2. Confirm staff profiles at `users/{uid}` use the actual Firebase Auth UID and role `admin` or `pastor`.
3. Configure the official Equippers TV embed URL in `js/config.js` or the connected site settings.
4. Test public visitor form submissions and staff-only visibility.
5. Test donor sign-in with an account whose email matches a verified donation record.
6. Test the learning progress checkboxes with a normal member account.
7. Test all new pages on Android, desktop and a narrow mobile viewport before deploying to the public site.

## Feature boundaries in this phase
- The donor portal reads verified donation history only. It does not collect or store payment-card details; donors begin payments through the existing Give page.
- The communication centre provides staff role checks, message queues, mark-handled/reopen controls and activity-log writes. Automated email/SMS replies are not activated because a verified sending provider is not configured.
- The Bible/discipleship centre links the existing Bible and reading-plan pages and stores pathway completion for signed-in members. A full course authoring and certificate LMS is not included yet.
- The branch finder reuses the existing 46 branch sites and shows Uganda as a regional map. It intentionally does not invent branch coordinates or addresses.
