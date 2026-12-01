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
  "data/questions_1_5.js",
  "data/questions_6_10.js",
  "data/questions_11_12.js",
  "data/questions_extra.js",
  "data/mock_exams.js",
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

// Questions verification (16 per module * 12 = 192 core + 15 mock bonus = 207)
const coreQuestions = [
  ...(sandbox.window.TTCS_QUESTIONS_1_5 || []),
  ...(sandbox.window.TTCS_QUESTIONS_6_10 || []),
  ...(sandbox.window.TTCS_QUESTIONS_11_12 || []),
  ...(sandbox.window.TTCS_QUESTIONS_EXTRA || [])
];
const mockExams = sandbox.window.TTCS_MOCK_EXAMS || [];
const mockBonus = sandbox.window.TTCS_MOCK_BONUS_QUESTIONS || [];
const allQuestions = [...coreQuestions, ...mockBonus];

assert(coreQuestions.length === 192, `Expected 192 core questions, got ${coreQuestions.length}`);
assert(mockBonus.length === 15, `Expected 15 mock bonus questions, got ${mockBonus.length}`);
assert(allQuestions.length === 207, `Expected 207 total questions, got ${allQuestions.length}`);
assert(mockExams.length === 4, `Expected 4 mock exams, got ${mockExams.length}`);

const qIds = new Set();
const placeholderRe = /\b(TODO|TBD|coming soon|placeholder)\b/i;

for (const q of allQuestions) {
  assert(q.id && !qIds.has(q.id), `Duplicate or missing question id: ${q.id}`);
  qIds.add(q.id);
  assert(q.moduleId >= 1 && q.moduleId <= 12, `Invalid moduleId on ${q.id}`);
  assert(["fundamental", "intermediate", "advanced"].includes(q.difficulty), `Invalid difficulty on ${q.id}`);
  assert(["mcq", "tf", "short"].includes(q.type), `Invalid type on ${q.id}`);
  assert(q.prompt && q.explanation && q.concept && q.lectureRef, `Missing metadata on ${q.id}`);
  if (q.type === "mcq") {
    assert(Array.isArray(q.options) && q.options.length === 4, `MCQ options must have length 4 on ${q.id}`);
    assert(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4, `MCQ correctIndex invalid on ${q.id}`);
  } else if (q.type === "tf") {
    assert(typeof q.correctBool === "boolean", `T/F correctBool must be boolean on ${q.id}`);
  } else if (q.type === "short") {
    assert(Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length >= 1, `Short acceptedAnswers missing on ${q.id}`);
  }
}

for (let m = 1; m <= 12; m++) {
  const mq = coreQuestions.filter((q) => q.moduleId === m);
  assert(mq.length === 16, `Module ${m} expected 16 core questions, got ${mq.length}`);
  assert(mq.filter((q) => q.difficulty === "fundamental").length >= 4, `Module ${m} expected >=4 fundamental`);
  assert(mq.filter((q) => q.difficulty === "intermediate").length >= 4, `Module ${m} expected >=4 intermediate`);
  assert(mq.filter((q) => q.difficulty === "advanced").length >= 4, `Module ${m} expected >=4 advanced`);
  assert(mq.filter((q) => q.type === "tf").length >= 2, `Module ${m} expected >=2 tf`);
  assert(mq.filter((q) => q.type === "short").length >= 2, `Module ${m} expected >=2 short`);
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
  "ssh-handshake-anim"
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
assert(seenWidgets.size === 23, `Expected all 23 widgets attached to lessons, got ${seenWidgets.size}`);

// Every single lesson (48/48) must have >= 1 directly mapped question
for (const lid of lessonIds) {
  const directQs = allQuestions.filter((q) => q.lessonId === lid);
  assert(directQs.length >= 1, `Lesson ${lid} has no directly mapped test question`);
}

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
  "active-mock-title"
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
  assert(hooks.gradeQuestion({ type: "tf", correctBool: false }, false).isCorrect === true, "T/F grading failed");
  assert(hooks.gradeQuestion({ type: "short", acceptedAnswers: ["0640, 0740"] }, "  0640,0740 ").isCorrect === true, "Short normalization grading failed");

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
  `OK: Verified ${modules.length} modules (${modules.filter((m) => m.isBonus).length} bonus), ${lessons.length} lessons, ${allQuestions.length} questions (${coreQuestions.length} core + ${mockBonus.length} mock bonus), ${mockExams.length} mock exams, ${errata.length} errata, ${expectedWidgets.length} interactive widgets, ${concepts.length} deep-dive concepts, and ${requiredSlideTerms.length} slide-coverage regression checks with 0 failures.`
);
