/* =========================================================================
   ADMIN-REGISTRATIONS.js — ADMIN: EVENT REGISTRATIONS
   =========================================================================
   Powers admin-registrations.html. Standalone addition — does not modify
   admin.js or admin.html. Reuses the same admin-role check pattern as
   admin.js (users/{uid}.role === "admin" or "pastor").
   ========================================================================= */

import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";

import {
  collection,
  doc,
  getDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

const adminInfo = document.getElementById("adminInfo");
const adminMessage = document.getElementById("adminMessage");
const regsList = document.getElementById("regsList");
const regCount = document.getElementById("regCount");
const searchInput = document.getElementById("searchRegs");
const eventFilter = document.getElementById("eventFilter");
const logoutButton = document.getElementById("logout");

let allRegs = [];

onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.location.href = "admin-login.html";
    return;
  }

  try {
    const userSnap = await getDoc(doc(db, "users", user.uid));

    if (!userSnap.exists() || !["admin", "pastor"].includes(userSnap.data().role)) {
      showError("Access denied. This page is only available to administrators.");
      setTimeout(() => { window.location.href = "index.html"; }, 2000);
      return;
    }

    adminInfo.textContent = `Administrator: ${userSnap.data().name || user.email}`;
    loadRegistrations();

  } catch (error) {
    console.error(error);
    showError("Could not verify administrator access.");
  }
});

function loadRegistrations() {
  const q = query(collection(db, "eventRegistrations"), orderBy("createdAt", "desc"));

  onSnapshot(q, (snapshot) => {
    allRegs = [];
    snapshot.forEach((docSnap) => allRegs.push({ id: docSnap.id, ...docSnap.data() }));
    populateEventFilter();
    render();
  }, (error) => {
    console.error(error);
    regsList.innerHTML = "<p>Unable to load registrations.</p>";
  });
}

function populateEventFilter() {
  const currentValue = eventFilter.value;
  const titles = [...new Set(allRegs.map((r) => r.eventTitle).filter(Boolean))];

  eventFilter.innerHTML = '<option value="all">All Events</option>' +
    titles.map((t) => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`).join("");

  eventFilter.value = titles.includes(currentValue) ? currentValue : "all";
}

function render() {
  const searchText = (searchInput.value || "").trim().toLowerCase();
  const selectedEvent = eventFilter.value;

  const filtered = allRegs.filter((r) => {
    const matchesSearch = !searchText ||
      String(r.name || "").toLowerCase().includes(searchText) ||
      String(r.email || "").toLowerCase().includes(searchText) ||
      String(r.eventTitle || "").toLowerCase().includes(searchText);

    const matchesEvent = selectedEvent === "all" || r.eventTitle === selectedEvent;

    return matchesSearch && matchesEvent;
  });

  regCount.textContent = `${filtered.length} registration${filtered.length === 1 ? "" : "s"} shown (${allRegs.length} total)`;

  if (filtered.length === 0) {
    regsList.innerHTML = "<p>No registrations found.</p>";
    return;
  }

  regsList.innerHTML = "";

  filtered.forEach((item) => {
    const card = document.createElement("div");
    card.className = "request-card";
    card.innerHTML = `
      <h3>${escapeHTML(item.eventTitle || "Event")}</h3>
      <p><strong>Name:</strong> ${escapeHTML(item.name || "")} &nbsp; <strong>Guests:</strong> ${escapeHTML(String(item.guests || 1))}</p>
      <p><strong>Email:</strong> ${escapeHTML(item.email || "")} ${item.phone ? " · <strong>Phone:</strong> " + escapeHTML(item.phone) : ""}</p>
      ${item.notes ? `<p><strong>Notes:</strong> ${escapeHTML(item.notes)}</p>` : ""}
      <p><strong>Confirmation Code:</strong> ${escapeHTML(item.confirmationCode || "—")}</p>
      <p><strong>Registered:</strong> ${formatDate(item.createdAt)}</p>
      <div class="request-actions">
        <button class="btn-delete" data-id="${item.id}">Delete</button>
      </div>
    `;
    regsList.appendChild(card);
  });
}

regsList.addEventListener("click", async (event) => {
  const button = event.target.closest("button.btn-delete");
  if (!button) return;

  const confirmed = confirm("Delete this registration?");
  if (!confirmed) return;

  try {
    await deleteDoc(doc(db, "eventRegistrations", button.dataset.id));
  } catch (error) {
    console.error(error);
    alert("Could not delete this registration.");
  }
});

searchInput.addEventListener("input", render);
eventFilter.addEventListener("change", render);

logoutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);
    window.location.href = "admin-login.html";
  } catch (error) {
    console.error(error);
  }
});

function formatDate(timestamp) {
  if (!timestamp) return "Date unavailable";
  try {
    return timestamp.toDate().toLocaleString();
  } catch {
    return "Date unavailable";
  }
}

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

function showError(text) {
  adminMessage.textContent = text;
  adminMessage.style.color = "#dc3545";
}
