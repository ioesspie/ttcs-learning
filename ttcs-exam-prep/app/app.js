(function () {
  "use strict";

  const STORAGE_KEY = "ttcs_exam_prep_state_v1";

  const ALL_LESSONS = [
    ...(window.TTCS_LESSONS_1_2 || []),
    ...(window.TTCS_LESSONS_3_4 || []),
    ...(window.TTCS_LESSONS_5_6 || []),
    ...(window.TTCS_LESSONS_7_8 || []),
    ...(window.TTCS_LESSONS_9_10 || []),
    ...(window.TTCS_LESSONS_11_12 || [])
  ];
  const LESSON_BY_ID = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l]));

  const ALL_CORE_QUESTIONS = [
    ...(window.TTCS_QUESTIONS_1_5 || []),
    ...(window.TTCS_QUESTIONS_6_10 || []),
    ...(window.TTCS_QUESTIONS_11_12 || []),
    ...(window.TTCS_QUESTIONS_EXTRA || [])
  ];
  const BONUS_QUESTIONS = window.TTCS_MOCK_BONUS_QUESTIONS || [];
  const ALL_QUESTIONS = [...ALL_CORE_QUESTIONS, ...BONUS_QUESTIONS];
  const QUESTION_BY_ID = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, q]));
  const MODULES = window.TTCS_MODULES || [];
  const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));
  const ALL_CONCEPTS = window.TTCS_CONCEPTS || [];
  const CONCEPT_BY_ID = Object.fromEntries(ALL_CONCEPTS.map((c) => [c.id, c]));

  // ---------------- State Persistence ----------------
  function defaultState() {
    return {
      questionStats: {},    // id -> { attempts, correctCount, streak, lastSeen, nextReviewAt }
      checklist: {},        // itemId -> boolean
      completedLessons: {}, // lessonId -> boolean
      sanityMastered: {},   // "M1-L1-0" -> boolean
      lastLessonId: (ALL_LESSONS[0] && ALL_LESSONS[0].id) || "M1-L1",
      sessions: [],         // { date, mode, score, total, pct }
      mockHistory: []       // { examId, title, date, score, total, pct, grade10, failedConcepts }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        questionStats: parsed.questionStats || {},
        checklist: parsed.checklist || {},
        completedLessons: parsed.completedLessons || {},
        sanityMastered: parsed.sanityMastered || {},
        lastLessonId: parsed.lastLessonId && LESSON_BY_ID[parsed.lastLessonId]
          ? parsed.lastLessonId
          : (ALL_LESSONS[0] && ALL_LESSONS[0].id) || "M1-L1",
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : []
      };
    } catch (_err) {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const el = document.getElementById("storage-status");
      if (el) el.textContent = "Saved locally at " + new Date().toLocaleTimeString();
    } catch (_err) {
      // Ignore quota errors cleanly
    }
  }

  // ---------------- Formatting & Grading Helpers ----------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRichText(raw) {
    const text = String(raw || "");
    const parts = text.split(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g);
    let html = "";
    for (let i = 0; i < parts.length; i += 3) {
      const prose = parts[i] || "";
      const escapedProse = escapeHtml(prose)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\n/g, "<br>");
      html += escapedProse;
      if (i + 2 < parts.length) {
        const codeBody = escapeHtml(parts[i + 2].replace(/\n$/, ""));
        html += `<pre class="code-block">${codeBody}</pre>`;
      }
    }
    return html;
  }

  function normalizeShort(val) {
    return String(val || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/\s*,\s*/g, ",");
  }

  function gradeQuestion(q, userAnswer) {
    if (userAnswer === null || userAnswer === undefined || userAnswer === "") {
      return { answered: false, isCorrect: false };
    }
    if (q.type === "mcq") {
      return { answered: true, isCorrect: Number(userAnswer) === q.correctIndex };
    }
    if (q.type === "tf") {
      return { answered: true, isCorrect: Boolean(userAnswer) === q.correctBool };
    }
    if (q.type === "short") {
      const norm = normalizeShort(userAnswer);
      const ok = (q.acceptedAnswers || []).some((ans) => normalizeShort(ans) === norm);
      return { answered: true, isCorrect: ok };
    }
    return { answered: false, isCorrect: false };
  }

  // Leitner spaced-repetition update
  function recordAttempt(q, isCorrect) {
    const now = Date.now();
    const prev = state.questionStats[q.id] || {
      attempts: 0,
      correctCount: 0,
      streak: 0,
      lastSeen: 0,
      nextReviewAt: 0
    };
    const nextStreak = isCorrect ? prev.streak + 1 : 0;
    const intervalsMs = [
      10 * 60 * 1000,      // streak 0 (wrong): 10 minutes
      4 * 3600 * 1000,     // streak 1: 4 hours
      24 * 3600 * 1000,    // streak 2: 1 day
      3 * 24 * 3600 * 1000 // streak 3+: 3 days
    ];
    const interval = intervalsMs[Math.min(nextStreak, intervalsMs.length - 1)];
    state.questionStats[q.id] = {
      attempts: prev.attempts + 1,
      correctCount: prev.correctCount + (isCorrect ? 1 : 0),
      streak: nextStreak,
      lastSeen: now,
      nextReviewAt: now + interval
    };
    saveState();
  }

  function renderEvaluationHtml(q, userAnswer, isCorrect) {
    const cls = isCorrect ? "correct" : "incorrect";
    const statusLabel = isCorrect ? "Correct!" : "Incorrect";
    const mod = MODULE_BY_ID[q.moduleId];
    let correctDisplay = "";
    let wrongBreakdown = "";

    if (q.type === "mcq") {
      correctDisplay = `Option ${String.fromCharCode(65 + q.correctIndex)}: ${formatRichText(q.options[q.correctIndex])}`;
      const items = q.options
        .map((opt, idx) => {
          if (idx === q.correctIndex) return "";
          const reason = (q.wrongReasons && q.wrongReasons[String(idx)]) || "Incorrect option.";
          const userMark = Number(userAnswer) === idx ? " <strong>(Your choice)</strong>" : "";
          return `<li><strong>Option ${String.fromCharCode(65 + idx)}${userMark}:</strong> ${formatRichText(reason)}</li>`;
        })
        .filter(Boolean)
        .join("");
      wrongBreakdown = `<div><strong>Why other options are wrong:</strong><ul class="distractor-list">${items}</ul></div>`;
    } else if (q.type === "tf") {
      correctDisplay = q.correctBool ? "True" : "False";
    } else {
      correctDisplay = formatRichText(q.modelAnswer || (q.acceptedAnswers || [])[0] || "");
    }

    return `
      <div class="eval-box ${cls}">
        <div class="eval-title">${statusLabel} &mdash; Concept: ${escapeHtml(q.concept)}</div>
        <div><strong>Correct Answer:</strong> ${correctDisplay}</div>
        <div class="small-mt"><strong>Full Solution / Explanation:</strong><br>${formatRichText(q.explanation)}</div>
        ${wrongBreakdown}
        <div class="small-mt"><strong>Source:</strong> ${escapeHtml(mod ? mod.code : "")} (${escapeHtml(q.lectureRef)})</div>
        <div class="small-mt"><strong>What to Revise:</strong> ${escapeHtml(q.revisionTip)}</div>
      </div>
    `;
  }

  // ---------------- Navigation ----------------
  const navButtons = document.querySelectorAll(".nav-btn");
  const views = document.querySelectorAll(".view");

  function formatParagraphs(raw) {
    const text = String(raw || "");
    const parts = text.split(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g);
    let html = "";
    for (let i = 0; i < parts.length; i += 3) {
      const prose = (parts[i] || "").trim();
      if (prose) {
        const blocks = prose.split(/\n{2,}/);
        blocks.forEach((blk) => {
          const inline = escapeHtml(blk)
            .replace(/`([^`]+)`/g, "<code>$1</code>")
            .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
            .replace(/\n/g, "<br>");
          html += `<p>${inline}</p>`;
        });
      }
      if (i + 2 < parts.length) {
        const codeBody = escapeHtml(parts[i + 2].replace(/\n$/, ""));
        html += `<pre class="code-block">${codeBody}</pre>`;
      }
    }
    return html;
  }

  function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Build sorted alias lookup for automatic HTML-safe concept hyperlinking
  const CONCEPT_ALIAS_MAP = new Map();
  const CONCEPT_ALIAS_LIST = [];
  ALL_CONCEPTS.forEach((c) => {
    const csSet = new Set(c.caseSensitiveAliases || []);
    const candidates = [...(c.aliases || [])];
    candidates.forEach((alias) => {
      if (!alias || alias.length < 2) return;
      const key = alias.toLowerCase();
      if (!CONCEPT_ALIAS_MAP.has(key)) {
        const entry = {
          alias,
          concept: c,
          caseSensitive: csSet.has(alias)
        };
        CONCEPT_ALIAS_MAP.set(key, entry);
        CONCEPT_ALIAS_LIST.push(entry);
      }
    });
  });
  CONCEPT_ALIAS_LIST.sort((a, b) => b.alias.length - a.alias.length);
  const CONCEPT_MASTER_RE = CONCEPT_ALIAS_LIST.length
    ? new RegExp(
        "(" + CONCEPT_ALIAS_LIST.map((e) => escapeRegExp(escapeHtml(e.alias))).join("|") + ")",
        "gi"
      )
    : null;

  function linkConceptsInHtml(rawHtml, usedTracker) {
    let html = String(rawHtml || "");
    const seenInBlock = new Set();

    // 1. Resolve explicit [[conceptId|Label]] or [[conceptId]] tags first
    html = html.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/gi, (full, cid, label) => {
      const c = CONCEPT_BY_ID[cid];
      if (!c) return label || full;
      seenInBlock.add(c.id);
      if (usedTracker) usedTracker.add(c.id);
      const text = label || escapeHtml(c.term);
      return `<button type="button" class="concept-link" data-concept-id="${escapeHtml(c.id)}" title="${escapeHtml(c.shortSummary)}">${text}</button>`;
    });

    if (!CONCEPT_MASTER_RE) return html;

    // 2. Auto-link text segments outside HTML tags and outside <code>, <pre>, <a>, <button>
    const segments = html.split(/(<[^>]+>)/g);
    const skipDepth = { code: 0, pre: 0, a: 0, button: 0 };

    return segments
      .map((seg) => {
        if (seg.startsWith("<") && seg.endsWith(">")) {
          const m = seg.match(/^<\s*(\/?)\s*([a-z0-9]+)/i);
          if (m) {
            const closing = Boolean(m[1]);
            const tag = m[2].toLowerCase();
            if (Object.prototype.hasOwnProperty.call(skipDepth, tag)) {
              if (closing) skipDepth[tag] = Math.max(0, skipDepth[tag] - 1);
              else if (!/\/>\s*$/.test(seg)) skipDepth[tag]++;
            }
          }
          return seg;
        }
        if (skipDepth.code > 0 || skipDepth.pre > 0 || skipDepth.a > 0 || skipDepth.button > 0) {
          return seg;
        }
        return seg.replace(CONCEPT_MASTER_RE, (match, _g1, offset, fullStr) => {
          const entry = CONCEPT_ALIAS_MAP.get(match.toLowerCase());
          if (!entry) return match;
          if (entry.caseSensitive && match !== escapeHtml(entry.alias)) return match;
          if (seenInBlock.has(entry.concept.id)) return match;

          const beforeChar = offset > 0 ? fullStr[offset - 1] : "";
          const afterChar = offset + match.length < fullStr.length ? fullStr[offset + match.length] : "";
          if (/^[A-Za-z0-9_]/.test(match) && /[A-Za-z0-9_/-]/.test(beforeChar)) return match;
          if (/[A-Za-z0-9_]$/.test(match) && /[A-Za-z0-9_]/.test(afterChar)) return match;

          seenInBlock.add(entry.concept.id);
          if (usedTracker) usedTracker.add(entry.concept.id);
          return `<button type="button" class="concept-link" data-concept-id="${escapeHtml(entry.concept.id)}" title="${escapeHtml(entry.concept.shortSummary)}">${match}</button>`;
        });
      })
      .join("");
  }

  function switchView(viewName) {
    if (typeof window.TTCS_WIDGET_CLEANUP === "function") {
      window.TTCS_WIDGET_CLEANUP();
    }
    navButtons.forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
    views.forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
    if (viewName === "dashboard") renderDashboard();
    if (viewName === "learn") renderLearnView();
    if (viewName === "checklist") renderChecklist();
    if (viewName === "errata") renderErrata();
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // ---------------- Dashboard ----------------
  function renderDashboard() {
    const now = Date.now();
    const totalPool = ALL_QUESTIONS.length;
    let attemptedCount = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;
    let dueCount = 0;

    Object.values(state.questionStats).forEach((st) => {
      if (st.attempts > 0) {
        attemptedCount++;
        totalAttempts += st.attempts;
        totalCorrect += st.correctCount;
        if (st.nextReviewAt <= now) dueCount++;
      }
    });

    const overallAcc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

    // Checklist stats
    let totalChecklist = 0;
    let doneChecklist = 0;
    MODULES.forEach((m) => {
      m.checklist.forEach((item) => {
        totalChecklist++;
        if (state.checklist[item.id]) doneChecklist++;
      });
    });
    const checklistPct = totalChecklist > 0 ? Math.round((doneChecklist / totalChecklist) * 100) : 0;

    // Weighted readiness: 60% mastery across modules + 20% coverage + 20% checklist
    const moduleScores = MODULES.map((m) => {
      const qs = ALL_CORE_QUESTIONS.filter((q) => q.moduleId === m.id);
      let mSeen = 0;
      let mMastered = 0;
      let mAtt = 0;
      let mCor = 0;
      qs.forEach((q) => {
        const st = state.questionStats[q.id];
        if (st && st.attempts > 0) {
          mSeen++;
          mAtt += st.attempts;
          mCor += st.correctCount;
          if (st.streak >= 1 && st.correctCount / st.attempts >= 0.6) mMastered++;
        }
      });
      const pct = qs.length > 0 ? Math.round((mMastered / qs.length) * 100) : 0;
      const acc = mAtt > 0 ? Math.round((mCor / mAtt) * 100) : null;
      return { mod: m, seen: mSeen, total: qs.length, mastered: mMastered, pct, acc };
    });

    const avgMastery = moduleScores.reduce((s, x) => s + x.pct, 0) / Math.max(1, moduleScores.length);
    const coveragePct = (attemptedCount / Math.max(1, totalPool)) * 100;
    const readiness = Math.round(0.6 * avgMastery + 0.2 * coveragePct + 0.2 * checklistPct);
    const estGrade = attemptedCount > 0 ? (1 + 9 * (readiness / 100)).toFixed(2) : "--";

    // Lesson progress & Continue card
    const totalLessons = ALL_LESSONS.length;
    const doneLessons = ALL_LESSONS.filter((l) => state.completedLessons[l.id]).length;
    const lessonsPct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
    const nextLesson = ALL_LESSONS.find((l) => !state.completedLessons[l.id]) || LESSON_BY_ID[state.lastLessonId] || ALL_LESSONS[0];
    if (nextLesson) {
      const nMod = MODULE_BY_ID[nextLesson.moduleId];
      document.getElementById("continue-title").textContent =
        doneLessons === totalLessons
          ? `All ${totalLessons} Lessons Complete! Review: ${nextLesson.id}`
          : `Next Up: ${nMod ? nMod.code : ""} Lesson ${nextLesson.lessonNumber} — ${nextLesson.title}`;
      document.getElementById("continue-sub").textContent =
        `${doneLessons} of ${totalLessons} lessons completed (${lessonsPct}%) • ~${nextLesson.readMinutes} min read • ${nextLesson.lectureRefs}`;
      document.getElementById("continue-progress-fill").style.width = `${lessonsPct}%`;
    }
    document.getElementById("kpi-lessons").textContent = `${doneLessons} / ${totalLessons}`;
    document.getElementById("kpi-lessons-sub").textContent = `${lessonsPct}% of Learning Path`;

    document.getElementById("kpi-readiness").textContent = `${readiness}%`;
    document.getElementById("kpi-grade").textContent = `Est. Grade: ${estGrade} / 10`;
    document.getElementById("kpi-attempted").textContent = `${attemptedCount} / ${totalPool}`;
    document.getElementById("kpi-accuracy").textContent = overallAcc !== null ? `Overall Accuracy: ${overallAcc}%` : "Overall Accuracy: --%";
    document.getElementById("kpi-checklist").textContent = `${checklistPct}%`;
    document.getElementById("kpi-checklist-sub").textContent = `${doneChecklist} / ${totalChecklist} items mastered`;
    document.getElementById("kpi-due").textContent = `${dueCount}`;

    // Module mastery bars
    const masteryContainer = document.getElementById("module-mastery-list");
    masteryContainer.innerHTML = moduleScores
      .map(
        (x) => `
      <div class="mastery-row">
        <div class="mastery-meta">
          <span><strong>${escapeHtml(x.mod.code)}:</strong> ${escapeHtml(x.mod.title)}${x.mod.isBonus ? ' <span class="badge-bonus">Bonus</span>' : ""}</span>
          <span class="muted">${x.mastered}/${x.total} mastered (${x.acc !== null ? x.acc + "% acc" : "unstarted"})</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${x.pct}%"></div>
        </div>
      </div>`
      )
      .join("");

    // Difficulty breakdown
    const diffContainer = document.getElementById("difficulty-breakdown");
    diffContainer.innerHTML = ["fundamental", "intermediate", "advanced"]
      .map((d) => {
        const qs = ALL_QUESTIONS.filter((q) => q.difficulty === d);
        let att = 0;
        let cor = 0;
        qs.forEach((q) => {
          const st = state.questionStats[q.id];
          if (st) {
            att += st.attempts;
            cor += st.correctCount;
          }
        });
        const acc = att > 0 ? `${Math.round((cor / att) * 100)}%` : "--";
        return `
          <div class="diff-box">
            <span class="muted">${d[0].toUpperCase() + d.slice(1)}</span>
            <strong>${acc}</strong>
            <span class="muted">${att} tries</span>
          </div>`;
      })
      .join("");

    // History trend
    const historyEl = document.getElementById("history-trend");
    const combined = [
      ...state.mockHistory.map((m) => ({
        label: `[MOCK] ${m.title}`,
        date: m.date,
        score: `${m.score}/${m.total} (${m.pct}%, Grade ${m.grade10})`
      })),
      ...state.sessions.map((s) => ({
        label: `[DRILL] ${s.mode}`,
        date: s.date,
        score: `${s.score}/${s.total} (${s.pct}%)`
      }))
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);

    historyEl.innerHTML =
      combined.length === 0
        ? `<div class="muted">No completed drills or mock exams yet.</div>`
        : combined
            .map(
              (h) => `
          <div class="list-item">
            <span>${escapeHtml(h.label)}</span>
            <strong>${escapeHtml(h.score)}</strong>
          </div>`
            )
            .join("");

    // Weakness radar
    const weakList = ALL_QUESTIONS.map((q) => {
      const st = state.questionStats[q.id];
      if (!st || st.attempts === 0) return null;
      const acc = st.correctCount / st.attempts;
      const misses = st.attempts - st.correctCount;
      const overdue = st.nextReviewAt <= now ? 1 : 0;
      const riskScore = misses * 3 + (1 - acc) * 4 + overdue * 2 - st.streak;
      if (misses === 0 && acc >= 0.8 && overdue === 0) return null;
      return { q, st, acc, misses, riskScore };
    })
      .filter(Boolean)
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 8);

    const weakEl = document.getElementById("weakness-list");
    weakEl.innerHTML =
      weakList.length === 0
        ? `<div class="muted">No weak concepts detected yet. Complete a Topic Practice or Mock Exam to populate your Weakness Radar.</div>`
        : weakList
            .map((w) => {
              const mod = MODULE_BY_ID[w.q.moduleId];
              return `
            <div class="list-item">
              <div>
                <strong>${escapeHtml(mod ? mod.code : "")} &bull; ${escapeHtml(w.q.concept)}</strong>
                <div class="muted">${escapeHtml(w.q.lectureRef)}</div>
              </div>
              <span class="badge badge-err">${Math.round(w.acc * 100)}% (${w.misses} miss)</span>
            </div>`;
            })
            .join("");
  }

  // Export / Import / Reset
  document.getElementById("btn-export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ttcs-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("input-import").addEventListener("change", (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object") throw new Error("Invalid file");
        state = {
          questionStats: parsed.questionStats || {},
          checklist: parsed.checklist || {},
          completedLessons: parsed.completedLessons || {},
          sanityMastered: parsed.sanityMastered || {},
          lastLessonId: parsed.lastLessonId && LESSON_BY_ID[parsed.lastLessonId]
            ? parsed.lastLessonId
            : (ALL_LESSONS[0] && ALL_LESSONS[0].id) || "M1-L1",
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
          mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : []
        };
        saveState();
        renderDashboard();
        alert("Progress imported successfully.");
      } catch (_e) {
        alert("Could not parse the selected JSON progress file.");
      }
    };
    reader.readAsText(file);
    ev.target.value = "";
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    if (!confirm("Reset all TTCS question stats, mock exam history, and syllabus checklist?")) return;
    state = defaultState();
    saveState();
    renderDashboard();
  });

  // ---------------- Topic Practice ----------------
  let selectedModules = new Set(MODULES.map((m) => m.id));
  const chipsEl = document.getElementById("practice-module-chips");
  const filterDiffEl = document.getElementById("filter-difficulty");
  const filterTypeEl = document.getElementById("filter-type");
  const filterModeEl = document.getElementById("filter-mode");
  const filterCountEl = document.getElementById("filter-count");
  const matchCountEl = document.getElementById("practice-match-count");

  function renderModuleChips() {
    chipsEl.innerHTML = MODULES.map((m) => {
      const sel = selectedModules.has(m.id);
      return `
        <button type="button" class="mod-chip ${sel ? "selected" : ""}" data-mod-id="${m.id}">
          <span>${sel ? "☑" : "☐"}</span>
          <span><strong>${escapeHtml(m.code)}:</strong> ${escapeHtml(m.title)}${m.isBonus ? ' <span class="badge-bonus">Bonus</span>' : ""}</span>
        </button>`;
    }).join("");
    chipsEl.querySelectorAll(".mod-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const id = Number(chip.dataset.modId);
        if (selectedModules.has(id)) selectedModules.delete(id);
        else selectedModules.add(id);
        renderModuleChips();
        updateMatchCount();
      });
    });
  }

  function getMatchingPracticeQuestions() {
    const diff = filterDiffEl.value;
    const type = filterTypeEl.value;
    const mode = filterModeEl.value;
    const now = Date.now();

    let pool = ALL_CORE_QUESTIONS.filter((q) => selectedModules.has(q.moduleId));
    if (diff !== "all") pool = pool.filter((q) => q.difficulty === diff);
    if (type !== "all") pool = pool.filter((q) => q.type === type);

    if (mode === "missed") {
      pool = pool.filter((q) => {
        const st = state.questionStats[q.id];
        return st && st.attempts > 0 && (st.correctCount < st.attempts || st.streak === 0);
      });
    } else if (mode === "unseen") {
      pool = pool.filter((q) => !state.questionStats[q.id] || state.questionStats[q.id].attempts === 0);
    } else if (mode === "errata") {
      pool = pool.filter(
        (q) =>
          /errat|trap/i.test(q.concept || "") ||
          /erratum/i.test(q.explanation || "") ||
          String(q.id).startsWith("MX-")
      );
    }

    // Prioritize overdue spaced repetition -> unseen -> lowest accuracy
    pool.sort((a, b) => {
      const sa = state.questionStats[a.id];
      const sb = state.questionStats[b.id];
      const scoreA = !sa ? 1 : sa.nextReviewAt <= now ? 0 : 2 + sa.streak;
      const scoreB = !sb ? 1 : sb.nextReviewAt <= now ? 0 : 2 + sb.streak;
      return scoreA - scoreB;
    });

    return pool;
  }

  function updateMatchCount() {
    const n = getMatchingPracticeQuestions().length;
    matchCountEl.textContent = `${n} matching question${n === 1 ? "" : "s"} available`;
  }

  [filterDiffEl, filterTypeEl, filterModeEl].forEach((el) => el.addEventListener("change", updateMatchCount));
  document.getElementById("btn-select-all-mods").addEventListener("click", () => {
    selectedModules = new Set(MODULES.map((m) => m.id));
    renderModuleChips();
    updateMatchCount();
  });
  document.getElementById("btn-clear-mods").addEventListener("click", () => {
    selectedModules.clear();
    renderModuleChips();
    updateMatchCount();
  });

  let practiceSession = null;

  function startPracticeSession(customQuestions, label) {
    if (!customQuestions || customQuestions.length === 0) {
      alert("No questions match your current filter. Adjust modules or mode.");
      return;
    }
    practiceSession = {
      label: label || "Topic Practice",
      questions: customQuestions,
      index: 0,
      score: 0,
      submitted: false,
      userAnswer: null,
      results: []
    };
    document.getElementById("practice-setup").classList.add("hidden");
    document.getElementById("practice-runner").classList.remove("hidden");
    document.getElementById("practice-summary").classList.add("hidden");
    document.getElementById("practice-question-card").classList.remove("hidden");
    renderPracticeQuestion();
  }

  document.getElementById("btn-start-practice").addEventListener("click", () => {
    const pool = getMatchingPracticeQuestions();
    const countVal = filterCountEl.value;
    const limit = countVal === "all" ? pool.length : Math.min(pool.length, Number(countVal));
    const modList = Array.from(selectedModules).sort((a, b) => a - b).map((id) => `M${id}`).join(",");
    startPracticeSession(pool.slice(0, limit), `${modList} (${filterDiffEl.value})`);
  });

  document.getElementById("btn-adaptive-drill").addEventListener("click", () => {
    const now = Date.now();
    const adaptive = ALL_CORE_QUESTIONS
      .map((q) => {
        const st = state.questionStats[q.id];
        let priority = 0;
        if (!st || st.attempts === 0) priority = 2;
        else if (st.streak === 0) priority = 5;
        else if (st.nextReviewAt <= now) priority = 4;
        else priority = 1 - st.correctCount / st.attempts;
        return { q, priority };
      })
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 12)
      .map((x) => x.q);
    switchView("practice");
    startPracticeSession(adaptive, "Adaptive Weakness & Review Drill");
  });

  document.getElementById("btn-exit-practice").addEventListener("click", () => {
    practiceSession = null;
    document.getElementById("practice-runner").classList.add("hidden");
    document.getElementById("practice-setup").classList.remove("hidden");
    updateMatchCount();
  });

  function renderPracticeQuestion() {
    const s = practiceSession;
    const q = s.questions[s.index];
    const mod = MODULE_BY_ID[q.moduleId];
    document.getElementById("practice-progress-text").textContent = `Question ${s.index + 1} / ${s.questions.length}`;
    document.getElementById("practice-meta-badge").textContent = `${mod.code} • ${q.difficulty} • ${q.type.toUpperCase()}`;

    const card = document.getElementById("practice-question-card");
    let inputHtml = "";

    if (q.type === "mcq") {
      inputHtml = `<div class="options-list">${q.options
        .map((opt, idx) => {
          let cls = "option-btn";
          if (s.submitted) {
            if (idx === q.correctIndex) cls += " opt-correct";
            else if (Number(s.userAnswer) === idx) cls += " opt-wrong";
          } else if (s.userAnswer === idx) {
            cls += " selected";
          }
          return `<button type="button" class="${cls}" data-opt-idx="${idx}" ${s.submitted ? "disabled" : ""}>
            <strong>${String.fromCharCode(65 + idx)}.</strong>
            <span>${formatRichText(opt)}</span>
          </button>`;
        })
        .join("")}</div>`;
    } else if (q.type === "tf") {
      inputHtml = `<div class="options-list">${[true, false]
        .map((val) => {
          let cls = "option-btn";
          if (s.submitted) {
            if (val === q.correctBool) cls += " opt-correct";
            else if (s.userAnswer === val) cls += " opt-wrong";
          } else if (s.userAnswer === val) {
            cls += " selected";
          }
          return `<button type="button" class="${cls}" data-tf-val="${val}" ${s.submitted ? "disabled" : ""}>
            <strong>${val ? "True" : "False"}</strong>
          </button>`;
        })
        .join("")}</div>`;
    } else {
      inputHtml = `
        <div style="margin-bottom:14px;">
          <input id="practice-short-input" type="text" placeholder="${escapeHtml(q.inputPlaceholder || "Type your answer...")}" value="${escapeHtml(s.userAnswer || "")}" ${s.submitted ? "disabled" : ""} />
        </div>`;
    }

    const actionHtml = s.submitted
      ? `<div class="btn-row">
          <button id="btn-practice-next" class="btn btn-primary">${s.index + 1 < s.questions.length ? "Next Question" : "Finish & View Summary"}</button>
        </div>`
      : `<div class="btn-row">
          <button id="btn-practice-submit" class="btn btn-primary">Submit Answer</button>
        </div>`;

    let evalHtml = "";
    if (s.submitted) {
      const lastRes = s.results[s.results.length - 1];
      evalHtml = renderEvaluationHtml(q, s.userAnswer, lastRes.isCorrect);
      if (q.type === "short" && !lastRes.isCorrect) {
        evalHtml += `<div class="btn-row"><button id="btn-override-short" class="btn btn-ghost">My phrasing matches the model answer — count as correct</button></div>`;
      }
    }

    card.innerHTML = `
      <div class="muted">${escapeHtml(mod.code)}: ${escapeHtml(mod.title)} &bull; Topic: ${escapeHtml(q.concept)}</div>
      <div class="question-prompt">${formatRichText(q.prompt)}</div>
      ${inputHtml}
      ${actionHtml}
      ${evalHtml}
    `;

    if (!s.submitted) {
      card.querySelectorAll("[data-opt-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.userAnswer = Number(btn.dataset.optIdx);
          renderPracticeQuestion();
        });
      });
      card.querySelectorAll("[data-tf-val]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.userAnswer = btn.dataset.tfVal === "true";
          renderPracticeQuestion();
        });
      });
      const shortInp = document.getElementById("practice-short-input");
      if (shortInp) {
        shortInp.addEventListener("input", () => {
          s.userAnswer = shortInp.value;
        });
        shortInp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") document.getElementById("btn-practice-submit").click();
        });
      }
      document.getElementById("btn-practice-submit").addEventListener("click", () => {
        const grade = gradeQuestion(q, s.userAnswer);
        if (!grade.answered) {
          alert("Please select or enter an answer before submitting.");
          return;
        }
        s.submitted = true;
        if (grade.isCorrect) s.score++;
        s.results.push({ q, isCorrect: grade.isCorrect, userAnswer: s.userAnswer });
        recordAttempt(q, grade.isCorrect);
        renderPracticeQuestion();
      });
    } else {
      const overrideBtn = document.getElementById("btn-override-short");
      if (overrideBtn) {
        overrideBtn.addEventListener("click", () => {
          const last = s.results[s.results.length - 1];
          if (!last.isCorrect) {
            last.isCorrect = true;
            s.score++;
            recordAttempt(q, true);
            renderPracticeQuestion();
          }
        });
      }
      document.getElementById("btn-practice-next").addEventListener("click", () => {
        if (s.index + 1 < s.questions.length) {
          s.index++;
          s.submitted = false;
          s.userAnswer = null;
          renderPracticeQuestion();
        } else {
          finishPracticeSession();
        }
      });
    }
  }

  function finishPracticeSession() {
    const s = practiceSession;
    const pct = Math.round((s.score / s.questions.length) * 100);
    state.sessions.push({
      date: new Date().toISOString(),
      mode: s.label,
      score: s.score,
      total: s.questions.length,
      pct
    });
    saveState();

    document.getElementById("practice-question-card").classList.add("hidden");
    const summaryEl = document.getElementById("practice-summary");
    summaryEl.classList.remove("hidden");

    const missed = s.results.filter((r) => !r.isCorrect);
    summaryEl.innerHTML = `
      <h2>Session Complete</h2>
      <p><strong>Score:</strong> ${s.score} / ${s.questions.length} (${pct}%)</p>
      ${
        missed.length === 0
          ? `<p class="badge badge-ok">100% accuracy! All concepts in this drill answered correctly.</p>`
          : `<h3>Concepts to Revise</h3><ul>${missed
              .map((m) => `<li><strong>${escapeHtml(MODULE_BY_ID[m.q.moduleId].code)} — ${escapeHtml(m.q.concept)}:</strong> ${escapeHtml(m.q.revisionTip)}</li>`)
              .join("")}</ul>`
      }
      <div class="btn-row">
        <button id="btn-practice-again" class="btn btn-primary">Back to Practice Setup</button>
      </div>
    `;
    document.getElementById("btn-practice-again").addEventListener("click", () => {
      document.getElementById("btn-exit-practice").click();
    });
  }

  // ---------------- Mock Exam Simulator ----------------
  const MOCK_EXAMS = window.TTCS_MOCK_EXAMS || [];
  let activeMock = null;
  let mockTimerInterval = null;

  function renderMockSelector() {
    const container = document.getElementById("mock-exam-cards");
    container.innerHTML = MOCK_EXAMS.map((ex) => {
      const past = state.mockHistory.filter((h) => h.examId === ex.id);
      const best = past.length > 0 ? Math.max(...past.map((p) => p.pct)) : null;
      return `
        <div class="card mock-card">
          <h3>${escapeHtml(ex.title)}</h3>
          <p class="muted">${escapeHtml(ex.description)}</p>
          <p><strong>Questions:</strong> ${ex.questionIds.length} &bull; <strong>Time Limit:</strong> ${ex.durationMinutes} min</p>
          <p class="muted">${best !== null ? `Best attempt: ${best}%` : "Not attempted yet"}</p>
          <button class="btn btn-primary" data-start-mock="${ex.id}">Start Mock Exam</button>
        </div>`;
    }).join("");

    container.querySelectorAll("[data-start-mock]").forEach((btn) => {
      btn.addEventListener("click", () => startMockExam(btn.dataset.startMock));
    });
  }

  function startMockExam(examId) {
    const exam = MOCK_EXAMS.find((e) => e.id === examId);
    if (!exam) return;
    const timed = document.getElementById("mock-timed-toggle").checked;
    activeMock = {
      exam,
      questions: exam.questionIds.map((id) => QUESTION_BY_ID[id]).filter(Boolean),
      index: 0,
      answers: {}, // q.id -> answer
      flagged: new Set(),
      timed,
      remainingSec: exam.durationMinutes * 60
    };
    document.getElementById("mock-selector").classList.add("hidden");
    document.getElementById("mock-report").classList.add("hidden");
    document.getElementById("mock-runner").classList.remove("hidden");
    document.getElementById("mock-active-title").textContent = exam.title;

    clearInterval(mockTimerInterval);
    updateMockTimerDisplay();
    if (timed) {
      mockTimerInterval = setInterval(() => {
        if (!activeMock) return;
        activeMock.remainingSec--;
        updateMockTimerDisplay();
        if (activeMock.remainingSec <= 0) {
          clearInterval(mockTimerInterval);
          alert("Time is up! Your mock exam is being graded automatically.");
          finishMockExam();
        }
      }, 1000);
    }
    renderMockQuestion();
  }

  function updateMockTimerDisplay() {
    const el = document.getElementById("mock-timer");
    if (!activeMock || !activeMock.timed) {
      el.textContent = "Untimed";
      return;
    }
    const s = Math.max(0, activeMock.remainingSec);
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    el.textContent = `${mm}:${ss}`;
  }

  function renderMockQuestion() {
    const m = activeMock;
    const q = m.questions[m.index];
    const mod = MODULE_BY_ID[q.moduleId];
    const currentAns = m.answers[q.id];
    document.getElementById("mock-progress-text").textContent = `${m.index + 1} / ${m.questions.length}`;

    let inputHtml = "";
    if (q.type === "mcq") {
      inputHtml = `<div class="options-list">${q.options
        .map((opt, idx) => {
          const sel = currentAns === idx ? "selected" : "";
          return `<button type="button" class="option-btn ${sel}" data-mock-opt="${idx}">
            <strong>${String.fromCharCode(65 + idx)}.</strong>
            <span>${formatRichText(opt)}</span>
          </button>`;
        })
        .join("")}</div>`;
    } else if (q.type === "tf") {
      inputHtml = `<div class="options-list">${[true, false]
        .map((val) => {
          const sel = currentAns === val ? "selected" : "";
          return `<button type="button" class="option-btn ${sel}" data-mock-tf="${val}">
            <strong>${val ? "True" : "False"}</strong>
          </button>`;
        })
        .join("")}</div>`;
    } else {
      inputHtml = `<div style="margin-bottom:14px;">
        <input id="mock-short-input" type="text" placeholder="${escapeHtml(q.inputPlaceholder || "Type your answer...")}" value="${escapeHtml(currentAns || "")}" />
      </div>`;
    }

    const isFlagged = m.flagged.has(q.id);
    const card = document.getElementById("mock-question-card");
    card.innerHTML = `
      <div class="card-header">
        <span class="muted">${escapeHtml(mod.code)}: ${escapeHtml(mod.title)} &bull; ${escapeHtml(q.difficulty)}</span>
        <button id="btn-mock-flag" class="btn btn-ghost">${isFlagged ? "Unflag" : "Flag for Review"}</button>
      </div>
      <div class="question-prompt">${formatRichText(q.prompt)}</div>
      ${inputHtml}
      <div class="btn-row">
        <button id="btn-mock-prev" class="btn btn-secondary" ${m.index === 0 ? "disabled" : ""}>Previous</button>
        <button id="btn-mock-next" class="btn btn-primary" ${m.index + 1 >= m.questions.length ? "disabled" : ""}>Next</button>
      </div>
    `;

    card.querySelectorAll("[data-mock-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        m.answers[q.id] = Number(btn.dataset.mockOpt);
        renderMockQuestion();
      });
    });
    card.querySelectorAll("[data-mock-tf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        m.answers[q.id] = btn.dataset.mockTf === "true";
        renderMockQuestion();
      });
    });
    const shortInp = document.getElementById("mock-short-input");
    if (shortInp) {
      shortInp.addEventListener("input", () => {
        m.answers[q.id] = shortInp.value;
        renderMockPalette();
      });
    }
    document.getElementById("btn-mock-flag").addEventListener("click", () => {
      if (m.flagged.has(q.id)) m.flagged.delete(q.id);
      else m.flagged.add(q.id);
      renderMockQuestion();
    });
    document.getElementById("btn-mock-prev").addEventListener("click", () => {
      if (m.index > 0) {
        m.index--;
        renderMockQuestion();
      }
    });
    document.getElementById("btn-mock-next").addEventListener("click", () => {
      if (m.index + 1 < m.questions.length) {
        m.index++;
        renderMockQuestion();
      }
    });

    renderMockPalette();
  }

  function renderMockPalette() {
    const m = activeMock;
    const pal = document.getElementById("mock-palette");
    pal.innerHTML = m.questions
      .map((q, idx) => {
        const ans = m.answers[q.id];
        const hasAns = ans !== undefined && ans !== null && String(ans).trim() !== "";
        const cls = [
          "pal-btn",
          hasAns ? "answered" : "",
          m.flagged.has(q.id) ? "flagged" : "",
          idx === m.index ? "current" : ""
        ]
          .filter(Boolean)
          .join(" ");
        return `<button type="button" class="${cls}" data-pal-idx="${idx}">${idx + 1}</button>`;
      })
      .join("");
    pal.querySelectorAll("[data-pal-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        m.index = Number(btn.dataset.palIdx);
        renderMockQuestion();
      });
    });
  }

  document.getElementById("btn-abort-mock").addEventListener("click", () => {
    if (!confirm("Abort this mock exam? Unsubmitted answers will not be saved.")) return;
    clearInterval(mockTimerInterval);
    activeMock = null;
    document.getElementById("mock-runner").classList.add("hidden");
    document.getElementById("mock-selector").classList.remove("hidden");
  });

  document.getElementById("btn-finish-mock").addEventListener("click", () => {
    const unanswered = activeMock.questions.filter((q) => {
      const a = activeMock.answers[q.id];
      return a === undefined || a === null || String(a).trim() === "";
    }).length;
    if (unanswered > 0 && !confirm(`You have ${unanswered} unanswered question(s). Submit and grade now?`)) {
      return;
    }
    finishMockExam();
  });

  function finishMockExam() {
    clearInterval(mockTimerInterval);
    const m = activeMock;
    let score = 0;
    const modBreakdown = {};
    const diffBreakdown = { fundamental: [0, 0], intermediate: [0, 0], advanced: [0, 0] };
    const failedConcepts = [];

    const graded = m.questions.map((q) => {
      const ans = m.answers[q.id];
      const res = gradeQuestion(q, ans);
      recordAttempt(q, res.isCorrect);
      if (res.isCorrect) score++;
      else failedConcepts.push({ moduleCode: MODULE_BY_ID[q.moduleId].code, concept: q.concept, tip: q.revisionTip });

      if (!modBreakdown[q.moduleId]) modBreakdown[q.moduleId] = [0, 0];
      modBreakdown[q.moduleId][1]++;
      if (res.isCorrect) modBreakdown[q.moduleId][0]++;

      diffBreakdown[q.difficulty][1]++;
      if (res.isCorrect) diffBreakdown[q.difficulty][0]++;

      return { q, ans, isCorrect: res.isCorrect };
    });

    const total = m.questions.length;
    const pct = Math.round((score / total) * 100);
    const grade10 = (1 + 9 * (score / total)).toFixed(2);

    state.mockHistory.push({
      examId: m.exam.id,
      title: m.exam.title,
      date: new Date().toISOString(),
      score,
      total,
      pct,
      grade10,
      failedConcepts: failedConcepts.map((f) => `${f.moduleCode}: ${f.concept}`)
    });
    saveState();

    activeMock = null;
    document.getElementById("mock-runner").classList.add("hidden");
    const reportEl = document.getElementById("mock-report");
    reportEl.classList.remove("hidden");

    const modRows = Object.entries(modBreakdown)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([mid, [c, t]]) => {
        const mod = MODULE_BY_ID[Number(mid)];
        const mp = Math.round((c / t) * 100);
        return `<tr><td>${escapeHtml(mod.code)}: ${escapeHtml(mod.title)}</td><td>${c} / ${t}</td><td>${mp}%</td></tr>`;
      })
      .join("");

    const diffRows = Object.entries(diffBreakdown)
      .filter(([, [, t]]) => t > 0)
      .map(([d, [c, t]]) => `<tr><td>${d[0].toUpperCase() + d.slice(1)}</td><td>${c} / ${t}</td><td>${Math.round((c / t) * 100)}%</td></tr>`)
      .join("");

    reportEl.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h2>Exam Report: ${escapeHtml(m.exam.title)}</h2>
          <button id="btn-back-to-mocks" class="btn btn-secondary">All Mock Exams</button>
        </div>
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Score</div>
            <div class="kpi-value">${score} / ${total}</div>
            <div class="kpi-sub">${pct}% accuracy</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Estimated University Grade</div>
            <div class="kpi-value">${grade10} / 10</div>
            <div class="kpi-sub">${Number(grade10) >= 5 ? "Pass threshold met" : "Below 5.00 — intensive revision needed"}</div>
          </div>
        </div>

        <div class="two-col">
          <div>
            <h3>Performance by Module</h3>
            <table class="report-table">
              <thead><tr><th>Module</th><th>Score</th><th>Accuracy</th></tr></thead>
              <tbody>${modRows}</tbody>
            </table>
          </div>
          <div>
            <h3>Performance by Difficulty</h3>
            <table class="report-table">
              <thead><tr><th>Difficulty</th><th>Score</th><th>Accuracy</th></tr></thead>
              <tbody>${diffRows}</tbody>
            </table>
          </div>
        </div>

        <h3>Failed Concepts &amp; Targeted Revision</h3>
        ${
          failedConcepts.length === 0
            ? `<p class="badge badge-ok">Zero missed concepts! Perfect score.</p>`
            : `<ul>${failedConcepts
                .map((f) => `<li><strong>${escapeHtml(f.moduleCode)} &mdash; ${escapeHtml(f.concept)}:</strong> ${escapeHtml(f.tip)}</li>`)
                .join("")}</ul>`
        }
      </div>

      <div class="card">
        <h2>Question-by-Question Solution Review</h2>
        ${graded
          .map(
            (g, i) => `
          <details class="review-item" ${!g.isCorrect ? "open" : ""}>
            <summary>
              <span class="badge ${g.isCorrect ? "badge-ok" : "badge-err"}">${g.isCorrect ? "PASS" : "MISS"}</span>
              Q${i + 1} (${escapeHtml(MODULE_BY_ID[g.q.moduleId].code)} &bull; ${escapeHtml(g.q.difficulty)}): ${escapeHtml(g.q.concept)}
            </summary>
            <div class="question-prompt">${formatRichText(g.q.prompt)}</div>
            <div class="muted"><strong>Your answer:</strong> ${escapeHtml(
              g.q.type === "mcq" && g.ans !== undefined
                ? `${String.fromCharCode(65 + Number(g.ans))}. ${g.q.options[Number(g.ans)]}`
                : g.ans !== undefined && g.ans !== ""
                ? String(g.ans)
                : "(unanswered)"
            )}</div>
            ${renderEvaluationHtml(g.q, g.ans, g.isCorrect)}
          </details>`
          )
          .join("")}
      </div>
    `;

    document.getElementById("btn-back-to-mocks").addEventListener("click", () => {
      reportEl.classList.add("hidden");
      document.getElementById("mock-selector").classList.remove("hidden");
      renderMockSelector();
    });
  }

  // ---------------- Syllabus Checklist ----------------
  function renderChecklist() {
    const container = document.getElementById("checklist-container");
    let total = 0;
    let done = 0;

    container.innerHTML = MODULES.map((m) => {
      const mTotal = m.checklist.length;
      const mDone = m.checklist.filter((c) => state.checklist[c.id]).length;
      total += mTotal;
      done += mDone;
      return `
        <div class="checklist-group">
          <div class="card-header">
            <h3>${escapeHtml(m.code)}: ${escapeHtml(m.title)}${m.isBonus ? ' <span class="badge-bonus">Bonus</span>' : ""} <span class="muted">(${escapeHtml(m.lectures)})</span></h3>
            <div class="btn-row" style="margin-top:0;">
              <span class="badge">${mDone} / ${mTotal}</span>
              <button type="button" class="btn btn-secondary btn-xs" data-checklist-test-mod="${m.id}">Test ${escapeHtml(m.code)} &rarr;</button>
            </div>
          </div>
          ${m.checklist
            .map(
              (item) => `
            <label class="checklist-item">
              <input type="checkbox" data-check-id="${item.id}" ${state.checklist[item.id] ? "checked" : ""} />
              <span><strong>[${escapeHtml(item.category)}]</strong> ${escapeHtml(item.text)}</span>
            </label>`
            )
            .join("")}
        </div>`;
    }).join("");

    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    document.getElementById("checklist-overall-badge").textContent = `${pct}% Complete (${done}/${total})`;

    container.querySelectorAll("[data-check-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.checklist[cb.dataset.checkId] = cb.checked;
        saveState();
        renderChecklist();
      });
    });
    container.querySelectorAll("[data-checklist-test-mod]").forEach((btn) => {
      btn.addEventListener("click", () => launchModulePractice(Number(btn.dataset.checklistTestMod)));
    });
  }

  // ---------------- Errata & Traps ----------------
  const errataFilterEl = document.getElementById("errata-module-filter");
  MODULES.forEach((m) => {
    const opt = document.createElement("option");
    opt.value = String(m.id);
    opt.textContent = `${m.code}: ${m.title}`;
    errataFilterEl.appendChild(opt);
  });
  errataFilterEl.addEventListener("change", renderErrata);

  document.getElementById("btn-drill-errata").addEventListener("click", () => {
    selectedModules = new Set(MODULES.map((m) => m.id));
    filterDiffEl.value = "all";
    filterTypeEl.value = "all";
    filterModeEl.value = "errata";
    filterCountEl.value = "all";
    renderModuleChips();
    updateMatchCount();
    switchView("practice");
    const pool = getMatchingPracticeQuestions();
    startPracticeSession(pool, "Errata & Classic Exam Traps Drill");
  });

  function renderErrata() {
    const filterVal = errataFilterEl.value;
    const list = (window.TTCS_ERRATA || []).filter((e) => filterVal === "all" || String(e.moduleId) === filterVal);
    document.getElementById("errata-list").innerHTML = list
      .map((e) => {
        const mod = MODULE_BY_ID[e.moduleId];
        return `
          <div class="errata-card">
            <div class="card-header">
              <strong>${escapeHtml(e.id)} &bull; ${escapeHtml(mod ? mod.code : "")} (${escapeHtml(e.lectureRef)})</strong>
            </div>
            <div><strong>Slide Statement:</strong> ${linkConceptsInHtml(formatRichText(e.slideClaim))}</div>
            <div class="small-mt"><strong>Technical Reality:</strong> ${linkConceptsInHtml(formatRichText(e.actualBehavior))}</div>
            <div class="small-mt"><strong>Exam Advice:</strong> ${linkConceptsInHtml(formatRichText(e.examAdvice))}</div>
          </div>`;
      })
      .join("");
  }

  // ---------------- Concept & Lesson Question Helpers ----------------
  function getQuestionsForLesson(lesson) {
    if (!lesson) return [];
    const direct = ALL_QUESTIONS.filter((q) => q.lessonId === lesson.id);
    const seen = new Set(direct.map((q) => q.id));
    const lessonConcepts = ALL_CONCEPTS.filter((c) => c.lessonId === lesson.id);
    const keywords = new Set();
    lesson.title
      .toLowerCase()
      .split(/[^a-z0-9_./-]+/)
      .filter((w) => w.length >= 3)
      .forEach((w) => keywords.add(w));
    lessonConcepts.forEach((c) => {
      keywords.add(c.id);
      (c.aliases || []).forEach((a) => {
        if (a.length >= 3) keywords.add(a.toLowerCase());
      });
    });

    const modQs = ALL_QUESTIONS.filter((q) => q.moduleId === lesson.moduleId && !seen.has(q.id));
    const matched = [];
    const remainder = [];
    modQs.forEach((q) => {
      const hay = `${q.concept || ""} ${q.prompt || ""} ${(q.conceptIds || []).join(" ")}`.toLowerCase();
      let hits = 0;
      if ((q.conceptIds || []).some((cid) => lessonConcepts.some((lc) => lc.id === cid))) hits += 3;
      keywords.forEach((kw) => {
        if (hay.includes(kw)) hits++;
      });
      if (hits > 0) matched.push({ q, hits });
      else remainder.push(q);
    });
    matched.sort((a, b) => b.hits - a.hits);

    const out = [...direct, ...matched.map((x) => x.q)];
    for (let i = 0; i < remainder.length && out.length < 5; i++) {
      out.push(remainder[i]);
    }
    return out.slice(0, 6);
  }

  function getQuestionsForConcept(concept) {
    if (!concept) return [];
    const direct = ALL_QUESTIONS.filter((q) => Array.isArray(q.conceptIds) && q.conceptIds.includes(concept.id));
    const seen = new Set(direct.map((q) => q.id));
    const terms = [concept.term, ...(concept.aliases || [])]
      .filter((t) => t && t.length >= 3)
      .map((t) => t.toLowerCase());
    const modQs = ALL_QUESTIONS.filter((q) => q.moduleId === concept.moduleId && !seen.has(q.id));
    const matched = [];
    const remainder = [];
    modQs.forEach((q) => {
      const hay = `${q.concept || ""} ${q.prompt || ""} ${q.explanation || ""}`.toLowerCase();
      const hits = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      if (hits > 0) matched.push({ q, hits });
      else remainder.push(q);
    });
    matched.sort((a, b) => b.hits - a.hits);

    const out = [...direct, ...matched.map((x) => x.q)];
    if (out.length === 0 && remainder.length > 0) {
      return remainder.slice(0, 4);
    }
    return out.slice(0, 6);
  }

  // ---------------- Concept Deep-Dive Drawer ----------------
  const drawerEl = document.getElementById("concept-drawer");
  const drawerBackdropEl = document.getElementById("concept-drawer-backdrop");
  const drawerBodyEl = document.getElementById("concept-drawer-body");
  const drawerBackBtn = document.getElementById("btn-drawer-back");
  let drawerHistory = [];
  let activeDrawerView = null; // { type: "concept", id } | { type: "glossary", query, modId }

  function updateDrawerBackBtn() {
    drawerBackBtn.classList.toggle("hidden", drawerHistory.length === 0);
  }

  function showDrawerShell() {
    drawerEl.classList.remove("hidden");
    drawerBackdropEl.classList.remove("hidden");
  }

  function closeConceptDrawer() {
    drawerEl.classList.add("hidden");
    drawerBackdropEl.classList.add("hidden");
    drawerHistory = [];
    activeDrawerView = null;
    updateDrawerBackBtn();
  }

  function openConceptDrawer(conceptId, pushHistory = true) {
    const c = CONCEPT_BY_ID[conceptId];
    if (!c) return;
    if (pushHistory && activeDrawerView) {
      drawerHistory.push(activeDrawerView);
    }
    activeDrawerView = { type: "concept", id: conceptId };
    updateDrawerBackBtn();
    showDrawerShell();
    renderConceptDrawer(c);
  }

  function openGlossaryDrawer(pushHistory = true) {
    if (pushHistory && activeDrawerView && activeDrawerView.type !== "glossary") {
      drawerHistory.push(activeDrawerView);
    }
    activeDrawerView = { type: "glossary", query: "", modId: "all" };
    updateDrawerBackBtn();
    showDrawerShell();
    renderGlossaryDrawer();
  }

  function renderConceptDrawer(c) {
    const mod = MODULE_BY_ID[c.moduleId];
    const relQs = getQuestionsForConcept(c);
    const tableHtml =
      c.table && Array.isArray(c.table.headers) && Array.isArray(c.table.rows)
        ? `
        <table class="report-table">
          <thead><tr>${c.table.headers.map((h) => `<th>${formatRichText(h)}</th>`).join("")}</tr></thead>
          <tbody>
            ${c.table.rows
              .map((row) => `<tr>${row.map((cell) => `<td>${formatRichText(cell)}</td>`).join("")}</tr>`)
              .join("")}
          </tbody>
        </table>`
        : "";
    const underHoodHtml = c.underTheHood
      ? `<div class="drawer-block"><h3>Under the Hood</h3><pre class="code-block">${escapeHtml(c.underTheHood)}</pre></div>`
      : "";
    const relatedHtml = (c.relatedIds || [])
      .map((rid) => CONCEPT_BY_ID[rid])
      .filter(Boolean)
      .map(
        (rc) =>
          `<button type="button" class="concept-pill" data-concept-id="${escapeHtml(rc.id)}">${escapeHtml(rc.term)}</button>`
      )
      .join("");
    const extHtml = (c.externalLinks || [])
      .map(
        (l) =>
          `<li><a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a></li>`
      )
      .join("");

    drawerBodyEl.innerHTML = `
      <div class="drawer-meta">
        <span class="badge">${escapeHtml(mod ? mod.code : "M" + c.moduleId)} &bull; ${escapeHtml(c.lessonId)}</span>
        <button type="button" id="btn-drawer-goto-lesson" class="btn btn-secondary btn-xs">Open Lesson ${escapeHtml(c.lessonId)} &rarr;</button>
      </div>
      <h2 class="drawer-title">${escapeHtml(c.term)}</h2>
      <p class="muted" style="margin-top:0;">${escapeHtml(c.shortSummary)}</p>

      <div class="intuition-box">
        <div class="box-kicker">Intuition</div>
        ${formatParagraphs(c.intuition)}
      </div>

      <div class="drawer-block">
        <h3>In-Depth Explanation</h3>
        ${formatParagraphs(c.deepDive)}
        ${tableHtml}
      </div>

      ${underHoodHtml}

      <div class="callout-box callout-trap">
        <span class="callout-badge">Exam Precision &amp; Traps</span>
        <div>${formatParagraphs(c.examTips)}</div>
      </div>

      ${
        relatedHtml
          ? `<div class="drawer-block"><h3>Connected Concepts</h3><div class="concept-pill-row">${relatedHtml}</div></div>`
          : ""
      }

      ${
        extHtml
          ? `<div class="drawer-block"><h3>Authoritative References</h3><ul class="go-deeper-list">${extHtml}</ul></div>`
          : ""
      }

      <div class="drawer-footer-cta">
        <button type="button" id="btn-drawer-test-concept" class="btn btn-primary" style="width:100%;">
          Test This Concept (${relQs.length} Question${relQs.length === 1 ? "" : "s"}) &rarr;
        </button>
      </div>
    `;

    document.getElementById("btn-drawer-goto-lesson").addEventListener("click", () => {
      closeConceptDrawer();
      switchView("learn");
      openLesson(c.lessonId);
    });

    document.getElementById("btn-drawer-test-concept").addEventListener("click", () => {
      closeConceptDrawer();
      switchView("practice");
      startPracticeSession(relQs, `Concept Drill: ${c.term}`);
    });
  }

  function renderGlossaryDrawer() {
    const q = (activeDrawerView && activeDrawerView.query) || "";
    const modFilter = (activeDrawerView && activeDrawerView.modId) || "all";
    const ql = q.trim().toLowerCase();
    const filtered = ALL_CONCEPTS.filter((c) => {
      if (modFilter !== "all" && String(c.moduleId) !== modFilter) return false;
      if (!ql) return true;
      return (
        c.term.toLowerCase().includes(ql) ||
        c.shortSummary.toLowerCase().includes(ql) ||
        (c.aliases || []).some((a) => a.toLowerCase().includes(ql))
      );
    });

    drawerBodyEl.innerHTML = `
      <h2 class="drawer-title">TTCS Concept Encyclopedia (${ALL_CONCEPTS.length})</h2>
      <p class="muted" style="margin-top:0;">Click any concept for a full deep dive, byte diagrams, related topics, and instant practice questions.</p>
      <div class="glossary-controls">
        <input id="glossary-search" type="search" placeholder="Search MBR, GPT, inode, SIGKILL, -fPIC..." value="${escapeHtml(q)}" />
        <select id="glossary-mod-filter">
          <option value="all" ${modFilter === "all" ? "selected" : ""}>All Modules (M1–M12)</option>
          ${MODULES.map(
            (m) => `<option value="${m.id}" ${modFilter === String(m.id) ? "selected" : ""}>${escapeHtml(m.code)}: ${escapeHtml(m.title)}</option>`
          ).join("")}
        </select>
      </div>
      <div class="muted" style="margin-bottom:10px;">Showing ${filtered.length} of ${ALL_CONCEPTS.length} concepts</div>
      <div class="glossary-grid">
        ${filtered
          .map((c) => {
            const mod = MODULE_BY_ID[c.moduleId];
            return `
            <button type="button" class="glossary-card" data-concept-id="${escapeHtml(c.id)}">
              <div class="glossary-card-top">
                <strong>${escapeHtml(c.term)}</strong>
                <span class="badge badge-outline">${escapeHtml(mod ? mod.code : "M" + c.moduleId)}</span>
              </div>
              <span class="muted">${escapeHtml(c.shortSummary)}</span>
            </button>`;
          })
          .join("")}
      </div>
    `;

    const searchInp = document.getElementById("glossary-search");
    const modSel = document.getElementById("glossary-mod-filter");
    searchInp.addEventListener("input", () => {
      activeDrawerView.query = searchInp.value;
      const pos = searchInp.selectionStart;
      renderGlossaryDrawer();
      const nextInp = document.getElementById("glossary-search");
      if (nextInp) {
        nextInp.focus();
        nextInp.setSelectionRange(pos, pos);
      }
    });
    modSel.addEventListener("change", () => {
      activeDrawerView.modId = modSel.value;
      renderGlossaryDrawer();
    });
  }

  drawerBackBtn.addEventListener("click", () => {
    const prev = drawerHistory.pop();
    if (!prev) {
      updateDrawerBackBtn();
      return;
    }
    if (prev.type === "concept") openConceptDrawer(prev.id, false);
    else openGlossaryDrawer(false);
  });
  document.getElementById("btn-drawer-browse").addEventListener("click", () => openGlossaryDrawer(true));
  document.getElementById("btn-drawer-close").addEventListener("click", closeConceptDrawer);
  drawerBackdropEl.addEventListener("click", closeConceptDrawer);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !drawerEl.classList.contains("hidden")) {
      closeConceptDrawer();
    }
  });
  document.addEventListener("click", (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest("[data-concept-id]") : null;
    if (btn && btn.dataset.conceptId) {
      openConceptDrawer(btn.dataset.conceptId, true);
    }
  });
  document.getElementById("btn-open-glossary").addEventListener("click", () => openGlossaryDrawer(true));

  // ---------------- Guided Learning Path (Learn / Roadmap) ----------------
  function launchModulePractice(moduleId) {
    selectedModules = new Set([moduleId]);
    filterDiffEl.value = "all";
    filterTypeEl.value = "all";
    filterModeEl.value = "standard";
    filterCountEl.value = "all";
    renderModuleChips();
    updateMatchCount();
    switchView("practice");
    const pool = getMatchingPracticeQuestions();
    const mod = MODULE_BY_ID[moduleId];
    startPracticeSession(pool, `${mod ? mod.code : "M" + moduleId} Post-Lesson Drill`);
  }

  function openLesson(lessonId) {
    if (!LESSON_BY_ID[lessonId]) return;
    state.lastLessonId = lessonId;
    saveState();
    renderLearnView();
    const reader = document.getElementById("lesson-reader");
    if (reader) reader.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderLearnView() {
    if (typeof window.TTCS_WIDGET_CLEANUP === "function") {
      window.TTCS_WIDGET_CLEANUP();
    }
    if (ALL_LESSONS.length === 0) return;
    const currentId = LESSON_BY_ID[state.lastLessonId] ? state.lastLessonId : ALL_LESSONS[0].id;
    const currentIdx = ALL_LESSONS.findIndex((l) => l.id === currentId);
    const lesson = ALL_LESSONS[currentIdx];
    const mod = MODULE_BY_ID[lesson.moduleId];
    const doneTotal = ALL_LESSONS.filter((l) => state.completedLessons[l.id]).length;

    document.getElementById("learn-overall-badge").textContent = `${doneTotal} / ${ALL_LESSONS.length}`;

    // Render sidebar roadmap grouped by M1-M12
    const roadmapEl = document.getElementById("roadmap-list");
    roadmapEl.innerHTML = MODULES.map((m) => {
      const mLessons = ALL_LESSONS.filter((l) => l.moduleId === m.id);
      const mDone = mLessons.filter((l) => state.completedLessons[l.id]).length;
      return `
        <div class="roadmap-module">
          <div class="roadmap-mod-header">
            <span>${escapeHtml(m.code)}: ${escapeHtml(m.title)}${m.isBonus ? ' <span class="badge-bonus">Bonus</span>' : ""}</span>
            <span class="badge badge-outline">${mDone}/${mLessons.length}</span>
          </div>
          <div class="roadmap-steps">
            ${mLessons
              .map((l) => {
                const isDone = Boolean(state.completedLessons[l.id]);
                const isActive = l.id === lesson.id;
                const icon = isDone ? "&#10003;" : isActive ? "&#9679;" : "&#9675;";
                return `
                  <button type="button" class="roadmap-step-btn ${isDone ? "done" : ""} ${isActive ? "active" : ""}" data-lesson-id="${l.id}">
                    <span class="step-icon">${icon}</span>
                    <span>${l.lessonNumber}. ${escapeHtml(l.title)}</span>
                  </button>`;
              })
              .join("")}
          </div>
          <button type="button" class="btn btn-secondary roadmap-drill-btn" data-drill-mod="${m.id}">Practice ${escapeHtml(m.code)} Quiz &rarr;</button>
        </div>`;
    }).join("");

    roadmapEl.querySelectorAll("[data-lesson-id]").forEach((btn) => {
      btn.addEventListener("click", () => openLesson(btn.dataset.lessonId));
    });
    roadmapEl.querySelectorAll("[data-drill-mod]").forEach((btn) => {
      btn.addEventListener("click", () => launchModulePractice(Number(btn.dataset.drillMod)));
    });

    // Render active lesson content with Concept Hyperlinks
    const isCompleted = Boolean(state.completedLessons[lesson.id]);
    const prevLesson = currentIdx > 0 ? ALL_LESSONS[currentIdx - 1] : null;
    const nextLesson = currentIdx + 1 < ALL_LESSONS.length ? ALL_LESSONS[currentIdx + 1] : null;
    const moduleLessons = ALL_LESSONS.filter((l) => l.moduleId === lesson.moduleId);
    const isLastInModule = lesson.lessonNumber === moduleLessons.length;

    const usedConceptIds = new Set();
    ALL_CONCEPTS.filter((c) => c.lessonId === lesson.id).forEach((c) => usedConceptIds.add(c.id));

    const intuitionHtml = linkConceptsInHtml(formatParagraphs(lesson.intuition), usedConceptIds);

    const sectionsHtml = (lesson.sections || [])
      .map((sec) => {
        let tableHtml = "";
        if (sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows)) {
          tableHtml = `
            <table class="report-table">
              <thead><tr>${sec.table.headers.map((h) => `<th>${formatRichText(h)}</th>`).join("")}</tr></thead>
              <tbody>
                ${sec.table.rows
                  .map((row) => `<tr>${row.map((cell) => `<td>${linkConceptsInHtml(formatRichText(cell), usedConceptIds)}</td>`).join("")}</tr>`)
                  .join("")}
              </tbody>
            </table>`;
        }
        return `
          <section class="lesson-section">
            <h2>${escapeHtml(sec.heading)}</h2>
            ${linkConceptsInHtml(formatParagraphs(sec.body), usedConceptIds)}
            ${tableHtml}
          </section>`;
      })
      .join("");

    const wt = lesson.walkthrough;
    const walkthroughHtml = wt
      ? `
        <div class="walkthrough-box">
          <h3>${escapeHtml(wt.title)}</h3>
          <pre class="code-block">${escapeHtml(wt.code)}</pre>
          <ol class="walkthrough-steps">
            ${(wt.steps || []).map((st) => `<li>${linkConceptsInHtml(formatRichText(st), usedConceptIds)}</li>`).join("")}
          </ol>
        </div>`
      : "";

    const badgeLabels = {
      trap: "Watch Out — Exam Trap",
      docs: "Extra Context from Docs",
      correction: "Slide Correction"
    };
    const calloutsHtml = (lesson.callouts || [])
      .map(
        (c) => `
        <div class="callout-box callout-${escapeHtml(c.kind)}">
          <span class="callout-badge">${escapeHtml(badgeLabels[c.kind] || c.kind)}</span>
          <div><strong>${escapeHtml(c.title)}</strong></div>
          <div class="small-mt">${linkConceptsInHtml(formatParagraphs(c.body), usedConceptIds)}</div>
        </div>`
      )
      .join("");

    const sanityHtml = (lesson.sanityChecks || []).length
      ? `
        <div class="sanity-section">
          <h3>Quick Sanity Check</h3>
          ${lesson.sanityChecks
            .map((sc, i) => {
              const sKey = `${lesson.id}-${i}`;
              const mastered = Boolean(state.sanityMastered && state.sanityMastered[sKey]);
              return `
            <div class="sanity-card ${mastered ? "mastered" : ""}">
              <div><strong>Q${i + 1}:</strong> ${linkConceptsInHtml(formatRichText(sc.question), usedConceptIds)}</div>
              <div class="btn-row">
                <button type="button" class="btn btn-secondary" data-sanity-idx="${i}">Reveal Answer</button>
                <button type="button" class="btn btn-ghost sanity-self-check" data-sanity-mark="${i}">${mastered ? "Mastered ✓ (Undo)" : "Got it ✓"}</button>
              </div>
              <div id="sanity-ans-${i}" class="sanity-answer hidden">
                <strong>Answer:</strong> ${linkConceptsInHtml(formatRichText(sc.answer), usedConceptIds)}
              </div>
            </div>`;
            })
            .join("")}
        </div>`
      : "";

    const conceptsStripHtml = usedConceptIds.size
      ? `
        <div id="lesson-concepts-strip" class="lesson-concepts-strip">
          <span class="strip-label">Concept Deep-Dives (click any underlined term or pill):</span>
          <div class="concept-pill-row">
            ${Array.from(usedConceptIds)
              .map((cid) => CONCEPT_BY_ID[cid])
              .filter(Boolean)
              .map(
                (c) =>
                  `<button type="button" class="concept-pill" data-concept-id="${escapeHtml(c.id)}">${escapeHtml(c.term)}</button>`
              )
              .join("")}
          </div>
        </div>`
      : "";

    const lessonQs = getQuestionsForLesson(lesson);
    const goDeeperHtml = (lesson.goDeeper || []).length
      ? `
        <div class="go-deeper-box">
          <div class="box-kicker">Go Deeper (External Documentation &amp; Tools)</div>
          <ul class="go-deeper-list">
            ${lesson.goDeeper
              .map(
                (gd) => `
              <li>
                <a href="${escapeHtml(gd.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(gd.label)}</a>
                <span class="muted"> &mdash; ${escapeHtml(gd.note)}</span>
              </li>`
              )
              .join("")}
          </ul>
        </div>`
      : "";

    const moduleEndCta = isLastInModule
      ? `
        <div class="module-complete-banner">
          <div>
            <strong>End of ${escapeHtml(mod ? mod.code : "")}: ${escapeHtml(mod ? mod.title : "")}</strong>
            <div class="muted">Ready to test what you just learned before advancing?</div>
          </div>
          <button type="button" id="btn-lesson-module-quiz" class="btn btn-primary">Test ${escapeHtml(mod ? mod.code : "")} Now &rarr;</button>
        </div>`
      : "";

    const widgetMountHtml =
      lesson.interactiveWidget && window.TTCS_WIDGETS && window.TTCS_WIDGETS[lesson.interactiveWidget]
        ? '<div id="lesson-widget-mount" class="widget-box"></div>'
        : "";

    const readerEl = document.getElementById("lesson-reader");
    readerEl.innerHTML = `
      <div class="lesson-inner">
        <div class="lesson-meta-bar">
          <div>
            <span class="badge">${escapeHtml(mod ? mod.code : "")} &bull; Lesson ${lesson.lessonNumber} of ${moduleLessons.length}</span>
            ${mod && mod.isBonus ? '<span class="badge-bonus">Bonus Exam Lab</span>' : ""}
            <span class="badge badge-outline">~${lesson.readMinutes} min read</span>
            <span class="badge badge-outline">${escapeHtml(lesson.lectureRefs)}</span>
          </div>
          <div class="btn-row" style="margin-top:0;">
            <button type="button" id="btn-lesson-quiz-top" class="btn btn-secondary btn-xs">Quiz This Lesson (${lessonQs.length} qs) &rarr;</button>
            <span class="badge ${isCompleted ? "badge-ok" : "badge-outline"}">${isCompleted ? "Completed" : "In Progress"}</span>
          </div>
        </div>

        <h1 class="lesson-title">${escapeHtml(lesson.title)}</h1>

        <div class="intuition-box">
          <div class="box-kicker">The Intuition &mdash; Why Does This Exist?</div>
          ${intuitionHtml}
        </div>

        ${conceptsStripHtml}
        ${sectionsHtml}
        ${widgetMountHtml}
        ${walkthroughHtml}
        ${calloutsHtml}
        ${sanityHtml}
        ${goDeeperHtml}
        ${moduleEndCta}

        <div class="lesson-nav-footer">
          <button type="button" id="btn-lesson-prev" class="btn btn-secondary" ${!prevLesson ? "disabled" : ""}>&larr; Previous</button>
          <div class="btn-row" style="margin-top:0;">
            <button type="button" id="btn-lesson-quiz" class="btn btn-secondary">Quiz This Lesson (${lessonQs.length} qs)</button>
            <button type="button" id="btn-lesson-toggle" class="btn btn-ghost">${isCompleted ? "Completed (Undo)" : "Mark Complete"}</button>
            <button type="button" id="btn-lesson-complete-next" class="btn btn-primary">
              ${nextLesson ? "Mark Complete &amp; Next &rarr;" : "Mark Complete"}
            </button>
          </div>
        </div>
      </div>
    `;

    const widgetMountEl = document.getElementById("lesson-widget-mount");
    if (widgetMountEl && lesson.interactiveWidget && window.TTCS_WIDGETS && window.TTCS_WIDGETS[lesson.interactiveWidget]) {
      window.TTCS_WIDGETS[lesson.interactiveWidget](widgetMountEl);
    }

    readerEl.querySelectorAll("[data-sanity-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = btn.dataset.sanityIdx;
        const ansEl = document.getElementById(`sanity-ans-${idx}`);
        if (!ansEl) return;
        const hidden = ansEl.classList.toggle("hidden");
        btn.textContent = hidden ? "Reveal Answer" : "Hide Answer";
      });
    });

    readerEl.querySelectorAll("[data-sanity-mark]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = btn.dataset.sanityMark;
        const sKey = `${lesson.id}-${idx}`;
        if (!state.sanityMastered) state.sanityMastered = {};
        state.sanityMastered[sKey] = !state.sanityMastered[sKey];
        saveState();
        renderLearnView();
      });
    });

    const startLessonQuiz = () => {
      switchView("practice");
      startPracticeSession(lessonQs, `${lesson.id}: ${lesson.title}`);
    };
    document.getElementById("btn-lesson-quiz").addEventListener("click", startLessonQuiz);
    document.getElementById("btn-lesson-quiz-top").addEventListener("click", startLessonQuiz);

    const modQuizBtn = document.getElementById("btn-lesson-module-quiz");
    if (modQuizBtn) {
      modQuizBtn.addEventListener("click", () => {
        state.completedLessons[lesson.id] = true;
        saveState();
        launchModulePractice(lesson.moduleId);
      });
    }

    document.getElementById("btn-lesson-prev").addEventListener("click", () => {
      if (prevLesson) openLesson(prevLesson.id);
    });
    document.getElementById("btn-lesson-toggle").addEventListener("click", () => {
      state.completedLessons[lesson.id] = !isCompleted;
      saveState();
      renderLearnView();
    });
    document.getElementById("btn-lesson-complete-next").addEventListener("click", () => {
      state.completedLessons[lesson.id] = true;
      if (nextLesson) {
        state.lastLessonId = nextLesson.id;
      }
      saveState();
      renderLearnView();
      readerEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  document.getElementById("btn-continue-learning").addEventListener("click", () => {
    const nextLesson = ALL_LESSONS.find((l) => !state.completedLessons[l.id]) || LESSON_BY_ID[state.lastLessonId] || ALL_LESSONS[0];
    if (nextLesson) state.lastLessonId = nextLesson.id;
    saveState();
    switchView("learn");
  });

  document.getElementById("btn-open-roadmap").addEventListener("click", () => {
    switchView("learn");
  });

  window.TTCS_TEST_HOOKS = {
    gradeQuestion,
    normalizeShort,
    linkConceptsInHtml,
    getQuestionsForLesson,
    getQuestionsForConcept
  };

  // ---------------- Boot ----------------
  renderModuleChips();
  updateMatchCount();
  renderMockSelector();
  renderDashboard();
})();
