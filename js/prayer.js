import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";
import { collection, addDoc, query, where, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

const form = document.getElementById("prayerForm");
const message = document.getElementById("message");
const userInfo = document.getElementById("userInfo");
const myRequests = document.getElementById("myRequests");
const logoutLink = document.getElementById("logout");
let currentUser = null;
let unsubscribeRequests = null;
let lastPrayerSubmit = Number(localStorage.getItem("htm_last_prayer_submit") || 0);

onAuthStateChanged(auth, user => {
  currentUser = user || null;
  if (userInfo) userInfo.textContent = user
    ? `Signed in as ${user.displayName || user.email || "temporary visitor account"}. You can track your submitted requests below.`
    : "You are welcome to send a prayer request. You do not need an account.";
  if (logoutLink) logoutLink.hidden = !user;
  if (unsubscribeRequests) { unsubscribeRequests(); unsubscribeRequests = null; }
  if (myRequests) {
    myRequests.innerHTML = user
      ? "<p>Loading your prayer requests…</p>"
      : "<p>Sign in to view a history of your prayer requests. Your request can still be submitted without signing in.</p>";
  }
  if (user) loadMyRequests(user.uid);
});

form?.addEventListener("submit", async event => {
  event.preventDefault();
  const request = document.getElementById("request")?.value.trim() || "";
  const name = document.getElementById("prayerName")?.value.trim() || currentUser?.displayName || "";
  const email = document.getElementById("prayerEmail")?.value.trim() || currentUser?.email || "";
  const honeypot = document.getElementById("prayerWebsite");
  if (honeypot?.value) { form.reset(); return; }
  if (request.length < 5 || request.length > 5000) {
    message.textContent = "Please enter a prayer request between 5 and 5,000 characters.";
    return;
  }
  if (Date.now() - lastPrayerSubmit < 30000) {
    message.textContent = "Please wait a moment before submitting another request.";
    return;
  }
  const submit = form.querySelector('button[type="submit"]');
  if (submit) { submit.disabled = true; submit.textContent = "Sending…"; }
  try {
    const category = document.getElementById("category")?.value || "Other";
    const isPrivate = !!document.getElementById("isPrivate")?.checked;
    const wantsPrayerPartner = !!document.getElementById("wantsPrayerPartner")?.checked;
    await addDoc(collection(db, "prayerRequests"), {
      uid: currentUser?.uid || null,
      name: name.slice(0, 100),
      email: email.slice(0, 254),
      request,
      category,
      isPrivate,
      wantsPrayerPartner,
      status: "Pending",
      createdAt: serverTimestamp()
    });
    lastPrayerSubmit = Date.now();
    localStorage.setItem("htm_last_prayer_submit", String(lastPrayerSubmit));
    message.textContent = "Your prayer request has been received by the pastoral team. We are standing with you in prayer.";
    form.reset();
    if (currentUser) loadMyRequests(currentUser.uid);
  } catch (error) {
    console.error("Prayer request submission failed", error);
    message.textContent = "We could not send your request right now. Please try again or contact the church.";
  } finally {
    if (submit) { submit.disabled = false; submit.textContent = "Send Prayer Request"; }
  }
});

function loadMyRequests(uid) {
  const own = query(collection(db, "prayerRequests"), where("uid", "==", uid));
  unsubscribeRequests = onSnapshot(own, snapshot => {
    myRequests.innerHTML = "";
    if (snapshot.empty) { myRequests.innerHTML = "<p>You have not submitted any prayer requests yet.</p>"; return; }
    snapshot.forEach(requestDoc => {
      const data = requestDoc.data();
      const card = document.createElement("article");
      card.className = "card";
      card.style.cssText = "padding:18px;margin:14px 0";
      const title = document.createElement("strong"); title.textContent = data.category || "Prayer Request";
      const body = document.createElement("p"); body.textContent = data.request || "";
      const status = document.createElement("small"); status.textContent = `Status: ${data.status || "Pending"}`;
      card.append(title, body, status); myRequests.appendChild(card);
    });
  }, error => { console.error(error); myRequests.textContent = "Your request history is temporarily unavailable."; });
}

logoutLink?.addEventListener("click", async event => {
  event.preventDefault();
  const { signOut } = await import("https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js");
  await signOut(auth);
});
