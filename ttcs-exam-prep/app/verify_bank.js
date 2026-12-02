const fs = require("fs");
const path = require("path");
const vm = require("vm");

const appDir = __dirname;
let failures = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failures++;
  }
}

const dataFiles = [
  "data/modules.js",
  "data/lessons_1_2.js",
  "data/lessons_3_4.js",
  "data/lessons_5_6.js",
  "data/lessons_7_8.js",
  "data/lessons_9_10.js",
  "data/lessons_11_12.js",
  "data/concepts.js",
  "data/videos.js",
  "data/questions_1_5.js",
  "data/questions_6_10.js",
  "data/questions_11_12.js",
  "data/questions_extra.js",
  "data/questions_bank_a.js",
  "data/questions_bank_b.js",
  "data/questions_bank_c.js",
  "data/questions_recall.js",
  "data/question_variants.js",
  "data/mock_exams.js",
  "evaluator.js",
  "quiz_engine.js",
  "widgets.js"
];

const sandbox = { window: {}, console };
sandbox.window = sandbox;

for (const rel of dataFiles) {
  const fullPath = path.join(appDir, rel);
  assert(fs.existsSync(fullPath), `Missing file ${rel}`);
  const code = fs.readFileSync(fullPath, "utf8");
  try {
    vm.runInNewContext(code, sandbox, { filename: rel });
  } catch (err) {
    console.error(`FAIL syntax/runtime in ${rel}:`, err.message);
    failures++;
  }
}

// Syntax-check app.js
try {
  const appCode = fs.readFileSync(path.join(appDir, "app.js"), "utf8");
  new vm.Script(appCode, { filename: "app.js" });
} catch (err) {
  console.error("FAIL syntax in app.js:", err.message);
  failures++;
}

// Check index.html scripts and no type="module"
const indexHtml = fs.readFileSync(path.join(appDir, "index.html"), "utf8");
assert(!/type\s*=\s*["']module["']/i.test(indexHtml), "index.html must not use type=\"module\" for file:/// compatibility");
const scriptSrcs = [...indexHtml.matchAll(/<script\s+src=["']([^"']+)["']>/g)].map((m) => m[1]);
for (const src of [...dataFiles, "app.js"]) {
  assert(scriptSrcs.includes(src), `index.html missing script tag for ${src}`);
  assert(fs.existsSync(path.join(appDir, src)), `Referenced script does not exist: ${src}`);
}

const modules = sandbox.window.TTCS_MODULES || [];
const errata = sandbox.window.TTCS_ERRATA || [];
assert(modules.length === 12, `Expected 12 modules, got ${modules.length}`);
assert(errata.length === 16, `Expected 16 errata items, got ${errata.length}`);

const checkIds = new Set();
for (const m of modules) {
  assert(Array.isArray(m.checklist) && m.checklist.length >= 4, `Module ${m.id} checklist incomplete`);
  if (m.id >= 11) {
    assert(m.isBonus === true, `Bonus module ${m.id} missing isBonus: true`);
  } else {
    assert(!m.isBonus, `Core slide module ${m.id} should not have isBonus: true`);
  }
  for (const item of m.checklist) {
    assert(!checkIds.has(item.id), `Duplicate checklist id ${item.id}`);
    checkIds.add(item.id);
  }
}

// Questions verification (34 per module * 12 = 408 core [360 + 48 recall] + 15 mock bonus = 423)
const coreQuestions = [
  ...(sandbox.window.TTCS_QUESTIONS_1_5 || []),
  ...(sandbox.window.TTCS_QUESTIONS_6_10 || []),
  ...(sandbox.window.TTCS_QUESTIONS_11_12 || []),
  ...(sandbox.window.TTCS_QUESTIONS_EXTRA || []),
  ...(sandbox.window.TTCS_QUESTIONS_BANK_A || []),
  ...(sandbox.window.TTCS_QUESTIONS_BANK_B || []),
  ...(sandbox.window.TTCS_QUESTIONS_BANK_C || []),
  ...(sandbox.window.TTCS_QUESTIONS_RECALL || [])
];
const recallQuestions = sandbox.window.TTCS_QUESTIONS_RECALL || [];
const mockExams = sandbox.window.TTCS_MOCK_EXAMS || [];
const mockBonus = sandbox.window.TTCS_MOCK_BONUS_QUESTIONS || [];
const allQuestions = [...coreQuestions, ...mockBonus];
const constructedTypes = new Set(["open", "compare", "command", "output", "troubleshoot", "steps"]);

assert(recallQuestions.length === 48, `Expected 48 active recall questions, got ${recallQuestions.length}`);
assert(coreQuestions.length === 408, `Expected 408 core questions, got ${coreQuestions.length}`);
assert(mockBonus.length === 15, `Expected 15 mock bonus questions, got ${mockBonus.length}`);
assert(allQuestions.length === 423, `Expected 423 total questions, got ${allQuestions.length}`);
assert(mockExams.length === 4, `Expected 4 mock exams, got ${mockExams.length}`);

const qIds = new Set();
const normPrompts = new Map();
const placeholderRe = /\b(TODO|TBD|coming soon|placeholder)\b/i;

for (const q of allQuestions) {
  assert(q.id && !qIds.has(q.id), `Duplicate or missing question id: ${q.id}`);
  qIds.add(q.id);
  assert(q.moduleId >= 1 && q.moduleId <= 12, `Invalid moduleId on ${q.id}`);
  assert(["fundamental", "intermediate", "advanced"].includes(q.difficulty), `Invalid difficulty on ${q.id}`);
  assert(["mcq", "multiselect", "tf", "fill", "short", "open", "compare", "command", "output", "troubleshoot", "steps"].includes(q.type), `Invalid type on ${q.id}`);
  assert(q.prompt && q.explanation && q.concept && q.lectureRef, `Missing metadata on ${q.id}`);
  const normP = q.prompt.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  assert(!normPrompts.has(normP), `Duplicate question prompt between ${q.id} and ${normPrompts.get(normP)}`);
  normPrompts.set(normP, q.id);

  if (q.type === "mcq") {
    assert(Array.isArray(q.options) && q.options.length === 4, `MCQ options must have length 4 on ${q.id}`);
    assert(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4, `MCQ correctIndex invalid on ${q.id}`);
    assert(q.wrongReasons && Object.keys(q.wrongReasons).length === 3, `MCQ wrongReasons must have 3 keys on ${q.id}`);
    for (let i = 0; i < 4; i++) {
      if (i !== q.correctIndex) {
        assert(typeof q.wrongReasons[String(i)] === "string" && q.wrongReasons[String(i)].length > 0, `MCQ ${q.id} missing wrongReasons["${i}"]`);
      }
    }
  } else if (q.type === "multiselect") {
    assert(Array.isArray(q.options) && q.options.length === 4, `MultiSelect options must have length 4 on ${q.id}`);
    assert(Array.isArray(q.correctIndices) && q.correctIndices.length >= 2, `MultiSelect needs >=2 correctIndices on ${q.id}`);
    assert(q.optionReasons && Object.keys(q.optionReasons).length === 4, `MultiSelect needs optionReasons for all 4 options on ${q.id}`);
    for (const idx of q.correctIndices) {
      assert(Number.isInteger(idx) && idx >= 0 && idx < 4, `MultiSelect invalid index ${idx} on ${q.id}`);
    }
  } else if (q.type === "tf") {
    assert(typeof q.correctBool === "boolean", `T/F correctBool must be boolean on ${q.id}`);
  } else if (q.type === "fill") {
    assert(q.prompt.includes("_____"), `Fill question ${q.id} prompt must contain _____`);
    assert(Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length >= 1, `Fill acceptedAnswers missing on ${q.id}`);
  } else if (q.type === "short") {
    assert(Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length >= 1, `Short acceptedAnswers missing on ${q.id}`);
  } else if (constructedTypes.has(q.type)) {
    assert(Array.isArray(q.rubricPoints) && q.rubricPoints.length >= 2, `Active recall ${q.id} must have >=2 rubricPoints`);
    assert(Array.isArray(q.hints) && q.hints.length >= 2, `Active recall ${q.id} must have >=2 hints`);
    assert(q.modelAnswer && q.modelAnswer.length > 5, `Active recall ${q.id} missing modelAnswer`);
  }
}

for (const reqType of ["mcq", "multiselect", "tf", "fill", "short"]) {
  const cnt = allQuestions.filter((q) => q.type === reqType).length;
  assert(cnt >= 20, `Expected >=20 questions of type "${reqType}", got ${cnt}`);
}
for (const reqRecallType of ["open", "compare", "command", "output", "troubleshoot", "steps"]) {
  const cnt = recallQuestions.filter((q) => q.type === reqRecallType).length;
  assert(cnt >= 2, `Expected >=2 active recall questions of type "${reqRecallType}", got ${cnt}`);
}

for (let m = 1; m <= 12; m++) {
  const mq = coreQuestions.filter((q) => q.moduleId === m);
  assert(mq.length === 34, `Module ${m} expected 34 core questions, got ${mq.length}`);
  assert(mq.filter((q) => q.difficulty === "fundamental").length >= 8, `Module ${m} expected >=8 fundamental`);
  assert(mq.filter((q) => q.difficulty === "intermediate").length >= 8, `Module ${m} expected >=8 intermediate`);
  assert(mq.filter((q) => q.difficulty === "advanced").length >= 8, `Module ${m} expected >=8 advanced`);
  assert(mq.filter((q) => q.type === "tf").length >= 3, `Module ${m} expected >=3 tf`);
  assert(mq.filter((q) => q.type === "short" || q.type === "fill").length >= 5, `Module ${m} expected >=5 short/fill`);
  assert(mq.filter((q) => q.type === "multiselect").length >= 2, `Module ${m} expected >=2 multiselect`);
  assert(mq.filter((q) => constructedTypes.has(q.type)).length === 4, `Module ${m} expected 4 active recall questions`);
}

// Quality Gate 1: MCQ Bias & Length Balance
const allMcqs = allQuestions.filter((q) => q.type === "mcq");
const mcqIdxDist = [0, 0, 0, 0];
let mcqLongestCorrect = 0;
let sumCorrectLen = 0;
let sumWrongLen = 0;
let wrongOptionCount = 0;
for (const q of allMcqs) {
  mcqIdxDist[q.correctIndex]++;
  const lens = q.options.map((o) => o.length);
  const cLen = lens[q.correctIndex];
  const wLens = lens.filter((_, i) => i !== q.correctIndex);
  const avgW = wLens.reduce((a, b) => a + b, 0) / 3;
  sumCorrectLen += cLen;
  sumWrongLen += wLens.reduce((a, b) => a + b, 0);
  wrongOptionCount += 3;
  if (cLen === Math.max(...lens)) mcqLongestCorrect++;
  assert(!(cLen > 60 && cLen > 1.55 * avgW), `MCQ ${q.id} correct option is disproportionately long (${cLen} vs avg wrong ${Math.round(avgW)})`);
  if (!q.preserveOptionOrder) {
    for (const opt of q.options) {
      assert(!/\b(all of the above|none of the above|both [a-d]|options? [a-d])\b/i.test(opt), `MCQ ${q.id} has positional option reference`);
    }
  }
}
for (let slot = 0; slot < 4; slot++) {
  const pct = mcqIdxDist[slot] / allMcqs.length;
  assert(pct >= 0.2 && pct <= 0.3, `MCQ correctIndex ${slot} out of balanced [20%, 30%] range: ${mcqIdxDist[slot]}/${allMcqs.length} (${Math.round(pct * 100)}%)`);
}
const longestRate = mcqLongestCorrect / allMcqs.length;
assert(longestRate <= 0.38, `MCQ longest-is-correct rate too high: ${Math.round(longestRate * 100)}% (limit <= 38%)`);
const lenRatio = (sumCorrectLen / allMcqs.length) / (sumWrongLen / wrongOptionCount);
assert(lenRatio >= 0.88 && lenRatio <= 1.15, `MCQ avgCorrectLen/avgWrongLen ratio out of [0.88, 1.15]: ${lenRatio.toFixed(3)}`);

// Quality Gate 2: Multi-Select Slot Balance
const allMs = allQuestions.filter((q) => q.type === "multiselect");
const msSlotCounts = [0, 0, 0, 0];
for (const q of allMs) {
  for (const idx of q.correctIndices) msSlotCounts[idx]++;
}
for (let slot = 0; slot < 4; slot++) {
  const pct = msSlotCounts[slot] / allMs.length;
  assert(pct >= 0.35 && pct <= 0.8, `Multi-Select slot ${slot} out of [35%, 80%]: ${Math.round(pct * 100)}%`);
}

for (const exam of mockExams) {
  assert(Array.isArray(exam.questionIds) && exam.questionIds.length >= 20, `Mock exam ${exam.id} expected >=20 questions`);
  for (const qid of exam.questionIds) {
    assert(qIds.has(qid), `Mock exam ${exam.id} references unknown question ${qid}`);
  }
}
const mock4 = mockExams.find((e) => e.id === "MOCK-4");
assert(mock4, "Missing MOCK-4");
if (mock4) {
  const m4Mods = new Set(mock4.questionIds.map((qid) => allQuestions.find((q) => q.id === qid)?.moduleId));
  for (let m = 1; m <= 12; m++) {
    assert(m4Mods.has(m), `MOCK-4 missing coverage for Module ${m}`);
  }
}

// Lessons verification (12 modules * 4 lessons = 48 lessons)
const lessons = [
  ...(sandbox.window.TTCS_LESSONS_1_2 || []),
  ...(sandbox.window.TTCS_LESSONS_3_4 || []),
  ...(sandbox.window.TTCS_LESSONS_5_6 || []),
  ...(sandbox.window.TTCS_LESSONS_7_8 || []),
  ...(sandbox.window.TTCS_LESSONS_9_10 || []),
  ...(sandbox.window.TTCS_LESSONS_11_12 || [])
];
assert(lessons.length === 48, `Expected 48 lessons, got ${lessons.length}`);

const widgets = sandbox.window.TTCS_WIDGETS || {};
const expectedWidgets = [
  "boot-relay-lab",
  "chmod-umask-lab",
  "regex-glob-lab",
  "c-memory-map",
  "shell-trace-lab",
  "sed-lab",
  "awk-lab",
  "cron-lab",
  "storage-dd-fstab-lab",
  "makefile-dag-lab",
  "tcp-udp-lab",
  "git-flow-lab",
  "cpu-bus-dma-anim",
  "login-cycle-anim",
  "inode-links-anim",
  "ipc-pipe-anim",
  "signal-flow-anim",
  "systemd-boot-anim",
  "vfs-mount-anim",
  "compilation-pipeline-anim",
  "network-encapsulation-anim",
  "git-branch-merge-anim",
  "ssh-handshake-anim",
  "os-arch-layers-anim",
  "permissions-ownership-anim",
  "fs-tree-explorer-anim",
  "shell-terminal-anim",
  "process-lifecycle-anim",
  "memory-hierarchy-anim",
  "dynamic-linking-anim",
  "dns-resolution-anim"
];
assert(typeof sandbox.window.TTCS_WIDGET_CLEANUP === "function", "Missing TTCS_WIDGET_CLEANUP function");
for (const wName of expectedWidgets) {
  assert(typeof widgets[wName] === "function", `Missing or invalid interactive widget: ${wName}`);
}

// Smoke-run every widget with a lightweight mock DOM container
function makeMockEl() {
  const listeners = {};
  const stubChild = () => ({
    dataset: {},
    value: "",
    checked: true,
    selectionStart: 0,
    focus() {},
    setSelectionRange() {},
    addEventListener(ev, fn) { listeners[ev] = fn; }
  });
  return {
    _html: "",
    set innerHTML(v) { this._html = String(v); },
    get innerHTML() { return this._html; },
    querySelector() { return stubChild(); },
    querySelectorAll() { return []; }
  };
}
for (const wName of expectedWidgets) {
  if (typeof widgets[wName] === "function") {
    const el = makeMockEl();
    try {
      widgets[wName](el);
      assert(el.innerHTML.length > 80, `Widget ${wName} rendered empty/too-short HTML`);
    } catch (err) {
      console.error(`FAIL widget render for ${wName}:`, err.message);
      failures++;
    }
  }
}
if (typeof sandbox.window.TTCS_WIDGET_CLEANUP === "function") {
  sandbox.window.TTCS_WIDGET_CLEANUP();
}

const lessonIds = new Set();
let seenWidgets = new Set();
for (let m = 1; m <= 12; m++) {
  const mLessons = lessons.filter((l) => l.moduleId === m);
  assert(mLessons.length === 4, `Module ${m} expected 4 lessons, got ${mLessons.length}`);
  mLessons.forEach((l, idx) => {
    assert(l.id === `M${m}-L${idx + 1}`, `Unexpected lesson id ${l.id} (expected M${m}-L${idx + 1})`);
    assert(!lessonIds.has(l.id), `Duplicate lesson id ${l.id}`);
    lessonIds.add(l.id);
    assert(l.lessonNumber === idx + 1, `Lesson ${l.id} lessonNumber mismatch`);
    assert(l.title && l.intuition && l.lectureRefs && l.readMinutes > 0, `Lesson ${l.id} missing header/intuition`);
    assert(Array.isArray(l.sections) && l.sections.length >= 2, `Lesson ${l.id} needs >=2 sections`);
    assert(l.walkthrough && l.walkthrough.code && Array.isArray(l.walkthrough.steps) && l.walkthrough.steps.length >= 2, `Lesson ${l.id} walkthrough incomplete`);
    assert(Array.isArray(l.callouts) && l.callouts.length >= 1, `Lesson ${l.id} needs >=1 callout`);
    assert(Array.isArray(l.sanityChecks) && l.sanityChecks.length >= 1, `Lesson ${l.id} needs >=1 sanityCheck`);
    assert(Array.isArray(l.goDeeper) && l.goDeeper.length >= 1, `Lesson ${l.id} needs >=1 goDeeper link`);
    if (l.interactiveWidget) {
      assert(typeof widgets[l.interactiveWidget] === "function", `Lesson ${l.id} references unknown widget ${l.interactiveWidget}`);
      seenWidgets.add(l.interactiveWidget);
    }
    const serialized = JSON.stringify(l);
    assert(!placeholderRe.test(serialized), `Placeholder text found in ${l.id}`);
  });
}
assert(seenWidgets.size === 31, `Expected all 31 widgets attached to lessons, got ${seenWidgets.size}`);

// Every single lesson (48/48) must have >= 4 directly mapped questions
for (const lid of lessonIds) {
  const directQs = allQuestions.filter((q) => q.lessonId === lid);
  assert(directQs.length >= 4, `Lesson ${lid} expected >= 4 directly mapped test questions, got ${directQs.length}`);
}

// Curated YouTube Videos verification
const videos = sandbox.window.TTCS_VIDEOS || [];
assert(videos.length === 14, `Expected 14 curated YouTube videos, got ${videos.length}`);
const ytIdRe = /^[A-Za-z0-9_-]{11}$/;
const vidIds = new Set();
for (const v of videos) {
  assert(v.id && !vidIds.has(v.id), `Duplicate or missing video id: ${v.id}`);
  vidIds.add(v.id);
  assert(ytIdRe.test(v.youtubeId) && !v.youtubeId.includes("AUZIYQ"), `Invalid YouTube ID "${v.youtubeId}" on ${v.id}`);
  assert(v.title && v.channel && v.duration && v.whyWatch, `Missing metadata on video ${v.id}`);
  assert(Array.isArray(v.conceptsCovered) && v.conceptsCovered.length >= 2, `Video ${v.id} missing conceptsCovered`);
  assert(Array.isArray(v.lessonIds) && v.lessonIds.length >= 1, `Video ${v.id} missing lessonIds`);
  for (const lid of v.lessonIds) {
    assert(lessonIds.has(lid), `Video ${v.id} references unknown lessonId ${lid}`);
  }
}

// CSS reduced-motion check
const stylesCss = fs.readFileSync(path.join(appDir, "styles.css"), "utf8");
assert(stylesCss.includes("prefers-reduced-motion: reduce"), "styles.css must include @media (prefers-reduced-motion: reduce)");

// Concepts Encyclopedia integrity verification
const concepts = sandbox.window.TTCS_CONCEPTS || [];
assert(concepts.length >= 75, `Expected >= 75 concepts, got ${concepts.length}`);
const conceptIds = new Set();
for (const c of concepts) {
  assert(c.id && !conceptIds.has(c.id), `Duplicate or missing concept id: ${c.id}`);
  conceptIds.add(c.id);
  assert(c.term && c.shortSummary && c.intuition && c.deepDive && c.examTips, `Concept ${c.id} missing required text fields`);
  assert(c.moduleId >= 1 && c.moduleId <= 12, `Concept ${c.id} invalid moduleId ${c.moduleId}`);
  assert(lessonIds.has(c.lessonId), `Concept ${c.id} references unknown lessonId ${c.lessonId}`);
  assert(Array.isArray(c.externalLinks) && c.externalLinks.length >= 1, `Concept ${c.id} missing externalLinks`);
  assert(!placeholderRe.test(JSON.stringify(c)), `Placeholder text found in concept ${c.id}`);
}
for (const c of concepts) {
  for (const rid of (c.relatedIds || [])) {
    assert(conceptIds.has(rid), `Concept ${c.id} references unknown relatedId "${rid}"`);
  }
}
for (let m = 1; m <= 12; m++) {
  const mc = concepts.filter((c) => c.moduleId === m);
  assert(mc.length >= 3, `Module ${m} expected >= 3 concepts, got ${mc.length}`);
}
const mbrConcept = concepts.find((c) => c.id === "mbr");
const gptConcept = concepts.find((c) => c.id === "gpt");
assert(mbrConcept && mbrConcept.table && mbrConcept.table.rows.length >= 3, "MBR concept must include sector layout table");
assert(gptConcept && gptConcept.table && gptConcept.table.rows.length >= 4, "GPT concept must include comparison table");

// DOM ID consistency check between app.js and index.html
const appJs = fs.readFileSync(path.join(appDir, "app.js"), "utf8");
const htmlIds = new Set([...indexHtml.matchAll(/id=["']([^"']+)["']/g)].map((m) => m[1]));
const dynamicIds = new Set([
  "lesson-widget-mount",
  "lesson-concepts-strip",
  "btn-lesson-quiz",
  "btn-lesson-quiz-top",
  "btn-drawer-goto-lesson",
  "btn-drawer-test-concept",
  "glossary-search",
  "glossary-mod-filter",
  "video-mod-filter",
  "btn-retry-missed",
  "btn-mock-drill-weak",
  "btn-lesson-prev",
  "btn-lesson-toggle",
  "btn-lesson-complete-next",
  "btn-lesson-module-quiz",
  "btn-finish-practice",
  "practice-live-timer",
  "practice-feedback",
  "practice-meta-text",
  "practice-progress-fill",
  "practice-question-box",
  "practice-short-input",
  "btn-practice-submit",
  "btn-override-short",
  "btn-practice-next",
  "btn-practice-again",
  "btn-new-practice",
  "btn-review-missed",
  "btn-submit-mock",
  "btn-abort-mock",
  "mock-live-timer",
  "mock-palette",
  "mock-question-list",
  "mock-short-input",
  "btn-mock-flag",
  "btn-mock-prev",
  "btn-mock-next",
  "btn-back-mocks",
  "btn-back-to-mocks",
  "active-practice-label",
  "active-mock-title",
  "practice-recall-input",
  "practice-recall-draft",
  "btn-reveal-choices",
  "btn-practice-hint",
  "btn-improve-answer",
  "btn-eval-ai",
  "btn-copy-ai-prompt",
  "btn-reveal-model",
  "btn-fresh-variant",
  "btn-replay-session",
  "mock-recall-input",
  "btn-mock-ai-grade"
]);
for (const match of appJs.matchAll(/document\.getElementById\(["']([^"']+)["']\)/g)) {
  const id = match[1];
  assert(htmlIds.has(id) || dynamicIds.has(id), `app.js references missing HTML id "${id}"`);
}

// Behavioral unit tests on app.js pure helpers (gradeQuestion, linkConceptsInHtml, quiz mapping)
const makeStubDomNode = () => ({
  textContent: "",
  innerHTML: "",
  value: "all",
  checked: true,
  style: {},
  classList: { toggle() {}, add() {}, remove() {}, contains() { return true; } },
  dataset: {},
  appendChild() {},
  addEventListener() {},
  scrollIntoView() {},
  querySelector() { return makeStubDomNode(); },
  querySelectorAll() { return []; }
});
const appSandbox = {
  ...sandbox,
  localStorage: { getItem() { return null; }, setItem() {} },
  document: {
    getElementById() { return makeStubDomNode(); },
    querySelectorAll() { return []; },
    createElement() { return makeStubDomNode(); },
    addEventListener() {}
  },
  alert() {},
  confirm() { return true; },
  setInterval() { return 1; },
  clearInterval() {},
  setTimeout,
  clearTimeout
};
appSandbox.window = appSandbox;
vm.runInNewContext(appJs, appSandbox, { filename: "app.js" });
const hooks = appSandbox.window.TTCS_TEST_HOOKS;
assert(hooks && typeof hooks.gradeQuestion === "function", "Missing TTCS_TEST_HOOKS");
if (hooks) {
  assert(hooks.gradeQuestion({ type: "mcq", correctIndex: 2 }, 2).isCorrect === true, "MCQ grading failed");
  assert(hooks.gradeQuestion({ type: "mcq", correctIndex: 2 }, 1).isCorrect === false, "MCQ wrong grading failed");
  assert(hooks.gradeQuestion({ type: "multiselect", correctIndices: [0, 2] }, [2, 0]).isCorrect === true, "MultiSelect exact grading failed");
  assert(hooks.gradeQuestion({ type: "multiselect", correctIndices: [0, 2] }, [0]).isCorrect === false, "MultiSelect partial should fail");
  assert(hooks.gradeQuestion({ type: "multiselect", correctIndices: [0, 2] }, []).answered === false, "MultiSelect empty should be unanswered");
  assert(hooks.gradeQuestion({ type: "tf", correctBool: false }, false).isCorrect === true, "T/F grading failed");
  assert(hooks.gradeQuestion({ type: "fill", acceptedAnswers: ["TAB"] }, " tab ").isCorrect === true, "Fill grading failed");
  assert(hooks.gradeQuestion({ type: "short", acceptedAnswers: ["0640, 0740"] }, "  0640,0740 ").isCorrect === true, "Short normalization grading failed");

  const randCore = hooks.generateRandomizedMockExam({ scope: "core", count: 30, mix: "balanced" });
  assert(randCore.customQuestions.length === 30, "Randomized core mock expected 30 questions");
  assert(new Set(randCore.customQuestions.map((q) => q.id)).size === 30, "Randomized core mock contains duplicates");
  assert(randCore.customQuestions.every((q) => q.moduleId >= 1 && q.moduleId <= 10), "Randomized core mock leaked M11-M12");
  assert(new Set(randCore.customQuestions.map((q) => q.moduleId)).size === 10, "Randomized core mock should cover all 10 core modules");

  const randAll = hooks.generateRandomizedMockExam({ scope: "all", count: 36, mix: "hard" });
  assert(randAll.customQuestions.length === 36, "Randomized full mock expected 36 questions");
  assert(new Set(randAll.customQuestions.map((q) => q.moduleId)).size === 12, "Randomized full mock should cover all 12 modules");

  assert(hooks.toggleBookmark("QB-M1-01") === true && hooks.toggleBookmark("QB-M1-01") === false, "Bookmark toggle failed");

  const linkedProse = hooks.linkConceptsInHtml("Traditional MBR vs modern GPT");
  assert(linkedProse.includes('data-concept-id="mbr"') && linkedProse.includes('data-concept-id="gpt"'), "linkConceptsInHtml failed to link MBR and GPT");
  const skippedCode = hooks.linkConceptsInHtml("<code>MBR</code> and <pre>GPT</pre>");
  assert(!skippedCode.includes("data-concept-id"), "linkConceptsInHtml must not inject links inside <code> or <pre>");

  for (const l of lessons) {
    assert(hooks.getQuestionsForLesson(l).length >= 3, `Lesson ${l.id} quiz returned < 3 questions`);
  }
  for (const c of concepts) {
    assert(hooks.getQuestionsForConcept(c).length >= 1, `Concept ${c.id} returned 0 testable questions`);
  }

  // Quality Gate 3: Active Recall Evaluator & Rubric Self-Test
  const ev = sandbox.window.TTCS_EVALUATOR;
  assert(ev && typeof ev.evaluateLocal === "function", "Missing TTCS_EVALUATOR.evaluateLocal");
  if (ev) {
    const recallLessons = new Set(recallQuestions.map((q) => q.lessonId));
    assert(recallLessons.size === 48, `Active recall should cover all 48 lessons, got ${recallLessons.size}`);
    for (const rq of recallQuestions) {
      const res = ev.evaluateLocal(rq, rq.modelAnswer);
      assert(res.score >= 0.85 && res.verdict === "mastered", `Recall ${rq.id} modelAnswer scored ${res.score} (${res.verdict})`);
      assert(res.technicalInaccuracies.length === 0, `Recall ${rq.id} modelAnswer triggered inaccuracy`);
    }
    const arLinks = recallQuestions.find((q) => q.id === "AR-M2-03");
    const paraRes = ev.evaluateLocal(arLinks, "A hard link points to the same inode as the original file, whereas a symbolic link points to the file's path.");
    assert(paraRes.score >= 0.65 && paraRes.isPartial === true && Boolean(paraRes.followUpQuestion), `Paraphrase test on AR-M2-03 failed: score=${paraRes.score}`);
    const miscRes = ev.evaluateLocal(arLinks, "A hard link points to the same inode and can cross different filesystems easily.");
    assert(miscRes.technicalInaccuracies.length >= 1 && miscRes.subscores.technicalAccuracy < 100, "Misconception detection failed on AR-M2-03");
  }

  // Quality Gate 4: Randomization & Option Shuffling Integrity
  const qe = sandbox.window.TTCS_QUIZ_ENGINE;
  assert(qe && typeof qe.prepareSessionQuestions === "function", "Missing TTCS_QUIZ_ENGINE");
  if (qe) {
    const sampleMcqs = allMcqs.slice(0, 120);
    const prep1 = qe.prepareSessionQuestions(sampleMcqs, { seed: 424242, shuffleQuestions: true, shuffleOptions: true });
    const prep2 = qe.prepareSessionQuestions(sampleMcqs, { seed: 424242, shuffleQuestions: true, shuffleOptions: true });
    const prep3 = qe.prepareSessionQuestions(sampleMcqs, { seed: 987654, shuffleQuestions: true, shuffleOptions: true });
    assert(prep1.questions.length === 120, "Prepared session length mismatch");
    assert(JSON.stringify(prep1.questions.map((q) => q.id)) === JSON.stringify(prep2.questions.map((q) => q.id)), "Same seed must produce identical question order");
    assert(JSON.stringify(prep1.questions.map((q) => q.id)) !== JSON.stringify(prep3.questions.map((q) => q.id)), "Different seeds should produce different question order");

    const shufDist = [0, 0, 0, 0];
    for (const sq of prep1.questions) {
      const orig = allMcqs.find((o) => o.id === sq._originalId);
      assert(orig, `Missing original MCQ for ${sq.id}`);
      assert(sq.options[sq.correctIndex] === orig.options[orig.correctIndex], `Shuffled correctIndex text mismatch on ${sq.id}`);
      for (let i = 0; i < 4; i++) {
        if (i !== sq.correctIndex) {
          const origIdx = orig.options.indexOf(sq.options[i]);
          assert(sq.wrongReasons[String(i)] === orig.wrongReasons[String(origIdx)], `Shuffled wrongReasons mismatch on ${sq.id} slot ${i}`);
        }
      }
      if (orig.preserveOptionOrder) {
        assert(sq.correctIndex === orig.correctIndex, `preserveOptionOrder violated on ${sq.id}`);
      } else {
        shufDist[sq.correctIndex]++;
      }
    }
    const nonOrderedTotal = shufDist.reduce((a, b) => a + b, 0);
    for (let slot = 0; slot < 4; slot++) {
      const p = shufDist[slot] / nonOrderedTotal;
      assert(p >= 0.2 && p <= 0.3, `Shuffled MCQ slot ${slot} out of [20%, 30%]: ${Math.round(p * 100)}%`);
    }

    // Multi-select shuffle preserves exact optionReasons & correct options
    const msPrep = qe.prepareSessionQuestions(allMs, { seed: 13579, shuffleOptions: true });
    for (const sm of msPrep.questions) {
      const orig = allMs.find((o) => o.id === sm._originalId);
      const origCorrectTexts = new Set(orig.correctIndices.map((idx) => orig.options[idx]));
      const shufCorrectTexts = new Set(sm.correctIndices.map((idx) => sm.options[idx]));
      assert(origCorrectTexts.size === shufCorrectTexts.size && [...origCorrectTexts].every((t) => shufCorrectTexts.has(t)), `Multi-select shuffle broke correct mapping on ${sm.id}`);
      for (let i = 0; i < 4; i++) {
        const origIdx = orig.options.indexOf(sm.options[i]);
        assert(sm.optionReasons[String(i)] === orig.optionReasons[String(origIdx)], `Multi-select shuffle broke optionReasons on ${sm.id}`);
      }
    }
  }

  // Quality Gate 5: Dynamic Parameterized Variation Templates
  const templates = sandbox.window.TTCS_VARIANT_TEMPLATES || [];
  assert(templates.length >= 21, `Expected >= 21 variant templates, got ${templates.length}`);
  assert(new Set(templates.map((t) => t.moduleId)).size === 12, "Variant templates must cover all 12 modules");
  for (const tmpl of templates) {
    const prompts = new Set();
    for (let s = 1; s <= 10; s++) {
      const rng = qe.createRng(s * 7919);
      const vq = tmpl.generate(rng);
      assert(vq && vq.id && vq.prompt && vq.explanation, `Variant ${tmpl.templateId} missing required fields`);
      prompts.add(vq.prompt);
      if (vq.type === "mcq") {
        assert(vq.options.length === 4 && Number.isInteger(vq.correctIndex) && Object.keys(vq.wrongReasons || {}).length === 3, `Invalid MCQ variant ${tmpl.templateId}`);
      } else {
        const vEval = ev.evaluateLocal(vq, vq.modelAnswer);
        assert(vEval.score >= 0.85, `Variant ${tmpl.templateId} modelAnswer failed evaluation (${vEval.score})`);
      }
    }
    assert(prompts.size >= 2, `Variant template ${tmpl.templateId} produced fewer than 2 unique prompts`);
  }
}

// Check widgets.js for placeholder strings too
const widgetsJs = fs.readFileSync(path.join(appDir, "widgets.js"), "utf8");
assert(!placeholderRe.test(widgetsJs), "Placeholder text found in widgets.js");

// Slide-Coverage Regression Check across M1-M10 lesson files
const coreLessonText = [
  "data/lessons_1_2.js",
  "data/lessons_3_4.js",
  "data/lessons_5_6.js",
  "data/lessons_7_8.js",
  "data/lessons_9_10.js"
].map((f) => fs.readFileSync(path.join(appDir, f), "utf8")).join("\n");

const requiredSlideTerms = [
  "menuconfig",
  "touchscreen",
  "workstation",
  "/usr/bin/tty",
  "whoami",
  "S_IRUSR",
  "S_IROTH",
  "cd -",
  "rmdir",
  "\\v",
  "\\b",
  "add2.sh",
  "tolower.sh",
  "[Dd]an",
  "Sed Arkanoid",
  "bum",
  "rc.local",
  "tty1.conf",
  "XDG_CONFIG_HOME",
  "RestartPreventExitStatus",
  "EnvironmentFile",
  "cron -f",
  "/usr/bin/editor",
  "LOGNAME",
  "mon-sun",
  "EOT",
  "--set",
  "--date",
  "floppy",
  "DVD",
  "losetup -j",
  "ext4.img",
  "791",
  "1035",
  "2616",
  "1939",
  "3501",
  "821"
];

for (const term of requiredSlideTerms) {
  assert(coreLessonText.includes(term), `Slide-coverage regression: missing term "${term}" in M1-M10 lessons`);
}

if (failures > 0) {
  console.error(`\nVerification FAILED with ${failures} error(s).`);
  process.exit(1);
}

console.log(
  `OK: Verified ${modules.length} modules (${modules.filter((m) => m.isBonus).length} bonus), ${lessons.length} lessons, ${allQuestions.length} static questions (${coreQuestions.length} core incl. ${recallQuestions.length} active recall + ${mockBonus.length} mock bonus), ${(sandbox.window.TTCS_VARIANT_TEMPLATES || []).length} dynamic variant templates, ${mockExams.length} mock exams, ${errata.length} errata, ${expectedWidgets.length} interactive widgets, ${concepts.length} deep-dive concepts, ${videos.length} curated YouTube videos, and ${requiredSlideTerms.length} slide-coverage regression checks with 0 failures.`
);
