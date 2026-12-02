(function () {
  "use strict";

  function makeSessionSeed() {
    return ((Date.now() ^ (Math.random() * 0xffffffff)) >>> 0) || 1;
  }

  function createRng(seed) {
    let a = (Number(seed) >>> 0) || 1;
    return function rng() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWithRng(arr, rng) {
    const copy = arr.slice();
    const r = rng || Math.random;
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function cloneQuestion(q) {
    const copy = { ...q };
    if (Array.isArray(q.options)) copy.options = q.options.slice();
    if (Array.isArray(q.correctIndices)) copy.correctIndices = q.correctIndices.slice();
    if (q.wrongReasons) copy.wrongReasons = { ...q.wrongReasons };
    if (q.optionReasons) copy.optionReasons = { ...q.optionReasons };
    if (Array.isArray(q.acceptedAnswers)) copy.acceptedAnswers = q.acceptedAnswers.slice();
    if (Array.isArray(q.acceptedCommands)) copy.acceptedCommands = q.acceptedCommands.slice();
    if (Array.isArray(q.hints)) copy.hints = q.hints.slice();
    if (Array.isArray(q.rubricPoints)) copy.rubricPoints = q.rubricPoints.map((rp) => ({ ...rp }));
    if (Array.isArray(q.misconceptions)) copy.misconceptions = q.misconceptions.map((m) => ({ ...m }));
    copy._originalId = q._originalId || q.id;
    return copy;
  }

  function shuffleQuestionOptions(q, rng, targetCorrectSlot) {
    const out = cloneQuestion(q);
    if (q.preserveOptionOrder === true) {
      out._optionPerm = Array.isArray(q.options) ? q.options.map((_, i) => i) : null;
      return out;
    }

    const r = rng || Math.random;

    if (q.type === "mcq" && Array.isArray(q.options) && q.options.length === 4) {
      const origCorrect = q.correctIndex;
      const otherOrig = shuffleWithRng([0, 1, 2, 3].filter((i) => i !== origCorrect), r);
      let perm;
      if (Number.isInteger(targetCorrectSlot) && targetCorrectSlot >= 0 && targetCorrectSlot < 4) {
        perm = new Array(4);
        perm[targetCorrectSlot] = origCorrect;
        let oi = 0;
        for (let slot = 0; slot < 4; slot++) {
          if (slot !== targetCorrectSlot) {
            perm[slot] = otherOrig[oi++];
          }
        }
      } else {
        perm = shuffleWithRng([0, 1, 2, 3], r);
      }

      const newOptions = perm.map((origIdx) => q.options[origIdx]);
      const newCorrectIndex = perm.indexOf(origCorrect);
      const newWrongReasons = {};
      for (let dispIdx = 0; dispIdx < 4; dispIdx++) {
        const origIdx = perm[dispIdx];
        if (origIdx !== origCorrect) {
          newWrongReasons[String(dispIdx)] =
            (q.wrongReasons && q.wrongReasons[String(origIdx)]) || "Incorrect option.";
        }
      }
      out.options = newOptions;
      out.correctIndex = newCorrectIndex;
      out.wrongReasons = newWrongReasons;
      out._optionPerm = perm;
      return out;
    }

    if (q.type === "multiselect" && Array.isArray(q.options) && q.options.length === 4) {
      const perm = shuffleWithRng([0, 1, 2, 3], r);
      const origCorrectSet = new Set(q.correctIndices || []);
      const newOptions = [];
      const newCorrectIndices = [];
      const newOptionReasons = {};
      for (let dispIdx = 0; dispIdx < 4; dispIdx++) {
        const origIdx = perm[dispIdx];
        newOptions.push(q.options[origIdx]);
        if (origCorrectSet.has(origIdx)) newCorrectIndices.push(dispIdx);
        if (q.optionReasons && q.optionReasons[String(origIdx)] !== undefined) {
          newOptionReasons[String(dispIdx)] = q.optionReasons[String(origIdx)];
        }
      }
      out.options = newOptions;
      out.correctIndices = newCorrectIndices.sort((a, b) => a - b);
      out.optionReasons = newOptionReasons;
      out._optionPerm = perm;
      return out;
    }

    return out;
  }

  function applyOptionPermutation(q, perm) {
    if (!Array.isArray(perm) || perm.length !== 4 || q.preserveOptionOrder === true) {
      return cloneQuestion(q);
    }
    const out = cloneQuestion(q);
    if (q.type === "mcq" && Array.isArray(q.options) && q.options.length === 4) {
      out.options = perm.map((origIdx) => q.options[origIdx]);
      out.correctIndex = perm.indexOf(q.correctIndex);
      const newWrongReasons = {};
      for (let dispIdx = 0; dispIdx < 4; dispIdx++) {
        const origIdx = perm[dispIdx];
        if (origIdx !== q.correctIndex) {
          newWrongReasons[String(dispIdx)] =
            (q.wrongReasons && q.wrongReasons[String(origIdx)]) || "Incorrect option.";
        }
      }
      out.wrongReasons = newWrongReasons;
      out._optionPerm = perm.slice();
    } else if (q.type === "multiselect" && Array.isArray(q.options) && q.options.length === 4) {
      const origSet = new Set(q.correctIndices || []);
      out.options = perm.map((origIdx) => q.options[origIdx]);
      out.correctIndices = [];
      out.optionReasons = {};
      for (let dispIdx = 0; dispIdx < 4; dispIdx++) {
        const origIdx = perm[dispIdx];
        if (origSet.has(origIdx)) out.correctIndices.push(dispIdx);
        if (q.optionReasons && q.optionReasons[String(origIdx)] !== undefined) {
          out.optionReasons[String(dispIdx)] = q.optionReasons[String(origIdx)];
        }
      }
      out._optionPerm = perm.slice();
    }
    return out;
  }

  function buildBalancedSlots(count, rng) {
    const slots = [];
    while (slots.length < count) {
      let block = shuffleWithRng([0, 1, 2, 3], rng);
      if (slots.length >= 2 && slots[slots.length - 1] === slots[slots.length - 2] && block[0] === slots[slots.length - 1]) {
        const swap = block[0];
        block[0] = block[1];
        block[1] = swap;
      }
      slots.push(...block);
    }
    return slots.slice(0, count);
  }

  function breakLongRuns(list) {
    const out = list.slice();
    // Avoid 4+ consecutive identical T/F booleans when possible
    for (let i = 3; i < out.length; i++) {
      if (
        out[i].type === "tf" &&
        out[i - 1].type === "tf" &&
        out[i - 2].type === "tf" &&
        out[i - 3].type === "tf" &&
        out[i].correctBool === out[i - 1].correctBool &&
        out[i - 1].correctBool === out[i - 2].correctBool &&
        out[i - 2].correctBool === out[i - 3].correctBool
      ) {
        const swapIdx = out.findIndex(
          (cand, idx) => idx > i && (cand.type !== "tf" || cand.correctBool !== out[i].correctBool)
        );
        if (swapIdx !== -1) {
          const tmp = out[i];
          out[i] = out[swapIdx];
          out[swapIdx] = tmp;
        }
      }
    }
    return out;
  }

  function getMatchingTemplates(opts) {
    const templates = window.TTCS_VARIANT_TEMPLATES || [];
    if (!templates.length) return [];
    const allowedMods = opts.allowedModules ? new Set(opts.allowedModules) : null;
    const allowedTypes = opts.allowedTypes ? new Set(opts.allowedTypes) : null;
    const diff = opts.difficulty && opts.difficulty !== "all" ? opts.difficulty : null;

    return templates.filter((t) => {
      if (allowedMods && !allowedMods.has(t.moduleId)) return false;
      if (diff && t.difficulty !== diff) return false;
      if (allowedTypes) {
        const supp = t.supportedTypes || [];
        if (!supp.some((st) => allowedTypes.has(st))) return false;
      }
      return true;
    });
  }

  function generateFreshVariant(templateId, prevSeed, prevPrompt) {
    const templates = window.TTCS_VARIANT_TEMPLATES || [];
    const tmpl = templates.find((t) => t.templateId === templateId);
    if (!tmpl) return null;
    let seed = makeSessionSeed();
    if (prevSeed && seed === prevSeed) seed = (seed + 7919) >>> 0;

    let variant = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const attemptSeed = (seed + attempt * 1013) >>> 0;
      const rng = createRng(attemptSeed);
      const candidate = tmpl.generate(rng);
      if (candidate) {
        candidate._variantSeed = attemptSeed;
        candidate.isVariant = true;
        candidate.templateId = tmpl.templateId;
        variant = shuffleQuestionOptions(candidate, createRng(attemptSeed ^ 0x9e3779b9));
        if (!prevPrompt || variant.prompt !== prevPrompt) break;
      }
    }
    return variant;
  }

  function prepareSessionQuestions(rawQuestions, opts) {
    const options = opts || {};
    const seed = options.seed !== undefined && options.seed !== null ? Number(options.seed) >>> 0 : makeSessionSeed();
    const rng = createRng(seed);
    const shuffleQuestions = options.shuffleQuestions !== false;
    const shuffleOptions = options.shuffleOptions !== false;
    const includeVariants = Boolean(options.includeVariants);
    const variantRatio = typeof options.variantRatio === "number" ? options.variantRatio : 0.25;
    const recentSet = new Set(options.recentIds || []);

    let working = (rawQuestions || []).map((q) => cloneQuestion(q));

    // Optional dynamic variant injection
    if (includeVariants && working.length >= 3) {
      const matchingTemplates = shuffleWithRng(getMatchingTemplates(options), rng);
      const targetVarCount = Math.min(
        matchingTemplates.length,
        Math.max(1, Math.round(working.length * variantRatio))
      );
      const generatedVariants = [];
      const seenPrompts = new Set(working.map((q) => q.prompt));

      for (let i = 0; i < matchingTemplates.length && generatedVariants.length < targetVarCount; i++) {
        const tmpl = matchingTemplates[i];
        const vSeed = (seed + (i + 1) * 2654435761) >>> 0;
        const vRng = createRng(vSeed);
        const vq = tmpl.generate(vRng);
        if (vq && !seenPrompts.has(vq.prompt)) {
          vq._variantSeed = vSeed;
          vq.isVariant = true;
          vq.templateId = tmpl.templateId;
          vq._originalId = vq.templateId;
          seenPrompts.add(vq.prompt);
          generatedVariants.push(vq);
        }
      }

      if (generatedVariants.length > 0) {
        // Replace up to generatedVariants.length questions from matching modules (preferring ones not missing unique lessons)
        const replaceIndices = [];
        for (let i = working.length - 1; i >= 0 && replaceIndices.length < generatedVariants.length; i--) {
          if (generatedVariants.some((v) => v.moduleId === working[i].moduleId)) {
            replaceIndices.push(i);
          }
        }
        let gi = 0;
        for (const rIdx of replaceIndices) {
          if (gi < generatedVariants.length) {
            working[rIdx] = generatedVariants[gi++];
          }
        }
        // Fallback if modules differed
        while (gi < generatedVariants.length && working.length > 0) {
          working[working.length - 1 - gi] = generatedVariants[gi];
          gi++;
        }
      }
    }

    // Order questions: demote recently seen when shuffling so repeated attempts feel fresh
    if (shuffleQuestions) {
      const freshBucket = shuffleWithRng(working.filter((q) => !recentSet.has(q._originalId || q.id)), rng);
      const recentBucket = shuffleWithRng(working.filter((q) => recentSet.has(q._originalId || q.id)), rng);
      working = breakLongRuns([...freshBucket, ...recentBucket]);
    }

    // Balanced A/B/C/D target slots for MCQs
    const mcqCount = working.filter((q) => q.type === "mcq" && q.preserveOptionOrder !== true).length;
    const balancedSlots = buildBalancedSlots(mcqCount, rng);
    let slotCursor = 0;

    const finalQuestions = working.map((q) => {
      if (!shuffleOptions) {
        const c = cloneQuestion(q);
        c._optionPerm = Array.isArray(q.options) ? q.options.map((_, i) => i) : null;
        return c;
      }
      if (q.type === "mcq" && q.preserveOptionOrder !== true) {
        const targetSlot = balancedSlots[slotCursor++];
        return shuffleQuestionOptions(q, rng, targetSlot);
      }
      if (q.type === "multiselect") {
        return shuffleQuestionOptions(q, rng);
      }
      return cloneQuestion(q);
    });

    const snapshots = finalQuestions.map((q) => ({
      id: q.id,
      originalId: q._originalId || q.id,
      templateId: q.templateId || null,
      isVariant: Boolean(q.isVariant),
      variantSeed: q._variantSeed || null,
      optionPerm: q._optionPerm || null
    }));

    return {
      seed,
      questions: finalQuestions,
      snapshots
    };
  }

  function restoreFromSnapshots(snapshots, questionById) {
    const templates = window.TTCS_VARIANT_TEMPLATES || [];
    const tmplMap = Object.fromEntries(templates.map((t) => [t.templateId, t]));
    const restored = [];
    for (const snap of (snapshots || [])) {
      let baseQ = null;
      if (snap.isVariant && snap.templateId && tmplMap[snap.templateId] && snap.variantSeed) {
        baseQ = tmplMap[snap.templateId].generate(createRng(snap.variantSeed));
        if (baseQ) {
          baseQ._variantSeed = snap.variantSeed;
          baseQ.isVariant = true;
          baseQ.templateId = snap.templateId;
          baseQ._originalId = snap.templateId;
        }
      } else {
        baseQ = questionById && (questionById[snap.originalId] || questionById[snap.id]);
      }
      if (baseQ) {
        restored.push(snap.optionPerm ? applyOptionPermutation(baseQ, snap.optionPerm) : cloneQuestion(baseQ));
      }
    }
    return restored;
  }

  window.TTCS_QUIZ_ENGINE = {
    makeSessionSeed,
    createRng,
    shuffleWithRng,
    shuffleQuestionOptions,
    applyOptionPermutation,
    prepareSessionQuestions,
    generateFreshVariant,
    restoreFromSnapshots
  };
})();
