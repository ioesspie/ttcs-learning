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
    ...(window.TTCS_QUESTIONS_EXTRA || []),
    ...(window.TTCS_QUESTIONS_BANK_A || []),
    ...(window.TTCS_QUESTIONS_BANK_B || []),
    ...(window.TTCS_QUESTIONS_BANK_C || []),
    ...(window.TTCS_QUESTIONS_RECALL || [])
  ];
  const BONUS_QUESTIONS = window.TTCS_MOCK_BONUS_QUESTIONS || [];
  const ALL_QUESTIONS = [...ALL_CORE_QUESTIONS, ...BONUS_QUESTIONS];
  const QUESTION_BY_ID = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, q]));
  const MODULES = window.TTCS_MODULES || [];
  const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));
  const ALL_CONCEPTS = window.TTCS_CONCEPTS || [];
  const CONCEPT_BY_ID = Object.fromEntries(ALL_CONCEPTS.map((c) => [c.id, c]));
  const ALL_VIDEOS = window.TTCS_VIDEOS || [];
  const CONSTRUCTED_TYPES = new Set(["open", "compare", "command", "output", "troubleshoot", "steps"]);

  // ---------------- State Persistence ----------------
  function defaultState() {
    return {
      questionStats: {},       // id -> { attempts, correctCount, partialCount, scoreSum, bestScore, lastScore, streak, lastSeen, nextReviewAt }
      checklist: {},           // itemId -> boolean
      completedLessons: {},    // lessonId -> boolean
      sanityMastered: {},      // "M1-L1-0" -> boolean
      bookmarkedQuestions: {}, // qId -> boolean
      recentQuestionIds: [],   // capped at 40
      lastLessonId: (ALL_LESSONS[0] && ALL_LESSONS[0].id) || "M1-L1",
      sessions: [],            // { date, mode, score, total, pct, seed?, snapshots? }
      mockHistory: []          // { examId, title, date, score, total, pct, grade10, failedConcepts, seed?, snapshots? }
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
        bookmarkedQuestions: parsed.bookmarkedQuestions || {},
        recentQuestionIds: Array.isArray(parsed.recentQuestionIds) ? parsed.recentQuestionIds.slice(-40) : [],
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

  function formatDifficulty(d) {
    if (d === "fundamental") return "Easy";
    if (d === "intermediate") return "Medium";
    if (d === "advanced") return "Hard";
    return String(d || "");
  }

  function formatTypeLabel(t) {
    if (t === "mcq") return "MCQ";
    if (t === "multiselect") return "Multi-Select";
    if (t === "tf") return "True / False";
    if (t === "fill") return "Fill-in-Blank";
    if (t === "short") return "Short / CLI";
    if (t === "open") return "Open Reasoning";
    if (t === "compare") return "Compare & Contrast";
    if (t === "command") return "Command Writing";
    if (t === "output") return "Output Trace";
    if (t === "troubleshoot") return "Troubleshooting";
    if (t === "steps") return "Step-by-Step";
    return String(t || "").toUpperCase();
  }

  function formatScopeBadge(q) {
    const scope = q.sourceScope || (q.moduleId >= 11 ? "supplementary" : "course");
    return scope === "supplementary"
      ? '<span class="badge-scope-supp">Supplementary / Lab</span>'
      : '<span class="badge-scope-course">Course Slides</span>';
  }

  function formatPromptWithBlanks(prompt) {
    return formatRichText(prompt).replace(/_____+/g, '<span class="fill-blank">_____</span>');
  }

  function toggleBookmark(qid) {
    if (!state.bookmarkedQuestions) state.bookmarkedQuestions = {};
    state.bookmarkedQuestions[qid] = !state.bookmarkedQuestions[qid];
    saveState();
    return Boolean(state.bookmarkedQuestions[qid]);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pushRecentQuestion(qid) {
    if (!qid) return;
    if (!Array.isArray(state.recentQuestionIds)) state.recentQuestionIds = [];
    state.recentQuestionIds = state.recentQuestionIds.filter((id) => id !== qid);
    state.recentQuestionIds.push(qid);
    if (state.recentQuestionIds.length > 40) {
      state.recentQuestionIds = state.recentQuestionIds.slice(-40);
    }
  }

  function gradeQuestion(q, userAnswer) {
    if (CONSTRUCTED_TYPES.has(q.type)) {
      if (window.TTCS_EVALUATOR && typeof window.TTCS_EVALUATOR.evaluateLocal === "function") {
        return window.TTCS_EVALUATOR.evaluateLocal(q, userAnswer);
      }
      const raw = String(userAnswer || "").trim();
      return { answered: Boolean(raw), isCorrect: false, isPartial: false, score: 0 };
    }
    if (q.type === "multiselect") {
      if (!Array.isArray(userAnswer) || userAnswer.length === 0) {
        return { answered: false, isCorrect: false, score: 0 };
      }
      const userSorted = Array.from(new Set(userAnswer.map(Number))).sort((a, b) => a - b);
      const expected = (q.correctIndices || []).slice().sort((a, b) => a - b);
      const ok =
        userSorted.length === expected.length &&
        userSorted.every((val, i) => val === expected[i]);
      return { answered: true, isCorrect: ok, score: ok ? 1 : 0 };
    }
    if (userAnswer === null || userAnswer === undefined || userAnswer === "") {
      return { answered: false, isCorrect: false, score: 0 };
    }
    if (q.type === "mcq") {
      const ok = Number(userAnswer) === q.correctIndex;
      return { answered: true, isCorrect: ok, score: ok ? 1 : 0 };
    }
    if (q.type === "tf") {
      const ok = Boolean(userAnswer) === q.correctBool;
      return { answered: true, isCorrect: ok, score: ok ? 1 : 0 };
    }
    if (q.type === "short" || q.type === "fill") {
      const norm = normalizeShort(userAnswer);
      const ok = (q.acceptedAnswers || []).some((ans) => normalizeShort(ans) === norm);
      return { answered: true, isCorrect: ok, score: ok ? 1 : 0 };
    }
    return { answered: false, isCorrect: false, score: 0 };
  }

  // Leitner spaced-repetition update (supports boolean or partial-credit eval object)
  function recordAttempt(q, resultOrBool, prevResultToReplace) {
    const now = Date.now();
    const statId = q._originalId || q.id;
    const prev = state.questionStats[statId] || {
      attempts: 0,
      correctCount: 0,
      partialCount: 0,
      scoreSum: 0,
      bestScore: 0,
      lastScore: 0,
      streak: 0,
      lastSeen: 0,
      nextReviewAt: 0
    };

    const evalObj =
      typeof resultOrBool === "object" && resultOrBool !== null
        ? resultOrBool
        : { isCorrect: Boolean(resultOrBool), isPartial: false, score: resultOrBool ? 1 : 0 };

    const score = typeof evalObj.score === "number" ? evalObj.score : evalObj.isCorrect ? 1 : 0;
    const isCorrect = Boolean(evalObj.isCorrect);
    const isPartial = Boolean(evalObj.isPartial) && !isCorrect;

    let attempts = prev.attempts;
    let correctCount = prev.correctCount;
    let partialCount = prev.partialCount || 0;
    let scoreSum = typeof prev.scoreSum === "number" ? prev.scoreSum : prev.correctCount;

    if (prevResultToReplace) {
      const oldScore = typeof prevResultToReplace.score === "number"
        ? prevResultToReplace.score
        : prevResultToReplace.isCorrect ? 1 : 0;
      const oldCor = Boolean(prevResultToReplace.isCorrect);
      const oldPart = Boolean(prevResultToReplace.isPartial) && !oldCor;
      scoreSum = Math.max(0, scoreSum - oldScore) + score;
      if (oldCor && !isCorrect) correctCount = Math.max(0, correctCount - 1);
      else if (!oldCor && isCorrect) correctCount++;
      if (oldPart && !isPartial) partialCount = Math.max(0, partialCount - 1);
      else if (!oldPart && isPartial) partialCount++;
    } else {
      attempts += 1;
      scoreSum += score;
      if (isCorrect) correctCount++;
      else if (isPartial) partialCount++;
    }

    const nextStreak = isCorrect ? prev.streak + 1 : isPartial ? Math.max(0, prev.streak) : 0;
    const intervalsMs = [
      10 * 60 * 1000,      // streak 0 (wrong): 10 minutes
      4 * 3600 * 1000,     // streak 1: 4 hours
      24 * 3600 * 1000,    // streak 2: 1 day
      3 * 24 * 3600 * 1000 // streak 3+: 3 days
    ];
    const interval = isPartial && !isCorrect
      ? 2 * 3600 * 1000    // partial credit: 2 hours
      : intervalsMs[Math.min(nextStreak, intervalsMs.length - 1)];

    state.questionStats[statId] = {
      attempts,
      correctCount,
      partialCount,
      scoreSum: Math.round(scoreSum * 100) / 100,
      bestScore: Math.max(prev.bestScore || 0, score),
      lastScore: score,
      streak: nextStreak,
      lastSeen: now,
      nextReviewAt: now + interval
    };
    pushRecentQuestion(statId);
    saveState();
  }

  function renderConstructedEvaluationHtml(q, evalResult, opts) {
    const options = opts || {};
    const mod = MODULE_BY_ID[q.moduleId];
    const scorePct = Math.round((evalResult.score || 0) * 100);
    const cls = evalResult.isCorrect ? "correct" : evalResult.isPartial ? "partial" : "incorrect";
    const statusLabel = evalResult.isCorrect
      ? `Mastered (${scorePct}%)`
      : evalResult.isPartial
        ? `Partially Correct (${scorePct}%)`
        : `Needs Revision (${scorePct}%)`;
    const engineTag =
      evalResult.engine === "ai"
        ? "AI Semantic Evaluator"
        : evalResult.engine === "exact"
          ? "Exact Command / Output Match"
          : "Offline Concept Rubric";

    const sub = evalResult.subscores || { correctness: scorePct, completeness: scorePct, technicalAccuracy: scorePct };
    const subHtml = `
      <div class="subscore-grid">
        <div class="subscore-card">
          <div class="subscore-top"><span>Correctness</span><strong>${sub.correctness}%</strong></div>
          <div class="subscore-bar"><div class="subscore-fill" style="width:${sub.correctness}%"></div></div>
        </div>
        <div class="subscore-card">
          <div class="subscore-top"><span>Completeness</span><strong>${sub.completeness}%</strong></div>
          <div class="subscore-bar"><div class="subscore-fill" style="width:${sub.completeness}%"></div></div>
        </div>
        <div class="subscore-card">
          <div class="subscore-top"><span>Technical Accuracy</span><strong>${sub.technicalAccuracy}%</strong></div>
          <div class="subscore-bar"><div class="subscore-fill" style="width:${sub.technicalAccuracy}%"></div></div>
        </div>
      </div>`;

    const incHtml = (evalResult.conceptsIncluded || []).length
      ? `<div><strong>Concepts You Included:</strong>
          <ul class="rubric-checklist">
            ${evalResult.conceptsIncluded
              .map((c) => `<li class="rubric-hit"><span>&#10003;</span><span>${formatRichText(c.label)}</span></li>`)
              .join("")}
          </ul></div>`
      : "";

    const showModel = Boolean(options.modelRevealed || evalResult.isCorrect);
    const selfChecked = options.selfCheckedIds || new Set();
    const missHtml = (evalResult.conceptsMissing || []).length
      ? `<div><strong>Missing or Unclear Elements:</strong>
          <ul class="rubric-checklist">
            ${evalResult.conceptsMissing
              .map((c) => {
                const canSelfCheck = showModel && options.allowSelfCheck && c.id && !String(c.id).startsWith("ai-");
                const checked = selfChecked.has(c.id);
                return `<li class="rubric-miss">
                  <span>&#9888;</span>
                  <span style="flex:1;">${formatRichText(c.label)}</span>
                  ${canSelfCheck ? `<button type="button" class="btn btn-ghost btn-xs" data-self-check-id="${escapeHtml(c.id)}">${checked ? "Included ✓" : "I covered this"}</button>` : ""}
                </li>`;
              })
              .join("")}
          </ul></div>`
      : "";

    const inaccHtml = (evalResult.technicalInaccuracies || []).length
      ? `<div class="inaccuracy-box">
          <strong>Technical Inaccuracies Detected:</strong>
          <ul class="distractor-list">
            ${evalResult.technicalInaccuracies.map((x) => `<li>${formatRichText(x.warning)}</li>`).join("")}
          </ul>
        </div>`
      : "";

    const followUpHtml = evalResult.followUpQuestion && !evalResult.isCorrect
      ? `<div class="followup-box">
          <strong>Follow-Up Prompt:</strong> ${formatRichText(evalResult.followUpQuestion)}
        </div>`
      : "";

    const modelHtml = showModel
      ? `<div class="small-mt">
          <strong>Example Strong Answer:</strong><br>${formatRichText(evalResult.exampleBetterAnswer || q.modelAnswer || "")}
        </div>
        <div class="small-mt"><strong>Full Solution / Context:</strong><br>${formatRichText(q.explanation)}</div>`
      : `<div class="small-mt muted"><em>Model answer hidden so you can improve your response first. Click "Reveal Model Answer" whenever you want to compare.</em></div>`;

    return `
      <div class="eval-box ${cls}">
        <div class="card-header" style="margin-bottom:6px;">
          <div class="eval-title" style="margin-bottom:0;">${statusLabel} &mdash; ${escapeHtml(q.concept)}</div>
          <span class="badge badge-outline">${escapeHtml(engineTag)}</span>
        </div>
        ${options.isEvaluatingAI ? `<div class="badge" style="margin-bottom:8px;">Running AI semantic check...</div>` : ""}
        ${evalResult.aiNote ? `<div class="muted" style="font-size:0.84rem;margin-bottom:6px;">${escapeHtml(evalResult.aiNote)}</div>` : ""}
        ${subHtml}
        ${inaccHtml}
        ${incHtml}
        ${missHtml}
        ${evalResult.improvements ? `<div class="small-mt"><strong>What to Improve:</strong> ${formatRichText(evalResult.improvements)}</div>` : ""}
        ${followUpHtml}
        ${modelHtml}
        <div class="small-mt"><strong>Source:</strong> ${escapeHtml(mod ? mod.code : "")} (${escapeHtml(q.lectureRef)}) &bull; <strong>Revise:</strong> ${escapeHtml(q.revisionTip)}</div>
      </div>
    `;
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
    } else if (q.type === "multiselect") {
      const expected = new Set(q.correctIndices || []);
      const userSet = new Set(Array.isArray(userAnswer) ? userAnswer.map(Number) : []);
      correctDisplay = (q.correctIndices || [])
        .map((idx) => `Option ${String.fromCharCode(65 + idx)}`)
        .join(", ");
      const items = (q.options || [])
        .map((_opt, idx) => {
          const reason =
            (q.optionReasons && q.optionReasons[String(idx)]) ||
            (q.wrongReasons && q.wrongReasons[String(idx)]) ||
            (expected.has(idx) ? "Correct choice." : "Incorrect choice.");
          const mark = userSet.has(idx) ? " <strong>(Selected)</strong>" : "";
          const tag = expected.has(idx) ? "✓" : "✗";
          return `<li><strong>${tag} Option ${String.fromCharCode(65 + idx)}${mark}:</strong> ${formatRichText(reason)}</li>`;
        })
        .join("");
      wrongBreakdown = `<div><strong>Option-by-option breakdown:</strong><ul class="distractor-list">${items}</ul></div>`;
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
    let totalScoreSum = 0;
    let dueCount = 0;

    ALL_QUESTIONS.forEach((q) => {
      const st = state.questionStats[q.id];
      if (st && st.attempts > 0) attemptedCount++;
    });

    Object.values(state.questionStats).forEach((st) => {
      if (st.attempts > 0) {
        totalAttempts += st.attempts;
        totalScoreSum += typeof st.scoreSum === "number" ? st.scoreSum : st.correctCount;
        if (st.nextReviewAt <= now) dueCount++;
      }
    });

    const overallAcc = totalAttempts > 0 ? Math.round((totalScoreSum / totalAttempts) * 100) : null;

    // Active Recall KPI
    const recallQs = ALL_QUESTIONS.filter((q) => CONSTRUCTED_TYPES.has(q.type));
    let recallMastered = 0;
    let recallAttempted = 0;
    recallQs.forEach((q) => {
      const st = state.questionStats[q.id];
      if (st && st.attempts > 0) {
        recallAttempted++;
        if ((st.bestScore >= 0.85) || (st.streak >= 1 && st.correctCount / st.attempts >= 0.6)) {
          recallMastered++;
        }
      }
    });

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
    document.getElementById("kpi-recall").textContent = `${recallMastered} / ${recallQs.length}`;
    document.getElementById("kpi-recall-sub").textContent = `${recallAttempted} attempted across 6 formats`;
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
          bookmarkedQuestions: parsed.bookmarkedQuestions || {},
          recentQuestionIds: Array.isArray(parsed.recentQuestionIds) ? parsed.recentQuestionIds.slice(-40) : [],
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
  const filterLessonEl = document.getElementById("filter-lesson");
  const filterDiffEl = document.getElementById("filter-difficulty");
  const filterTypeEl = document.getElementById("filter-type");
  const filterModeEl = document.getElementById("filter-mode");
  const filterScopeEl = document.getElementById("filter-scope");
  const filterCountEl = document.getElementById("filter-count");
  const shuffleToggleEl = document.getElementById("practice-shuffle-toggle");
  const shuffleOptionsToggleEl = document.getElementById("practice-shuffle-options-toggle");
  const variantsToggleEl = document.getElementById("practice-variants-toggle");
  const recallFirstToggleEl = document.getElementById("practice-recall-first-toggle");
  const matchCountEl = document.getElementById("practice-match-count");

  function populateLessonFilter() {
    const prevVal = filterLessonEl.value || "all";
    const matchingLessons = ALL_LESSONS.filter((l) => selectedModules.has(l.moduleId));
    filterLessonEl.innerHTML =
      `<option value="all">All Sections (${matchingLessons.length} lessons)</option>` +
      matchingLessons
        .map((l) => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.id)}: ${escapeHtml(l.title)}</option>`)
        .join("");
    if (matchingLessons.some((l) => l.id === prevVal)) {
      filterLessonEl.value = prevVal;
    } else {
      filterLessonEl.value = "all";
    }
  }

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
        populateLessonFilter();
        updateMatchCount();
      });
    });
  }

  function getMatchingPracticeQuestions() {
    const lessonVal = filterLessonEl.value || "all";
    const diff = filterDiffEl.value;
    const type = filterTypeEl.value;
    const mode = filterModeEl.value;
    const scope = filterScopeEl.value || "all";
    const now = Date.now();

    let pool = ALL_CORE_QUESTIONS.filter((q) => selectedModules.has(q.moduleId));
    if (lessonVal !== "all") {
      const targetLesson = LESSON_BY_ID[lessonVal];
      const direct = pool.filter((q) => q.lessonId === lessonVal);
      if (direct.length >= 4) {
        pool = direct;
      } else if (targetLesson) {
        const extra = getQuestionsForLesson(targetLesson).filter((q) => !direct.some((d) => d.id === q.id));
        pool = [...direct, ...extra];
      }
    }
    if (diff !== "all") pool = pool.filter((q) => q.difficulty === diff);
    if (type === "recall_all") {
      pool = pool.filter((q) => CONSTRUCTED_TYPES.has(q.type));
    } else if (type !== "all") {
      pool = pool.filter((q) => q.type === type);
    }
    if (scope !== "all") {
      pool = pool.filter((q) => {
        const qScope = q.sourceScope || (q.moduleId >= 11 ? "supplementary" : "course");
        return qScope === scope;
      });
    }

    if (mode === "missed") {
      pool = pool.filter((q) => {
        const st = state.questionStats[q.id];
        return st && st.attempts > 0 && (st.correctCount < st.attempts || st.streak === 0 || (typeof st.bestScore === "number" && st.bestScore < 0.85));
      });
    } else if (mode === "unseen") {
      pool = pool.filter((q) => !state.questionStats[q.id] || state.questionStats[q.id].attempts === 0);
    } else if (mode === "bookmarked") {
      pool = pool.filter((q) => state.bookmarkedQuestions && state.bookmarkedQuestions[q.id]);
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

  [filterLessonEl, filterDiffEl, filterTypeEl, filterModeEl, filterScopeEl].forEach((el) =>
    el.addEventListener("change", updateMatchCount)
  );
  document.getElementById("btn-select-all-mods").addEventListener("click", () => {
    selectedModules = new Set(MODULES.map((m) => m.id));
    renderModuleChips();
    populateLessonFilter();
    updateMatchCount();
  });
  document.getElementById("btn-clear-mods").addEventListener("click", () => {
    selectedModules.clear();
    renderModuleChips();
    populateLessonFilter();
    updateMatchCount();
  });

  let practiceSession = null;

  function getQuestionHints(q) {
    if (Array.isArray(q.hints) && q.hints.length > 0) return q.hints;
    const mod = MODULE_BY_ID[q.moduleId];
    return [
      `Focus on ${q.concept} (${mod ? mod.code : "TTCS"} — ${q.lectureRef || "course material"}).`,
      q.revisionTip || `Recall the core mechanism behind ${q.concept} before looking at the options.`
    ];
  }

  function createEmptyItemState() {
    return {
      hintsRevealed: 0,
      recallDraft: "",
      choicesRevealed: false,
      draftAttemptCount: 0,
      bestEval: null,
      lastEval: null,
      modelRevealed: false,
      selfCheckedIds: new Set(),
      isEvaluatingAI: false
    };
  }

  function startPracticeSession(customQuestions, label, sessionOpts) {
    if (!customQuestions || customQuestions.length === 0) {
      alert("No questions match your current filter. Adjust modules or mode.");
      return;
    }
    const opts = sessionOpts || {};
    const shuffleQ = opts.shuffleQuestions !== undefined
      ? opts.shuffleQuestions
      : Boolean(shuffleToggleEl && shuffleToggleEl.checked);
    const shuffleOpts = opts.shuffleOptions !== undefined
      ? opts.shuffleOptions
      : Boolean(!shuffleOptionsToggleEl || shuffleOptionsToggleEl.checked);
    const includeVars = opts.includeVariants !== undefined
      ? opts.includeVariants
      : false;
    const recallFirst = opts.recallFirst !== undefined
      ? opts.recallFirst
      : Boolean(recallFirstToggleEl && recallFirstToggleEl.checked);

    let prepared = { seed: Date.now(), questions: customQuestions.slice(), snapshots: [] };
    if (!opts.skipEngine && window.TTCS_QUIZ_ENGINE) {
      prepared = window.TTCS_QUIZ_ENGINE.prepareSessionQuestions(customQuestions, {
        seed: opts.seed,
        shuffleQuestions: shuffleQ,
        shuffleOptions: shuffleOpts,
        includeVariants: includeVars,
        variantRatio: opts.variantRatio || 0.25,
        allowedModules: opts.allowedModules,
        allowedTypes: opts.allowedTypes,
        difficulty: opts.difficulty,
        recentIds: state.recentQuestionIds || []
      });
    }

    practiceSession = {
      label: label || "Topic Practice",
      seed: prepared.seed,
      snapshots: prepared.snapshots,
      questions: prepared.questions,
      recallFirst,
      index: 0,
      score: 0,
      submitted: false,
      userAnswer: null,
      itemState: createEmptyItemState(),
      results: []
    };
    document.getElementById("practice-setup").classList.add("hidden");
    document.getElementById("practice-runner").classList.remove("hidden");
    document.getElementById("practice-summary").classList.add("hidden");
    document.getElementById("practice-question-card").classList.remove("hidden");
    renderPracticeQuestion();
  }

  function launchQuickPracticeMode(modeName) {
    if (modeName === "adaptive") {
      document.getElementById("btn-adaptive-drill").click();
      return;
    }
    selectedModules = new Set(MODULES.map((m) => m.id));
    renderModuleChips();
    populateLessonFilter();
    filterLessonEl.value = "all";
    filterDiffEl.value = "all";
    filterModeEl.value = "standard";
    filterScopeEl.value = "all";
    if (shuffleToggleEl) shuffleToggleEl.checked = true;
    if (shuffleOptionsToggleEl) shuffleOptionsToggleEl.checked = true;

    if (modeName === "recall") {
      filterTypeEl.value = "recall_all";
      filterCountEl.value = "10";
      if (variantsToggleEl) variantsToggleEl.checked = true;
      if (recallFirstToggleEl) recallFirstToggleEl.checked = false;
      updateMatchCount();
      const pool = getMatchingPracticeQuestions().slice(0, 10);
      switchView("practice");
      startPracticeSession(pool, "Active Recall Studio", {
        shuffleQuestions: true,
        shuffleOptions: true,
        includeVariants: true,
        allowedModules: Array.from(selectedModules),
        allowedTypes: ["open", "compare", "command", "output", "troubleshoot", "steps"],
        recallFirst: false
      });
    } else if (modeName === "recall-first") {
      filterTypeEl.value = "mcq";
      filterCountEl.value = "10";
      if (variantsToggleEl) variantsToggleEl.checked = true;
      if (recallFirstToggleEl) recallFirstToggleEl.checked = true;
      updateMatchCount();
      const pool = getMatchingPracticeQuestions().slice(0, 10);
      switchView("practice");
      startPracticeSession(pool, "Recall-First MCQ Drill", {
        shuffleQuestions: true,
        shuffleOptions: true,
        includeVariants: true,
        allowedModules: Array.from(selectedModules),
        allowedTypes: ["mcq"],
        recallFirst: true
      });
    } else {
      // Mixed Practice (All Formats + Variations)
      filterTypeEl.value = "all";
      filterCountEl.value = "10";
      if (variantsToggleEl) variantsToggleEl.checked = true;
      if (recallFirstToggleEl) recallFirstToggleEl.checked = false;
      updateMatchCount();
      const recallPool = shuffleArray(ALL_CORE_QUESTIONS.filter((q) => CONSTRUCTED_TYPES.has(q.type))).slice(0, 4);
      const objPool = shuffleArray(ALL_CORE_QUESTIONS.filter((q) => !CONSTRUCTED_TYPES.has(q.type))).slice(0, 6);
      switchView("practice");
      startPracticeSession([...recallPool, ...objPool], "Mixed Practice + Variations", {
        shuffleQuestions: true,
        shuffleOptions: true,
        includeVariants: true,
        allowedModules: Array.from(selectedModules),
        recallFirst: false
      });
    }
  }

  document.querySelectorAll("[data-quick-mode]").forEach((btn) => {
    btn.addEventListener("click", () => launchQuickPracticeMode(btn.dataset.quickMode));
  });

  const dashRecallBtn = document.getElementById("btn-start-recall-dash");
  if (dashRecallBtn) {
    dashRecallBtn.addEventListener("click", () => launchQuickPracticeMode("recall"));
  }

  document.getElementById("btn-start-practice").addEventListener("click", () => {
    const pool = getMatchingPracticeQuestions();
    const countVal = filterCountEl.value;
    const limit = countVal === "all" ? pool.length : Math.min(pool.length, Number(countVal));
    const selected = pool.slice(0, limit);
    const modList =
      filterLessonEl.value !== "all"
        ? filterLessonEl.value
        : Array.from(selectedModules).sort((a, b) => a - b).map((id) => `M${id}`).join(",");
    const typeVal = filterTypeEl.value;
    const allowedTypes =
      typeVal === "all"
        ? null
        : typeVal === "recall_all"
          ? ["open", "compare", "command", "output", "troubleshoot", "steps"]
          : [typeVal];
    startPracticeSession(selected, `${modList} (${filterDiffEl.value})`, {
      includeVariants: Boolean(variantsToggleEl && variantsToggleEl.checked && filterModeEl.value === "standard" && filterLessonEl.value === "all"),
      allowedModules: Array.from(selectedModules),
      allowedTypes,
      difficulty: filterDiffEl.value
    });
  });

  document.getElementById("btn-adaptive-drill").addEventListener("click", () => {
    const now = Date.now();
    const weakAndDue = ALL_CORE_QUESTIONS
      .map((q) => {
        const st = state.questionStats[q.id];
        if (!st || st.attempts === 0) return null;
        const acc = st.correctCount / st.attempts;
        const misses = st.attempts - st.correctCount;
        const overdue = st.nextReviewAt <= now ? 1 : 0;
        const lowBest = typeof st.bestScore === "number" && st.bestScore < 0.85;
        if (misses === 0 && acc >= 0.8 && overdue === 0 && !lowBest) return null;
        const riskScore =
          (st.streak === 0 ? 10 : 0) +
          (lowBest ? 6 : 0) +
          misses * 3 +
          (1 - acc) * 5 +
          overdue * 2 -
          st.streak;
        return { q, riskScore };
      })
      .filter(Boolean)
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 12)
      .map((x) => x.q);

    const adaptive = weakAndDue.length > 0
      ? weakAndDue
      : shuffleArray(ALL_CORE_QUESTIONS.filter((q) => !state.questionStats[q.id] || state.questionStats[q.id].attempts === 0)).slice(0, 12);

    switchView("practice");
    startPracticeSession(
      adaptive,
      weakAndDue.length > 0 ? "Adaptive Weakness & Review Drill" : "Unseen Discovery Drill",
      {
        shuffleQuestions: weakAndDue.length === 0,
        shuffleOptions: true,
        includeVariants: false
      }
    );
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
    const ist = s.itemState;
    const mod = MODULE_BY_ID[q.moduleId];
    const isConstructed = CONSTRUCTED_TYPES.has(q.type);
    const isBookmarked = Boolean(state.bookmarkedQuestions && state.bookmarkedQuestions[q._originalId || q.id]);
    document.getElementById("practice-progress-text").textContent = `Question ${s.index + 1} / ${s.questions.length}`;
    document.getElementById("practice-meta-badge").textContent = `${mod.code} • ${formatDifficulty(q.difficulty)} • ${formatTypeLabel(q.type)}${q.isVariant ? " • Dynamic Variant" : ""}`;

    const card = document.getElementById("practice-question-card");
    const hints = getQuestionHints(q);
    const hintsHtml = ist.hintsRevealed > 0
      ? `<div class="hint-box">
          <strong>Hints (${ist.hintsRevealed} / ${hints.length}):</strong>
          ${hints.slice(0, ist.hintsRevealed).map((h, i) => `<div class="hint-step">${i + 1}. ${formatRichText(h)}</div>`).join("")}
        </div>`
      : "";

    let inputHtml = "";
    const hideChoicesForRecallFirst = s.recallFirst && q.type === "mcq" && !ist.choicesRevealed && !s.submitted;

    if (q.type === "mcq") {
      if (hideChoicesForRecallFirst) {
        inputHtml = `
          <div class="recall-first-box">
            <div style="margin-bottom:8px;"><strong>Recall-First Mode:</strong> Write what you recall in your own words before seeing the 4 options.</div>
            <textarea id="practice-recall-draft" class="recall-textarea" placeholder="Recall the key mechanism or answer first...">${escapeHtml(ist.recallDraft || "")}</textarea>
            <div class="btn-row">
              <button type="button" id="btn-reveal-choices" class="btn btn-primary">Unlock Answer Choices &rarr;</button>
            </div>
          </div>`;
      } else {
        const draftBanner = s.recallFirst && ist.recallDraft && ist.recallDraft.trim()
          ? `<div class="recall-first-box" style="margin-bottom:12px;">
              <strong>Your Recalled Draft:</strong> ${escapeHtml(ist.recallDraft)}
            </div>`
          : "";
        inputHtml = draftBanner + `<div class="options-list">${q.options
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
      }
    } else if (q.type === "multiselect") {
      const selectedArr = Array.isArray(s.userAnswer) ? s.userAnswer.map(Number) : [];
      const selectedSet = new Set(selectedArr);
      const expectedSet = new Set(q.correctIndices || []);
      inputHtml = `
        <div class="muted" style="margin-bottom:8px;"><strong>Multiple Select:</strong> Choose ALL correct answers.</div>
        <div class="options-list">${q.options
          .map((opt, idx) => {
            let cls = "option-btn";
            const isSel = selectedSet.has(idx);
            if (s.submitted) {
              if (expectedSet.has(idx)) cls += " opt-correct";
              else if (isSel) cls += " opt-wrong";
            } else if (isSel) {
              cls += " selected";
            }
            const box = isSel ? "☑" : "☐";
            return `<button type="button" class="${cls}" data-mopt-idx="${idx}" ${s.submitted ? "disabled" : ""}>
              <strong>${box} ${String.fromCharCode(65 + idx)}.</strong>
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
    } else if (isConstructed) {
      const isMono = q.type === "command" || q.type === "output";
      inputHtml = `
        <div style="margin-bottom:14px;">
          <textarea id="practice-recall-input" class="recall-textarea ${isMono ? "mono" : ""}" placeholder="${escapeHtml(q.inputPlaceholder || "Write your complete explanation or command...")}" ${s.submitted ? "disabled" : ""}>${escapeHtml(s.userAnswer || "")}</textarea>
        </div>`;
    } else {
      inputHtml = `
        <div style="margin-bottom:14px;">
          <input id="practice-short-input" type="text" placeholder="${escapeHtml(q.inputPlaceholder || "Type your answer...")}" value="${escapeHtml(s.userAnswer || "")}" ${s.submitted ? "disabled" : ""} />
        </div>`;
    }

    const hintBtnHtml = !s.submitted && ist.hintsRevealed < hints.length
      ? `<button type="button" id="btn-practice-hint" class="btn btn-secondary">Hint (${ist.hintsRevealed}/${hints.length})</button>`
      : "";

    const variantBtnHtml = q.isVariant && q.templateId
      ? `<button type="button" id="btn-fresh-variant" class="btn btn-ghost">Try Fresh Variation</button>`
      : "";

    let actionHtml = "";
    if (!s.submitted) {
      actionHtml = `<div class="btn-row">
        ${hideChoicesForRecallFirst ? "" : `<button id="btn-practice-submit" class="btn btn-primary">${ist.draftAttemptCount > 0 ? "Re-Evaluate Improved Answer" : "Submit Answer"}</button>`}
        ${hintBtnHtml}
        ${variantBtnHtml}
      </div>`;
    } else if (isConstructed) {
      const lastRes = s.results[s.index];
      const evalObj = lastRes ? lastRes.evalResult : ist.lastEval;
      const aiConfigured = window.TTCS_EVALUATOR && window.TTCS_EVALUATOR.isConfigured();
      actionHtml = `<div class="btn-row">
        <button id="btn-practice-next" class="btn btn-primary">${s.index + 1 < s.questions.length ? "Next Question" : "Finish & View Summary"}</button>
        ${!evalObj || !evalObj.isCorrect ? `<button type="button" id="btn-improve-answer" class="btn btn-secondary">&#9998; Improve My Answer</button>` : ""}
        <button type="button" id="btn-eval-ai" class="btn btn-secondary">${aiConfigured ? "Evaluate with AI" : "Configure / Run AI Check"}</button>
        <button type="button" id="btn-copy-ai-prompt" class="btn btn-ghost">Copy AI Prompt</button>
        ${!ist.modelRevealed && (!evalObj || !evalObj.isCorrect) ? `<button type="button" id="btn-reveal-model" class="btn btn-ghost">Reveal Model Answer</button>` : ""}
        ${variantBtnHtml}
      </div>`;
    } else {
      actionHtml = `<div class="btn-row">
        <button id="btn-practice-next" class="btn btn-primary">${s.index + 1 < s.questions.length ? "Next Question" : "Finish & View Summary"}</button>
        ${variantBtnHtml}
      </div>`;
    }

    let evalHtml = "";
    if (s.submitted) {
      const lastRes = s.results[s.index];
      if (isConstructed && lastRes && lastRes.evalResult) {
        evalHtml = renderConstructedEvaluationHtml(q, lastRes.evalResult, {
          modelRevealed: ist.modelRevealed,
          allowSelfCheck: true,
          selfCheckedIds: ist.selfCheckedIds,
          isEvaluatingAI: ist.isEvaluatingAI
        });
      } else if (lastRes) {
        evalHtml = renderEvaluationHtml(q, s.userAnswer, lastRes.isCorrect);
        if ((q.type === "short" || q.type === "fill") && !lastRes.isCorrect) {
          evalHtml += `<div class="btn-row"><button id="btn-override-short" class="btn btn-ghost">My phrasing matches the model answer — count as correct</button></div>`;
        }
      }
    }

    card.innerHTML = `
      <div class="card-header" style="margin-bottom:8px;">
        <div class="muted">
          ${escapeHtml(mod.code)}: ${escapeHtml(mod.title)} &bull; Topic: ${escapeHtml(q.concept)}
          ${q.category ? ` &bull; <span class="badge badge-outline">${escapeHtml(q.category)}</span>` : ""}
          ${formatScopeBadge(q)}
        </div>
        <button type="button" class="btn btn-ghost btn-bookmark ${isBookmarked ? "active" : ""}" data-bookmark-qid="${escapeHtml(q._originalId || q.id)}">
          ${isBookmarked ? "★ Bookmarked" : "☆ Bookmark"}
        </button>
      </div>
      <div class="question-prompt">${formatPromptWithBlanks(q.prompt)}</div>
      ${hintsHtml}
      ${inputHtml}
      ${actionHtml}
      ${evalHtml}
    `;

    card.querySelector("[data-bookmark-qid]").addEventListener("click", () => {
      toggleBookmark(q._originalId || q.id);
      renderPracticeQuestion();
    });

    const hintBtn = document.getElementById("btn-practice-hint");
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        ist.hintsRevealed = Math.min(hints.length, ist.hintsRevealed + 1);
        renderPracticeQuestion();
      });
    }

    const freshBtn = document.getElementById("btn-fresh-variant");
    if (freshBtn && window.TTCS_QUIZ_ENGINE) {
      freshBtn.addEventListener("click", () => {
        const nextVar = window.TTCS_QUIZ_ENGINE.generateFreshVariant(q.templateId, q._variantSeed, q.prompt);
        if (!nextVar) return;
        // Revert score if this question was already scored
        if (s.submitted && s.results[s.index]) {
          s.score = Math.max(0, Math.round((s.score - (s.results[s.index].score || 0)) * 100) / 100);
          s.results.splice(s.index, 1);
        }
        s.questions[s.index] = nextVar;
        s.submitted = false;
        s.userAnswer = null;
        s.itemState = createEmptyItemState();
        renderPracticeQuestion();
      });
    }

    if (!s.submitted) {
      const draftTa = document.getElementById("practice-recall-draft");
      if (draftTa) {
        draftTa.addEventListener("input", () => {
          ist.recallDraft = draftTa.value;
        });
      }
      const revealChoicesBtn = document.getElementById("btn-reveal-choices");
      if (revealChoicesBtn) {
        revealChoicesBtn.addEventListener("click", () => {
          if (!ist.recallDraft || ist.recallDraft.trim().length < 2) {
            alert("Jot down a brief recalled answer first before unlocking the options.");
            return;
          }
          ist.choicesRevealed = true;
          renderPracticeQuestion();
        });
      }

      card.querySelectorAll("[data-opt-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.userAnswer = Number(btn.dataset.optIdx);
          renderPracticeQuestion();
        });
      });
      card.querySelectorAll("[data-mopt-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.moptIdx);
          const cur = Array.isArray(s.userAnswer) ? s.userAnswer.slice() : [];
          const pos = cur.indexOf(idx);
          if (pos === -1) cur.push(idx);
          else cur.splice(pos, 1);
          s.userAnswer = cur;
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
      const recallTa = document.getElementById("practice-recall-input");
      if (recallTa) {
        recallTa.addEventListener("input", () => {
          s.userAnswer = recallTa.value;
        });
      }
      const submitBtn = document.getElementById("btn-practice-submit");
      if (submitBtn) {
        submitBtn.addEventListener("click", () => {
          const grade = gradeQuestion(q, s.userAnswer);
          if (!grade.answered) {
            alert("Please select or enter an answer before submitting.");
            return;
          }
          const prevRes = s.results[s.index] ? s.results[s.index].evalResult : null;
          const qScore = typeof grade.score === "number" ? grade.score : grade.isCorrect ? 1 : 0;

          if (prevRes) {
            const oldScore = typeof prevRes.score === "number" ? prevRes.score : prevRes.isCorrect ? 1 : 0;
            s.score = Math.round((s.score - oldScore + qScore) * 100) / 100;
            recordAttempt(q, grade, prevRes);
          } else {
            s.score = Math.round((s.score + qScore) * 100) / 100;
            recordAttempt(q, grade);
          }

          s.submitted = true;
          ist.draftAttemptCount += 1;
          ist.lastEval = grade;
          s.results[s.index] = {
            q,
            isCorrect: Boolean(grade.isCorrect),
            isPartial: Boolean(grade.isPartial),
            score: qScore,
            userAnswer: s.userAnswer,
            evalResult: grade
          };

          if (
            isConstructed &&
            window.TTCS_EVALUATOR &&
            window.TTCS_EVALUATOR.shouldAutoCallAI(q, grade)
          ) {
            ist.isEvaluatingAI = true;
            renderPracticeQuestion();
            const submittedIdx = s.index;
            const submittedAns = s.userAnswer;
            window.TTCS_EVALUATOR.evaluateWithAI(q, submittedAns, grade, CONCEPT_BY_ID).then((aiRes) => {
              if (!practiceSession || practiceSession !== s || s.index !== submittedIdx) return;
              ist.isEvaluatingAI = false;
              const oldItem = s.results[submittedIdx];
              const oldScore = oldItem ? oldItem.score : qScore;
              const newScore = typeof aiRes.score === "number" ? aiRes.score : oldScore;
              s.score = Math.round((s.score - oldScore + newScore) * 100) / 100;
              recordAttempt(q, aiRes, oldItem ? oldItem.evalResult : grade);
              ist.lastEval = aiRes;
              s.results[submittedIdx] = {
                q,
                isCorrect: Boolean(aiRes.isCorrect),
                isPartial: Boolean(aiRes.isPartial),
                score: newScore,
                userAnswer: submittedAns,
                evalResult: aiRes
              };
              renderPracticeQuestion();
            });
            return;
          }

          renderPracticeQuestion();
        });
      }
    } else {
      const overrideBtn = document.getElementById("btn-override-short");
      if (overrideBtn) {
        overrideBtn.addEventListener("click", () => {
          const last = s.results[s.index];
          if (last && !last.isCorrect) {
            const oldEval = last.evalResult || { isCorrect: false, score: 0 };
            last.isCorrect = true;
            last.score = 1;
            s.score = Math.round((s.score - (oldEval.score || 0) + 1) * 100) / 100;
            recordAttempt(q, { isCorrect: true, isPartial: false, score: 1 }, oldEval);
            renderPracticeQuestion();
          }
        });
      }

      const improveBtn = document.getElementById("btn-improve-answer");
      if (improveBtn) {
        improveBtn.addEventListener("click", () => {
          s.submitted = false;
          renderPracticeQuestion();
          const ta = document.getElementById("practice-recall-input");
          if (ta) ta.focus();
        });
      }

      const revealModelBtn = document.getElementById("btn-reveal-model");
      if (revealModelBtn) {
        revealModelBtn.addEventListener("click", () => {
          ist.modelRevealed = true;
          renderPracticeQuestion();
        });
      }

      const evalAiBtn = document.getElementById("btn-eval-ai");
      if (evalAiBtn && window.TTCS_EVALUATOR) {
        evalAiBtn.addEventListener("click", () => {
          if (!window.TTCS_EVALUATOR.isConfigured()) {
            openAiSettingsModal();
            return;
          }
          const curItem = s.results[s.index];
          const baseEval = curItem ? curItem.evalResult : ist.lastEval;
          ist.isEvaluatingAI = true;
          renderPracticeQuestion();
          const submittedIdx = s.index;
          window.TTCS_EVALUATOR.evaluateWithAI(q, s.userAnswer, baseEval, CONCEPT_BY_ID).then((aiRes) => {
            if (!practiceSession || practiceSession !== s || s.index !== submittedIdx) return;
            ist.isEvaluatingAI = false;
            const oldItem = s.results[submittedIdx];
            const oldScore = oldItem ? oldItem.score : 0;
            const newScore = typeof aiRes.score === "number" ? aiRes.score : oldScore;
            s.score = Math.round((s.score - oldScore + newScore) * 100) / 100;
            recordAttempt(q, aiRes, oldItem ? oldItem.evalResult : baseEval);
            ist.lastEval = aiRes;
            s.results[submittedIdx] = {
              q,
              isCorrect: Boolean(aiRes.isCorrect),
              isPartial: Boolean(aiRes.isPartial),
              score: newScore,
              userAnswer: s.userAnswer,
              evalResult: aiRes
            };
            renderPracticeQuestion();
          });
        });
      }

      const copyPromptBtn = document.getElementById("btn-copy-ai-prompt");
      if (copyPromptBtn && window.TTCS_EVALUATOR) {
        copyPromptBtn.addEventListener("click", () => {
          const promptText = window.TTCS_EVALUATOR.buildGradingPrompt(q, s.userAnswer || "", CONCEPT_BY_ID);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(promptText).then(() => {
              copyPromptBtn.textContent = "Copied!";
              setTimeout(() => { copyPromptBtn.textContent = "Copy AI Prompt"; }, 1800);
            }).catch(() => {
              alert(promptText);
            });
          } else {
            alert(promptText);
          }
        });
      }

      card.querySelectorAll("[data-self-check-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = btn.dataset.selfCheckId;
          if (ist.selfCheckedIds.has(cid)) ist.selfCheckedIds.delete(cid);
          else ist.selfCheckedIds.add(cid);

          // Recompute score credit from self-checked missing rubric criteria
          const item = s.results[s.index];
          if (item && item.evalResult && Array.isArray(q.rubricPoints)) {
            const base = window.TTCS_EVALUATOR.evaluateLocal(q, s.userAnswer);
            const bonusWeight = q.rubricPoints
              .filter((rp) => ist.selfCheckedIds.has(rp.id) && base.conceptsMissing.some((m) => m.id === rp.id))
              .reduce((sum, rp) => sum + (rp.weight || 0), 0);
            const totalW = q.rubricPoints.reduce((sum, rp) => sum + (rp.weight || 1), 0) || 100;
            const origHitW = base.conceptsIncluded.reduce((sum, c) => sum + (c.weight || 0), 0);
            const newComp = Math.min(100, Math.round(((origHitW + bonusWeight) / totalW) * 100));
            const acc = base.subscores.technicalAccuracy;
            const cor = Math.max(base.subscores.correctness, Math.min(100, Math.round(newComp * 0.85 + 15)));
            const newScore = Math.max(base.score, Math.min(1, Math.round(((0.45 * newComp + 0.35 * cor + 0.2 * acc) / 100) * 100) / 100));
            const updated = {
              ...base,
              score: newScore,
              isCorrect: newScore >= 0.85,
              isPartial: newScore >= 0.45 && newScore < 0.85,
              verdict: newScore >= 0.85 ? "mastered" : newScore >= 0.45 ? "partial" : "incorrect",
              subscores: { correctness: cor, completeness: newComp, technicalAccuracy: acc }
            };
            const oldScore = item.score;
            s.score = Math.round((s.score - oldScore + newScore) * 100) / 100;
            recordAttempt(q, updated, item.evalResult);
            item.evalResult = updated;
            item.score = newScore;
            item.isCorrect = updated.isCorrect;
            item.isPartial = updated.isPartial;
          }
          renderPracticeQuestion();
        });
      });

      document.getElementById("btn-practice-next").addEventListener("click", () => {
        if (s.index + 1 < s.questions.length) {
          s.index++;
          s.submitted = false;
          s.userAnswer = null;
          s.itemState = createEmptyItemState();
          renderPracticeQuestion();
        } else {
          finishPracticeSession();
        }
      });
    }
  }

  function finishPracticeSession() {
    const s = practiceSession;
    const roundedScore = Math.round(s.score * 100) / 100;
    const pct = Math.round((roundedScore / s.questions.length) * 100);
    state.sessions.push({
      date: new Date().toISOString(),
      mode: s.label,
      score: roundedScore,
      total: s.questions.length,
      pct,
      seed: s.seed,
      snapshots: s.snapshots
    });
    // Keep snapshots only on the latest 15 sessions to avoid localStorage bloat
    if (state.sessions.length > 15) {
      for (let i = 0; i < state.sessions.length - 15; i++) {
        delete state.sessions[i].snapshots;
      }
    }
    saveState();

    document.getElementById("practice-question-card").classList.add("hidden");
    const summaryEl = document.getElementById("practice-summary");
    summaryEl.classList.remove("hidden");

    const missedOrPartial = s.results.filter((r) => !r.isCorrect);
    summaryEl.innerHTML = `
      <h2>Session Complete</h2>
      <p><strong>Score:</strong> ${roundedScore} / ${s.questions.length} (${pct}%) &bull; <span class="muted">Seed: ${s.seed}</span></p>
      ${
        missedOrPartial.length === 0
          ? `<p class="badge badge-ok">Mastered! All concepts in this drill answered thoroughly.</p>`
          : `<h3>Concepts to Revise</h3><ul>${missedOrPartial
              .map((m) => `<li><strong>${escapeHtml(MODULE_BY_ID[m.q.moduleId].code)} — ${escapeHtml(m.q.concept)} (${Math.round((m.score || 0) * 100)}%):</strong> ${escapeHtml(m.q.revisionTip)}</li>`)
              .join("")}</ul>`
      }
      <div class="btn-row">
        ${
          missedOrPartial.length > 0
            ? `<button id="btn-retry-missed" class="btn btn-primary">&#8635; Retry ${missedOrPartial.length} Missed / Partial Question${missedOrPartial.length === 1 ? "" : "s"}</button>`
            : ""
        }
        <button id="btn-replay-session" class="btn btn-secondary">Replay Exact Session</button>
        <button id="btn-practice-again" class="btn btn-secondary">Back to Practice Setup</button>
      </div>
    `;
    const retryBtn = document.getElementById("btn-retry-missed");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        startPracticeSession(
          missedOrPartial.map((m) => m.q),
          `Retry: ${s.label}`,
          { shuffleQuestions: false, shuffleOptions: true, includeVariants: false }
        );
      });
    }
    document.getElementById("btn-replay-session").addEventListener("click", () => {
      const restored = window.TTCS_QUIZ_ENGINE && s.snapshots
        ? window.TTCS_QUIZ_ENGINE.restoreFromSnapshots(s.snapshots, QUESTION_BY_ID)
        : s.questions;
      startPracticeSession(restored, `Replay: ${s.label}`, { skipEngine: true, seed: s.seed });
    });
    document.getElementById("btn-practice-again").addEventListener("click", () => {
      document.getElementById("btn-exit-practice").click();
    });
  }

  // ---------------- Mock Exam Simulator ----------------
  const MOCK_EXAMS = window.TTCS_MOCK_EXAMS || [];
  let activeMock = null;
  let mockTimerInterval = null;

  function generateRandomizedMockExam(opts) {
    const scope = (opts && opts.scope) || "core";
    const count = Math.max(5, Number((opts && opts.count) || 25));
    const mix = (opts && opts.mix) || "balanced";
    const formatMix = (opts && opts.formatMix) || "standard";
    const includeVariants = Boolean(opts && opts.includeVariants);
    const durationMinutes =
      (opts && opts.durationMinutes) ||
      (count <= 15 ? 20 : count <= 25 ? 40 : count <= 35 ? 60 : count <= 40 ? 75 : 90);

    const maxMod = scope === "core" ? 10 : 12;
    let pool = ALL_QUESTIONS.filter((q) => q.moduleId >= 1 && q.moduleId <= maxMod);
    if (formatMix === "objective") {
      pool = pool.filter((q) => !CONSTRUCTED_TYPES.has(q.type));
    } else if (formatMix === "recall") {
      const recallPool = pool.filter((q) => CONSTRUCTED_TYPES.has(q.type));
      if (recallPool.length >= count) pool = recallPool;
      else pool = pool.filter((q) => CONSTRUCTED_TYPES.has(q.type) || q.type === "short" || q.type === "fill");
    }
    if (mix === "hard") {
      const hardPool = pool.filter((q) => q.difficulty === "advanced" || q.difficulty === "intermediate");
      if (hardPool.length >= count) pool = hardPool;
    }

    // Group by module and shuffle inside each difficulty bucket for stratified sampling
    const byMod = new Map();
    for (let m = 1; m <= maxMod; m++) {
      const mq = pool.filter((q) => q.moduleId === m);
      byMod.set(m, {
        fundamental: shuffleArray(mq.filter((q) => q.difficulty === "fundamental")),
        intermediate: shuffleArray(mq.filter((q) => q.difficulty === "intermediate")),
        advanced: shuffleArray(mq.filter((q) => q.difficulty === "advanced"))
      });
    }

    const picked = [];
    const pickedIds = new Set();
    const desiredDiffOrder =
      mix === "hard"
        ? ["advanced", "intermediate", "advanced", "intermediate", "fundamental"]
        : ["intermediate", "fundamental", "advanced", "intermediate", "fundamental", "advanced"];

    let round = 0;
    while (picked.length < count && round < 40) {
      let addedAny = false;
      for (let m = 1; m <= maxMod && picked.length < count; m++) {
        const buckets = byMod.get(m);
        if (!buckets) continue;
        const pref = desiredDiffOrder[(round + m) % desiredDiffOrder.length];
        const fallbackOrder = [pref, "intermediate", "advanced", "fundamental"];
        let chosen = null;
        for (const d of fallbackOrder) {
          while (buckets[d].length > 0 && pickedIds.has(buckets[d][0].id)) {
            buckets[d].shift();
          }
          if (buckets[d].length > 0) {
            chosen = buckets[d].shift();
            break;
          }
        }
        if (chosen) {
          picked.push(chosen);
          pickedIds.add(chosen.id);
          addedAny = true;
        }
      }
      if (!addedAny) break;
      round++;
    }

    const finalQuestions = shuffleArray(picked);
    const fmtTag = formatMix === "recall" ? "Active Recall " : formatMix === "objective" ? "Objective " : "";
    return {
      id: `RANDOM-${Date.now()}`,
      title: `Randomized ${fmtTag}${scope === "core" ? "Core (M1–M10)" : "Full (M1–M12)"} Exam (${finalQuestions.length}q)`,
      description: "Generated randomized simulation with stratified topic, format, and difficulty coverage.",
      durationMinutes,
      modulesCovered: Array.from({ length: maxMod }, (_, i) => i + 1),
      questionIds: finalQuestions.map((q) => q.id),
      customQuestions: finalQuestions,
      includeVariants,
      formatMix
    };
  }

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

  function launchMockObject(exam) {
    if (!exam) return;
    const isCustom = Array.isArray(exam.customQuestions) && exam.customQuestions.length > 0;
    const rawQuestions = isCustom
      ? exam.customQuestions
      : exam.questionIds.map((id) => QUESTION_BY_ID[id]).filter(Boolean);
    if (rawQuestions.length === 0) return;

    let prepared = { seed: Date.now(), questions: rawQuestions.slice(), snapshots: [] };
    if (window.TTCS_QUIZ_ENGINE) {
      const allowedTypes =
        exam.formatMix === "recall"
          ? ["open", "compare", "command", "output", "troubleshoot", "steps", "short"]
          : exam.formatMix === "objective"
            ? ["mcq", "multiselect", "tf", "short", "fill"]
            : null;
      prepared = window.TTCS_QUIZ_ENGINE.prepareSessionQuestions(rawQuestions, {
        shuffleQuestions: isCustom,
        shuffleOptions: true,
        includeVariants: Boolean(exam.includeVariants),
        variantRatio: 0.2,
        allowedModules: exam.modulesCovered,
        allowedTypes,
        recentIds: state.recentQuestionIds || []
      });
    }

    const timed = document.getElementById("mock-timed-toggle").checked;
    activeMock = {
      exam,
      seed: prepared.seed,
      snapshots: prepared.snapshots,
      questions: prepared.questions,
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

  function startMockExam(examId) {
    const exam = MOCK_EXAMS.find((e) => e.id === examId);
    launchMockObject(exam);
  }

  document.getElementById("btn-start-random-mock").addEventListener("click", () => {
    const scope = document.getElementById("gen-mock-scope").value;
    const count = Number(document.getElementById("gen-mock-count").value);
    const mix = document.getElementById("gen-mock-mix").value;
    const formatEl = document.getElementById("gen-mock-format");
    const varsEl = document.getElementById("gen-mock-variants-toggle");
    const formatMix = formatEl ? formatEl.value : "standard";
    const includeVariants = Boolean(varsEl && varsEl.checked);
    launchMockObject(generateRandomizedMockExam({ scope, count, mix, formatMix, includeVariants }));
  });

  document.querySelectorAll("[data-mock-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [countStr, durStr, scope, mix] = btn.dataset.mockPreset.split(":");
      document.getElementById("gen-mock-scope").value = scope;
      document.getElementById("gen-mock-count").value = countStr;
      document.getElementById("gen-mock-mix").value = mix;
      const formatEl = document.getElementById("gen-mock-format");
      const varsEl = document.getElementById("gen-mock-variants-toggle");
      launchMockObject(
        generateRandomizedMockExam({
          scope,
          count: Number(countStr),
          durationMinutes: Number(durStr),
          mix,
          formatMix: formatEl ? formatEl.value : "standard",
          includeVariants: Boolean(varsEl && varsEl.checked)
        })
      );
    });
  });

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
    } else if (q.type === "multiselect") {
      const selSet = new Set(Array.isArray(currentAns) ? currentAns.map(Number) : []);
      inputHtml = `
        <div class="muted" style="margin-bottom:8px;"><strong>Multiple Select:</strong> Choose ALL correct answers.</div>
        <div class="options-list">${q.options
          .map((opt, idx) => {
            const isSel = selSet.has(idx);
            return `<button type="button" class="option-btn ${isSel ? "selected" : ""}" data-mock-mopt="${idx}">
              <strong>${isSel ? "☑" : "☐"} ${String.fromCharCode(65 + idx)}.</strong>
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
    } else if (CONSTRUCTED_TYPES.has(q.type)) {
      const isMono = q.type === "command" || q.type === "output";
      inputHtml = `<div style="margin-bottom:14px;">
        <textarea id="mock-recall-input" class="recall-textarea ${isMono ? "mono" : ""}" placeholder="${escapeHtml(q.inputPlaceholder || "Write your complete explanation or command...")}">${escapeHtml(currentAns || "")}</textarea>
      </div>`;
    } else {
      inputHtml = `<div style="margin-bottom:14px;">
        <input id="mock-short-input" type="text" placeholder="${escapeHtml(q.inputPlaceholder || "Type your answer...")}" value="${escapeHtml(currentAns || "")}" />
      </div>`;
    }

    const isFlagged = m.flagged.has(q.id);
    const card = document.getElementById("mock-question-card");
    card.innerHTML = `
      <div class="card-header">
        <span class="muted">${escapeHtml(mod.code)}: ${escapeHtml(mod.title)} &bull; ${escapeHtml(formatDifficulty(q.difficulty))} &bull; ${escapeHtml(formatTypeLabel(q.type))}</span>
        <button id="btn-mock-flag" class="btn btn-ghost">${isFlagged ? "Unflag" : "Flag for Review"}</button>
      </div>
      <div class="question-prompt">${formatPromptWithBlanks(q.prompt)}</div>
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
    card.querySelectorAll("[data-mock-mopt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.mockMopt);
        const cur = Array.isArray(m.answers[q.id]) ? m.answers[q.id].slice() : [];
        const pos = cur.indexOf(idx);
        if (pos === -1) cur.push(idx);
        else cur.splice(pos, 1);
        m.answers[q.id] = cur;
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
    const recallTa = document.getElementById("mock-recall-input");
    if (recallTa) {
      recallTa.addEventListener("input", () => {
        m.answers[q.id] = recallTa.value;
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
        const hasAns = Array.isArray(ans)
          ? ans.length > 0
          : ans !== undefined && ans !== null && String(ans).trim() !== "";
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
      return Array.isArray(a) ? a.length === 0 : a === undefined || a === null || String(a).trim() === "";
    }).length;
    if (unanswered > 0 && !confirm(`You have ${unanswered} unanswered question(s). Submit and grade now?`)) {
      return;
    }
    finishMockExam();
  });

  function finishMockExam() {
    clearInterval(mockTimerInterval);
    const m = activeMock;
    let rawScore = 0;
    const modBreakdown = {};
    const diffBreakdown = { fundamental: [0, 0], intermediate: [0, 0], advanced: [0, 0] };
    const failedConcepts = [];

    const graded = m.questions.map((q) => {
      const ans = m.answers[q.id];
      const res = gradeQuestion(q, ans);
      const qScore = typeof res.score === "number" ? res.score : res.isCorrect ? 1 : 0;
      recordAttempt(q, res);
      rawScore += qScore;
      if (!res.isCorrect) {
        failedConcepts.push({ moduleCode: MODULE_BY_ID[q.moduleId].code, concept: q.concept, tip: q.revisionTip });
      }

      if (!modBreakdown[q.moduleId]) modBreakdown[q.moduleId] = [0, 0];
      modBreakdown[q.moduleId][1]++;
      modBreakdown[q.moduleId][0] += qScore;

      diffBreakdown[q.difficulty][1]++;
      diffBreakdown[q.difficulty][0] += qScore;

      return { q, ans, isCorrect: Boolean(res.isCorrect), isPartial: Boolean(res.isPartial), score: qScore, evalResult: res };
    });

    const score = Math.round(rawScore * 100) / 100;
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
      seed: m.seed,
      snapshots: m.snapshots,
      failedConcepts: failedConcepts.map((f) => `${f.moduleCode}: ${f.concept}`)
    });
    if (state.mockHistory.length > 10) {
      for (let i = 0; i < state.mockHistory.length - 10; i++) {
        delete state.mockHistory[i].snapshots;
      }
    }
    saveState();

    activeMock = null;
    document.getElementById("mock-runner").classList.add("hidden");
    const reportEl = document.getElementById("mock-report");
    reportEl.classList.remove("hidden");

    const modRows = Object.entries(modBreakdown)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([mid, [c, t]]) => {
        const mod = MODULE_BY_ID[Number(mid)];
        const cDisp = Math.round(c * 100) / 100;
        const mp = Math.round((c / t) * 100);
        return `<tr><td>${escapeHtml(mod.code)}: ${escapeHtml(mod.title)}</td><td>${cDisp} / ${t}</td><td>${mp}%</td></tr>`;
      })
      .join("");

    const diffRows = Object.entries(diffBreakdown)
      .filter(([, [, t]]) => t > 0)
      .map(([d, [c, t]]) => {
        const cDisp = Math.round(c * 100) / 100;
        return `<tr><td>${formatDifficulty(d)}</td><td>${cDisp} / ${t}</td><td>${Math.round((c / t) * 100)}%</td></tr>`;
      })
      .join("");

    const missedQuestions = graded.filter((g) => !g.isCorrect).map((g) => g.q);
    const writtenCount = graded.filter((g) => CONSTRUCTED_TYPES.has(g.q.type) && String(g.ans || "").trim()).length;

    function formatUserMockAnswer(g) {
      if (g.q.type === "mcq" && g.ans !== undefined) {
        return `${String.fromCharCode(65 + Number(g.ans))}. ${g.q.options[Number(g.ans)]}`;
      }
      if (g.q.type === "multiselect" && Array.isArray(g.ans) && g.ans.length > 0) {
        return g.ans
          .slice()
          .sort((a, b) => a - b)
          .map((idx) => `${String.fromCharCode(65 + Number(idx))}. ${g.q.options[Number(idx)]}`)
          .join("; ");
      }
      if (g.ans !== undefined && g.ans !== "" && !(Array.isArray(g.ans) && g.ans.length === 0)) {
        return String(g.ans);
      }
      return "(unanswered)";
    }

    reportEl.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h2>Exam Report: ${escapeHtml(m.exam.title)}</h2>
          <div class="btn-row" style="margin-top:0;">
            ${
              writtenCount > 0 && window.TTCS_EVALUATOR && window.TTCS_EVALUATOR.isConfigured()
                ? `<button id="btn-mock-ai-grade" class="btn btn-secondary">AI Check Written Answers (${writtenCount})</button>`
                : ""
            }
            ${
              missedQuestions.length > 0
                ? `<button id="btn-mock-drill-weak" class="btn btn-primary">Drill ${missedQuestions.length} Missed / Partial &rarr;</button>`
                : ""
            }
            <button id="btn-back-to-mocks" class="btn btn-secondary">All Mock Exams</button>
          </div>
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
          .map((g, i) => {
            const bm = Boolean(state.bookmarkedQuestions && state.bookmarkedQuestions[g.q._originalId || g.q.id]);
            const badgeCls = g.isCorrect ? "badge-ok" : g.isPartial ? "badge-warn" : "badge-err";
            const badgeTxt = g.isCorrect ? "PASS" : g.isPartial ? `PARTIAL (${Math.round(g.score * 100)}%)` : "MISS";
            const evalBlock = CONSTRUCTED_TYPES.has(g.q.type)
              ? renderConstructedEvaluationHtml(g.q, g.evalResult, { modelRevealed: true })
              : renderEvaluationHtml(g.q, g.ans, g.isCorrect);
            return `
          <details class="review-item" ${!g.isCorrect ? "open" : ""}>
            <summary>
              <span class="badge ${badgeCls}">${badgeTxt}</span>
              Q${i + 1} (${escapeHtml(MODULE_BY_ID[g.q.moduleId].code)} &bull; ${escapeHtml(formatDifficulty(g.q.difficulty))} &bull; ${escapeHtml(formatTypeLabel(g.q.type))}): ${escapeHtml(g.q.concept)}
            </summary>
            <div class="btn-row" style="margin-top:8px;">
              <button type="button" class="btn btn-ghost btn-xs btn-bookmark ${bm ? "active" : ""}" data-report-bm="${escapeHtml(g.q._originalId || g.q.id)}">${bm ? "★ Bookmarked" : "☆ Bookmark"}</button>
            </div>
            <div class="question-prompt">${formatPromptWithBlanks(g.q.prompt)}</div>
            <div class="muted"><strong>Your answer:</strong> ${escapeHtml(formatUserMockAnswer(g))}</div>
            ${evalBlock}
          </details>`;
          })
          .join("")}
      </div>
    `;

    reportEl.querySelectorAll("[data-report-bm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nowBm = toggleBookmark(btn.dataset.reportBm);
        btn.classList.toggle("active", nowBm);
        btn.textContent = nowBm ? "★ Bookmarked" : "☆ Bookmark";
      });
    });

    const aiGradeBtn = document.getElementById("btn-mock-ai-grade");
    if (aiGradeBtn && window.TTCS_EVALUATOR) {
      aiGradeBtn.addEventListener("click", async () => {
        aiGradeBtn.disabled = true;
        aiGradeBtn.textContent = "Evaluating written answers...";
        for (const g of graded) {
          if (CONSTRUCTED_TYPES.has(g.q.type) && String(g.ans || "").trim()) {
            const aiRes = await window.TTCS_EVALUATOR.evaluateWithAI(g.q, g.ans, g.evalResult, CONCEPT_BY_ID);
            g.evalResult = aiRes;
            g.isCorrect = Boolean(aiRes.isCorrect);
            g.isPartial = Boolean(aiRes.isPartial);
            g.score = typeof aiRes.score === "number" ? aiRes.score : g.score;
          }
        }
        aiGradeBtn.textContent = "AI Check Complete";
        // Re-render review cards in place
        const detailsEls = reportEl.querySelectorAll(".review-item");
        graded.forEach((g, idx) => {
          if (CONSTRUCTED_TYPES.has(g.q.type) && detailsEls[idx]) {
            const box = detailsEls[idx].querySelector(".eval-box");
            if (box) box.outerHTML = renderConstructedEvaluationHtml(g.q, g.evalResult, { modelRevealed: true });
          }
        });
      });
    }

    const drillWeakBtn = document.getElementById("btn-mock-drill-weak");
    if (drillWeakBtn) {
      drillWeakBtn.addEventListener("click", () => {
        switchView("practice");
        startPracticeSession(missedQuestions, `Mock Weak Areas (${m.exam.title})`);
      });
    }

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
    return direct.length >= 4 ? out.slice(0, Math.min(8, Math.max(direct.length, 6))) : out.slice(0, 6);
  }

  function getLessonMasteryStats(lesson) {
    const qs = ALL_QUESTIONS.filter((q) => q.lessonId === lesson.id);
    const pool = qs.length > 0 ? qs : getQuestionsForLesson(lesson);
    let mastered = 0;
    let attempted = 0;
    pool.forEach((q) => {
      const st = state.questionStats[q.id];
      if (st && st.attempts > 0) {
        attempted++;
        if (st.streak >= 1 && st.correctCount / st.attempts >= 0.6) mastered++;
      }
    });
    return { mastered, attempted, total: pool.length };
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

  function renderVideoCardHtml(v) {
    const mod = MODULE_BY_ID[v.moduleId];
    const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(v.youtubeId)}`;
    return `
      <div class="video-card" data-video-id="${escapeHtml(v.id)}">
        <div class="video-meta-row">
          <span class="badge">${escapeHtml(mod ? mod.code : "M" + v.moduleId)} &bull; ${escapeHtml(v.duration)}</span>
          <span class="muted">${escapeHtml(v.channel)}</span>
        </div>
        <h4 class="video-title">${escapeHtml(v.title)}</h4>
        <p class="video-why">${escapeHtml(v.whyWatch)}</p>
        <div class="concept-pill-row" style="margin-bottom:10px;">
          ${(v.conceptsCovered || []).map((c) => `<span class="badge badge-outline">${escapeHtml(c)}</span>`).join("")}
        </div>
        <div class="video-embed-slot" id="video-slot-${escapeHtml(v.id)}">
          <div class="btn-row" style="margin-top:0;">
            <button type="button" class="btn btn-primary btn-xs" data-embed-yt="${escapeHtml(v.youtubeId)}" data-slot-id="video-slot-${escapeHtml(v.id)}">&#9654; Play Video Here</button>
            <a class="btn btn-secondary btn-xs" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer">Open on YouTube &rarr;</a>
          </div>
        </div>
      </div>`;
  }

  function bindVideoEmbedHandlers(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll("[data-embed-yt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const yid = btn.dataset.embedYt;
        const slot = document.getElementById(btn.dataset.slotId);
        if (!slot || !yid) return;
        const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(yid)}?rel=0`;
        const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(yid)}`;
        slot.innerHTML = `
          <div class="video-embed-frame">
            <iframe
              src="${escapeHtml(embedUrl)}"
              title="YouTube educational video"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen></iframe>
          </div>
          <div class="muted small-mt">
            If embedded playback is blocked offline or by browser policy, <a href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer">open directly on YouTube &rarr;</a>
          </div>`;
      });
    });
  }

  function openVideoLibraryDrawer(pushHistory = true) {
    if (pushHistory && activeDrawerView && activeDrawerView.type !== "videos") {
      drawerHistory.push(activeDrawerView);
    }
    activeDrawerView = { type: "videos", modId: "all" };
    updateDrawerBackBtn();
    showDrawerShell();
    renderVideoLibraryDrawer();
  }

  function renderVideoLibraryDrawer() {
    const modFilter = (activeDrawerView && activeDrawerView.modId) || "all";
    const filtered = ALL_VIDEOS.filter((v) => modFilter === "all" || String(v.moduleId) === modFilter);
    drawerBodyEl.innerHTML = `
      <h2 class="drawer-title">Curated Video Library (${ALL_VIDEOS.length})</h2>
      <p class="muted" style="margin-top:0;">Short, vetted explanations mapped to key TTCS exam topics. Click Play to watch inline or open directly on YouTube.</p>
      <div class="glossary-controls" style="grid-template-columns:1fr;">
        <select id="video-mod-filter">
          <option value="all" ${modFilter === "all" ? "selected" : ""}>All Modules (M1–M12)</option>
          ${MODULES.map(
            (m) => `<option value="${m.id}" ${modFilter === String(m.id) ? "selected" : ""}>${escapeHtml(m.code)}: ${escapeHtml(m.title)}</option>`
          ).join("")}
        </select>
      </div>
      <div class="video-grid">
        ${filtered.map(renderVideoCardHtml).join("")}
      </div>
    `;
    bindVideoEmbedHandlers(drawerBodyEl);
    const modSel = document.getElementById("video-mod-filter");
    modSel.addEventListener("change", () => {
      activeDrawerView.modId = modSel.value;
      renderVideoLibraryDrawer();
    });
  }

  drawerBackBtn.addEventListener("click", () => {
    const prev = drawerHistory.pop();
    if (!prev) {
      updateDrawerBackBtn();
      return;
    }
    if (prev.type === "concept") openConceptDrawer(prev.id, false);
    else if (prev.type === "videos") openVideoLibraryDrawer(false);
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
  document.getElementById("btn-open-videos").addEventListener("click", () => openVideoLibraryDrawer(true));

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
                const lStat = getLessonMasteryStats(l);
                return `
                  <button type="button" class="roadmap-step-btn ${isDone ? "done" : ""} ${isActive ? "active" : ""}" data-lesson-id="${l.id}">
                    <span class="step-icon">${icon}</span>
                    <span style="flex:1;">${l.lessonNumber}. ${escapeHtml(l.title)}</span>
                    <span class="step-stat">${lStat.mastered}/${lStat.total}</span>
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
    const lessonStat = getLessonMasteryStats(lesson);
    const lessonVideos = ALL_VIDEOS.filter((v) => Array.isArray(v.lessonIds) && v.lessonIds.includes(lesson.id));
    const videosHtml = lessonVideos.length
      ? `
        <div class="video-section">
          <h3>Curated Video Explanations (${lessonVideos.length})</h3>
          <div class="video-grid">
            ${lessonVideos.map(renderVideoCardHtml).join("")}
          </div>
        </div>`
      : "";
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
            ${mod && mod.isBonus ? '<span class="badge-bonus">Bonus Exam Lab</span>' : '<span class="badge-scope-course">Course Slides</span>'}
            <span class="badge badge-outline">~${lesson.readMinutes} min read</span>
            <span class="badge badge-outline">${escapeHtml(lesson.lectureRefs)}</span>
            <span class="badge badge-outline">Quiz Mastery: ${lessonStat.mastered}/${lessonStat.total}</span>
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
        ${videosHtml}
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
    bindVideoEmbedHandlers(readerEl);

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

  // ---------------- AI Evaluator Settings Modal ----------------
  const aiBackdropEl = document.getElementById("ai-settings-backdrop");
  const aiModalEl = document.getElementById("ai-settings-modal");
  const aiBtnEl = document.getElementById("btn-ai-settings");

  function updateAiButtonLabel() {
    if (!aiBtnEl || !window.TTCS_EVALUATOR) return;
    const cfg = window.TTCS_EVALUATOR.loadConfig();
    if (window.TTCS_EVALUATOR.isConfigured(cfg)) {
      const modeTxt = cfg.mode === "smart" ? "Smart" : "Always";
      aiBtnEl.textContent = `Evaluator: ${cfg.provider} (${modeTxt})`;
    } else {
      aiBtnEl.textContent = "Evaluator: Offline Rubric";
    }
  }

  function populateAiSettingsForm(cfg) {
    if (!cfg) return;
    document.getElementById("ai-mode-select").value = cfg.mode || "offline";
    document.getElementById("ai-provider-select").value = cfg.provider || "gemini";
    document.getElementById("ai-model-input").value = cfg.model || "";
    document.getElementById("ai-baseurl-input").value = cfg.baseUrl || "";
    document.getElementById("ai-apikey-input").value = cfg.apiKey || "";
    const st = cfg.stats || {};
    document.getElementById("ai-usage-stats").textContent =
      `API calls this browser: ${st.calls || 0} (est. ~${st.estInputTokens || 0} in / ~${st.estOutputTokens || 0} out tokens)`;
    document.getElementById("ai-test-status").textContent = "";
  }

  function openAiSettingsModal() {
    if (!window.TTCS_EVALUATOR) return;
    populateAiSettingsForm(window.TTCS_EVALUATOR.loadConfig());
    aiBackdropEl.classList.remove("hidden");
    aiModalEl.classList.remove("hidden");
  }

  function closeAiSettingsModal() {
    aiBackdropEl.classList.add("hidden");
    aiModalEl.classList.add("hidden");
  }

  function readAiFormConfig() {
    const prev = window.TTCS_EVALUATOR ? window.TTCS_EVALUATOR.loadConfig() : { stats: {} };
    return {
      mode: document.getElementById("ai-mode-select").value,
      provider: document.getElementById("ai-provider-select").value,
      model: document.getElementById("ai-model-input").value.trim(),
      baseUrl: document.getElementById("ai-baseurl-input").value.trim(),
      apiKey: document.getElementById("ai-apikey-input").value.trim(),
      stats: prev.stats || { calls: 0, estInputTokens: 0, estOutputTokens: 0 }
    };
  }

  if (aiBtnEl) aiBtnEl.addEventListener("click", openAiSettingsModal);
  document.getElementById("btn-ai-close").addEventListener("click", closeAiSettingsModal);
  aiBackdropEl.addEventListener("click", closeAiSettingsModal);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && aiModalEl && !aiModalEl.classList.contains("hidden")) {
      closeAiSettingsModal();
    }
  });

  document.getElementById("btn-ai-save").addEventListener("click", () => {
    if (!window.TTCS_EVALUATOR) return;
    const cfg = readAiFormConfig();
    if (cfg.mode === "offline" && (cfg.apiKey.length >= 8 || cfg.provider === "ollama")) {
      cfg.mode = "smart";
      document.getElementById("ai-mode-select").value = "smart";
    }
    window.TTCS_EVALUATOR.saveConfig(cfg);
    updateAiButtonLabel();
    document.getElementById("ai-test-status").textContent =
      cfg.mode === "offline"
        ? "Saved (Offline Rubric mode active)."
        : `Settings saved! Active mode: ${cfg.mode === "smart" ? "Smart Hybrid" : "Always AI"} (${cfg.provider}).`;
  });

  document.getElementById("btn-ai-clear").addEventListener("click", () => {
    if (!window.TTCS_EVALUATOR) return;
    const def = window.TTCS_EVALUATOR.clearConfig();
    populateAiSettingsForm(def);
    updateAiButtonLabel();
    document.getElementById("ai-test-status").textContent = "Cleared saved API settings.";
  });

  document.getElementById("btn-ai-test").addEventListener("click", async () => {
    if (!window.TTCS_EVALUATOR) return;
    const statusEl = document.getElementById("ai-test-status");
    const cfg = readAiFormConfig();
    const t0 = Date.now();
    statusEl.textContent = "Testing connection (waiting for model response)...";
    try {
      const res = await window.TTCS_EVALUATOR.testConnection(cfg);
      const sec = ((Date.now() - t0) / 1000).toFixed(1);
      if (res && res.modelUsed && !cfg.model) {
        document.getElementById("ai-model-input").value = res.modelUsed;
      }
      statusEl.textContent = `Connection succeeded in ${sec}s! Model (${(res && res.modelUsed) || cfg.model || "default"}) returned valid JSON. Click Save Settings to enable.`;
    } catch (err) {
      statusEl.textContent = `Connection failed: ${err.message}`;
    }
  });

  window.TTCS_TEST_HOOKS = {
    gradeQuestion,
    normalizeShort,
    linkConceptsInHtml,
    getQuestionsForLesson,
    getQuestionsForConcept,
    generateRandomizedMockExam,
    toggleBookmark,
    prepareSessionQuestions: (...args) =>
      window.TTCS_QUIZ_ENGINE ? window.TTCS_QUIZ_ENGINE.prepareSessionQuestions(...args) : null,
    evaluateLocal: (...args) =>
      window.TTCS_EVALUATOR ? window.TTCS_EVALUATOR.evaluateLocal(...args) : null,
    getAllQuestions: () => ALL_QUESTIONS.slice()
  };

  // ---------------- Boot ----------------
  updateAiButtonLabel();
  renderModuleChips();
  populateLessonFilter();
  updateMatchCount();
  renderMockSelector();
  renderDashboard();
})();
