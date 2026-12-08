/**
 * ══════════════════════════════════════════════════════════════════
 * CPS & ROBOTICS WORKSHOP — REGISTRATION FORM LOGIC
 * Version: 2.3 (Simplified Fields)
 * ══════════════════════════════════════════════════════════════════
 */

// PORTFOLIO DEMO: no webhooks, no Google Sheet, no Razorpay key.
// Registrations are kept only in this browser (localStorage) so the admin demo can show them.
const CONFIG = {
  DEADLINE: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // rolling 7-day countdown
};
const DEMO_KEY = "cps_demo_registrations";
function demoLoad() {
  try { return JSON.parse(localStorage.getItem(DEMO_KEY) || "[]"); } catch (e) { return []; }
}
function demoSave(list) {
  try { localStorage.setItem(DEMO_KEY, JSON.stringify(list)); } catch (e) { /* storage off */ }
}

let selectedPlan = "workshop";
const errMsg = document.getElementById("err-msg");

/** 
 * ── PLAN SELECTION ──
 */
function selectPlan(plan) {
  selectedPlan = plan;

  document.querySelectorAll(".plan-opt").forEach((el) => {
    el.classList.remove("selected-workshop", "selected-internship");
    el.querySelector(".plan-opt-check").textContent = "";
  });

  const el = document.getElementById("opt-" + plan);
  if (el) {
    el.classList.add("selected-" + plan);
    el.querySelector(".plan-opt-check").textContent = "✓";
    const radio = el.querySelector('input[type="radio"]');
    if (radio) radio.checked = true;
  }

  // Update payment amount in Step 3
  const finalAmt = document.getElementById("final-amount");
  if (finalAmt) {
    finalAmt.textContent = plan === "internship" ? "₹299" : "₹199";
  }
}

/** 
 * ── COUNTDOWN TIMER ──
 */
function updateCountdown() {
  const dEl = document.getElementById("s-d");
  const hEl = document.getElementById("s-h");
  const mEl = document.getElementById("s-m");
  const sEl = document.getElementById("s-s");
  if (!dEl || !hEl || !mEl || !sEl) return;

  const now = new Date().getTime();
  const gap = new Date(CONFIG.DEADLINE).getTime() - now;

  if (gap <= 0) {
    dEl.innerText = hEl.innerText = mEl.innerText = sEl.innerText = "00";
    return;
  }

  dEl.innerText = String(Math.floor(gap / (1000 * 60 * 60 * 24))).padStart(2, "0");
  hEl.innerText = String(Math.floor((gap / (1000 * 60 * 60)) % 24)).padStart(2, "0");
  mEl.innerText = String(Math.floor((gap / (1000 * 60)) % 60)).padStart(2, "0");
  sEl.innerText = String(Math.floor((gap / 1000) % 60)).padStart(2, "0");
}

/** 
 * ── PAYMENT LOGIC ──
 */
function checkPaymentDone() {
  return sessionStorage.getItem("cps_payment_done") === "true";
}

/** 
 * ── PAYMENT HANDLING ──
 */


function markAsPaid() {
  sessionStorage.setItem("cps_payment_done", "true");

  // Show Success Screen
  document.getElementById("form-card").style.display = "none";
  document.getElementById("success-screen").style.display = "block";

  // Restore name/plan from session storage if available
  const savedName = sessionStorage.getItem("cps_user_name");
  const savedPlan = sessionStorage.getItem("cps_user_plan");
  if (savedName) document.getElementById("success-name").textContent = savedName;
  if (savedPlan) document.getElementById("success-plan").textContent = savedPlan;

  // SHOW WHATSAPP LINK ONLY NOW
  const waContainer = document.getElementById("whatsapp-container");
  if (waContainer) waContainer.style.display = "block";

  window.scrollTo({ top: 0, behavior: "smooth" });

  const step1 = document.getElementById("step-1");
  const step2 = document.getElementById("step-2");
  const step3 = document.getElementById("step-3");
  if (step1) step1.className = "step done";
  if (step2) step2.className = "step done";
  if (step3) step3.className = "step done";
}

/** 
 * ── RAZORPAY INTEGRATION ──
 */
function openRazorpay() {
  // PORTFOLIO DEMO: simulates a successful Razorpay payment. Nothing is charged.
  const btn = document.getElementById("main-pay-btn");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Processing demo payment..."; }
  const email = document.getElementById("email").value.trim().toLowerCase();
  setTimeout(function () {
    const regs = demoLoad();
    const r = regs.find(function (x) { return (x.email || "").toLowerCase() === email; });
    if (r) {
      r.paymentStatus = "paid";
      r.paymentDate = new Date().toISOString();
      r.paymentId = "pay_DEMO" + Math.random().toString(36).slice(2, 12).toUpperCase();
      demoSave(regs);
    }
    markAsPaid();
  }, 1200);
}

/** 
 * ── FORM SUBMISSION ──
 */
async function handleSubmit() {
  if (errMsg) errMsg.style.display = "none";
  const cancelMsg = document.getElementById("cancel-msg");
  if (cancelMsg) cancelMsg.style.display = "none";

  const fields = {
    fullName: document.getElementById("fullName"),
    phone: document.getElementById("phone"),
    email: document.getElementById("email")
  };

  let valid = true;
  for (const key in fields) {
    if (!fields[key] || (fields[key].value === undefined ? !fields[key] : !fields[key].value.trim())) {
      valid = false;
      if (fields[key] && fields[key].classList) {
        fields[key].classList.add("err");
        fields[key].addEventListener("input", () => fields[key].classList.remove("err"), { once: true });
      }
    }
  }

  if (!valid) {
    if (errMsg) errMsg.style.display = "block";
    const firstErr = document.querySelector(".err");
    if (firstErr) window.scrollTo({ top: firstErr.offsetTop - 100, behavior: "smooth" });
    return;
  }

  const btn = document.getElementById("submit-btn");
  const btnText = document.getElementById("btn-text");
  btn.disabled = true;
  btnText.textContent = "Processing Lead...";

  const rawPhone = "91" + fields.phone.value
    .replace(/\D/g, "")
    .replace(/^0+/, "")
    .replace(/^91/, "");

  const payload = {
    timestamp: new Date().toISOString(),
    plan: selectedPlan === "internship" ? "Workshop + Internship" : "Workshop Only",
    fullName: fields.fullName.value.trim(),
    email: fields.email.value.trim(),
    phone: rawPhone,
    programmingExperience: "", // Kept for Albato compatibility
    motivation: "",            // Kept for Albato compatibility
    source: document.getElementById("source") ? document.getElementById("source").value : "Not specified",
    paymentStatus: "pending",
    paymentDate: "",
    wpLinkSent: "FALSE",
    followUpSent: "FALSE"
  };

  // PORTFOLIO DEMO: save the registration in this browser only (nothing is sent anywhere).
  payload.paymentId = "";
  const regs = demoLoad();
  const idx = regs.findIndex(function (r) { return (r.email || "").toLowerCase() === payload.email.toLowerCase(); });
  if (idx >= 0) {
    if (regs[idx].paymentStatus !== "paid") regs[idx] = Object.assign({}, regs[idx], payload);
  } else {
    regs.push(payload);
  }
  demoSave(regs);

  try {
    // Success (or bypassed): details captured. Now move to payment.
    const firstName = payload.fullName.split(" ")[0];
    const planText = selectedPlan === "internship" ? "Workshop + Internship Plan" : "Workshop Only Plan";

    // Store for persistence
    sessionStorage.setItem("cps_user_name", firstName);
    sessionStorage.setItem("cps_user_plan", planText);

    document.getElementById("success-name").textContent = firstName;
    document.getElementById("success-plan").textContent = planText;

    // UI Transition to Step 3
    document.getElementById("details-section").style.display = "none";
    const paySection = document.getElementById("pay-section");
    paySection.style.display = "block";
    paySection.style.opacity = "1";
    paySection.style.pointerEvents = "auto";

    const step2 = document.getElementById("step-2");
    const step3 = document.getElementById("step-3");
    if (step2) step2.className = "step done";
    if (step3) step3.className = "step active";

    window.scrollTo({ top: paySection.offsetTop - 100, behavior: "smooth" });
  } catch (error) {
    if (errMsg) {
      errMsg.textContent = "⚠️ UI Transition failed. Please check your browser.";
      errMsg.style.display = "block";
    }
  } finally {
    btn.disabled = false;
    btnText.textContent = "Proceed to Payment →";
  }
}

/** 
 * ── INITIALIZATION ──
 */
(function init() {
  setInterval(updateCountdown, 1000);
  updateCountdown();
  selectPlan("workshop");
  const payBtn = document.getElementById("main-pay-btn");
  if (payBtn) payBtn.textContent = "Simulate Payment (Demo) →";
  if (checkPaymentDone()) {
    markAsPaid();
  }
})();
