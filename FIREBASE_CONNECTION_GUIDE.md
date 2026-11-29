# Healing Tabernacle Firebase connection

This package uses one Firebase project for the main site and all 46 branches.

## Services used
- Firebase Authentication: members, pastors and administrators
- Cloud Firestore: church settings, branches, events, sermons, daily verses, media records and forms
- Firebase Storage: audio, PDF and other church media
- Firebase Hosting: the whole website and branch folders
- Cloud Functions: automatic daily Bible verse synchronization and the AI endpoint

## Automatic Daily Word
`functions/index.js` contains:
- `syncDailyVerse`: scheduled for 05:15 Africa/Kampala every day
- `dailyVerse`: a public self-healing endpoint used when today's Firestore record does not exist

The function chooses a Bible passage, retrieves the KJV text from Bible API when available, and stores the result in `dailyVerses/YYYY-MM-DD`.

## Deploy
From the website root:

```bash
firebase login
firebase use healing-tabernacle-centre-nabw
firebase deploy --only firestore:rules,storage,functions,hosting
```

Scheduled Cloud Functions require a Firebase project/billing setup that supports Cloud Scheduler. If deployment reports that Scheduler or billing is required, enable the required Firebase/Google Cloud billing plan for the project.

## Media
Use **Admin Dashboard → Media Library** to upload audio and PDF files. Uploaded files go to:
- `media/audio/`
- `media/pdfs/`

The public `media-library.html` page reads the `mediaLibrary` Firestore collection.

## Bible reader appearance
The Bible page now lets visitors change:
- text size
- font family
- line spacing
- light/sepia/dark reading theme

Preferences are saved locally on the visitor's device.
