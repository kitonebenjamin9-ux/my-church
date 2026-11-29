/* Firebase initialization for Healing Tabernacle Centre Nabw */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app-check.js";

const firebaseConfig = {
  apiKey: "AIzaSyCYPz0xFZX-rZeMqLnYPCNjgJZnbBmlVMc",
  authDomain: "healing-tabernacle-centre-nabw.firebaseapp.com",
  projectId: "healing-tabernacle-centre-nabw",
  storageBucket: "healing-tabernacle-centre-nabw.firebasestorage.app",
  messagingSenderId: "469662640530",
  appId: "1:469662640530:web:7d42708ee96ed1f93ef94b",
  measurementId: "G-TC56ZFLXQD"
};

export const app = initializeApp(firebaseConfig);

// Add the real reCAPTCHA Enterprise site key here, then enable App Check
// enforcement in Firebase Console. No fake CAPTCHA is shown when unconfigured.
const RECAPTCHA_ENTERPRISE_SITE_KEY = "";
export const appCheck = RECAPTCHA_ENTERPRISE_SITE_KEY
  ? initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_ENTERPRISE_SITE_KEY),
      isTokenAutoRefreshEnabled: true
    })
  : null;

export const auth = getAuth(app);
export const db = getFirestore(app);

