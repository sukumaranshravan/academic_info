(function () {
  const faqs = window.FAQ_DATA || [];
  let activeCategory = "All";

  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const categoryPills = document.getElementById("categoryPills");
  const faqList = document.getElementById("faqList");
  const resultCount = document.getElementById("resultCount");

  const SYNONYMS = {
    backlog: ["supplementary", "reappearance", "failed", "piecemeal"],
    backlogs: ["supplementary", "reappearance", "failed", "piecemeal"],
    arrear: ["supplementary", "reappearance", "failed", "piecemeal"],
    arrears: ["supplementary", "reappearance", "failed", "piecemeal"],
    fail: ["supplementary", "reappearance", "pass", "minimum"],
    failed: ["supplementary", "reappearance", "pass"],
    pass: ["minimum", "40%", "criteria", "ese", "cia"],
    marks: ["mark", "cia", "ese", "split", "ratio", "pattern", "grace"],
    internal: ["cia", "series", "continuous", "assessment"],
    external: ["ese", "end", "semester", "examination"],
    series: ["internal", "exam", "pattern", "annexure"],
    question: ["pattern", "part", "module", "marks", "annexure"],
    paper: ["pattern", "part", "module", "marks", "annexure"],
    lab: ["practical", "experiment", "workshop", "viva", "record"],
    practical: ["lab", "experiment", "workshop", "viva", "record"],
    viva: ["practical", "experiment", "record", "evaluation"],
    leave: ["attendance", "duty", "menstrual", "condonation", "medical"],
    medical: ["condonation", "attendance", "surgeon", "certificate"],
    fee: ["1500", "condonation", "special", "reappearance"],
    absent: ["rollout", "attendance", "condonation", "15"],
    absence: ["rollout", "attendance", "condonation", "15"],
    dropout: ["rollout", "readmission"],
    discontinue: ["rollout", "readmission", "repeat"],
    change: ["transfer", "institution", "elective", "programme"],
    branch: ["programme", "change", "transfer"],
    college: ["institution", "transfer", "polytechnic"],
    mooc: ["swayam", "working", "professional", "internship"],
    swayam: ["mooc", "working", "professional", "internship"],
    distinction: ["classification", "cgpa", "8.0", "award", "first class"],
    percentage: ["cgpa", "gpa", "9.5", "grade"],
    grade: ["cgpa", "sgpa", "letter", "point", "scale"],
    credit: ["credits", "120", "124", "structure", "course"],
    let: ["lateral", "entry"],
    wp: ["working", "professional"],
    pwd: ["differently", "abled", "relaxation", "5%"],
    ncc: ["grace", "camp", "certificate"],
    nss: ["grace", "volunteer", "camp"],
    sports: ["games", "athletic", "interpoly", "grace", "wellness"],
    arts: ["interpoly", "festival", "grace"],
    complaint: ["grievance", "redressal", "cell"],
    mentor: ["mentoring", "advisor", "support"],
    pac: ["program", "assessment", "committee", "attainment"],
    dac: ["department", "advisory", "committee"],
    digital: ["101", "skill", "enhancement", "online"],
    summer: ["internship", "4-week", "3", "credit"],
    sixth: ["s6", "internship", "pathway", "17", "24"],
    prn: ["permanent", "register", "number"],
    revaluation: ["scrutiny", "review", "manual"]
  };

  const categories = ["All", ...new Set(faqs.map((f) => f.category))];

  function renderPills() {
    categoryPills.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.className = "pill" + (cat === activeCategory ? " active" : "");
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderPills();
        renderFaqs();
      });
      categoryPills.appendChild(btn);
    });
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlight(text, query) {
    if (!query) return text;
    const re = new RegExp(`(${escapeRegExp(query)})`, "gi");
    return text.replace(re, "<mark>$1</mark>");
  }

  function renderFaqs() {
    const q = searchInput.value.trim();
    const qLower = q.toLowerCase();

    const filtered = faqs.filter((item) => {
      const catOk = activeCategory === "All" || item.category === activeCategory;
      if (!catOk) return false;
      if (!qLower) return true;
      return (
        item.q.toLowerCase().includes(qLower) ||
        item.a.toLowerCase().includes(qLower) ||
        item.clause.toLowerCase().includes(qLower) ||
        item.category.toLowerCase().includes(qLower)
      );
    });

    resultCount.textContent = `Showing ${filtered.length} of ${faqs.length} FAQs`;
    faqList.innerHTML = "";

    if (filtered.length === 0) {
      faqList.innerHTML = `<div class="card muted">No matching rules found. Try a broader keyword or use the Ask a Query box below.</div>`;
      return;
    }

    filtered.forEach((item) => {
      const div = document.createElement("div");
      div.className = "faq-item";
      div.innerHTML = `
        <button class="faq-q" aria-expanded="false">
          <span>${highlight(item.q, q)}</span>
          <span class="faq-meta">
            <span class="clause-tag">${highlight(item.clause, q)}</span>
            <span class="arrow">▼</span>
          </span>
        </button>
        <div class="faq-a">
          <p>${highlight(item.a, q)}</p>
        </div>
      `;
      const btn = div.querySelector(".faq-q");
      btn.addEventListener("click", () => {
        const isOpen = div.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
      faqList.appendChild(div);
    });
  }

  searchInput.addEventListener("input", renderFaqs);
  clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    activeCategory = "All";
    renderPills();
    renderFaqs();
  });

  // 1. Attendance Calculator
  document.getElementById("btnCalcAtt").addEventListener("click", () => {
    const raw = parseFloat(document.getElementById("attPct").value);
    const out = document.getElementById("attResult");
    if (isNaN(raw) || raw < 0 || raw > 100) {
      out.className = "calc-result show warn";
      out.textContent = "Please enter a valid attendance percentage between 0 and 100.";
      return;
    }
    const menstrual = document.getElementById("chkMenstrual").checked ? 2 : 0;
    const pwd = document.getElementById("chkPwd").checked ? 5 : 0;
    const eff = Math.min(100, raw + menstrual + pwd);

    let ciaMarks = 0;
    if (eff >= 90) ciaMarks = 5;
    else if (eff >= 80) ciaMarks = 4;
    else if (eff >= 75) ciaMarks = 3;
    else if (eff >= 70) ciaMarks = 2;
    else if (eff >= 60) ciaMarks = 1;

    let status = "";
    let cls = "ok";
    if (eff >= 75) {
      status = `Eligible for ESE directly.`;
    } else if (eff >= 60) {
      cls = "warn";
      status = `Condonation required (60%–<75%). Medical certificate from Asst. Surgeon or above needed. (1st: Principal, 2nd: RDTE/DTE, 3rd: DTE).`;
    } else if (eff >= 50) {
      cls = "warn";
      status = `Special Condonation required (50%–<60%, allowed once in the entire programme, ₹1,500 fee, Academic Council recommendation required).`;
    } else {
      cls = "bad";
      status = `Not eligible to appear for ESE (<50%). Must repeat the semester.`;
    }

    out.className = `calc-result show ${cls}`;
    out.innerHTML = `<strong>Effective Attendance:</strong> ${eff.toFixed(1)}%<br><strong>CIA Attendance Marks:</strong> ${ciaMarks} / 5<br>${status}`;
  });

  // 2. Self-Study Hours & Credits Calculator
  document.getElementById("btnCalcSS").addEventListener("click", () => {
    const L = Math.max(0, parseFloat(document.getElementById("hrsL").value) || 0);
    const T = Math.max(0, parseFloat(document.getElementById("hrsT").value) || 0);
    const P = Math.max(0, parseFloat(document.getElementById("hrsP").value) || 0);
    const R = Math.max(0, parseFloat(document.getElementById("hrsR").value) || 0);

    const credits = L + T + P * 0.5 + R * 0.5;
    const ss = 1.5 * L + 1 * T + 0.5 * P + 0.5 * R;

    const out = document.getElementById("ssResult");
    out.className = "calc-result show ok";
    out.innerHTML = `<strong>Estimated Credits:</strong> ${credits.toFixed(1)}<br><strong>Self-Study Hours/week:</strong> ${ss.toFixed(1)} hrs`;
  });

  // 3. CGPA & Classification Calculator
  document.getElementById("btnCalcCgpa").addEventListener("click", () => {
    const cgpa = parseFloat(document.getElementById("cgpaInput").value);
    const scheme = document.getElementById("schemeSelect").value;
    const sems = parseInt(document.getElementById("semsTaken").value, 10) || 6;
    const out = document.getElementById("cgpaResult");

    if (isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
      out.className = "calc-result show warn";
      out.textContent = "Please enter a valid CGPA between 0 and 10.";
      return;
    }

    const pct = (cgpa * 9.5).toFixed(2);
    const distLimit = scheme === "full" ? 6 : scheme === "part" ? 7 : 4;
    const firstLimit = scheme === "full" ? 8 : scheme === "part" ? 9 : 6;

    let label = "Second Class";
    let cls = "warn";
    if (cgpa >= 8.0 && sems <= distLimit) {
      label = "First Class with Distinction";
      cls = "ok";
    } else if (cgpa >= 6.5 && sems <= firstLimit) {
      label = "First Class";
      cls = "ok";
    }

    out.className = `calc-result show ${cls}`;
    out.innerHTML = `<strong>Equivalent Percentage:</strong> ${pct}% (CGPA × 9.5)<br><strong>Classification:</strong> ${label}`;
  });

  // Ask a Query Smart Assistant with Exact Phrase Boost & Synonym Matching
  const queryInput = document.getElementById("queryInput");
  const queryOutput = document.getElementById("queryOutput");

  function runQuery(text) {
    const rawPhrase = text.toLowerCase().trim();
    const cleaned = rawPhrase.replace(/[^a-z0-9\s]/g, " ");
    const stop = new Set([
      "what", "is", "the", "are", "for", "can", "when", "how", "and", "with",
      "does", "from", "that", "this", "will", "about", "many", "much", "get",
      "give", "tell", "who", "where", "why", "explain", "need", "should", "must"
    ]);
    const allowShort = new Set(["s1", "s2", "s3", "s4", "s5", "s6", "wp", "ss"]);
    const baseTokens = cleaned
      .split(/\s+/)
      .filter((t) => (t.length >= 3 || allowShort.has(t)) && !stop.has(t));

    if (baseTokens.length === 0) {
      queryOutput.innerHTML = `<div class="muted">Please type a specific keyword or question (e.g., Digital 101 registration, attendance, grace marks, backlog, practical exam pattern).</div>`;
      return;
    }

    const expanded = [];
    baseTokens.forEach((tok) => {
      expanded.push({ word: tok, weight: 1.0, exact: true });
      if (SYNONYMS[tok]) {
        SYNONYMS[tok].forEach((syn) => expanded.push({ word: syn, weight: 0.6, exact: false }));
      }
    });

    const scored = faqs
      .map((item) => {
        const qText = item.q.toLowerCase();
        const aText = item.a.toLowerCase();
        const cText = `${item.category} ${item.clause}`.toLowerCase();
        const hay = `${qText} ${aText} ${cText}`;
        let score = 0;

        // Strong boost for exact phrase match in question or answer
        if (rawPhrase.length >= 5) {
          if (qText.includes(rawPhrase)) score += 12;
          else if (aText.includes(rawPhrase)) score += 6;
        }

        // Token & synonym scoring
        expanded.forEach(({ word, weight, exact }) => {
          if (hay.includes(word)) {
            if (qText.includes(word)) score += (exact ? 4 : 2.5) * weight;
            else if (cText.includes(word)) score += 2.5 * weight;
            else score += 1 * weight;
          }
        });

        // Coverage bonus: reward entries matching ALL base query words
        const matchedAll = baseTokens.every((tok) => hay.includes(tok));
        if (matchedAll && baseTokens.length > 1) score += 5;

        return { item, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (scored.length === 0) {
      queryOutput.innerHTML = `
        <div class="query-hit">
          <h4>No direct match found</h4>
          <p>For specific clarifications not covered here, please contact SITTTR Kalamassery at <strong>0484-2542355</strong> or <a href="mailto:sitttr@gmail.com">sitttr@gmail.com</a>.</p>
        </div>`;
      return;
    }

    queryOutput.innerHTML = scored
      .map(
        ({ item }) => `
        <div class="query-hit">
          <h4>${item.q} <span class="clause-tag">${item.clause}</span></h4>
          <p>${item.a}</p>
        </div>`
      )
      .join("");
  }

  document.getElementById("btnAsk").addEventListener("click", () => runQuery(queryInput.value));
  queryInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runQuery(queryInput.value);
  });

  document.querySelectorAll("#suggestionChips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      queryInput.value = chip.textContent;
      runQuery(chip.textContent);
    });
  });

  renderPills();
  renderFaqs();
})();
