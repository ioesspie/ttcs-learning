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
  "data/questions_1_5.js",
  "data/questions_6_10.js",
  "data/questions_11_12.js",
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

// Questions verification (12 per module * 12 = 144 core + 15 mock bonus = 159)
const coreQuestions = [
  ...(sandbox.window.TTCS_QUESTIONS_1_5 || []),
  ...(sandbox.window.TTCS_QUESTIONS_6_10 || []),
  ...(sandbox.window.TTCS_QUESTIONS_11_12 || [])
];
const mockExams = sandbox.window.TTCS_MOCK_EXAMS || [];
const mockBonus = sandbox.window.TTCS_MOCK_BONUS_QUESTIONS || [];
const allQuestions = [...coreQuestions, ...mockBonus];

assert(coreQuestions.length === 144, `Expected 144 core questions, got ${coreQuestions.length}`);
assert(mockBonus.length === 15, `Expected 15 mock bonus questions, got ${mockBonus.length}`);
assert(allQuestions.length === 159, `Expected 159 total questions, got ${allQuestions.length}`);
assert(mockExams.length === 3, `Expected 3 mock exams, got ${mockExams.length}`);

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
  assert(mq.length === 12, `Module ${m} expected 12 core questions, got ${mq.length}`);
  assert(mq.filter((q) => q.difficulty === "fundamental").length === 4, `Module ${m} expected 4 fundamental`);
  assert(mq.filter((q) => q.difficulty === "intermediate").length === 4, `Module ${m} expected 4 intermediate`);
  assert(mq.filter((q) => q.difficulty === "advanced").length === 4, `Module ${m} expected 4 advanced`);
  assert(mq.filter((q) => q.type === "tf").length >= 2, `Module ${m} expected >=2 tf`);
  assert(mq.filter((q) => q.type === "short").length >= 2, `Module ${m} expected >=2 short`);
}

for (const exam of mockExams) {
  assert(Array.isArray(exam.questionIds) && exam.questionIds.length >= 20, `Mock exam ${exam.id} expected >=20 questions`);
  for (const qid of exam.questionIds) {
    assert(qIds.has(qid), `Mock exam ${exam.id} references unknown question ${qid}`);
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
  "git-flow-lab"
];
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
      assert(el.innerHTML.length > 50, `Widget ${wName} rendered empty HTML`);
    } catch (err) {
      console.error(`FAIL widget render for ${wName}:`, err.message);
      failures++;
    }
  }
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
assert(seenWidgets.size === 12, `Expected all 12 widgets attached to lessons, got ${seenWidgets.size}`);

// DOM ID consistency check between app.js and index.html
const appJs = fs.readFileSync(path.join(appDir, "app.js"), "utf8");
const htmlIds = new Set([...indexHtml.matchAll(/id=["']([^"']+)["']/g)].map((m) => m[1]));
const dynamicIds = new Set([
  "lesson-widget-mount",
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
  `OK: Verified ${modules.length} modules (${modules.filter((m) => m.isBonus).length} bonus), ${lessons.length} lessons, ${allQuestions.length} questions (${coreQuestions.length} core + ${mockBonus.length} mock bonus), ${mockExams.length} mock exams, ${errata.length} errata, ${expectedWidgets.length} interactive widgets, and ${requiredSlideTerms.length} slide-coverage regression checks with 0 failures.`
);
