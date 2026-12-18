/**
 * custom.js - Yash Parashar CV site
 * LW11: contact form (data handling, validation, phone formatting, clearing)
 */
(function () {
  "use strict";

  /*--------------------------------------------------------------
  # LW11 - Contact form
  --------------------------------------------------------------*/
  function initContactForm() {
    const form = document.getElementById("cv-contact-form");
    if (!form) return; // the form only exists on contact.html

    const submitBtn = document.getElementById("submitBtn");
    const clearBtn = document.getElementById("clearBtn");
    const resultBox = document.getElementById("form-result");
    const resultData = document.getElementById("form-result-data");
    const averageEl = document.getElementById("form-average");
    const phoneInput = document.getElementById("phone");

    // Labels used when the data is printed below the form
    const FIELDS = [
      { id: "firstName", label: "First name" },
      { id: "lastName", label: "Last name" },
      { id: "email", label: "Email" },
      { id: "phone", label: "Phone number" },
      { id: "address", label: "Address" },
      { id: "rating1", label: "Website design (1-10)" },
      { id: "rating2", label: "Clarity of my CV (1-10)" },
      { id: "rating3", label: "Would recommend me (1-10)" }
    ];
    const RATING_IDS = ["rating1", "rating2", "rating3"];

    const NAME_PATTERN = /^\p{L}+$/u; // letters only, including Lithuanian letters
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const PHONE_PATTERN = /^\+370 6\d{2} \d{5}$/; // +370 6xx xxxxx

    // Fields the user has already interacted with: errors are shown only for these
    const touched = new Set();

    /* ---------- Validation ---------- */

    // Returns an error message, or "" when the value is valid
    function validateField(id, rawValue) {
      const value = rawValue.trim();

      if (value === "") return "This field is required.";

      switch (id) {
        case "firstName":
        case "lastName":
          return NAME_PATTERN.test(value) ? "" : "Use letters only (no digits, spaces or symbols).";
        case "email":
          return EMAIL_PATTERN.test(value) ? "" : "Enter a valid email, e.g. name@example.com.";
        case "phone":
          return PHONE_PATTERN.test(value) ? "" : "Enter a full Lithuanian mobile number: +370 6xx xxxxx.";
        case "rating1":
        case "rating2":
        case "rating3": {
          const n = Number(value);
          return Number.isInteger(n) && n >= 1 && n <= 10 ? "" : "Enter a whole number from 1 to 10.";
        }
        default:
          return "";
      }
    }

    function showFieldState(id) {
      const input = document.getElementById(id);
      const errorEl = document.getElementById(id + "-error");
      const message = validateField(id, input.value);
      const show = touched.has(id);

      input.classList.toggle("is-invalid", show && message !== "");
      input.classList.toggle("is-valid", show && message === "");
      input.setAttribute("aria-invalid", show && message !== "" ? "true" : "false");
      errorEl.textContent = show ? message : "";
    }

    function isFormValid() {
      return FIELDS.every(function (f) {
        return validateField(f.id, document.getElementById(f.id).value) === "";
      });
    }

    // Submit stays disabled until every field is filled in and valid
    function updateSubmitState() {
      submitBtn.disabled = !isFormValid();
    }

    /* ---------- Phone formatting: +370 6xx xxxxx ---------- */

    function formatPhone(digits) {
      // digits = the 8 local digits after +370
      if (digits.length === 0) return "";
      let out = "+370 " + digits.slice(0, 3);
      if (digits.length > 3) out += " " + digits.slice(3, 8);
      return out;
    }

    function localDigits(value) {
      let d = value.replace(/\D/g, "");
      if (d.startsWith("370")) d = d.slice(3); // country code (auto-added, typed or pasted)
      if (d.startsWith("86")) d = d.slice(1); // local format 86xx xxxxx -> 6xx xxxxx
      return d.slice(0, 8);
    }

    let lastPhoneDigits = "";

    // Any non-digit the user types or pastes is dropped here, so only digits get in;
    // "+370" and the spaces are added automatically.
    phoneInput.addEventListener("input", function (e) {
      let digits = localDigits(phoneInput.value);

      // Backspace over an automatic "+", space or prefix removes the digit before it
      if (e.inputType === "deleteContentBackward" && digits === lastPhoneDigits) {
        digits = digits.slice(0, -1);
      }

      phoneInput.value = formatPhone(digits);
      lastPhoneDigits = digits;
    });

    /* ---------- Real-time events ---------- */

    FIELDS.forEach(function (f) {
      const input = document.getElementById(f.id);

      input.addEventListener("input", function () {
        touched.add(f.id);
        showFieldState(f.id);
        updateSubmitState();
      });

      input.addEventListener("blur", function () {
        touched.add(f.id);
        showFieldState(f.id);
      });
    });

    /* ---------- Submit ---------- */

    form.addEventListener("submit", function (e) {
      e.preventDefault(); // no page reload

      if (!isFormValid()) {
        FIELDS.forEach(function (f) { touched.add(f.id); showFieldState(f.id); });
        updateSubmitState();
        return;
      }

      // Collect every field into one object
      const formData = {};
      FIELDS.forEach(function (f) {
        const value = document.getElementById(f.id).value.trim();
        formData[f.id] = RATING_IDS.includes(f.id) ? Number(value) : value;
      });

      console.log("Contact form data:", formData);

      // Print the same values below the form ("Label: value")
      resultData.replaceChildren();
      FIELDS.forEach(function (f) {
        const row = document.createElement("p");
        const label = document.createElement("strong");
        label.textContent = f.label + ": ";
        row.append(label, String(formData[f.id]));
        resultData.appendChild(row);
      });

      // Average of the three ratings ("First name Last name: average")
      const average = (formData.rating1 + formData.rating2 + formData.rating3) / 3;
      const rounded = Math.round(average * 100) / 100;
      averageEl.textContent = formData.firstName + " " + formData.lastName + ": " + rounded;
      averageEl.className = "form-average " + (rounded < 4 ? "avg-low" : rounded < 7 ? "avg-mid" : "avg-high");

      resultBox.hidden = false;
    });

    /* ---------- Clear ---------- */

    clearBtn.addEventListener("click", function () {
      form.reset();
      touched.clear();
      lastPhoneDigits = "";

      FIELDS.forEach(function (f) {
        const input = document.getElementById(f.id);
        input.classList.remove("is-invalid", "is-valid");
        input.removeAttribute("aria-invalid");
        document.getElementById(f.id + "-error").textContent = "";
      });

      resultData.replaceChildren();
      averageEl.textContent = "";
      averageEl.className = "form-average";
      resultBox.hidden = true;
      updateSubmitState();
    });

    updateSubmitState();
  }

  document.addEventListener("DOMContentLoaded", initContactForm);
})();
