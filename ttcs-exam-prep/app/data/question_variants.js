(function () {
  "use strict";

  function pick(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffleLocal(arr, rng) {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = c[i];
      c[i] = c[j];
      c[j] = t;
    }
    return c;
  }

  function buildMcqFromLabeledChoices(base, choices, rng) {
    // choices: [{ text, isCorrect, wrongReason }]
    const shuffled = shuffleLocal(choices, rng);
    const correctIndex = shuffled.findIndex((c) => c.isCorrect);
    const wrongReasons = {};
    shuffled.forEach((c, idx) => {
      if (idx !== correctIndex) {
        wrongReasons[String(idx)] = c.wrongReason || "Incorrect option.";
      }
    });
    return {
      ...base,
      type: "mcq",
      options: shuffled.map((c) => c.text),
      correctIndex,
      wrongReasons
    };
  }

  const TEMPLATES = [
    // M1: Boot relay & Runlevels
    {
      templateId: "VAR-M1-BOOT",
      moduleId: 1,
      lessonId: "M1-L2",
      conceptIds: ["mbr", "gpt", "grub"],
      difficulty: "intermediate",
      supportedTypes: ["mcq"],
      generate(rng) {
        const scenarios = [
          {
            key: "mbr-limit",
            prompt: "You partition a 4 TB secondary storage disk using legacy **MBR** instead of **GPT**. Which two hardware/format limitations will you hit?",
            choices: [
              { text: "Only 4 primary partitions fit in the 64-byte table, and addressable capacity caps around 2 TiB.", isCorrect: true },
              { text: "Only 2 primary partitions are allowed, and the Linux kernel refuses to mount ext4 on MBR.", isCorrect: false, wrongReason: "MBR holds 4 × 16-byte primary entries (not 2) and Linux supports ext4 on MBR partitions." },
              { text: "MBR forbids extended/logical partitions and limits sector size to 4096 bytes exclusively.", isCorrect: false, wrongReason: "MBR supports extended/logical partitions to bypass the 4-primary limit and traditionally uses 512-byte sectors." },
              { text: "GRUB cannot read MBR partitions because Stage 1 only supports UEFI System Partitions.", isCorrect: false, wrongReason: "GRUB Stage 1 installs directly into MBR's 446-byte bootstrap code area on BIOS systems." }
            ],
            explanation: "MBR allocates 64 bytes (`4 × 16` bytes) for primary partition entries and uses 32-bit LBA sector counts (`2^32 × 512 B = 2 TiB`). GPT overcomes both limits.",
            revisionTip: "Review Module 1 Lesson 2 (MBR vs. GPT)."
          },
          {
            key: "grub-update",
            prompt: "After installing a new kernel at `/boot/vmlinuz-6.8`, why does a **GRUB** system boot cleanly without rewriting a sector map, unlike legacy **LILO**?",
            choices: [
              { text: "GRUB embeds read-only filesystem drivers and locates `/boot/vmlinuz-6.8` dynamically by file path.", isCorrect: true },
              { text: "GRUB compiles the new kernel image directly into the 446-byte MBR bootstrap area at install time.", isCorrect: false, wrongReason: "A multi-megabyte Linux kernel cannot fit inside 446 bytes of MBR code." },
              { text: "GRUB asks `/sbin/init` to mount `/boot` first and then jumps back into real-mode BIOS interrupts.", isCorrect: false, wrongReason: "`/sbin/init` only starts *after* the bootloader has already loaded and booted the kernel." },
              { text: "GRUB stores every kernel binary inside UEFI NVRAM variables instead of reading disk filesystems.", isCorrect: false, wrongReason: "UEFI NVRAM stores small boot entries/paths, not the multi-megabyte kernel image." }
            ],
            explanation: "Lecture 2 Slide 5: LILO depended on hardcoded disk sector lists, whereas GRUB embeds minimal filesystem drivers to read `/boot/vmlinuz*` by pathname.",
            revisionTip: "Review Module 1 Lesson 2 (GRUB vs. Sector Maps)."
          },
          {
            key: "uefi-esp",
            prompt: "On a modern **UEFI + GPT** Linux machine, where does firmware locate the initial `.efi` bootloader binary before starting the kernel?",
            choices: [
              { text: "Inside the FAT-formatted EFI System Partition (ESP), typically mounted at `/boot/efi`.", isCorrect: true },
              { text: "Inside the first 446 bytes of LBA sector 0, right before the `0x55AA` MBR signature.", isCorrect: false, wrongReason: "446 bytes in sector 0 is the legacy BIOS MBR bootstrap mechanism, not UEFI `.efi` loading." },
              { text: "Inside `/etc/inittab` on the root ext4 partition, read directly by the motherboard POST routine.", isCorrect: false, wrongReason: "Motherboard firmware cannot parse `/etc/inittab` or ext4; `/etc/inittab` is for SysV `init`." },
              { text: "Inside the Linux swap partition header created by `mkswap` during OS installation.", isCorrect: false, wrongReason: "Swap partitions hold paged memory pages, never UEFI bootloader executables." }
            ],
            explanation: "UEFI firmware reads GPT partition tables and executes `.efi` binaries directly from the FAT-formatted EFI System Partition (ESP).",
            revisionTip: "Review Module 1 Lesson 2 (BIOS/MBR vs. UEFI/GPT)."
          }
        ];
        const sc = pick(scenarios, rng);
        return buildMcqFromLabeledChoices({
          id: `VAR-M1-BOOT-${sc.key}`,
          moduleId: 1,
          lessonId: "M1-L2",
          conceptIds: ["mbr", "gpt", "grub"],
          difficulty: "intermediate",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: "Boot firmware, partitioning & bootloader",
          lectureRef: "Lecture 2, Slides 3–5",
          prompt: sc.prompt,
          explanation: sc.explanation,
          revisionTip: sc.revisionTip
        }, sc.choices, rng);
      }
    },
    {
      templateId: "VAR-M1-RUNLEVEL",
      moduleId: 1,
      lessonId: "M1-L3",
      conceptIds: ["runlevels", "init-pid1"],
      difficulty: "fundamental",
      supportedTypes: ["mcq"],
      generate(rng) {
        const defs = [
          { lvl: 0, desc: "System halt / power-off (stops all services and powers down)" },
          { lvl: 1, desc: "Single-user maintenance/rescue mode with minimal services" },
          { lvl: 2, desc: "Multi-user text mode without networking services enabled" },
          { lvl: 3, desc: "Multi-user text mode with networking, without a GUI display" },
          { lvl: 5, desc: "Full multi-user mode with networking and graphical GUI login" },
          { lvl: 6, desc: "System reboot (shuts down services cleanly and restarts)" }
        ];
        const target = pick(defs, rng);
        const others = shuffleLocal(defs.filter((d) => d.lvl !== target.lvl), rng).slice(0, 3);
        const choices = [
          { text: target.desc, isCorrect: true },
          ...others.map((o) => ({
            text: o.desc,
            isCorrect: false,
            wrongReason: `That describes Runlevel ${o.lvl}, not Runlevel ${target.lvl}.`
          }))
        ];
        return buildMcqFromLabeledChoices({
          id: `VAR-M1-RUNLEVEL-${target.lvl}`,
          moduleId: 1,
          lessonId: "M1-L3",
          conceptIds: ["runlevels"],
          difficulty: "fundamental",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: `SysV Runlevel ${target.lvl}`,
          lectureRef: "Lecture 2, Slide 7",
          prompt: `In traditional System V init (Lecture 2, Slide 7), what state does switching to **Runlevel ${target.lvl}** (` + "`telinit " + target.lvl + "`" + `) correspond to?`,
          explanation: `Lecture 2 Slide 7 maps Runlevels 0–6: 0=halt, 1=single-user, 2=multi-user no net, 3=multi-user + net (no GUI), 4=reserved, 5=multi-user + net + GUI, 6=reboot.`,
          revisionTip: "Review Module 1 Lesson 3 (Runlevels 0–6)."
        }, choices, rng);
      }
    },

    // M2: umask, chmod, links, redirection
    {
      templateId: "VAR-M2-UMASK",
      moduleId: 2,
      lessonId: "M2-L3",
      conceptIds: ["umask"],
      difficulty: "intermediate",
      supportedTypes: ["short"],
      generate(rng) {
        const masks = ["0022", "0027", "0077", "0111", "0127", "0137", "0123", "0037"];
        const maskStr = pick(masks, rng);
        const m = parseInt(maskStr, 8);
        const fileOct = (0o666 & (~m & 0o777)).toString(8).padStart(4, "0");
        const dirOct = (0o777 & (~m & 0o777)).toString(8).padStart(4, "0");
        const isFile = rng() < 0.5;
        const kind = isFile ? "regular file" : "directory";
        const baseStr = isFile ? "0666" : "0777";
        const ans = isFile ? fileOct : dirOct;
        const ans3 = ans.slice(1);
        return {
          id: `VAR-M2-UMASK-${maskStr}-${isFile ? "F" : "D"}`,
          moduleId: 2,
          lessonId: "M2-L3",
          conceptIds: ["umask"],
          difficulty: "intermediate",
          type: "short",
          category: "Dynamic Calculation",
          sourceScope: "course",
          concept: "Bitwise `umask` calculation",
          lectureRef: "Lecture 3, Slide 16",
          prompt: `With \`umask\` set to \`${maskStr}\`, what are the resulting 4-digit octal permissions for a newly created **${kind}**?`,
          acceptedAnswers: [ans, ans3],
          inputPlaceholder: "0xxx",
          modelAnswer: ans,
          explanation: `Bitwise rule \`mode & ~umask\`: \`${baseStr} & ~${maskStr}\` = \`${ans}\` (never subtract \`umask\` in decimal).`,
          revisionTip: "Practice bitwise masking in the M2-L3 Permissions & umask Lab."
        };
      }
    },
    {
      templateId: "VAR-M2-CHMOD",
      moduleId: 2,
      lessonId: "M2-L3",
      conceptIds: ["chmod", "setuid"],
      difficulty: "intermediate",
      supportedTypes: ["short"],
      generate(rng) {
        const specs = [
          { sym: "-rwxr-x---", oct: "0750", shortOct: "750" },
          { sym: "-rw-r-----", oct: "0640", shortOct: "640" },
          { sym: "-rwsr-xr-x", oct: "4755", shortOct: "4755" },
          { sym: "-rwxr-sr-x", oct: "2755", shortOct: "2755" },
          { sym: "drwxrwxrwt", oct: "1777", shortOct: "1777" },
          { sym: "-rw-r--r--", oct: "0644", shortOct: "644" },
          { sym: "-rwx--x--x", oct: "0711", shortOct: "711" }
        ];
        const sp = pick(specs, rng);
        return {
          id: `VAR-M2-CHMOD-${sp.oct}`,
          moduleId: 2,
          lessonId: "M2-L3",
          conceptIds: ["chmod", "setuid"],
          difficulty: "intermediate",
          type: "short",
          category: "Dynamic Calculation",
          sourceScope: "course",
          concept: "Octal permission & special-bit decoding",
          lectureRef: "Lecture 3, Slides 14–15",
          prompt: `Convert the \`ls -l\` permission string \`${sp.sym}\` into its 4-digit octal \`chmod\` mode (e.g., \`0755\` or \`4755\`).`,
          acceptedAnswers: [sp.oct, sp.shortOct],
          inputPlaceholder: "4-digit octal",
          modelAnswer: sp.oct,
          explanation: `Special digit (SUID=4, SGID=2, Sticky=1) followed by owner/group/other \`r=4, w=2, x=1\` triplets yields \`${sp.oct}\`.`,
          revisionTip: "Review Module 2 Lesson 3 (Octal chmod & SUID/SGID/Sticky)."
        };
      }
    },
    {
      templateId: "VAR-M2-LINKS",
      moduleId: 2,
      lessonId: "M2-L4",
      conceptIds: ["hard-link", "symlink", "inode"],
      difficulty: "advanced",
      supportedTypes: ["mcq"],
      generate(rng) {
        const dirs = ["alpha", "workspace", "reports", "proj"];
        const d1 = pick(dirs, rng);
        const fnames = ["notes.txt", "data.csv", "config.yml", "draft.md"];
        const fn = pick(fnames, rng);
        const isHard = rng() < 0.5;
        if (isHard) {
          return buildMcqFromLabeledChoices({
            id: `VAR-M2-LINKS-HARD-${d1}-${fn}`,
            moduleId: 2,
            lessonId: "M2-L4",
            conceptIds: ["hard-link", "inode"],
            difficulty: "advanced",
            category: "Dynamic Scenario",
            sourceScope: "course",
            concept: "Hard link survival after `rm`",
            lectureRef: "Lecture 3, Slide 18",
            prompt: `In \`/${d1}\`, you run \`ln ${fn} backup_${fn}\` and then delete the original name with \`rm ${fn}\`. What happens when you run \`cat backup_${fn}\`?`,
            explanation: "A hard link shares the same inode (`nlink` increments to 2). `rm` removes only one directory entry (`nlink` drops to 1), leaving the inode and data intact.",
            revisionTip: "Explore the M2-L4 Inode & Links Animator."
          }, [
            { text: `It prints the file's contents normally because \`backup_${fn}\` still points to the inode (link count 1).`, isCorrect: true },
            { text: `It fails with No such file or directory because \`rm ${fn}\` zeroed the underlying data blocks.`, isCorrect: false, wrongReason: "The kernel only frees data blocks when BOTH link count and open FD count reach 0." },
            { text: `It fails because hard links store a relative pathname string rather than an inode reference.`, isCorrect: false, wrongReason: "Storing a pathname string describes symbolic links (`ln -s`), not hard links (`ln`)." },
            { text: `It prints empty output because \`rm\` truncates the shared inode to 0 bytes before unlinking.`, isCorrect: false, wrongReason: "`rm` calls `unlink(2)`, which decrements `nlink` without truncating file contents." }
          ], rng);
        }
        return buildMcqFromLabeledChoices({
          id: `VAR-M2-LINKS-SYM-${d1}-${fn}`,
          moduleId: 2,
          lessonId: "M2-L4",
          conceptIds: ["symlink"],
          difficulty: "advanced",
          category: "Dynamic Scenario",
          sourceScope: "course",
          concept: "Moving a relative symbolic link",
          lectureRef: "Lecture 3, Slide 18",
          prompt: `Inside \`/home/user/${d1}\`, you create \`ln -s ../shared/${fn} shortcut\`. Then you run \`mv /home/user/${d1} /tmp/${d1}\`. What happens when you read \`/tmp/${d1}/shortcut\`?`,
          explanation: "Relative symlinks resolve relative to the symlink's current parent directory (`/tmp/" + d1 + "`), resolving to `/tmp/shared/" + fn + "`, which does not exist.",
          revisionTip: "Review Module 2 Lesson 4 (Relative vs. Absolute Symlinks)."
        }, [
          { text: `It fails (dangling link) because \`../shared/${fn}\` now resolves to \`/tmp/shared/${fn}\`.`, isCorrect: true },
          { text: `It succeeds because \`mv\` automatically rewrites relative symlink targets to absolute paths.`, isCorrect: false, wrongReason: "`mv` moves the directory entry without modifying the string stored inside the symlink." },
          { text: `It succeeds because symbolic links resolve directly to the target inode number on disk.`, isCorrect: false, wrongReason: "Symlinks store a pathname string, not an inode number (that is hard links)." },
          { text: `It fails with Permission denied because symlinks inside \`/tmp\` cannot cross mount points.`, isCorrect: false, wrongReason: "Symlinks can cross mount points freely; the failure here is a broken relative path." }
        ], rng);
      }
    },
    {
      templateId: "VAR-M2-REDIR",
      moduleId: 2,
      lessonId: "M2-L4",
      conceptIds: ["file-descriptors"],
      difficulty: "advanced",
      supportedTypes: ["mcq"],
      generate(rng) {
        const files = ["run.log", "build.out", "output.txt", "trace.log"];
        const fname = pick(files, rng);
        const orderFirst = rng() < 0.5;
        const cmd = orderFirst ? `app > ${fname} 2>&1` : `app 2>&1 > ${fname}`;
        const correctText = orderFirst
          ? `Both stdout and stderr are written into \`${fname}\`.`
          : `stderr prints to the terminal while stdout goes into \`${fname}\`.`;
        const wrongText = orderFirst
          ? `stderr prints to the terminal while stdout goes into \`${fname}\`.`
          : `Both stdout and stderr are written into \`${fname}\`.`;
        return buildMcqFromLabeledChoices({
          id: `VAR-M2-REDIR-${orderFirst ? "OK" : "REV"}-${fname}`,
          moduleId: 2,
          lessonId: "M2-L4",
          conceptIds: ["file-descriptors"],
          difficulty: "advanced",
          category: "Dynamic Scenario",
          sourceScope: "course",
          concept: "Left-to-right FD redirection order",
          lectureRef: "Lecture 2, Slide 21; Lecture 8, Slide 15",
          prompt: `Suppose \`app\` writes \\\`"OK"\\\` to \`stdout\` (FD 1) and \\\`"ERR"\\\` to \`stderr\` (FD 2). Where do those messages go when you run \`./${cmd}\`?`,
          explanation: "Redirections execute left-to-right: `2>&1` copies FD 1's *current* target into FD 2 at that exact position.",
          revisionTip: "Review Module 2 Lesson 4 (I/O Redirection Ordering)."
        }, [
          { text: correctText, isCorrect: true },
          { text: wrongText, isCorrect: false, wrongReason: "Check left-to-right evaluation: `2>&1` copies whatever FD 1 points to *at that moment*." },
          { text: `stdout prints to the terminal while stderr goes into \`${fname}\`.`, isCorrect: false, wrongReason: "`> " + fname + "` redirects FD 1 (`stdout`), never FD 2 directly." },
          { text: `Both stdout and stderr are discarded because \`2>&1\` closes FD 2.`, isCorrect: false, wrongReason: "`2>&1` duplicates FD 1 onto FD 2; closing is `2>&-`." }
        ], rng);
      }
    },

    // M3: Globbing vs Regex & Command Lists
    {
      templateId: "VAR-M3-GLOB",
      moduleId: 3,
      lessonId: "M3-L3",
      conceptIds: ["glob-vs-regex"],
      difficulty: "intermediate",
      supportedTypes: ["mcq"],
      generate(rng) {
        const cases = [
          {
            key: "qmark",
            prompt: "In **shell globbing** (`ls f?.txt`) versus **regular expressions** (`grep 'f?.txt'`), which filenames does `f?.txt` match in each?",
            choices: [
              { text: "Glob matches `fa.txt`/`f1.txt`; regex matches `f` optional (`a.txt` or `fa.txt` where `.` is any char).", isCorrect: true },
              { text: "Glob matches `f` optional (`a.txt`); regex matches `f` followed by any single character before `.txt`.", isCorrect: false, wrongReason: "You swapped them: `?` means 1 char in shell globs, and 0-or-1 quantifier in ERE." },
              { text: "Both match only 2-character stems like `fa.txt`, treating `.` as a literal dot in both.", isCorrect: false, wrongReason: "In regex, `.` matches any character (not just literal `.`), and in BRE `?` is literal unless ERE (`-E`)." },
              { text: "Glob fails without `-E`; regex requires quoting `?` to match zero or more characters.", isCorrect: false, wrongReason: "`-E` is a `grep` flag for ERE, and zero-or-more is `*`, not `?`." }
            ],
            explanation: "In shell globbing, `?` matches exactly 1 character and `.` is literal. In ERE (`grep -E`), `?` makes the preceding atom optional (`0` or `1`) and `.` matches any single character (in default BRE `grep`, `?` is literal!).",
            revisionTip: "Review Module 3 Lesson 3 & Erratum E-05."
          },
          {
            key: "star",
            prompt: "Why does `grep -E 'a*b' file` match the single-character line `b`, whereas shell glob `ls a*b` does NOT match a file literally named `b`?",
            choices: [
              { text: "Regex `*` allows zero `a`s before `b`; shell glob `*` sits between `a` and `b`, requiring a leading `a`.", isCorrect: true },
              { text: "Shell glob `*` requires at least one character between `a` and `b`; regex `*` matches any single char.", isCorrect: false, wrongReason: "Glob `*` matches 0+ chars (e.g., `ab`), and regex `*` is a 0+ quantifier, not a single-char wildcard." },
              { text: "`grep -E` anchors patterns with `^` and `$` implicitly, whereas `ls` searches subdirectories.", isCorrect: false, wrongReason: "`grep` does not add `^`/`$` anchors unless written explicitly." },
              { text: "In `a*b`, shell glob `*` means literal asterisk unless quoted with double quotes.", isCorrect: false, wrongReason: "Unquoted `*` in `ls a*b` IS a glob wildcard; quoting it disables globbing." }
            ],
            explanation: "In regex, `a*b` means 'zero or more `a`s followed by `b`', matching `b`. In shell globbing, `a*b` means 'starts with `a`, anything in between, ends with `b`'.",
            revisionTip: "Practice globs vs. regexes in the M3-L3 Regex vs. Glob Lab."
          }
        ];
        const sc = pick(cases, rng);
        return buildMcqFromLabeledChoices({
          id: `VAR-M3-GLOB-${sc.key}`,
          moduleId: 3,
          lessonId: "M3-L3",
          conceptIds: ["glob-vs-regex"],
          difficulty: "intermediate",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: "Shell globbing vs. Regular expressions",
          lectureRef: "Lecture 4, Slide 4",
          prompt: sc.prompt,
          explanation: sc.explanation,
          revisionTip: sc.revisionTip
        }, sc.choices, rng);
      }
    },
    {
      templateId: "VAR-M3-LISTS",
      moduleId: 3,
      lessonId: "M3-L2",
      conceptIds: ["pipeline"],
      difficulty: "fundamental",
      supportedTypes: ["output"],
      generate(rng) {
        const firstOk = rng() < 0.5;
        const op1 = rng() < 0.5 ? "&&" : "||";
        const firstCmd = firstOk ? "true" : "false";
        // e.g. `false && echo A || echo B` vs `true || echo A && echo B`
        const op2 = op1 === "&&" ? "||" : "&&";
        // Left-to-right equal precedence in POSIX sh:
        // ((firstCmd op1 echo A) op2 echo B)
        let rc = firstOk ? 0 : 1;
        const printed = [];
        if (op1 === "&&") {
          if (rc === 0) {
            printed.push("A");
            rc = 0;
          }
        } else {
          if (rc !== 0) {
            printed.push("A");
            rc = 0;
          }
        }
        if (op2 === "&&") {
          if (rc === 0) printed.push("B");
        } else {
          if (rc !== 0) printed.push("B");
        }
        const outStr = printed.join(" ");
        return {
          id: `VAR-M3-LISTS-${firstCmd}-${op1 === "&&" ? "AND" : "OR"}`,
          moduleId: 3,
          lessonId: "M3-L2",
          conceptIds: ["pipeline"],
          difficulty: "fundamental",
          type: "output",
          category: "Dynamic Trace",
          sourceScope: "course",
          concept: "Short-circuit command lists (`&&` and `||`)",
          lectureRef: "Lecture 3, Slide 8",
          prompt: `What exact line(s) does this POSIX shell command list print (evaluated strictly left-to-right)?\n\`\`\`sh\n${firstCmd} ${op1} echo A ${op2} echo B\n\`\`\``,
          acceptedOutputs: [outStr, printed.join("\n")],
          rubricPoints: [
            {
              id: "exact-out",
              label: `Outputs \`${outStr}\``,
              weight: 100,
              anyOf: [printed.length === 2 ? "A[\\s\\S]{0,10}B" : `\\b${outStr}\\b`],
              followUp: `Remember \`&&\` and \`||\` have equal precedence and evaluate strictly left-to-right.`
            }
          ],
          modelAnswer: outStr,
          explanation: `In \`sh\`/\`bash\`, \`&&\` and \`||\` share equal precedence and associate left-to-right. \`${firstCmd}\` exits with \`${firstOk ? 0 : 1}\`, leading to output \`${outStr}\`.`,
          revisionTip: "Review Module 3 Lesson 2 (Short-Circuit Lists & Exit Status)."
        };
      }
    },

    // M4: Memory Layout & Signals
    {
      templateId: "VAR-M4-MEM",
      moduleId: 4,
      lessonId: "M4-L1",
      conceptIds: ["c-memory-map"],
      difficulty: "intermediate",
      supportedTypes: ["mcq"],
      generate(rng) {
        const items = [
          { decl: "static int count = 42; (file scope)", seg: "initialized data", why: "File-scope/static variables with explicit non-zero initializers reside in initialized data." },
          { decl: "double matrix[100]; (global, uninitialized)", seg: "BSS", why: "Uninitialized globals/statics are placed in the zero-filled BSS segment." },
          { decl: "char *buf = malloc(128); (the 128-byte buffer itself)", seg: "heap", why: "Dynamically allocated `malloc`/`calloc` memory comes from the heap." },
          { decl: "int temp = 7; (inside helper())", seg: "stack", why: "Local automatic variables live in the function's stack frame." },
          { decl: "Compiled machine instructions of helper()", seg: "text", why: "Executable machine code lives in the read-only text segment." }
        ];
        const target = pick(items, rng);
        const allSegs = ["initialized data", "BSS", "heap", "stack", "text"];
        const others = shuffleLocal(allSegs.filter((s) => s !== target.seg), rng).slice(0, 3);
        const choices = [
          { text: `The \`${target.seg}\` segment`, isCorrect: true },
          ...others.map((o) => ({
            text: `The \`${o}\` segment`,
            isCorrect: false,
            wrongReason: `${target.why} It does not belong in \`${o}\`.`
          }))
        ];
        return buildMcqFromLabeledChoices({
          id: `VAR-M4-MEM-${target.seg.replace(/\s+/g, "-")}`,
          moduleId: 4,
          lessonId: "M4-L1",
          conceptIds: ["c-memory-map"],
          difficulty: "intermediate",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: "C 6-region process memory map",
          lectureRef: "Lecture 4, Slide 8",
          prompt: `In the C process memory layout, where does \`${target.decl}\` reside?`,
          explanation: target.why,
          revisionTip: "Inspect variables in the M4-L1 C Memory Map widget."
        }, choices, rng);
      }
    },
    {
      templateId: "VAR-M4-SIG",
      moduleId: 4,
      lessonId: "M4-L4",
      conceptIds: ["unix-signals"],
      difficulty: "fundamental",
      supportedTypes: ["mcq"],
      generate(rng) {
        const sigs = [
          { num: 2, name: "SIGINT", src: "Pressing Ctrl-C in the terminal (default: terminate)" },
          { num: 9, name: "SIGKILL", src: "Forceful immediate kernel termination (cannot be caught or ignored)" },
          { num: 15, name: "SIGTERM", src: "Polite termination request (`kill <pid>` default, can be caught)" },
          { num: 20, name: "SIGTSTP", src: "Pressing Ctrl-Z in the terminal (default: stop/suspend job)" },
          { num: 1, name: "SIGHUP", src: "Controlling terminal hangup (often used by daemons to reload config)" }
        ];
        const target = pick(sigs, rng);
        const others = shuffleLocal(sigs.filter((s) => s.name !== target.name), rng).slice(0, 3);
        const choices = [
          { text: `\`${target.name}\` (signal ${target.num})`, isCorrect: true },
          ...others.map((o) => ({
            text: `\`${o.name}\` (signal ${o.num})`,
            isCorrect: false,
            wrongReason: `\`${o.name}\` (${o.num}) corresponds to: ${o.src}.`
          }))
        ];
        return buildMcqFromLabeledChoices({
          id: `VAR-M4-SIG-${target.name}`,
          moduleId: 4,
          lessonId: "M4-L4",
          conceptIds: ["unix-signals"],
          difficulty: "fundamental",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: `Unix Signal ${target.name}`,
          lectureRef: "Lecture 4, Slides 15–18",
          prompt: `Which Unix signal matches this behavior: **${target.src}**?`,
          explanation: `Lecture 4 Slides 15–18 define \`${target.name}\` (${target.num}): ${target.src}.`,
          revisionTip: "Review Module 4 Lesson 4 (Signal Numbers & Dispositions)."
        }, choices, rng);
      }
    },

    // M5: Quoting / Arithmetic & Shift
    {
      templateId: "VAR-M5-QUOTE",
      moduleId: 5,
      lessonId: "M5-L1",
      conceptIds: ["shell-quoting"],
      difficulty: "intermediate",
      supportedTypes: ["output"],
      generate(rng) {
        const a = 2 + Math.floor(rng() * 6);
        const b = 1 + Math.floor(rng() * 5);
        const sum = a + b;
        const ans = `$a+${b}=${sum}`;
        return {
          id: `VAR-M5-QUOTE-${a}-${b}`,
          moduleId: 5,
          lessonId: "M5-L1",
          conceptIds: ["shell-quoting"],
          difficulty: "intermediate",
          type: "output",
          category: "Dynamic Trace",
          sourceScope: "course",
          concept: "Mixed single & double quoting in Bash/sh",
          lectureRef: "Lecture 5, Slides 9–14",
          prompt: `What exact string does this shell snippet print?\n\`\`\`sh\na=${a}\necho '$a+${b}='\"$((a + ${b}))\"\n\`\`\``,
          acceptedOutputs: [ans],
          rubricPoints: [
            {
              id: "exact-quote",
              label: `Outputs \`${ans}\``,
              weight: 100,
              anyOf: [`\\$a\\+${b}=${sum}`],
              followUp: "Check which part is inside single quotes vs double quotes before concatenation."
            }
          ],
          modelAnswer: ans,
          explanation: `Single-quoted \`'$a+${b}='\` stays literal (\`$a+${b}=\`) and concatenates directly with double-quoted \`"$((a + ${b}))"\` (\`${sum}\`), producing \`${ans}\`.`,
          revisionTip: "Review Module 5 Lesson 1 (Quoting Concatenation)."
        };
      }
    },
    {
      templateId: "VAR-M5-SHIFT",
      moduleId: 5,
      lessonId: "M5-L2",
      conceptIds: ["special-params"],
      difficulty: "intermediate",
      supportedTypes: ["output"],
      generate(rng) {
        const words = ["alpha", "beta", "gamma", "delta", "omega"];
        const picked = shuffleLocal(words, rng).slice(0, 4);
        const shiftN = 1 + Math.floor(rng() * 2); // 1 or 2
        const remCount = picked.length - shiftN;
        const nextArg = picked[shiftN];
        const ans = `${remCount}:${nextArg}`;
        return {
          id: `VAR-M5-SHIFT-${shiftN}-${nextArg}`,
          moduleId: 5,
          lessonId: "M5-L2",
          conceptIds: ["special-params"],
          difficulty: "intermediate",
          type: "output",
          category: "Dynamic Trace",
          sourceScope: "course",
          concept: "Positional parameters & `shift N`",
          lectureRef: "Lecture 5, Slides 16–20",
          prompt: `A script \`run.sh\` contains:\n\`\`\`sh\nshift ${shiftN}\necho "$#:$1"\n\`\`\`\nWhat does \`./run.sh ${picked.join(" ")}\` print?`,
          acceptedOutputs: [ans],
          rubricPoints: [
            {
              id: "shift-out",
              label: `Prints \`${ans}\``,
              weight: 100,
              anyOf: [`${remCount}\\s*:\\s*${nextArg}`],
              followUp: `After \`shift ${shiftN}\`, how many arguments remain in \`$#\` and which becomes \`$1\`?`
            }
          ],
          modelAnswer: ans,
          explanation: `Initially \`$#=4\`. \`shift ${shiftN}\` discards the first ${shiftN} positional argument(s), leaving \`$#=${remCount}\` and \`$1=${nextArg}\`.`,
          revisionTip: "Review Module 5 Lesson 2 (`shift` and `$#`)."
        };
      }
    },

    // M6: cut/tr, sed, awk
    {
      templateId: "VAR-M6-CUTTR",
      moduleId: 6,
      lessonId: "M6-L1",
      conceptIds: ["text-filters", "bc-tr"],
      difficulty: "fundamental",
      supportedTypes: ["output"],
      generate(rng) {
        const users = ["alice", "bogdan", "clara", "mihai"];
        const shells = ["/bin/bash", "/bin/zsh", "/bin/sh"];
        const u = pick(users, rng);
        const uid = 1000 + Math.floor(rng() * 50);
        const sh = pick(shells, rng);
        const fieldIdx = rng() < 0.5 ? 1 : 3;
        const rawOut = fieldIdx === 1 ? u : String(uid);
        const upperOut = rawOut.toUpperCase();
        return {
          id: `VAR-M6-CUTTR-${u}-${uid}-${fieldIdx}`,
          moduleId: 6,
          lessonId: "M6-L1",
          conceptIds: ["text-filters", "bc-tr"],
          difficulty: "fundamental",
          type: "output",
          category: "Dynamic Trace",
          sourceScope: "course",
          concept: "`cut` + `tr` pipeline",
          lectureRef: "Lecture 6, Slides 5 & 16",
          prompt: `What exact line does this pipeline output?\n\`\`\`sh\necho "${u}:x:${uid}:1000::/home/${u}:${sh}" | cut -d: -f${fieldIdx} | tr 'a-z' 'A-Z'\n\`\`\``,
          acceptedOutputs: [upperOut],
          rubricPoints: [
            {
              id: "cuttr-out",
              label: `Outputs \`${upperOut}\``,
              weight: 100,
              anyOf: [`\\b${upperOut}\\b`],
              followUp: `Which colon-delimited field is field ${fieldIdx}, and what does \`tr 'a-z' 'A-Z'\` do?`
            }
          ],
          modelAnswer: upperOut,
          explanation: `\`cut -d: -f${fieldIdx}\` extracts \`${rawOut}\`, and \`tr 'a-z' 'A-Z'\` converts lowercase letters to uppercase (\`${upperOut}\`).`,
          revisionTip: "Review Module 6 Lessons 1–2 (`cut` & `tr`)."
        };
      }
    },
    {
      templateId: "VAR-M6-SED",
      moduleId: 6,
      lessonId: "M6-L3",
      conceptIds: ["sed-bre"],
      difficulty: "advanced",
      supportedTypes: ["output"],
      generate(rng) {
        const globalFlag = rng() < 0.5;
        const lineRange = rng() < 0.5 ? "2" : "1,2";
        const lines = ["foo foo", "foo foo", "foo foo"];
        const outLines = lines.map((ln, idx) => {
          const lineNum = idx + 1;
          const inRange = lineRange === "2" ? lineNum === 2 : lineNum >= 1 && lineNum <= 2;
          if (!inRange) return ln;
          return globalFlag ? ln.replace(/foo/g, "bar") : ln.replace(/foo/, "bar");
        });
        const expected = outLines.join(" / ");
        const regexPattern = outLines.map((l) => l.replace(/\s+/g, "\\s+")).join("[\\s\\S]{0,12}");
        return {
          id: `VAR-M6-SED-${lineRange.replace(",", "-")}-${globalFlag ? "G" : "1"}`,
          moduleId: 6,
          lessonId: "M6-L3",
          conceptIds: ["sed-bre"],
          difficulty: "advanced",
          type: "output",
          category: "Dynamic Trace",
          sourceScope: "course",
          concept: "`sed` address ranges and `g` flag",
          lectureRef: "Lecture 6, Slides 21–22",
          prompt: `Given 3 input lines each containing \`foo foo\`, what are the 3 output lines (write separated by \`/\` or newlines) from:\n\`\`\`sh\nsed '${lineRange}s/foo/bar/${globalFlag ? "g" : ""}'\n\`\`\``,
          acceptedOutputs: [outLines.join("\n"), expected],
          rubricPoints: [
            {
              id: "sed-lines",
              label: `Outputs \`${expected}\``,
              weight: 100,
              anyOf: [regexPattern],
              followUp: `Which lines fall inside address \`${lineRange}\`, and does \`s///${globalFlag ? "g" : ""}\` replace one or all matches per line?`
            }
          ],
          modelAnswer: outLines.join(" / "),
          explanation: `Address \`${lineRange}\` limits substitution to line(s) ${lineRange}; ${globalFlag ? "the `g` flag replaces all occurrences on those lines" : "without `g`, only the first `foo` per matched line becomes `bar`"}.`,
          revisionTip: "Experiment in the M6-L3 interactive sed Lab."
        };
      }
    },
    {
      templateId: "VAR-M6-AWK",
      moduleId: 6,
      lessonId: "M6-L4",
      conceptIds: ["awk-lang"],
      difficulty: "intermediate",
      supportedTypes: ["output"],
      generate(rng) {
        const thresh = 10 + Math.floor(rng() * 3) * 5; // 10, 15, 20
        const rows = [
          ["cpu", 8 + Math.floor(rng() * 8)],
          ["mem", 14 + Math.floor(rng() * 10)],
          ["disk", 12 + Math.floor(rng() * 12)]
        ];
        const matching = rows.filter((r) => r[1] >= thresh);
        const total = matching.reduce((s, r) => s + r[1], 0);
        const inputStr = rows.map((r) => `${r[0]} ${r[1]}`).join("\n");
        const ans = `${matching.length}:${total}`;
        return {
          id: `VAR-M6-AWK-${thresh}-${total}`,
          moduleId: 6,
          lessonId: "M6-L4",
          conceptIds: ["awk-lang"],
          difficulty: "intermediate",
          type: "output",
          category: "Dynamic Trace",
          sourceScope: "course",
          concept: "`awk` conditional sum & count",
          lectureRef: "Lecture 6, Slides 26–30",
          prompt: `What exact line does this \`awk\` command print for the input below?\n\`\`\`\n${inputStr}\n\`\`\`\nCommand:\n\`\`\`sh\nawk '$2 >= ${thresh} { c++; s += $2 } END { print c+0 ":" s+0 }'\n\`\`\``,
          acceptedOutputs: [ans],
          rubricPoints: [
            {
              id: "awk-sum",
              label: `Outputs \`${ans}\``,
              weight: 100,
              anyOf: [`${matching.length}\\s*:\\s*${total}`],
              followUp: `Which rows satisfy \`$2 >= ${thresh}\`, and what is their count and sum?`
            }
          ],
          modelAnswer: ans,
          explanation: `Rows with \`$2 >= ${thresh}\` give count \`${matching.length}\` and sum \`${total}\`, so \`END\` prints \`${ans}\`.`,
          revisionTip: "Practice `awk` aggregation in the M6-L4 awk Lab."
        };
      }
    },

    // M7: cron & systemd
    {
      templateId: "VAR-M7-CRON",
      moduleId: 7,
      lessonId: "M7-L4",
      conceptIds: ["cron-anacron-at"],
      difficulty: "advanced",
      supportedTypes: ["mcq"],
      generate(rng) {
        const min = [0, 15, 30][Math.floor(rng() * 3)];
        const hr = [2, 4, 6][Math.floor(rng() * 3)];
        const dom = [1, 10, 15][Math.floor(rng() * 3)];
        const dow = [1, 3, 5][Math.floor(rng() * 3)];
        const dowName = dow === 1 ? "Monday" : dow === 3 ? "Wednesday" : "Friday";
        return buildMcqFromLabeledChoices({
          id: `VAR-M7-CRON-${min}-${hr}-${dom}-${dow}`,
          moduleId: 7,
          lessonId: "M7-L4",
          conceptIds: ["cron-anacron-at"],
          difficulty: "advanced",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: "Crontab DOM-OR-DOW rule",
          lectureRef: "Lecture 8, Slides 10–13",
          prompt: `When does the crontab entry \`${min} ${hr} ${dom} * ${dow} /usr/local/bin/job.sh\` execute?`,
          explanation: `When both Day-of-Month (${dom}) and Day-of-Week (${dow}) are non-*, cron uses logical OR—running on day ${dom} of every month AND every ${dowName}.`,
          revisionTip: "Test schedules in the M7-L4 Cron Lab."
        }, [
          { text: `At ${String(hr).padStart(2, "0")}:${String(min).padStart(2, "0")} on day ${dom} of every month AND on every ${dowName}.`, isCorrect: true },
          { text: `At ${String(hr).padStart(2, "0")}:${String(min).padStart(2, "0")} ONLY when day ${dom} of the month happens to be ${dowName}.`, isCorrect: false, wrongReason: "Cron ORs DOM and DOW when both are restricted; it does not AND them." },
          { text: `Every ${min} minutes past hour ${hr} on days ${dom} through ${dow} of the month.`, isCorrect: false, wrongReason: "Without `*/`, a plain number runs once at that exact minute, and field 5 is day-of-week." },
          { text: `Only once on ${dowName}, because \`cron\` ignores the day-of-month field when DOW is set.`, isCorrect: false, wrongReason: "Cron honors both fields via union (OR); neither field is discarded." }
        ], rng);
      }
    },
    {
      templateId: "VAR-M7-INIT",
      moduleId: 7,
      lessonId: "M7-L2",
      conceptIds: ["systemd"],
      difficulty: "fundamental",
      supportedTypes: ["mcq"],
      generate(rng) {
        const items = [
          {
            cmd: "systemctl enable nginx",
            correct: "Creates unit symlinks so `nginx` starts automatically at boot without starting it immediately.",
            wrong: [
              "Starts `nginx` immediately in the current session without enabling it across future reboots.",
              "Reloads `nginx` configuration files in-place via `SIGHUP` without dropping active TCP sockets.",
              "Masks `nginx.service` by linking it to `/dev/null` so no user or target can activate it."
            ]
          },
          {
            cmd: "systemctl mask bluetooth.service",
            correct: "Links the unit file to `/dev/null` so neither manual starts nor dependencies can launch it.",
            wrong: [
              "Stops `bluetooth.service` for the current boot while allowing dependent targets to restart it.",
              "Disables boot symlinks only while leaving manual `systemctl start bluetooth` permitted.",
              "Displays the journald log lines emitted by `bluetooth.service` during the previous boot."
            ]
          },
          {
            cmd: "systemctl daemon-reload",
            correct: "Instructs PID 1 to re-read modified `.service`/unit files from disk before starting them.",
            wrong: [
              "Terminates all running user-space daemons and drops the host into single-user rescue target.",
              "Rotates `/var/log/syslog` files and sends `SIGHUP` to `rsyslogd` to reopen descriptors.",
              "Flushes kernel page caches and forces `systemd-journald` to restart with a clean ring buffer."
            ]
          }
        ];
        const sc = pick(items, rng);
        const choices = [
          { text: sc.correct, isCorrect: true },
          ...sc.wrong.map((w) => ({
            text: w,
            isCorrect: false,
            wrongReason: `That is not what \`${sc.cmd}\` does.`
          }))
        ];
        return buildMcqFromLabeledChoices({
          id: `VAR-M7-INIT-${sc.cmd.replace(/[^a-z0-9]+/gi, "-")}`,
          moduleId: 7,
          lessonId: "M7-L2",
          conceptIds: ["systemd"],
          difficulty: "fundamental",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: "`systemctl` unit management",
          lectureRef: "Lecture 7, Slides 13–18",
          prompt: `What exact effect does running \`sudo ${sc.cmd}\` have?`,
          explanation: `\`${sc.cmd}\`: ${sc.correct}`,
          revisionTip: "Review Module 7 Lessons 1–2 (`systemctl` commands)."
        }, choices, rng);
      }
    },

    // M8: dd & fstab / Filesystems
    {
      templateId: "VAR-M8-DD",
      moduleId: 8,
      lessonId: "M8-L3",
      conceptIds: ["loop-device"],
      difficulty: "fundamental",
      supportedTypes: ["short"],
      generate(rng) {
        const bsChoices = [
          { bs: "1M", mb: 1 },
          { bs: "4M", mb: 4 },
          { bs: "2M", mb: 2 },
          { bs: "512K", mb: 0.5 }
        ];
        const b = pick(bsChoices, rng);
        const count = [16, 32, 64, 100][Math.floor(rng() * 4)];
        const totalMb = b.mb * count;
        const ans = String(totalMb);
        return {
          id: `VAR-M8-DD-${b.bs}-${count}`,
          moduleId: 8,
          lessonId: "M8-L3",
          conceptIds: ["loop-device"],
          difficulty: "fundamental",
          type: "short",
          category: "Dynamic Calculation",
          sourceScope: "course",
          concept: "`dd` image size byte math",
          lectureRef: "Lecture 9, Slide 21",
          prompt: `You create a loop-backed image file with \`dd if=/dev/zero of=disk.img bs=${b.bs} count=${count}\`. How many **megabytes (MB/MiB)** is \`disk.img\` (number only)?`,
          acceptedAnswers: [ans, `${ans}m`, `${ans}mb`, `${ans} mib`, `${ans} mb`],
          inputPlaceholder: "number in MB",
          modelAnswer: `${ans} MB`,
          explanation: `Total size = \`bs × count\` = \`${b.bs} × ${count} = ${ans} MiB\`.`,
          revisionTip: "Practice `dd` sizing in the M8-L2 Storage & fstab Lab."
        };
      }
    },
    {
      templateId: "VAR-M8-FS",
      moduleId: 8,
      lessonId: "M8-L2",
      conceptIds: ["fstab-mount", "tmpfs"],
      difficulty: "intermediate",
      supportedTypes: ["mcq"],
      generate(rng) {
        const scenarios = [
          {
            key: "tmpfs",
            prompt: "What happens to files written inside a **`tmpfs`** mount (such as `/dev/shm` or `/run`) when the server reboots?",
            correct: "All files vanish because `tmpfs` resides in volatile RAM and swap space rather than persistent disk.",
            wrong: [
              "Files persist across reboots after `systemd` replays the `tmpfs` journal onto `/dev/sda`.",
              "Files are compressed automatically into `/var/tmp/tmpfs.img` during clean shutdown.",
              "Only filenames survive in `/etc/fstab` while file permissions are reset to `0000`."
            ]
          },
          {
            key: "fstab-4",
            prompt: "In an `/etc/fstab` line `UUID=abc /data ext4 defaults,noexec 0 2`, what do the 4th (`defaults,noexec`) and 6th (`2`) columns control?",
            correct: "Mount options (forbidding binary execution on `/data`) and `fsck` boot pass order after root.",
            wrong: [
              "Filesystem type (`ext4`) and `dump` backup frequency interval in days.",
              "Block device UUID lookup and `umask` permission bits applied to new files.",
              "Maximum swap priority and whether `mount -a` creates `/data` automatically."
            ]
          }
        ];
        const sc = pick(scenarios, rng);
        return buildMcqFromLabeledChoices({
          id: `VAR-M8-FS-${sc.key}`,
          moduleId: 8,
          lessonId: "M8-L2",
          conceptIds: ["fstab-mount", "tmpfs"],
          difficulty: "intermediate",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: "Filesystems: `tmpfs` & `/etc/fstab`",
          lectureRef: "Lecture 9, Slides 13–20",
          prompt: sc.prompt,
          explanation: sc.correct,
          revisionTip: "Review Module 8 Lessons 2–3 (`fstab` & `tmpfs`)."
        }, [
          { text: sc.correct, isCorrect: true },
          ...sc.wrong.map((w) => ({ text: w, isCorrect: false, wrongReason: "Incorrect `/etc/fstab` or `tmpfs` semantics." }))
        ], rng);
      }
    },

    // M9: gcc & Makefile
    {
      templateId: "VAR-M9-GCC",
      moduleId: 9,
      lessonId: "M9-L2",
      conceptIds: ["compile-link", "fpic-shared-lib"],
      difficulty: "intermediate",
      supportedTypes: ["command"],
      generate(rng) {
        const libs = [
          { src: "vec.c", lib: "vec", so: "libvec.so" },
          { src: "hash.c", lib: "hash", so: "libhash.so" },
          { src: "matrix.c", lib: "matrix", so: "libmatrix.so" }
        ];
        const target = pick(libs, rng);
        const obj = target.src.replace(".c", ".o");
        const cmd1 = `gcc -fPIC -c ${target.src} && gcc -shared -o ${target.so} ${obj}`;
        const cmd2 = `gcc -fPIC -shared -o ${target.so} ${target.src}`;
        return {
          id: `VAR-M9-GCC-${target.lib}`,
          moduleId: 9,
          lessonId: "M9-L2",
          conceptIds: ["fpic-shared-lib"],
          difficulty: "intermediate",
          type: "command",
          category: "Dynamic Command",
          sourceScope: "course",
          concept: "Compiling a position-independent shared library",
          lectureRef: "Lecture 10, Slide 12",
          prompt: `Write the \`gcc\` command(s) to compile \`${target.src}\` into a Position-Independent shared library named \`${target.so}\`.`,
          acceptedCommands: [cmd1, cmd2, `gcc -shared -fPIC -o ${target.so} ${target.src}`],
          hints: [
            "Shared libraries require `-fPIC` for Position-Independent Code.",
            "Pass `-shared` and `-o " + target.so + "` when creating the `.so`."
          ],
          rubricPoints: [
            {
              id: "has-fpic",
              label: "Includes `-fPIC`",
              weight: 35,
              anyOf: ["-fPIC"],
              followUp: "Which `gcc` flag enables Position-Independent Code?"
            },
            {
              id: "has-shared",
              label: "Includes `-shared`",
              weight: 35,
              anyOf: ["-shared"],
              followUp: "Which `gcc` flag builds a shared object rather than an executable?"
            },
            {
              id: "has-target",
              label: `Outputs \`${target.so}\` from \`${target.src}\``,
              weight: 30,
              allOf: [[target.so.replace(".", "\\.")], [target.src.replace(".", "\\.")]],
              followUp: `Did you specify \`-o ${target.so}\` and input \`${target.src}\`?`
            }
          ],
          modelAnswer: cmd2,
          explanation: `\`gcc -fPIC -shared -o ${target.so} ${target.src}\` (or two-step with \`-c\`) generates Position-Independent Code and links it as a shared object.`,
          revisionTip: "Review Module 9 Lesson 2 (Shared Libraries)."
        };
      }
    },
    {
      templateId: "VAR-M9-MAKE",
      moduleId: 9,
      lessonId: "M9-L4",
      conceptIds: ["makefile-dag"],
      difficulty: "advanced",
      supportedTypes: ["mcq"],
      generate(rng) {
        const changed = pick(["io.c", "common.h", "main.c"], rng);
        const desc =
          changed === "common.h"
            ? "Both `main.o` and `io.o` depend on `common.h`, so `main.o`, `io.o`, and `app` all rebuild."
            : changed === "io.c"
              ? "Only `io.o` and `app` rebuild; `main.o` is skipped because its prerequisites are older."
              : "Only `main.o` and `app` rebuild; `io.o` is skipped because its prerequisites are older.";
        return buildMcqFromLabeledChoices({
          id: `VAR-M9-MAKE-${changed}`,
          moduleId: 9,
          lessonId: "M9-L4",
          conceptIds: ["makefile-dag"],
          difficulty: "advanced",
          category: "Dynamic Trace",
          sourceScope: "course",
          concept: "Makefile timestamp DAG rebuilds",
          lectureRef: "Lecture 10, Slides 18–22",
          prompt: `Given rules \`app: main.o io.o\`, \`main.o: main.c common.h\`, and \`io.o: io.c common.h\`, all targets are up to date. You then run \`touch ${changed} && make\`. Which targets rebuild?`,
          explanation: desc,
          revisionTip: "Explore dependencies in the M9-L4 Makefile DAG Lab."
        }, [
          { text: desc, isCorrect: true },
          { text: "Only `app` relinks without recompiling any `.o` file because `make` ignores `.c`/`.h` timestamps.", isCorrect: false, wrongReason: "`make` checks timestamps recursively across the full dependency DAG." },
          { text: "Nothing rebuilds because `touch` updates modification time without changing file byte contents.", isCorrect: false, wrongReason: "`make` compares modification timestamps (`mtime`), not file checksums." },
          { text: "Every target including `clean` executes because `make` always runs all rules top-to-bottom.", isCorrect: false, wrongReason: "`make` runs only the default first target's outdated ancestors." }
        ], rng);
      }
    },

    // M10: Networking
    {
      templateId: "VAR-M10-NET",
      moduleId: 10,
      lessonId: "M10-L4",
      conceptIds: ["http-email", "sockets"],
      difficulty: "fundamental",
      supportedTypes: ["mcq"],
      generate(rng) {
        const services = [
          { svc: "HTTPS", port: 443, proto: "TCP" },
          { svc: "HTTP", port: 80, proto: "TCP" },
          { svc: "SSH", port: 22, proto: "TCP" },
          { svc: "SMTP", port: 25, proto: "TCP" },
          { svc: "IMAP", port: 143, proto: "TCP" },
          { svc: "DNS", port: 53, proto: "UDP/TCP" },
          { svc: "syslog (remote)", port: 514, proto: "UDP" }
        ];
        const target = pick(services, rng);
        const others = shuffleLocal(services.filter((s) => s.svc !== target.svc), rng).slice(0, 3);
        const choices = [
          { text: `Port ${target.port} (${target.proto})`, isCorrect: true },
          ...others.map((o) => ({
            text: `Port ${o.port} (${o.proto})`,
            isCorrect: false,
            wrongReason: `Port ${o.port} is the standard well-known port for ${o.svc}.`
          }))
        ];
        return buildMcqFromLabeledChoices({
          id: `VAR-M10-NET-${target.svc.replace(/[^a-z0-9]+/gi, "-")}`,
          moduleId: 10,
          lessonId: "M10-L4",
          conceptIds: ["http-email", "sockets"],
          difficulty: "fundamental",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: `Well-known port for ${target.svc}`,
          lectureRef: "Lecture 11, Slides 10–18; Lecture 8, Slide 7",
          prompt: `Which well-known port and transport protocol does **${target.svc}** use by default?`,
          explanation: `${target.svc} uses port ${target.port} over ${target.proto}.`,
          revisionTip: "Review Module 10 (Network Ports & Protocols)."
        }, choices, rng);
      }
    },

    // M11: Git
    {
      templateId: "VAR-M11-GIT",
      moduleId: 11,
      lessonId: "M11-L3",
      conceptIds: ["git-branch-merge", "git-remotes"],
      difficulty: "intermediate",
      supportedTypes: ["mcq"],
      generate(rng) {
        const branches = ["feature/auth", "fix/parser", "lab-3"];
        const br = pick(branches, rng);
        const diverged = rng() < 0.5;
        const prompt = diverged
          ? `You created \`${br}\` from \`main\`, made 2 commits on \`${br}\`, and a teammate pushed 1 new commit onto \`main\`. When you check out \`main\` and run \`git merge ${br}\` (no conflicting lines), what happens?`
          : `You created \`${br}\` from \`main\`, made 2 commits on \`${br}\`, and \`main\` received zero new commits meanwhile. When you check out \`main\` and run \`git merge ${br}\`, what happens?`;
        const ffText = `Git performs a fast-forward merge, advancing \`main\` to \`${br}\`'s tip without a merge commit.`;
        const threeWayText = `Git performs a 3-way merge using their common ancestor and creates a new merge commit with two parents.`;
        return buildMcqFromLabeledChoices({
          id: `VAR-M11-GIT-${diverged ? "3WAY" : "FF"}-${br}`,
          moduleId: 11,
          lessonId: "M11-L3",
          conceptIds: ["git-branch-merge"],
          difficulty: "intermediate",
          category: "Dynamic Scenario",
          sourceScope: "supplementary",
          concept: "Fast-forward vs. 3-way merge",
          lectureRef: "Bonus Module 11, Lesson 3",
          prompt,
          explanation: diverged ? threeWayText : ffText,
          revisionTip: "Try both topologies in the M11-L3 Git Branch/Merge visualizer."
        }, [
          { text: diverged ? threeWayText : ffText, isCorrect: true },
          { text: diverged ? ffText : threeWayText, isCorrect: false, wrongReason: diverged ? "`main` diverged with its own commit, so fast-forward is impossible." : "`main` has no new commits, so Git can fast-forward linearly." },
          { text: `Git aborts immediately because merging any branch requires \`git fetch --force\` first.`, isCorrect: false, wrongReason: "Local `git merge` operates on local branches without needing `git fetch`." },
          { text: `Git discards the commits on \`${br}\` and resets \`HEAD\` to the staging index.`, isCorrect: false, wrongReason: "`git merge` integrates branch commits; it never discards committed work." }
        ], rng);
      }
    },

    // M12: Tools (tar/ssh/apt)
    {
      templateId: "VAR-M12-TOOLS",
      moduleId: 12,
      lessonId: "M12-L2",
      conceptIds: ["tar-gzip", "ssh-keys"],
      difficulty: "fundamental",
      supportedTypes: ["command"],
      generate(rng) {
        const archives = [
          { file: "logs.tar.gz", dir: "logs/" },
          { file: "src_backup.tar.gz", dir: "src/" },
          { file: "notes.tgz", dir: "notes/" }
        ];
        const target = pick(archives, rng);
        const extract = rng() < 0.5;
        const cmd = extract ? `tar -xzvf ${target.file}` : `tar -czvf ${target.file} ${target.dir}`;
        const alt = extract ? `tar -xzf ${target.file}` : `tar -czf ${target.file} ${target.dir.replace("/", "")}`;
        return {
          id: `VAR-M12-TOOLS-${extract ? "X" : "C"}-${target.file}`,
          moduleId: 12,
          lessonId: "M12-L2",
          conceptIds: ["tar-gzip"],
          difficulty: "fundamental",
          type: "command",
          category: "Dynamic Command",
          sourceScope: "supplementary",
          concept: "`tar` gzip create vs. extract",
          lectureRef: "Bonus Module 12, Lesson 2",
          prompt: extract
            ? `Write a \`tar\` command to **extract** the gzip-compressed archive \`${target.file}\` into the current directory.`
            : `Write a \`tar\` command to **create** a gzip-compressed archive named \`${target.file}\` containing \`${target.dir}\`.`,
          acceptedCommands: [cmd, alt, extract ? `tar -xf ${target.file}` : `tar -czvf ${target.file} ${target.dir.replace("/", "")}`],
          hints: [
            extract ? "Use `-x` (extract), `-z` (gzip), and `-f` (archive filename)." : "Use `-c` (create), `-z` (gzip), and `-f` (archive filename).",
            "Keep `-f` immediately before `" + target.file + "`."
          ],
          rubricPoints: [
            {
              id: "tar-flags",
              label: extract ? "Uses `tar -xzf` (or `-xzvf` / `-xf`)" : "Uses `tar -czf` (or `-czvf`)",
              weight: 55,
              anyOf: [extract ? "tar\\s+-[a-z]*x[a-z]*f" : "tar\\s+-[a-z]*c[a-z]*z[a-z]*f|tar\\s+-[a-z]*z[a-z]*c[a-z]*f"],
              followUp: extract ? "Which `tar` flag extracts an archive?" : "Which `tar` flags create a gzip-compressed archive?"
            },
            {
              id: "tar-args",
              label: extract ? `Targets \`${target.file}\`` : `Targets \`${target.file}\` and \`${target.dir}\``,
              weight: 45,
              allOf: extract ? [[target.file.replace(/\./g, "\\.")]] : [[target.file.replace(/\./g, "\\.")], [target.dir.replace("/", "")]],
              followUp: "Check that you passed the exact archive and directory names."
            }
          ],
          modelAnswer: cmd,
          explanation: extract
            ? `\`${cmd}\` extracts (\`-x\`) a gzipped (\`-z\`) tarball specified via \`-f ${target.file}\`.`
            : `\`${cmd}\` creates (\`-c\`) a gzipped (\`-z\`) tarball \`${target.file}\` from \`${target.dir}\`.`,
          revisionTip: "Review Module 12 Lesson 2 (`tar` & `gzip`)."
        };
      }
    },
    {
      templateId: "VAR-M3-GREP",
      moduleId: 3,
      lessonId: "M3-L4",
      conceptIds: ["grep-find"],
      difficulty: "fundamental",
      supportedTypes: ["command"],
      generate(rng) {
        const words = ["TODO", "FIXME", "WARN", "DEPRECATED"];
        const dirs = ["src/", "include/", "scripts/"];
        const w = pick(words, rng);
        const d = pick(dirs, rng);
        const caseInsensitive = rng() < 0.5;
        const cmd = caseInsensitive ? `grep -rin ${w} ${d}` : `grep -rn ${w} ${d}`;
        return {
          id: `VAR-M3-GREP-${w}-${d.replace("/", "")}-${caseInsensitive ? "I" : "S"}`,
          moduleId: 3,
          lessonId: "M3-L4",
          conceptIds: ["grep-find"],
          difficulty: "fundamental",
          type: "command",
          category: "Dynamic Command",
          sourceScope: "course",
          concept: "Recursive `grep` with line numbers",
          lectureRef: "Lecture 4, Slide 5",
          prompt: caseInsensitive
            ? `Write a \`grep\` command to recursively search inside \`${d}\` for \`${w}\` **case-insensitively** and print matching line numbers.`
            : `Write a \`grep\` command to recursively search inside \`${d}\` for \`${w}\` (case-sensitive) and print matching line numbers.`,
          acceptedCommands: [
            cmd,
            caseInsensitive ? `grep -rni ${w} ${d}` : `grep -nr ${w} ${d}`,
            caseInsensitive ? `grep -R -i -n ${w} ${d}` : `grep -R -n ${w} ${d}`
          ],
          hints: [
            "Use `-r` (or `-R`) for recursive search and `-n` for line numbers.",
            caseInsensitive ? "Add `-i` for case-insensitive matching." : "Keep case-sensitive matching (no `-i`)."
          ],
          rubricPoints: [
            {
              id: "grep-rec-num",
              label: "Uses recursive (`-r`/`-R`) and line-number (`-n`) flags",
              weight: 50,
              allOf: [["grep"], ["(-[a-z]*[rR]|--recursive)"], ["(-[a-z]*n|--line-number)"]],
              followUp: "Which `grep` flags search subdirectories and display line numbers?"
            },
            {
              id: "grep-target",
              label: `Searches \`${w}\` inside \`${d}\`${caseInsensitive ? " with `-i`" : ""}`,
              weight: 50,
              allOf: caseInsensitive
                ? [[`\\b${w}\\b`], [d.replace("/", "")], ["-[a-z]*i"]]
                : [[`\\b${w}\\b`], [d.replace("/", "")]],
              followUp: "Check the pattern, target directory, and case sensitivity flag."
            }
          ],
          modelAnswer: cmd,
          explanation: `\`${cmd}\` searches recursively (\`-r\`), displays line numbers (\`-n\`),${caseInsensitive ? " ignores case (\`-i\`)," : ""} inside \`${d}\`.`,
          revisionTip: "Review Module 3 Lesson 4 (`grep` options)."
        };
      }
    },
    {
      templateId: "VAR-M10-LAYER",
      moduleId: 10,
      lessonId: "M10-L1",
      conceptIds: ["osi-vs-dod"],
      difficulty: "intermediate",
      supportedTypes: ["mcq"],
      generate(rng) {
        const protos = [
          { p: "HTTP / SMTP / DNS", dod: "Application", osi: "Application (L7)" },
          { p: "TCP / UDP", dod: "Transport", osi: "Transport (L4)" },
          { p: "IP / ICMP", dod: "Internet", osi: "Network (L3)" },
          { p: "Ethernet / MAC frames", dod: "Network Access", osi: "Data Link (L2)" }
        ];
        const target = pick(protos, rng);
        const others = shuffleLocal(protos.filter((x) => x.p !== target.p), rng).slice(0, 3);
        const choices = [
          { text: `DoD ${target.dod} (maps to OSI ${target.osi})`, isCorrect: true },
          ...others.map((o) => ({
            text: `DoD ${o.dod} (maps to OSI ${o.osi})`,
            isCorrect: false,
            wrongReason: `DoD ${o.dod} / OSI ${o.osi} corresponds to protocols like ${o.p}.`
          }))
        ];
        return buildMcqFromLabeledChoices({
          id: `VAR-M10-LAYER-${target.dod.replace(/\s+/g, "-")}`,
          moduleId: 10,
          lessonId: "M10-L1",
          conceptIds: ["osi-vs-dod"],
          difficulty: "intermediate",
          category: "Dynamic Variation",
          sourceScope: "course",
          concept: "OSI vs. DoD layer classification",
          lectureRef: "Lecture 11, Slides 5–7",
          prompt: `Which DoD (TCP/IP) layer and corresponding OSI layer do **${target.p}** belong to?`,
          explanation: `${target.p} operate at the DoD ${target.dod} layer (OSI ${target.osi}).`,
          revisionTip: "Review Module 10 Lesson 1 (OSI vs. DoD Layers)."
        }, choices, rng);
      }
    }
  ];

  window.TTCS_VARIANT_TEMPLATES = TEMPLATES;
})();
