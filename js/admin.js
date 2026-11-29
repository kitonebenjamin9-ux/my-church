import { auth, db } from "./firebase.js";

import {
onAuthStateChanged,
signOut
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";

import {
collection,
doc,
addDoc,
getDoc,
onSnapshot,
updateDoc,
deleteDoc,
query,
orderBy,
serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

const adminInfo = document.getElementById("adminInfo");
const adminMessage = document.getElementById("adminMessage");

const requestsList = document.getElementById("requestsList");
const membersList = document.getElementById("membersList");
const contactMessagesList = document.getElementById("contactMessagesList");
let activeStaffUser = null, activeStaffRole = "";
const registrationsList = document.getElementById("registrationsList");
const registrationCount = document.getElementById("registrationCount");
const registrationSearch = document.getElementById("searchRegistrations");
let allRegistrations = [];

const searchInput = document.getElementById("searchRequests");
const statusFilter = document.getElementById("statusFilter");

const logoutButton = document.getElementById("logout");

let allRequests = [];

let unsubscribeRequests = null;
let unsubscribeMembers = null;

/* ================================
ADMIN AUTHENTICATION
================================ */

onAuthStateChanged(auth, async (user) => {

if (!user) {

window.location.href = "admin-login.html";

return;

}

try {

const userRef =
  doc(db, "users", user.uid);

const userSnapshot =
  await getDoc(userRef);


if (!userSnapshot.exists()) {

  showError(
    "Your user account could not be found."
  );

  await signOut(auth);

  window.location.href =
    "login.html";

  return;

}


const userData =
  userSnapshot.data();


const staffRole = String(userData.role ?? "").trim().toLowerCase();
activeStaffUser = user; activeStaffRole = staffRole;
if (!["admin", "pastor"].includes(staffRole)) {

  showError(
    "Access denied. This page is only available to administrators."
  );

  setTimeout(() => {

    window.location.href =
      "index.html";

  }, 2000);

  return;

}


adminInfo.textContent =
  `${staffRole === "pastor" ? "Pastor" : "Administrator"}: ${
    userData.name ||
    user.displayName ||
    user.email
  }`;


loadPrayerRequests();
loadContactMessages();

if (staffRole === "admin") loadMembers();
else { const memberCard = membersList?.closest(".admin-card"); if (memberCard) memberCard.hidden = true; const websiteCard = Array.from(document.querySelectorAll(".admin-card")).find(card => card.querySelector("a[href='admin-settings.html']")); if (websiteCard) websiteCard.hidden = true; }

loadRegistrations();

} catch (error) {

console.error(error);

showError(
  "Could not verify administrator access."
);

}

});

async function logStaffAction(action, collectionName, recordId, details="") {
  if (!activeStaffUser) return;
  try { await addDoc(collection(db, "adminActivity"), { actorUid: activeStaffUser.uid, actorEmail: activeStaffUser.email || "", actorRole: activeStaffRole, action, collection: collectionName, recordId: recordId || "", details: String(details).slice(0, 300), createdAt: serverTimestamp() }); }
  catch (error) { console.warn("Could not write staff activity log", error); }
}

function loadContactMessages() {
  if (!contactMessagesList) return;
  onSnapshot(query(collection(db, "contactMessages"), orderBy("createdAt", "desc")), snapshot => {
    contactMessagesList.innerHTML = "";
    if (snapshot.empty) { contactMessagesList.textContent = "No contact messages yet."; return; }
    snapshot.forEach(messageDoc => {
      const item = messageDoc.data();
      const card = document.createElement("article"); card.className = "request-card";
      card.innerHTML = `<h3>${escapeHTML(item.name || "Website visitor")}</h3><p><strong>Email:</strong> ${escapeHTML(item.email || "Not provided")} ${item.phone ? ` · <strong>Phone:</strong> ${escapeHTML(item.phone)}` : ""}</p><p>${escapeHTML(item.message || "")}</p><p><strong>Status:</strong> ${escapeHTML(item.status || "new")}</p><label>Pastoral response<textarea data-reply rows="3" style="width:100%">${escapeHTML(item.pastorReply || "")}</textarea></label><div class="admin-actions"><select data-status><option value="new" ${item.status === "new" ? "selected" : ""}>New</option><option value="in-progress" ${item.status === "in-progress" ? "selected" : ""}>In progress</option><option value="replied" ${item.status === "replied" ? "selected" : ""}>Replied</option><option value="closed" ${item.status === "closed" ? "selected" : ""}>Closed</option></select><button class="btn-handle" data-save>Save response & status</button></div>`;
      card.querySelector("[data-save]").addEventListener("click", async () => {
        const reply = card.querySelector("[data-reply]").value.trim();
        const status = card.querySelector("[data-status]").value;
        try { await updateDoc(doc(db, "contactMessages", messageDoc.id), { pastorReply: reply, status, repliedAt: reply ? serverTimestamp() : null, updatedAt: serverTimestamp() }); await logStaffAction("updated contact message", "contactMessages", messageDoc.id, status); card.querySelector("[data-save]").textContent = "Saved"; }
        catch (error) { console.error(error); alert("Could not save the response. Check Firebase permissions."); }
      });
      contactMessagesList.appendChild(card);
    });
  }, error => { console.error(error); contactMessagesList.textContent = "Contact messages are unavailable."; });
}

/* ================================
LOAD PRAYER REQUESTS
================================ */

function loadPrayerRequests() {

const requestsQuery =
query(
collection(db, "prayerRequests"),
orderBy("createdAt", "desc")
);

unsubscribeRequests =
onSnapshot(
requestsQuery,

  (snapshot) => {

    allRequests = [];


    snapshot.forEach((requestDoc) => {

      allRequests.push({

        id: requestDoc.id,

        ...requestDoc.data()

      });

    });


    renderRequests();

  },

  (error) => {

    console.error(error);

    requestsList.innerHTML =
      "<p>Unable to load prayer requests.</p>";

  }

);

}

/* ================================
DISPLAY PRAYER REQUESTS
================================ */

function renderRequests() {

const searchText =
(searchInput.value || "")
.trim()
.toLowerCase();

const selectedStatus =
statusFilter.value;

const filteredRequests =
allRequests.filter((item) => {

  const requestText =
    String(item.request || "")
      .toLowerCase();


  const name =
    String(item.name || "")
      .toLowerCase();


  const email =
    String(item.email || "")
      .toLowerCase();


  const matchesSearch =
    !searchText ||
    requestText.includes(searchText) ||
    name.includes(searchText) ||
    email.includes(searchText);


  const matchesStatus =
    selectedStatus === "all" ||
    (item.status || "Pending") ===
      selectedStatus;


  return (
    matchesSearch &&
    matchesStatus
  );

});

if (filteredRequests.length === 0) {

requestsList.innerHTML =
  "<p>No prayer requests found.</p>";

return;

}

requestsList.innerHTML = "";

filteredRequests.forEach((item) => {

const card =
  document.createElement("div");


const status =
  item.status || "Pending";


const date =
  formatDate(item.createdAt);


card.className =
  `request-card ${
    status.toLowerCase()
  }`;


card.innerHTML = `

  <h3>
    ${escapeHTML(
      item.name ||
      "Unknown member"
    )}
  </h3>

  <p>
    <strong>Email:</strong>
    ${escapeHTML(
      item.email ||
      "Not provided"
    )}
  </p>

  <p>
    <strong>Prayer Request:</strong>
  </p>

  <p>
    ${escapeHTML(
      item.request || ""
    )}
  </p>

  ${
    item.pastorReply
    ?

    `
    <div style="
      margin-top:16px;
      padding:15px;
      background:#f5f0fa;
      border-radius:10px;
      border-left:4px solid #4B0082;
    ">

      <strong>
        Pastor's Response:
      </strong>

      <p style="margin-bottom:0;">
        ${escapeHTML(
          item.pastorReply
        )}
      </p>

      ${
        item.repliedAt
        ?

        `<small>
          Replied:
          ${formatDate(
            item.repliedAt
          )}
        </small>`

        :

        ""
      }

    </div>
    `

    :

    `
    <p style="color:#777;">
      <em>No reply yet.</em>
    </p>
    `
  }

  <p>
    <strong>Status:</strong>

    <span class="status ${
      status.toLowerCase()
    }">

      ${escapeHTML(status)}

    </span>
  </p>

  <p>
    <strong>Submitted:</strong>
    ${date}
  </p>


  <div class="request-actions">

    <button
      class="btn-reply"
      data-action="reply"
      data-id="${item.id}">
      💬 Reply
    </button>


    ${
      status !== "Handled"

      ?

      `<button
         class="btn-handle"
         data-action="handle"
         data-id="${item.id}">
         Mark as Handled
       </button>`

      :

      `<button
         class="btn-handle"
         data-action="pending"
         data-id="${item.id}">
         Mark as Pending
       </button>`
    }


    <button
      class="btn-delete"
      data-action="delete"
      data-id="${item.id}">
      Delete
    </button>

  </div>

`;


requestsList.appendChild(card);

});

}

/* ================================
PRAYER REQUEST ACTIONS
================================ */

requestsList.addEventListener(
"click",
async (event) => {

const button =
  event.target.closest("button");


if (!button) return;


const id =
  button.dataset.id;


const action =
  button.dataset.action;


if (!id) return;


try {

  const requestRef =
    doc(
      db,
      "prayerRequests",
      id
    );


  /* MARK AS HANDLED */

  if (action === "handle") {

    await updateDoc(requestRef, { status: "Handled" });
    await logStaffAction("marked prayer request handled", "prayerRequests", id);

  }


  /* REPLY TO PRAYER REQUEST */

  if (action === "reply") {

    const reply =
      prompt(
        "Write your reply to this prayer request:"
      );


    if (
      !reply ||
      !reply.trim()
    ) {

      return;

    }


    await updateDoc(requestRef, { pastorReply: reply.trim(), repliedAt: serverTimestamp() });
    await logStaffAction("saved pastoral prayer reply", "prayerRequests", id);
    alert("Pastoral response saved to the prayer request. This action does not send an email.");

  }


  /* MARK AS PENDING */

  if (action === "pending") {

    await updateDoc(requestRef, { status: "Pending" });
    await logStaffAction("reopened prayer request", "prayerRequests", id);

  }


  /* DELETE REQUEST */

  if (action === "delete") {

    const confirmed =
      confirm(
        "Are you sure you want to delete this prayer request?"
      );


    if (!confirmed) return;


    await deleteDoc(requestRef);
    await logStaffAction("deleted prayer request", "prayerRequests", id);

  }

} catch (error) {

  console.error(error);

  alert(
    "The requested action could not be completed."
  );

}

}
);

/* ================================
SEARCH & FILTER
================================ */

searchInput.addEventListener(
"input",
renderRequests
);

statusFilter.addEventListener(
"change",
renderRequests
);

/* ================================
LOAD MEMBERS
================================ */

function loadMembers() {

const membersQuery =
query(
collection(db, "users"),
orderBy(
"createdAt",
"desc"
)
);

unsubscribeMembers =
onSnapshot(

  membersQuery,

  (snapshot) => {

    membersList.innerHTML =
      "";


    if (snapshot.empty) {

      membersList.innerHTML =
        "<p>No registered members found.</p>";

      return;

    }


    snapshot.forEach(
      (memberDoc) => {

        const member =
          memberDoc.data();


        const div =
          document.createElement(
            "div"
          );


        div.className =
          "request-card";


        div.innerHTML = `

          <h3>
            ${escapeHTML(
              member.name ||
              "Unnamed member"
            )}
          </h3>

          <p>
            <strong>Email:</strong>

            ${escapeHTML(
              member.email ||
              "Not provided"
            )}

          </p>

          <p>
            <strong>Role:</strong>

            ${escapeHTML(
              member.role ||
              "member"
            )}

          </p>

          <p>
            <strong>Joined:</strong>

            ${formatDate(
              member.createdAt
            )}

          </p>

        `;


        membersList.appendChild(
          div
        );

      }
    );

  },

  (error) => {

    console.error(error);

    membersList.innerHTML =
      "<p>Unable to load members.</p>";

  }

);

}

/* ================================
EVENT REGISTRATIONS
================================ */
function loadRegistrations() {
  if (!registrationsList) return;
  onSnapshot(collection(db, "eventRegistrations"), (snapshot) => {
    allRegistrations = [];
    snapshot.forEach((d) => allRegistrations.push({ id:d.id, ...d.data() }));
    allRegistrations.sort((a,b) => millis(b.createdAt)-millis(a.createdAt));
    renderRegistrations();
  }, (error) => {
    console.error("Registration loading error:", error);
    registrationsList.innerHTML = "<p>Unable to load event registrations.</p>";
    if (registrationCount) registrationCount.textContent = "Could not load registrations.";
  });
}
function renderRegistrations() {
  if (!registrationsList) return;
  const q = String(registrationSearch?.value || "").trim().toLowerCase();
  const filtered = allRegistrations.filter(r => !q || [r.name,r.email,r.eventTitle,r.phone,r.confirmationCode].some(v=>String(v||"").toLowerCase().includes(q)));
  if (registrationCount) registrationCount.textContent = `${filtered.length} registration${filtered.length===1?"":"s"} shown (${allRegistrations.length} total)`;
  if (!filtered.length) { registrationsList.innerHTML = "<p>No event registrations yet.</p>"; return; }
  registrationsList.innerHTML = filtered.slice(0,20).map(r => `<div class="request-card"><h3>${escapeHTML(r.eventTitle||"Event")}</h3><p><strong>Name:</strong> ${escapeHTML(r.name||"—")} &nbsp; <strong>Guests:</strong> ${escapeHTML(String(r.guests||1))}</p><p><strong>Email:</strong> ${escapeHTML(r.email||"—")}${r.phone?` &nbsp; <strong>Phone:</strong> ${escapeHTML(r.phone)}`:""}</p><p><strong>Confirmation:</strong> ${escapeHTML(r.confirmationCode||"—")} &nbsp; <strong>Status:</strong> ${escapeHTML(r.status||"confirmed")}</p><p><strong>Registered:</strong> ${escapeHTML(formatDate(r.createdAt))}</p></div>`).join("");
  if (filtered.length > 20) registrationsList.insertAdjacentHTML("beforeend",`<p><a href="admin-registrations.html" class="card-link">Showing 20 of ${filtered.length}. View all →</a></p>`);
}
function millis(ts){try{return ts?.toMillis?ts.toMillis():0}catch{return 0}}
if (registrationSearch) registrationSearch.addEventListener("input", renderRegistrations);

/* ================================
LOGOUT
================================ */

logoutButton.addEventListener(
"click",
async () => {

try {

  await signOut(auth);

  window.location.href =
    "login.html";

} catch (error) {

  console.error(error);

  alert(
    "Could not log out."
  );

}

}
);

/* ================================
DATE FORMATTER
================================ */

function formatDate(timestamp) {

if (!timestamp) {

return "Date unavailable";

}

try {

const date =
  timestamp.toDate();


return date.toLocaleString();

} catch {

return "Date unavailable";

}

}

/* ================================
SECURITY: ESCAPE HTML
================================ */

function escapeHTML(text) {

const div =
document.createElement(
"div"
);

div.textContent =
String(text);

return div.innerHTML;

}

/* ================================
ERROR MESSAGE
================================ */

function showError(text) {

adminMessage.textContent =
text;

adminMessage.style.color =
"#dc3545";

}