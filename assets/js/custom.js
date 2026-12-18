/**
 * custom.js - Yash Parashar CV site
 * LW11: contact form (data handling, validation, phone formatting, clearing)
 * LW12: interactive skill progress module (board, XP, level, rank, stats, Local Storage)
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

  /*--------------------------------------------------------------
  # LW12 - Skill progress module
  --------------------------------------------------------------*/

  const STATUSES = ["Planned", "In Progress", "Completed"];
  const STORAGE_KEY = "yp-cv-skill-statuses";

  // Same 8 skills as in LW10 (20-80 XP each, 385 XP in total)
  const INITIAL_SKILLS = [
    { id: "docker", name: "Docker", status: "Planned", xp: 35 },
    { id: "typescript", name: "TypeScript", status: "Planned", xp: 55 },
    { id: "react", name: "React", status: "In Progress", xp: 70 },
    { id: "nodejs", name: "Node.js", status: "In Progress", xp: 50 },
    { id: "sql", name: "SQL & PostgreSQL", status: "In Progress", xp: 45 },
    { id: "html-css", name: "HTML & CSS", status: "Completed", xp: 40 },
    { id: "javascript", name: "JavaScript", status: "Completed", xp: 60 },
    { id: "git", name: "Git & GitHub", status: "Completed", xp: 30 }
  ];

  // Level and rank table: a level starts at minXp
  const LEVELS = [
    { level: 1, rank: "Beginner", minXp: 0 },
    { level: 2, rank: "Trainee", minXp: 50 },
    { level: 3, rank: "Specialist", minXp: 150 },
    { level: 4, rank: "Professional", minXp: 300 }
  ];

  // Board column for each status
  const COLUMNS = {
    "Planned": { list: "pm-col-planned", count: "pm-count-planned", css: "status-planned" },
    "In Progress": { list: "pm-col-progress", count: "pm-count-progress", css: "status-progress" },
    "Completed": { list: "pm-col-completed", count: "pm-count-completed", css: "status-completed" }
  };

  let skills = [];

  /* ---------- Local Storage ---------- */

  // Saved data are only the statuses: { skillId: "Completed", ... }
  function saveSkills() {
    const statuses = {};
    skills.forEach(function (s) { statuses[s.id] = s.status; });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
    } catch (e) {
      console.warn("Could not save skill progress:", e);
    }
  }

  // Start from the initial skills; apply saved statuses when there are any
  function loadSkills() {
    const list = INITIAL_SKILLS.map(function (s) { return Object.assign({}, s); });
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      saved = null; // unreadable data: fall back to the initial states
    }
    if (saved && typeof saved === "object") {
      list.forEach(function (s) {
        if (STATUSES.includes(saved[s.id])) s.status = saved[s.id];
      });
    }
    return list;
  }

  /* ---------- Calculations ---------- */

  // Only completed skills count towards XP
  function calculateTotalXp(list) {
    return list
      .filter(function (s) { return s.status === "Completed"; })
      .reduce(function (sum, s) { return sum + s.xp; }, 0);
  }

  function getLevelInfo(xp) {
    let current = LEVELS[0];
    LEVELS.forEach(function (l) { if (xp >= l.minXp) current = l; });
    const next = LEVELS.find(function (l) { return l.level === current.level + 1; }) || null;

    // Progress from the start of this level to the next level; full bar at the top level
    const percent = next
      ? Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)
      : 100;

    return {
      level: current.level,
      rank: current.rank,
      next: next,
      percent: percent,
      xpToNext: next ? next.minXp - xp : 0
    };
  }

  function calculateStats(list) {
    const total = list.length;
    const completed = list.filter(function (s) { return s.status === "Completed"; }).length;
    const percent = total ? Math.round((completed / total) * 1000) / 10 : 0; // one decimal
    return { total: total, completed: completed, percent: percent };
  }

  /* ---------- Rendering ---------- */

  function createSkillCard(skill) {
    const card = document.createElement("article");
    card.className = "pm-card " + COLUMNS[skill.status].css;
    card.dataset.id = skill.id;

    const name = document.createElement("h4");
    name.className = "pm-card-name";
    name.textContent = skill.name;

    const meta = document.createElement("div");
    meta.className = "pm-card-meta";

    const badge = document.createElement("span");
    badge.className = "pm-badge";
    badge.textContent = skill.status;

    const xp = document.createElement("span");
    xp.className = "pm-xp";
    xp.textContent = skill.xp + " XP";

    meta.append(badge, xp);

    // Status picker: any of the three statuses
    const select = document.createElement("select");
    select.className = "pm-status-select";
    select.setAttribute("aria-label", "Status of " + skill.name);
    STATUSES.forEach(function (status) {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      option.selected = status === skill.status;
      select.appendChild(option);
    });
    select.addEventListener("change", function () {
      changeSkillStatus(skill.id, select.value);
    });

    card.append(name, meta, select);
    return card;
  }

  function renderBoard() {
    STATUSES.forEach(function (status) {
      const column = document.getElementById(COLUMNS[status].list);
      const inColumn = skills.filter(function (s) { return s.status === status; });

      column.replaceChildren();
      inColumn.forEach(function (s) { column.appendChild(createSkillCard(s)); });

      if (inColumn.length === 0) {
        const empty = document.createElement("p");
        empty.className = "pm-empty";
        empty.textContent = "No skills here yet.";
        column.appendChild(empty);
      }

      document.getElementById(COLUMNS[status].count).textContent = inColumn.length;
    });
  }

  function updateLevelPanel(xp, info) {
    document.getElementById("pm-total-xp").textContent = xp;
    document.getElementById("pm-level").textContent = info.level;
    document.getElementById("pm-rank").textContent = info.rank;

    document.querySelectorAll(".pm-rank-step").forEach(function (step) {
      step.classList.toggle("is-current", Number(step.dataset.level) === info.level);
    });
  }

  function updateProgressBar(info) {
    const bar = document.getElementById("pm-xp-bar");
    document.getElementById("pm-xp-fill").style.width = info.percent + "%";
    bar.setAttribute("aria-valuenow", info.percent);

    if (info.next) {
      document.getElementById("pm-xp-progress").textContent = info.percent + "% to Level " + info.next.level;
      document.getElementById("pm-xp-remaining").textContent = info.xpToNext + " XP to go";
    } else {
      document.getElementById("pm-xp-progress").textContent = "100% - maximum level reached";
      document.getElementById("pm-xp-remaining").textContent = "Professional";
    }
  }

  function updateStats(stats) {
    document.getElementById("pm-stat-total").textContent = stats.total;
    document.getElementById("pm-stat-completed").textContent = stats.completed;
    document.getElementById("pm-stat-percent").textContent = stats.percent + "%";
  }

  // Recalculate and redraw everything that depends on the skill statuses
  function updateModule() {
    const xp = calculateTotalXp(skills);
    const info = getLevelInfo(xp);

    renderBoard();
    updateLevelPanel(xp, info);
    updateProgressBar(info);
    updateStats(calculateStats(skills));
  }

  function changeSkillStatus(id, newStatus) {
    const skill = skills.find(function (s) { return s.id === id; });
    if (!skill || !STATUSES.includes(newStatus) || skill.status === newStatus) return;

    skill.status = newStatus;
    saveSkills();
    updateModule();

    // Keep keyboard focus on the moved card's status picker
    const moved = document.querySelector('.pm-card[data-id="' + id + '"] .pm-status-select');
    if (moved) moved.focus();
  }

  function initSkillModule() {
    if (!document.getElementById("pm-col-planned")) return; // only on progress.html

    skills = loadSkills();
    updateModule();

    const resetBtn = document.getElementById("pm-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* storage unavailable */ }
        skills = loadSkills();
        updateModule();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initContactForm();
    initSkillModule();
  });
})();
