# Healing Tabernacle Ministries — Phase 3

Added responsive pages: Equippers TV, Bible & Discipleship, Donor Portal, Church Finder, Visitor & Member Centre, and Admin Communication Centre.

## Branch finder
The directory reuses the 46 branch links already present in `branches.html`. It does not invent precise coordinates. The embedded map shows Uganda as a regional reference only.

## Firebase integrations
- Visitor forms write to `registrations` (requires deployed Firestore rules).
- Donor history signs in with Firebase Auth and reads only verified donations for the signed-in email (rules updated accordingly).
- Staff centre checks `users/{uid}.role` and accepts only `admin` or `pastor`; it is read-only in this phase.
- Equippers TV uses `CONFIG.liveStreamEmbedUrl`; no stream URL is invented.
- Learning progress rules are prepared for a private `learningProgress/{uid}` document.

## Required production configuration
1. Confirm that the Firebase Auth email/password provider is enabled.
2. Ensure each staff user's Firestore profile document ID equals the Auth UID and has role `admin` or `pastor`.
3. Deploy the updated `firestore.rules`.
4. Configure the approved Equippers TV YouTube/live embed URL in the admin site settings.
5. Test visitor submission, donor sign-in/history, staff role restrictions and mobile layouts on the live Firebase project.
6. Verify donation query index if Firebase requests one.

## Important boundaries
- The donor portal displays verified records only; it does not collect card data or simulate payment. Give online remains the payment entry point.
- The staff communications centre is a read-only queue viewer. Sending email/SMS, editing case status and assigning follow-ups require approved provider credentials and a separate audited workflow.
- Courses are structured as a learning hub and link to existing Bible/reading resources; a full lesson authoring/LMS workflow is a future admin integration.
- The map does not claim exact branch locations; add verified coordinates/addresses before enabling turn-by-turn directions.
