import { appCheck } from "./firebase.js";
import { getToken } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app-check.js";
const form = document.getElementById("internationalGivingForm");
if (form) {
  const message = document.getElementById("donationMessage");
  const button = document.getElementById("donationSubmit");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const amount = Number(document.getElementById("donationAmount").value);
    if (!Number.isFinite(amount) || amount <= 0) { message.textContent = "Enter a valid donation amount."; return; }
    button.disabled = true;
    button.textContent = "Connecting securely…";
    message.textContent = "Creating a secure checkout session. Please wait.";
    try {
      const payload = {
        name: document.getElementById("donorName").value.trim(),
        email: document.getElementById("donorEmail").value.trim(),
        phone: document.getElementById("donorPhone").value.trim(),
        amount,
        currency: document.getElementById("donationCurrency").value,
        designation: document.getElementById("donationDesignation").value
      };
      if (!appCheck) throw new Error("Secure payment setup is not finished yet. Please use the local giving options for now.");
      const appCheckToken = await getToken(appCheck, false);
      const response = await fetch("https://us-central1-healing-tabernacle-centre-nabw.cloudfunctions.net/createDonationCheckout", {
        method: "POST", headers: { "Content-Type": "application/json", "X-Firebase-AppCheck": appCheckToken.token }, body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || !result.checkoutUrl) throw new Error(result.error || "Checkout is not available yet.");
      window.location.assign(result.checkoutUrl);
    } catch (error) {
      console.error("International giving checkout error", error);
      message.textContent = error.message || "Secure checkout could not be started. Please use the local giving options or try again later.";
      button.disabled = false;
      button.textContent = "Continue to Secure Checkout";
    }
  });
}
