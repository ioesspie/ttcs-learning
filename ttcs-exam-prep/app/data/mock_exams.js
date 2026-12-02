window.TTCS_MOCK_BONUS_QUESTIONS = [
  {
    id: "MX-01",
    moduleId: 2,
    difficulty: "advanced",
    type: "short",
    concept: "umask directory vs file bitwise masking",
    lectureRef: "Lecture 3, Slide 16",
    prompt: "With `umask 037`, what are the resulting 4-digit octal permissions for (a) a newly created **regular file** and (b) a newly created **directory**, written as `file, dir`?",
    acceptedAnswers: ["0640, 0740", "640, 740", "0640,0740"],
    inputPlaceholder: "0xxx, 0yyy",
    modelAnswer: "0640, 0740",
    explanation: "`umask = 037` = `000 011 111`, so `~037` = `111 100 000`. File: `0666 & ~037 = (110 110 110) & (111 100 000) = 110 100 000 = 0640` (`rw-r-----`). Directory: `0777 & ~037 = (111 111 111) & (111 100 000) = 111 100 000 = 0740` (`rwxr-----`).",
    revisionTip: "Review Module 2 (umask Bitwise Formula) and Lecture 3, Slide 16."
  },
  {
    id: "MX-02",
    moduleId: 3,
    difficulty: "advanced",
    type: "mcq",
    concept: "stdout vs stderr redirection ordering",
    lectureRef: "Lecture 2, Slide 21; Lecture 3, Slide 7",
    prompt: "Compare `$ cmd > out.txt 2>&1` versus `$ cmd 2>&1 > out.txt`. What is the difference?",
    options: [
      "`> out.txt 2>&1` captures both streams; `2>&1 > out.txt` leaves `stderr` on terminal.",
      "Both forms redirect `stdout` and `stderr` into `out.txt` in identical left-to-right order.",
      "`2>&1` is invalid POSIX `sh` syntax and fails unless `exec` duplicates FD 2 beforehand.",
      "`> out.txt 2>&1` writes only `stderr` to `out.txt` while sending `stdout` to `/dev/null`."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Redirections are evaluated strictly left-to-right, so order changes what FD 2 points to.",
      "2": "`2>&1` is standard POSIX/Bash syntax (also used in Lecture 8 Slide 15).",
      "3": "`> out.txt` redirects FD 1 (`stdout`) first, then `2>&1` points FD 2 to FD 1's target (`out.txt`)."
    },
    explanation: "Shell redirections execute left-to-right. `> out.txt 2>&1` points FD 1 to `out.txt`, then duplicates FD 1 into FD 2 (both go to `out.txt`). Reversing them (`2>&1 > out.txt`) points FD 2 to the old terminal FD 1 before FD 1 is redirected to `out.txt`.",
    revisionTip: "Review Module 2 (I/O Redirection) and Lecture 8, Slide 15."
  },
  {
    id: "MX-03",
    moduleId: 4,
    difficulty: "advanced",
    type: "mcq",
    concept: "Process memory layout + IPC synthesis",
    lectureRef: "Lecture 4, Slides 8, 10, 15",
    prompt: "A C program accesses an unmapped pointer `int *p = NULL; *p = 10;` inside a helper function. Which signal does the kernel send to the process, and where did the local variable `p` live before the crash?",
    options: [
      "`SIGFPE`; local pointer `p` lived in the `text` segment.",
      "`SIGCHLD`; local pointer `p` lived on the process `heap`.",
      "`SIGSEGV`; local pointer `p` lived on the `stack`.",
      "`SIGINT`; local pointer `p` lived in `initialized data`."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`SIGFPE` is for division by zero/arithmetic errors; local pointer `p` is on the stack, not in `text`.",
      "1": "`SIGCHLD` notifies a parent of child exit; `p` was not `malloc`'d on the heap.",
      "3": "`SIGINT` comes from `Ctrl-C`; `p` is an automatic local variable, not global initialized data."
    },
    explanation: "Lecture 4, Slide 15: illegal memory access triggers `SIGSEGV`. Per Slide 8, a local pointer variable inside a function resides in that function's **stack** frame.",
    revisionTip: "Review Module 4 (C Memory Layout & Signals) and Lecture 4, Slides 8 & 15."
  },
  {
    id: "MX-04",
    moduleId: 5,
    difficulty: "advanced",
    type: "short",
    concept: "Shell recursion & return exit code",
    lectureRef: "Lecture 5, Slides 34, 37, 39",
    prompt: "Trace this script and give its exact two lines of output (separated by `; `):\n```sh\n#!/bin/sh\nf() {\n  if [ \"$1\" -le 0 ]; then return 7; fi\n  echo \"$1\"\n  return 0\n}\nf 0\necho \"$?\"\n```",
    acceptedAnswers: ["7", "7; 7"],
    inputPlaceholder: "Exact output",
    modelAnswer: "7",
    explanation: "When `f 0` runs, `[ \"0\" -le 0 ]` is true, so `f` executes `return 7` immediately without echoing `0`. Then `echo \"$?\"` prints `7` (1 line total: `7`).",
    revisionTip: "Review Module 5 (Functions & Return Codes) and Lecture 5, Slide 39."
  },
  {
    id: "MX-05",
    moduleId: 5,
    difficulty: "advanced",
    type: "mcq",
    concept: "Pipeline subshell variable scope trap",
    lectureRef: "Lecture 5, Slide 11, 36, 40",
    prompt: "In POSIX `sh` / default `bash`, if you write:\n```sh\ncount=0\ncat foo.txt | while read LINE; do count=$((count + 1)); done\necho \"$count\"\n```\nwhy might `echo \"$count\"` print `0` even if `foo.txt` has 5 lines?",
    options: [
      "Arithmetic expansion `$((count + 1))` does not evaluate inside a `while` loop.",
      "`read LINE` resets numeric loop counters to `0` when it encounters `EOF`.",
      "The pipe `|` redirects `stderr` instead of `stdout`, so `while` gets no lines.",
      "Pipeline stages run in subshells, isolating `count` from the parent shell."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Arithmetic expansion works fine inside `while` loops.",
      "1": "`read` only modifies `LINE` (or `REPLY`), not `count`.",
      "2": "`|` pipes `stdout`; `|&` pipes `stdout` + `stderr`."
    },
    explanation: "Lecture 5, Slide 11 notes pipelines execute commands in parallel (each stage in its own subshell in POSIX `sh`/`bash`). Modifying `count` inside the right-hand subshell leaves the parent shell's `count` at `0` (use `< foo.txt` redirection on `done < foo.txt` instead).",
    revisionTip: "Review Module 5 (Pipelines & Variable Scope) and Lecture 5, Slides 11 & 40."
  },
  {
    id: "MX-06",
    moduleId: 6,
    difficulty: "advanced",
    type: "short",
    concept: "Pipeline combining cut, grep, and awk",
    lectureRef: "Lecture 6, Slides 5, 29; Lecture 4, Slide 5",
    prompt: "Given `/etc/passwd` lines:\n`root:x:0:0:root:/root:/bin/bash`\n`paul:x:1000:1000::/home/paul:/bin/ksh`\n`nobody:x:65534:65534::/nonexistent:/sbin/nologin`\nWhat does `awk -F: '$7 == \"/bin/ksh\" { print $1 }' /etc/passwd` output?",
    acceptedAnswers: ["paul"],
    inputPlaceholder: "Exact output",
    modelAnswer: "paul",
    explanation: "`-F:` sets `FS=\":\"`. Only the second line has field 7 equal to `\"/bin/ksh\"`, so `print $1` outputs `paul`.",
    revisionTip: "Review Module 6 (awk Field Processing) and Lecture 6, Slide 29."
  },
  {
    id: "MX-07",
    moduleId: 6,
    difficulty: "advanced",
    type: "mcq",
    concept: "sed line range + global flag",
    lectureRef: "Lecture 6, Slide 22",
    prompt: "Given 4 input lines `A1`, `A2`, `A3`, `A4`, what does `sed '2,3s/A/B/g'` output?",
    options: [
      "`B1`, `B2`, `B3`, `B4`",
      "`A1`, `B2`, `B3`, `A4`",
      "`A1`, `B2`, `A3`, `B4`",
      "`B2`, `B3` (1 and 4 deleted)"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "The address range `2,3` restricts the substitution to lines 2 through 3.",
      "2": "Line 3 is inside `2,3`, while line 4 is outside.",
      "3": "`s///` never deletes non-matching lines unless `-n` is given."
    },
    explanation: "Lecture 6, Slide 22: `1,3s/Paul//g` applies substitution only to lines 1–3 while passing remaining lines untouched. Here `2,3s/A/B/g` modifies lines 2 and 3, producing `A1`, `B2`, `B3`, `A4`.",
    revisionTip: "Review Module 6 (sed Line Ranges) and Lecture 6, Slide 22."
  },
  {
    id: "MX-08",
    moduleId: 7,
    difficulty: "advanced",
    type: "mcq",
    concept: "SysV vs Upstart vs systemd comparison",
    lectureRef: "Lecture 7, Slides 6–18",
    prompt: "Which pairing correctly matches each Linux/Unix service manager with its activation model and primary CLI tool?",
    options: [
      "SysV: unit dependencies (`systemctl`); Upstart: `rc*.d` (`service`); systemd: events (`initctl`)",
      "SysV: event jobs (`initctl`); Upstart: unit graphs (`systemctl`); systemd: `rc*.d` (`telinit`)",
      "SysV: `rc*.d` links (`service`); Upstart: events (`initctl`); systemd: unit deps (`systemctl`)",
      "SysV, Upstart, and systemd all parse `/etc/inittab` exclusively and share the `service` CLI."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Scrambles the activation models and CLI tools of all three service managers.",
      "1": "`initctl` belongs to Upstart, `systemctl` belongs to systemd, and `rc*.d` belongs to SysV.",
      "3": "Upstart uses `/etc/init/*.conf` and systemd uses unit files in `/etc/systemd/system` or `/lib/systemd/system`."
    },
    explanation: "Lecture 7 covers the three paradigms: System V (fixed lexicographic `rc*.d` `S`/`K` links, `service`), Upstart (event-driven jobs, `initctl`), and systemd (dependency graph over 12 unit types & targets, `systemctl`).",
    revisionTip: "Review Module 7 (SysV vs Upstart vs systemd) and Lecture 7."
  },
  {
    id: "MX-09",
    moduleId: 7,
    difficulty: "advanced",
    type: "short",
    concept: "crontab % to stdin",
    lectureRef: "Lecture 8, Slide 14–15",
    prompt: "In a `crontab` line:\n`0 12 * * * cat%hello%world`\nwhat does `cat` receive on `stdin` when the job fires at 12:00?",
    acceptedAnswers: ["hello\\nworld", "hello\nworld", "hello and world on two lines", "hello followed by newline and world"],
    inputPlaceholder: "Describe lines sent to stdin",
    modelAnswer: "hello\\nworld (two lines: 'hello' then 'world')",
    explanation: "Lecture 8, Slide 14–15: in a `crontab` command, the first unescaped `%` terminates the command and converts every subsequent unescaped `%` into a newline sent to the command's `stdin`.",
    revisionTip: "Review Module 7 (crontab % Rule) and Lecture 8, Slides 14–15."
  },
  {
    id: "MX-10",
    moduleId: 8,
    difficulty: "advanced",
    type: "short",
    concept: "HDD total capacity geometry formula",
    lectureRef: "Lecture 9, Slide 4",
    prompt: "A disk has **1024 cylinders**, **8 tracks per cylinder** (4 double-sided platters), **64 sectors per track**, and **512 bytes per sector**. Calculate its total capacity in **MiB** ($1\\text{ MiB} = 1024^2\\text{ bytes}$).",
    acceptedAnswers: ["256", "256 MiB", "256MiB"],
    inputPlaceholder: "Number in MiB",
    modelAnswer: "256 MiB",
    explanation: "$\\text{Bytes} = 1024 \\times 8 \\times 64 \\times 512 = 2^{10} \\times 2^3 \\times 2^6 \\times 2^9 = 2^{28}\\text{ bytes}$. Dividing by $1\\text{ MiB} = 2^{20}$ gives $2^8 = \\mathbf{256\\text{ MiB}}$.",
    revisionTip: "Review Module 8 (HDD Geometry Formula) and Lecture 9, Slide 4."
  },
  {
    id: "MX-11",
    moduleId: 8,
    difficulty: "advanced",
    type: "mcq",
    concept: "Loop device full cleanup order",
    lectureRef: "Lecture 9, Slide 22",
    prompt: "After creating and mounting `~/ext4.img` via `/dev/loop0` at `/mnt`, what is the correct teardown order before deleting `~/ext4.img`?",
    options: [
      "`losetup -d /dev/loop0` first, then `umount /mnt`",
      "`mkswap /dev/loop0` first, then `rm /dev/loop0`",
      "`fsck /dev/loop0` while mounted, then `rm /mnt`",
      "`umount /mnt` first, then `losetup -d /dev/loop0`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "You cannot detach a loop device while its filesystem is actively mounted (`umount` must come first).",
      "1": "Never `rm /dev/loop0` (it is a kernel device node) or overwrite with `mkswap`.",
      "2": "Running `fsck` on a mounted read-write filesystem risks corruption, and `rm /mnt` fails on a mount point."
    },
    explanation: "Lecture 9, Slide 22 shows the exact teardown sequence: first `$ umount /dev/loop0`, then `$ losetup -d /dev/loop0`.",
    revisionTip: "Review Module 8 (Loop Device FS) and Lecture 9, Slide 22."
  },
  {
    id: "MX-12",
    moduleId: 9,
    difficulty: "advanced",
    type: "mcq",
    concept: "Makefile incremental rebuild DAG",
    lectureRef: "Lecture 10, Slides 18–22",
    prompt: "A project has `main.o` (depends on `main.c` and `defs.h`), `io.o` (depends on `io.c` and `defs.h`), and `app` (depends on `main.o io.o`). After a clean full build, you edit ONLY `io.c` and run `make`. Which steps execute?",
    options: [
      "Only `io.c` recompiles and `app` relinks (`main.o` is reused).",
      "Both `main.c` and `io.c` recompile, and then `app` is relinked.",
      "Nothing rebuilds until you run `make clean` to clear old objects.",
      "Only `main.c -> main.o` recompiles because `app` lists it first."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`main.c` and `defs.h` are older than `main.o`, so `main.o` is up-to-date and skipped.",
      "2": "`make` automatically compares modification timestamps (`mtime`) without `make clean`.",
      "3": "`main.c` was not modified; only `io.c` is newer than its `.o` target."
    },
    explanation: "Lecture 10, Slide 19: 'Advantage: only the modified files are recompiled!' Since `mtime(io.c) > mtime(io.o)`, `io.o` rebuilds, which makes `mtime(io.o) > mtime(app)`, triggering relinking of `app` while skipping `main.o`.",
    revisionTip: "Review Module 9 (Makefile DAG) and Lecture 10, Slides 18–22."
  },
  {
    id: "MX-13",
    moduleId: 9,
    difficulty: "advanced",
    type: "tf",
    concept: "Static vs dynamic library replacement",
    lectureRef: "Lecture 10, Slides 3, 11–13",
    prompt: "True or False: If a security bug is fixed by recompiling `libcrypto.so` and replacing it on disk, a dynamically linked program immediately uses the fix on next launch without recompiling/relinking, whereas a statically linked binary must be relinked against the new `libcrypto.a`.",
    correctBool: true,
    explanation: "True. Dynamic executables keep library code in separate `.so` files resolved at load/run time, whereas static executables copied the old `.a` object code directly into the executable at link time.",
    revisionTip: "Review Module 9 (Static vs Dynamic Libraries) and Lecture 10, Slides 3–13."
  },
  {
    id: "MX-14",
    moduleId: 10,
    difficulty: "advanced",
    type: "mcq",
    concept: "TCP byte-stream framing vs UDP datagram",
    lectureRef: "Lecture 11, Slides 13–14",
    prompt: "A client calls `write()` twice on a socket: first sending 40 bytes (`\"HELLO\"...`), then 60 bytes (`\"WORLD\"...`). On the server, a single `read()` call returns all 100 bytes concatenated. Which transport protocol was used?",
    options: [
      "UDP, because UDP coalesces consecutive datagrams into a single `read()`.",
      "TCP, because TCP is a byte stream that does not preserve write boundaries.",
      "Raw IP packets without TCP or UDP headers, which merge in the NIC queue.",
      "DNS over UDP, which buffers 100-byte queries before calling `read()`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Lecture 11 Slide 14 explicitly states UDP reads messages whole, 'one datagram at a time (unlike TCP)'.",
      "2": "IP packets are discrete datagrams; TCP adds the byte-stream abstraction.",
      "3": "DNS over UDP uses individual datagrams rather than a byte stream."
    },
    explanation: "Lecture 11, Slide 13: TCP has **byte-stream semantics (similar to a pipe)**, so bytes are read rather than whole messages, allowing two writes to coalesce into one read (or one write to split across multiple reads).",
    revisionTip: "Review Module 10 (TCP vs UDP) and Lecture 11, Slides 13–14."
  },
  {
    id: "MX-15",
    moduleId: 7,
    difficulty: "advanced",
    type: "mcq",
    concept: "Multi-core time output analysis",
    lectureRef: "Lecture 8, Slide 21",
    prompt: "Suppose a parallel 4-thread program runs on a 4-core CPU and finishes in `real = 2.5s`, with `user = 8.4s` and `sys = 0.4s`. Why is `user + sys > real` valid here?",
    options: [
      "It is impossible; `time` reports corrupted values for multi-threaded jobs.",
      "`/usr/bin/time` adds `hwclock` drift into `user` and `sys` counters.",
      "`user` + `sys` sum CPU time across 4 cores; `real` is wall-clock time.",
      "`real` excludes kernel system-call duration (`sys`) from elapsed time."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "It is completely normal for multi-core programs to have `user + sys > real`.",
      "1": "`hwclock` drift is milliseconds per day, unrelated to `time`.",
      "3": "`real` is total wall-clock duration from start to finish, including kernel time."
    },
    explanation: "Wall-clock time (`real`) measures elapsed time (2.5s), while `user` + `sys` measure total CPU-seconds consumed across all cores (~2.2s per core * 4 = 8.8s CPU-seconds).",
    revisionTip: "Review Module 7 (time Command) and Lecture 8, Slide 21."
  }
];

window.TTCS_MOCK_EXAMS = [
  {
    id: "MOCK-1",
    title: "Mock Exam 1 — Mid-Preparation Diagnostic (Modules 1–6)",
    description: "Covers OS/Booting, Permissions/umask/Links/Redirection, Shell Env/Jobs/Regex, Processes/C Memory/IPC/Signals, Shell Scripting, and Text Pipelines (sed/awk).",
    durationMinutes: 45,
    modulesCovered: [1, 2, 3, 4, 5, 6],
    questionIds: [
      "M1-F-01", "M1-I-01", "M1-I-02", "M1-A-01",
      "M2-F-03", "M2-I-01", "M2-I-03", "M2-A-01",
      "M3-F-01", "M3-I-01", "M3-A-01", "M3-A-03",
      "M4-F-04", "M4-I-01", "M4-A-01", "M4-A-02",
      "M5-F-04", "M5-I-01", "M5-A-01", "M5-A-02",
      "M6-I-01", "M6-I-04", "M6-A-01", "M6-A-02"
    ]
  },
  {
    id: "MOCK-2",
    title: "Mock Exam 2 — Full Syllabus Comprehensive Exam (Modules 1–10)",
    description: "Balanced university-level exam spanning all 10 TTCS modules, mixing definitions, calculations, command traces, and conceptual traps.",
    durationMinutes: 75,
    modulesCovered: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    questionIds: [
      "M1-F-04", "M1-I-03", "M1-A-03",
      "M2-F-01", "M2-I-02", "M2-A-02", "M2-A-03",
      "M3-F-02", "M3-I-02", "M3-I-03", "M3-A-02",
      "M4-F-02", "M4-I-02", "M4-I-04", "M4-A-03",
      "M5-F-01", "M5-I-02", "M5-A-03", "M5-A-04",
      "M6-F-02", "M6-I-02", "M6-I-03", "M6-A-03",
      "M7-F-01", "M7-I-01", "M7-I-02", "M7-A-01",
      "M8-F-02", "M8-I-01", "M8-I-02", "M8-A-01",
      "M9-I-01", "M9-I-03", "M9-A-02",
      "M10-I-01"
    ]
  },
  {
    id: "MOCK-3",
    title: "Mock Exam 3 — Advanced & Unfamiliar Scenarios Exam (All Modules + Unseen)",
    description: "High-difficulty simulation combining all 15 unseen synthesis problems with the hardest advanced questions across M1–M10.",
    durationMinutes: 90,
    modulesCovered: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    questionIds: [
      "M1-A-01", "M1-A-04",
      "MX-01", "M2-A-01", "M2-A-02", "M2-A-03",
      "MX-02", "M3-A-01", "M3-A-03",
      "MX-03", "M4-A-01", "M4-A-03",
      "MX-04", "MX-05", "M5-A-01", "M5-A-02",
      "MX-06", "MX-07", "M6-A-01", "M6-A-02",
      "MX-08", "MX-09", "MX-15", "M7-A-01", "M7-A-02", "M7-A-03",
      "MX-10", "MX-11", "M8-A-02", "M8-A-03",
      "MX-12", "MX-13", "M9-A-01", "M9-A-02",
      "MX-14"
    ]
  },
  {
    id: "MOCK-4",
    title: "Mock Exam 4 — Complete Mastery & Lab Practical (All 12 Modules, M1–M12)",
    description: "End-to-end exam spanning all 12 modules (Core M1–M10 + Bonus Git/SSH/tar/LaTeX M11–M12), featuring deep-dive concepts like GPT vs MBR, -fPIC, RFC 1918, and lab workflows.",
    durationMinutes: 60,
    modulesCovered: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    questionIds: [
      "EX-M1-01", "EX-M1-02", "EX-M1-04",
      "EX-M2-01", "EX-M2-03", "EX-M2-04",
      "EX-M3-01", "EX-M3-02", "EX-M3-03",
      "EX-M4-01", "EX-M4-03", "EX-M4-04",
      "EX-M5-01", "EX-M5-02", "EX-M5-04",
      "EX-M6-01", "EX-M6-02", "EX-M6-04",
      "EX-M7-01", "EX-M7-02", "EX-M7-04",
      "EX-M8-02", "EX-M8-03", "EX-M8-04",
      "EX-M9-01", "EX-M9-02", "EX-M9-04",
      "EX-M10-01", "EX-M10-02", "EX-M10-03",
      "M11-I-01", "M11-A-02", "EX-M11-03",
      "M12-I-02", "EX-M12-01", "EX-M12-03"
    ]
  }
];
