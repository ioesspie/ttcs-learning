(function () {
  "use strict";

  const CONFIG_KEY = "ttcs_ai_evaluator_config_v1";

  function defaultConfig() {
    return {
      mode: "offline", // "offline" | "smart" | "always"
      provider: "gemini", // "gemini" | "openai-compat" | "ollama"
      apiKey: "",
      baseUrl: "",
      model: "",
      stats: {
        calls: 0,
        estInputTokens: 0,
        estOutputTokens: 0
      }
    };
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) return defaultConfig();
      const parsed = JSON.parse(raw);
      const def = defaultConfig();
      return {
        mode: ["offline", "smart", "always"].includes(parsed.mode) ? parsed.mode : def.mode,
        provider: ["gemini", "openai-compat", "ollama"].includes(parsed.provider) ? parsed.provider : def.provider,
        apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
        baseUrl: typeof parsed.baseUrl === "string" ? parsed.baseUrl : "",
        model: typeof parsed.model === "string" ? parsed.model : "",
        stats: {
          calls: Number(parsed.stats && parsed.stats.calls) || 0,
          estInputTokens: Number(parsed.stats && parsed.stats.estInputTokens) || 0,
          estOutputTokens: Number(parsed.stats && parsed.stats.estOutputTokens) || 0
        }
      };
    } catch (_err) {
      return defaultConfig();
    }
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function clearConfig() {
    const def = defaultConfig();
    saveConfig(def);
    return def;
  }

  function isConfigured(cfg) {
    const c = cfg || loadConfig();
    if (c.mode === "offline") return false;
    if (c.provider === "ollama") return true;
    return Boolean(c.apiKey && c.apiKey.trim().length >= 8);
  }

  function normalizeText(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[`'"]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/\s*,\s*/g, ",");
  }

  function normalizeCmd(str) {
    let s = String(str || "").trim().replace(/\s+/g, " ");
    // Normalize common redirection spacing
    s = s.replace(/\s*2>&1\s*/g, " 2>&1 ").replace(/\s*>\s*/g, " > ").replace(/\s*<\s*/g, " < ").replace(/\s*\|\s*/g, " | ");
    // Split tokens and canonicalize bundled short flags (e.g., -czvf -> -cfvz), skip -O2, -Ldir, -lname, -fPIC, --long
    const tokens = s.split(" ").filter(Boolean).map((tok) => {
      if (/^-[a-z]{2,5}$/.test(tok) && !/^-(fpic|wall|std)/i.test(tok)) {
        return "-" + tok.slice(1).split("").sort().join("");
      }
      if (/^0[0-7]{3}$/.test(tok)) {
        return tok.slice(1); // normalize 0750 -> 750 for command comparison
      }
      return tok;
    });
    return tokens.join(" ").trim();
  }

  function compilePattern(pat) {
    if (pat instanceof RegExp) return pat;
    try {
      return new RegExp(String(pat), "i");
    } catch (_err) {
      return null;
    }
  }

  function matchPattern(pat, raw, norm) {
    const re = compilePattern(pat);
    if (!re) return { hit: false, index: -1 };
    const mRaw = re.exec(raw);
    if (mRaw) return { hit: true, index: mRaw.index };
    const mNorm = re.exec(norm);
    if (mNorm) return { hit: true, index: mNorm.index };
    return { hit: false, index: -1 };
  }

  function evaluateRubricPoint(rp, raw, norm) {
    let hit = false;
    let firstIndex = Number.MAX_SAFE_INTEGER;

    if (Array.isArray(rp.anyOf) && rp.anyOf.length > 0) {
      for (const pat of rp.anyOf) {
        const res = matchPattern(pat, raw, norm);
        if (res.hit) {
          hit = true;
          if (res.index < firstIndex) firstIndex = res.index;
        }
      }
    }

    if (Array.isArray(rp.allOf) && rp.allOf.length > 0) {
      let allHit = true;
      let minIdx = Number.MAX_SAFE_INTEGER;
      for (const group of rp.allOf) {
        const alts = Array.isArray(group) ? group : [group];
        let groupHit = false;
        for (const pat of alts) {
          const res = matchPattern(pat, raw, norm);
          if (res.hit) {
            groupHit = true;
            if (res.index < minIdx) minIdx = res.index;
          }
        }
        if (!groupHit) {
          allHit = false;
          break;
        }
      }
      if (allHit) {
        hit = true;
        if (minIdx < firstIndex) firstIndex = minIdx;
      }
    }

    return { hit, firstIndex };
  }

  function evaluateLocal(q, userAnswer) {
    const raw = String(userAnswer === null || userAnswer === undefined ? "" : userAnswer).trim();
    if (!raw) {
      return {
        answered: false,
        engine: "rubric",
        score: 0,
        isCorrect: false,
        isPartial: false,
        verdict: "incorrect",
        subscores: { correctness: 0, completeness: 0, technicalAccuracy: 0 },
        conceptsIncluded: [],
        conceptsMissing: [],
        technicalInaccuracies: [],
        improvements: "Enter an answer before submitting.",
        followUpQuestion: null,
        exampleBetterAnswer: q.modelAnswer || (q.acceptedAnswers && q.acceptedAnswers[0]) || q.explanation || "",
        aiNote: null
      };
    }

    const norm = normalizeText(raw);
    const model = q.modelAnswer || (q.acceptedAnswers && q.acceptedAnswers[0]) || q.explanation || "";

    // Simple short / fill questions without rubricPoints
    if ((q.type === "short" || q.type === "fill") && !Array.isArray(q.rubricPoints)) {
      const ok = (q.acceptedAnswers || []).some((ans) => normalizeText(ans) === norm);
      return {
        answered: true,
        engine: "exact",
        score: ok ? 1 : 0,
        isCorrect: ok,
        isPartial: false,
        verdict: ok ? "mastered" : "incorrect",
        subscores: {
          correctness: ok ? 100 : 0,
          completeness: ok ? 100 : 0,
          technicalAccuracy: ok ? 100 : 0
        },
        conceptsIncluded: ok ? [{ id: "exact", label: q.concept || "Expected answer", weight: 100 }] : [],
        conceptsMissing: ok ? [] : [{ id: "exact", label: `Expected: ${model}`, weight: 100, followUp: null }],
        technicalInaccuracies: [],
        improvements: ok ? "Exact match." : `Compare your response with the expected answer: ${model}`,
        followUpQuestion: null,
        exampleBetterAnswer: model,
        aiNote: null
      };
    }

    const rubric = Array.isArray(q.rubricPoints) ? q.rubricPoints : [];
    const totalWeight = rubric.reduce((s, rp) => s + (rp.weight || 1), 0) || 100;

    // Exact command or output shortcut when applicable
    let exactMatch = false;
    if (q.type === "command" && Array.isArray(q.acceptedCommands) && q.acceptedCommands.length > 0) {
      const uCmd = normalizeCmd(raw);
      exactMatch = q.acceptedCommands.some((c) => normalizeCmd(c) === uCmd);
    }
    if (q.type === "output" && Array.isArray(q.acceptedOutputs) && q.acceptedOutputs.length > 0) {
      const uOut = raw.replace(/\r\n/g, "\n").trim();
      exactMatch = q.acceptedOutputs.some((o) => String(o).replace(/\r\n/g, "\n").trim() === uOut);
    }
    if ((q.type === "short" || q.type === "fill") && Array.isArray(q.acceptedAnswers)) {
      exactMatch = exactMatch || q.acceptedAnswers.some((ans) => normalizeText(ans) === norm);
    }

    if (exactMatch) {
      return {
        answered: true,
        engine: "exact",
        score: 1,
        isCorrect: true,
        isPartial: false,
        verdict: "mastered",
        subscores: { correctness: 100, completeness: 100, technicalAccuracy: 100 },
        conceptsIncluded: rubric.map((rp) => ({ id: rp.id, label: rp.label, weight: rp.weight || 1 })),
        conceptsMissing: [],
        technicalInaccuracies: [],
        improvements: "Accurate and complete response.",
        followUpQuestion: null,
        exampleBetterAnswer: model,
        aiNote: null
      };
    }

    const included = [];
    const missing = [];
    const hitPositions = new Map();
    let matchedWeight = 0;

    for (const rp of rubric) {
      const w = rp.weight || 1;
      const res = evaluateRubricPoint(rp, raw, norm);
      if (res.hit) {
        matchedWeight += w;
        included.push({ id: rp.id, label: rp.label, weight: w });
        hitPositions.set(rp.id, res.firstIndex);
      } else {
        missing.push({
          id: rp.id,
          label: rp.label,
          weight: w,
          followUp: rp.followUp || null
        });
      }
    }

    // Check misconceptions
    const inaccuracies = [];
    let totalPenalty = 0;
    for (const mc of (q.misconceptions || [])) {
      const res = matchPattern(mc.pattern, raw, norm);
      if (res.hit) {
        const pen = Number(mc.penalty) || 15;
        totalPenalty += pen;
        inaccuracies.push({ warning: mc.warning, penalty: pen });
      }
    }

    // Check ordering for `steps` questions
    let orderPenalty = 0;
    let orderNote = "";
    if (q.type === "steps" && Array.isArray(q.orderedStepIds) && q.orderedStepIds.length >= 2) {
      const presentOrdered = q.orderedStepIds.filter((id) => hitPositions.has(id));
      if (presentOrdered.length >= 2) {
        let pairs = 0;
        let inOrder = 0;
        for (let i = 0; i < presentOrdered.length - 1; i++) {
          pairs++;
          if (hitPositions.get(presentOrdered[i]) <= hitPositions.get(presentOrdered[i + 1])) {
            inOrder++;
          }
        }
        if (inOrder < pairs) {
          orderPenalty = Math.round(((pairs - inOrder) / pairs) * 20);
          orderNote = "Check the chronological sequence of the stages — some steps appear out of order.";
        }
      }
    }

    const completeness = rubric.length > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0;

    let technicalAccuracy;
    let correctness;
    let score;

    if (matchedWeight === 0) {
      technicalAccuracy = Math.max(0, 20 - totalPenalty);
      correctness = 0;
      score = 0;
    } else {
      technicalAccuracy = Math.max(0, Math.min(100, 100 - totalPenalty - orderPenalty));
      const baseCorrectness =
        matchedWeight === totalWeight && totalPenalty === 0 && orderPenalty === 0
          ? 100
          : Math.round(completeness * 0.85 + 15 - totalPenalty * 0.7 - orderPenalty);
      correctness = Math.max(0, Math.min(100, baseCorrectness));
      const rawScore = (0.45 * completeness + 0.35 * correctness + 0.2 * technicalAccuracy) / 100;
      score = Math.max(0, Math.min(1, Math.round(rawScore * 100) / 100));
    }

    const isCorrect = score >= 0.85;
    const isPartial = !isCorrect && score >= 0.45;
    const verdict = isCorrect ? "mastered" : isPartial ? "partial" : "incorrect";

    // Pick best follow-up question from highest-weight missing criterion
    const sortedMissing = missing.slice().sort((a, b) => b.weight - a.weight);
    const topMissing = sortedMissing[0];
    const followUpQuestion = topMissing ? (topMissing.followUp || `Could you expand on: ${topMissing.label}?`) : null;

    let improvements = "";
    if (isCorrect && inaccuracies.length === 0 && missing.length === 0) {
      improvements = "Strong answer covering all core rubric criteria accurately.";
    } else {
      const parts = [];
      if (orderNote) parts.push(orderNote);
      if (inaccuracies.length > 0) {
        parts.push("Address the technical inaccuracy flagged below before moving on.");
      }
      if (missing.length > 0) {
        parts.push(`Add detail on ${missing.length} missing point${missing.length === 1 ? "" : "s"} (especially: ${topMissing.label}).`);
      }
      improvements = parts.join(" ");
    }

    return {
      answered: true,
      engine: "rubric",
      score,
      isCorrect,
      isPartial,
      verdict,
      subscores: {
        correctness,
        completeness,
        technicalAccuracy
      },
      conceptsIncluded: included,
      conceptsMissing: missing,
      technicalInaccuracies: inaccuracies,
      improvements: improvements || "Review the rubric criteria and refine your explanation.",
      followUpQuestion: isCorrect ? null : followUpQuestion,
      exampleBetterAnswer: model,
      aiNote: null
    };
  }

  function isConstructedType(t) {
    return ["open", "compare", "command", "output", "troubleshoot", "steps"].includes(t);
  }

  function shouldAutoCallAI(q, localResult, cfg) {
    const c = cfg || loadConfig();
    if (!isConfigured(c)) return false;
    if (!isConstructedType(q.type)) return false;
    if (!localResult || !localResult.answered) return false;
    if (c.mode === "always") return true;
    if (c.mode === "smart") {
      // Minimize API cost: only call AI when local rubric is uncertain or < 90%
      return localResult.score < 0.9;
    }
    return false;
  }

  function buildGradingPrompt(q, userAnswer, conceptsById) {
    const linkedConcepts = (q.conceptIds || [])
      .map((id) => conceptsById && conceptsById[id])
      .filter(Boolean)
      .slice(0, 3)
      .map((c) => `- ${c.term}: ${c.shortSummary} (Exam tip: ${c.examTips})`)
      .join("\n");

    const rubricText = (q.rubricPoints || [])
      .map((rp, i) => `${i + 1}. [${rp.weight || 25} pts] ${rp.label}`)
      .join("\n");

    const miscText = (q.misconceptions || [])
      .map((m) => `- ${m.warning}`)
      .join("\n");

    return [
      "You are an expert Computer Science university examiner for 'Tools & Techniques in Computer Science' (Linux/Unix, Bash, C memory/compilation, systemd/cron, storage/filesystems, TCP/IP, Git).",
      "Evaluate the student's answer for SUBSTANCE and TECHNICAL UNDERSTANDING, NOT exact textbook wording. Accept valid paraphrases and concise explanations.",
      "Do NOT mark a technically valid answer wrong just because it uses different terminology.",
      "",
      `QUESTION (${q.type.toUpperCase()} | ${q.lectureRef || "TTCS"}):`,
      q.prompt,
      "",
      rubricText ? `GRADING RUBRIC:\n${rubricText}` : "",
      miscText ? `KNOWN MISCONCEPTIONS TO WATCH FOR:\n${miscText}` : "",
      linkedConcepts ? `COURSE CONTEXT:\n${linkedConcepts}` : "",
      `REFERENCE MODEL ANSWER:\n${q.modelAnswer || q.explanation || ""}`,
      "",
      `STUDENT ANSWER:\n${userAnswer}`,
      "",
      "Return ONLY valid JSON (no markdown fences) matching this exact schema:",
      "{",
      '  "score": <number 0.0 to 1.0>,',
      '  "verdict": "mastered" | "partial" | "incorrect",',
      '  "subscores": { "correctness": <0-100>, "completeness": <0-100>, "technicalAccuracy": <0-100> },',
      '  "conceptsIncluded": ["<short point covered>"],',
      '  "conceptsMissing": ["<short point missing>"],',
      '  "technicalInaccuracies": ["<specific error or empty array>"],',
      '  "improvements": "<1-2 concise sentences of constructive feedback>",',
      '  "followUpQuestion": "<one targeted follow-up question if incomplete, else null>",',
      '  "exampleBetterAnswer": "<concise ideal exam answer>"',
      "}"
    ]
      .filter(Boolean)
      .join("\n");
  }

  function extractJsonObject(text) {
    const cleaned = String(text || "")
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first === -1 || last === -1 || last <= first) {
      throw new Error("Model response did not contain a JSON object.");
    }
    return JSON.parse(cleaned.slice(first, last + 1));
  }

  function clampPct(n, fallback) {
    const v = Number(n);
    if (!Number.isFinite(v)) return fallback;
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  async function fetchWithTimeout(url, init, timeoutMs) {
    const ms = timeoutMs || 25000;
    if (typeof AbortController !== "function") {
      return fetch(url, init);
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { ...init, signal: ctrl.signal });
    } catch (err) {
      if (err && err.name === "AbortError") {
        throw new Error(`Request timed out after ${Math.round(ms / 1000)}s`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

  async function listGeminiModels(cfg) {
    const base = (cfg.baseUrl || "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, "");
    const key = (cfg.apiKey || "").trim();
    const res = await fetchWithTimeout(`${base}/models?pageSize=50`, {
      method: "GET",
      headers: { "x-goog-api-key": key }
    }, 10000);
    if (!res.ok) return [];
    const data = await res.json();
    return (data && Array.isArray(data.models) ? data.models : [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m) => String(m.name || "").replace(/^models\//, ""))
      .filter((name) => /flash/i.test(name) && !/(tts|image|audio|embedding|live)/i.test(name));
  }

  async function callProviderApi(cfg, promptText, opts) {
    if (typeof fetch !== "function") {
      throw new Error("Fetch API is unavailable in this environment.");
    }
    const callOpts = opts || {};
    const provider = cfg.provider || "gemini";
    if (provider === "gemini") {
      const rawModel = (cfg.model || DEFAULT_GEMINI_MODEL).trim().replace(/^models\//i, "");
      const base = (cfg.baseUrl || "https://generativelanguage.googleapis.com/v1beta").replace(/\/+$/, "");
      const key = (cfg.apiKey || "").trim();
      const url = `${base}/models/${encodeURIComponent(rawModel)}:generateContent`;
      const genConfig = {
        temperature: 0.1,
        responseMimeType: "application/json",
        maxOutputTokens: callOpts.maxOutputTokens || 2048
      };
      if (/^gemini-[34]/i.test(rawModel)) {
        genConfig.thinkingConfig = { thinkingLevel: "LOW" };
      }
      const res = await fetchWithTimeout(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: genConfig
        })
      }, callOpts.timeoutMs || 45000);
      if (!res.ok) {
        let detail = "";
        try {
          const errJson = await res.json();
          detail = (errJson && errJson.error && errJson.error.message) ? `: ${errJson.error.message}` : "";
        } catch (_e) {
          // Ignore non-JSON error body
        }
        throw new Error(`Gemini API HTTP ${res.status}${detail}`);
      }
      const data = await res.json();
      const parts =
        (data &&
          data.candidates &&
          data.candidates[0] &&
          data.candidates[0].content &&
          data.candidates[0].content.parts) || [];
      const nonThought = parts.filter((p) => p && !p.thought && typeof p.text === "string").map((p) => p.text).join("\n").trim();
      const text = nonThought || (parts[0] && parts[0].text) || "";
      if (!text) throw new Error("Empty Gemini response.");
      return text;
    }

    // OpenAI-compatible or Ollama
    const defaultBase =
      provider === "ollama"
        ? "http://localhost:11434/v1/chat/completions"
        : "https://api.openai.com/v1/chat/completions";
    const url = (cfg.baseUrl || defaultBase).trim();
    const model = (cfg.model || (provider === "ollama" ? "llama3.2" : "gpt-4o-mini")).trim();
    const headers = { "Content-Type": "application/json" };
    if (cfg.apiKey && cfg.apiKey.trim()) {
      headers.Authorization = `Bearer ${cfg.apiKey.trim()}`;
    }
    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.1,
        messages: [
          { role: "system", content: "You are a strict, fair Computer Science examiner. Respond with JSON only." },
          { role: "user", content: promptText }
        ]
      })
    }, callOpts.timeoutMs || 25000);
    if (!res.ok) {
      throw new Error(`API HTTP ${res.status}`);
    }
    const data = await res.json();
    const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!text) throw new Error("Empty model response.");
    return text;
  }

  async function evaluateWithAI(q, userAnswer, localResult, conceptsById) {
    const cfg = loadConfig();
    const baseline = localResult || evaluateLocal(q, userAnswer);
    if (!isConfigured(cfg)) {
      return {
        ...baseline,
        aiNote: "AI Evaluator is not configured (using offline rubric)."
      };
    }

    const promptText = buildGradingPrompt(q, userAnswer, conceptsById);
    try {
      const rawText = await callProviderApi(cfg, promptText);
      const parsed = extractJsonObject(rawText);

      // Update lightweight token/call telemetry
      cfg.stats.calls = (cfg.stats.calls || 0) + 1;
      cfg.stats.estInputTokens = (cfg.stats.estInputTokens || 0) + Math.ceil(promptText.length / 4);
      cfg.stats.estOutputTokens = (cfg.stats.estOutputTokens || 0) + Math.ceil(rawText.length / 4);
      saveConfig(cfg);

      const aiScoreNum = Number(parsed.score);
      const score = Number.isFinite(aiScoreNum)
        ? Math.max(0, Math.min(1, Math.round(aiScoreNum * 100) / 100))
        : baseline.score;
      const isCorrect = score >= 0.85;
      const isPartial = !isCorrect && score >= 0.45;
      const verdict = isCorrect ? "mastered" : isPartial ? "partial" : "incorrect";

      const sub = parsed.subscores || {};
      const included = Array.isArray(parsed.conceptsIncluded)
        ? parsed.conceptsIncluded.map((lbl, i) => ({ id: `ai-inc-${i}`, label: String(lbl), weight: 25 }))
        : baseline.conceptsIncluded;
      const missing = Array.isArray(parsed.conceptsMissing)
        ? parsed.conceptsMissing.map((lbl, i) => ({ id: `ai-miss-${i}`, label: String(lbl), weight: 25, followUp: null }))
        : baseline.conceptsMissing;
      const inaccuracies = Array.isArray(parsed.technicalInaccuracies)
        ? parsed.technicalInaccuracies
            .filter((x) => x && String(x).trim())
            .map((w) => ({ warning: String(w), penalty: 15 }))
        : baseline.technicalInaccuracies;

      return {
        answered: true,
        engine: "ai",
        score,
        isCorrect,
        isPartial,
        verdict,
        subscores: {
          correctness: clampPct(sub.correctness, baseline.subscores.correctness),
          completeness: clampPct(sub.completeness, baseline.subscores.completeness),
          technicalAccuracy: clampPct(sub.technicalAccuracy, baseline.subscores.technicalAccuracy)
        },
        conceptsIncluded: included,
        conceptsMissing: missing,
        technicalInaccuracies: inaccuracies,
        improvements: parsed.improvements ? String(parsed.improvements) : baseline.improvements,
        followUpQuestion: isCorrect
          ? null
          : parsed.followUpQuestion
            ? String(parsed.followUpQuestion)
            : baseline.followUpQuestion,
        exampleBetterAnswer: parsed.exampleBetterAnswer
          ? String(parsed.exampleBetterAnswer)
          : baseline.exampleBetterAnswer,
        aiNote: `Evaluated with ${cfg.provider}${cfg.model ? " (" + cfg.model + ")" : ""}`
      };
    } catch (err) {
      return {
        ...baseline,
        aiNote: `AI check fell back to offline rubric (${err.message}).`
      };
    }
  }

  async function testConnection(cfg) {
    const testPrompt =
      'Return ONLY valid JSON: {"ok": true, "message": "TTCS evaluator ready"}';
    try {
      const usedModel = (cfg.model || (cfg.provider === "gemini" ? DEFAULT_GEMINI_MODEL : "")).trim();
      const raw = await callProviderApi(cfg, testPrompt, { maxOutputTokens: 1024, timeoutMs: 45000 });
      const parsed = extractJsonObject(raw);
      return { ok: Boolean(parsed), raw, modelUsed: usedModel };
    } catch (err) {
      // For Gemini, if default/entered model failed with 404, try discovering fast flash models enabled on this key
      if ((cfg.provider || "gemini") === "gemini" && /HTTP 404/i.test(err.message)) {
        const available = await listGeminiModels(cfg).catch(() => []);
        if (!cfg.model && available.length > 0) {
          const fallbackModel = available.find((m) => /flash-lite/i.test(m)) || available[0];
          const retryCfg = { ...cfg, model: fallbackModel };
          const raw = await callProviderApi(retryCfg, testPrompt, { maxOutputTokens: 1024, timeoutMs: 45000 });
          const parsed = extractJsonObject(raw);
          return { ok: Boolean(parsed), raw, modelUsed: fallbackModel };
        }
        if (available.length > 0) {
          throw new Error(`${err.message} — Available flash models on your key: ${available.slice(0, 5).join(", ")}`);
        }
      }
      throw err;
    }
  }

  window.TTCS_EVALUATOR = {
    loadConfig,
    saveConfig,
    clearConfig,
    defaultConfig,
    isConfigured,
    isConstructedType,
    shouldAutoCallAI,
    normalizeCmd,
    evaluateLocal,
    evaluateWithAI,
    buildGradingPrompt,
    testConnection
  };
})();
