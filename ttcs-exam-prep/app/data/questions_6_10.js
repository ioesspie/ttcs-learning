window.TTCS_QUESTIONS_6_10 = [
  // ======================== MODULE 6 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M6-F-01",
    moduleId: 6,
    difficulty: "fundamental",
    type: "mcq",
    concept: "cut default delimiter and flags",
    lectureRef: "Lecture 6, Slide 4–5",
    prompt: "In `cut(1)`, what is the default field delimiter for `-f`, and which flag skips lines that contain NO delimiter?",
    options: [
      "Default delimiter is tab (`\\t`); `-s` skips lines without delimiters.",
      "Default delimiter is space (`' '`); `-n` skips lines without delimiters.",
      "Default delimiter is colon (`:`); `-c` skips lines without delimiters.",
      "Default delimiter is comma (`,`); `-b` skips lines without delimiters."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Default delimiter in `cut` is `\\t` (tab), not space; `-n` prevents splitting multibyte chars.",
      "2": "`:` must be passed explicitly (`-d :`); `-c` selects character positions.",
      "3": "`,` is not default; `-b` selects byte positions."
    },
    explanation: "Lecture 6, Slide 4: `-d delim` specifies the field delimiter (default `\\t`), and `-s` skips lines that do not contain delimiters.",
    revisionTip: "Review Module 6 (cut) and Lecture 6, Slide 4."
  },
  {
    id: "M6-F-02",
    moduleId: 6,
    difficulty: "fundamental",
    type: "tf",
    concept: "bc integer vs floating-point",
    lectureRef: "Lecture 6, Slide 14–16",
    prompt: "True or False: Running `echo \"1/3\" | bc` (without `-l`) prints `0.33333333333333333333`.",
    correctBool: false,
    explanation: "False. Lecture 6, Slide 16 demonstrates that `echo \"1/3\" | bc` outputs `0` because default `scale` is `0` (integer division). Passing `-l` sets `scale=20` and enables floating-point/math functions.",
    revisionTip: "Review Module 6 (bc) and Lecture 6, Slide 16."
  },
  {
    id: "M6-F-03",
    moduleId: 6,
    difficulty: "fundamental",
    type: "short",
    concept: "split default line count",
    lectureRef: "Lecture 6, Slide 10",
    prompt: "By default (with no `-l` or `-b` option), how many lines does `split(1)` put into each output chunk (`xaa`, `xab`, ...)?",
    acceptedAnswers: ["1000", "1000 lines"],
    inputPlaceholder: "Number of lines",
    modelAnswer: "1000",
    explanation: "Lecture 6, Slide 10: `split(1)` splits the given file into several files of **1000** lines each by default, named `xaa`, `xab`, `xac`, ...",
    revisionTip: "Review Module 6 (split) and Lecture 6, Slide 10."
  },
  {
    id: "M6-F-04",
    moduleId: 6,
    difficulty: "fundamental",
    type: "mcq",
    concept: "awk built-in variables",
    lectureRef: "Lecture 6, Slide 28",
    prompt: "In `awk`, what do the built-in variables `NF` and `NR` represent?",
    options: [
      "`NF` = current input file name; `NR` = number of regex matches on the line",
      "`NF` = output field separator string; `NR` = byte offset of the next record",
      "`NF` = fields in the current record; `NR` = records read so far",
      "`NF` = total input files given; `NR` = total rows pre-counted in the file"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`FILENAME` holds the input file name, not `NF`, and `NR` counts records rather than regex matches.",
      "1": "`OFS` holds the output field separator, and `NR` is a record counter, not a byte offset.",
      "3": "`ARGC` relates to command arguments and `NR` is a running counter of lines read so far, not precomputed."
    },
    explanation: "Lecture 6, Slide 28: `NF` = number of fields in the current line; `NR` = number of lines read so far; `FILENAME` = name of the input file.",
    revisionTip: "Review Module 6 (awk Variables) and Lecture 6, Slide 28."
  },
  {
    id: "M6-I-01",
    moduleId: 6,
    difficulty: "intermediate",
    type: "short",
    concept: "sed substitution flags",
    lectureRef: "Lecture 6, Slide 21",
    prompt: "What exact output is printed by:\n```sh\necho \"Paul Alex Alex Ann\" | sed s,Alex,Paul,2\n```",
    acceptedAnswers: ["Paul Alex Paul Ann"],
    inputPlaceholder: "Exact output string",
    modelAnswer: "Paul Alex Paul Ann",
    explanation: "Lecture 6, Slide 21: the numeric flag `2` replaces ONLY the **2nd** occurrence of `Alex` on each line. The first `Alex` stays untouched, and the second becomes `Paul` -> `Paul Alex Paul Ann`.",
    revisionTip: "Review Module 6 (sed Flags) and Lecture 6, Slide 21."
  },
  {
    id: "M6-I-02",
    moduleId: 6,
    difficulty: "intermediate",
    type: "mcq",
    concept: "paste serialization and delimiters",
    lectureRef: "Lecture 6, Slide 7–9",
    prompt: "Given `seq 1 5` (lines `1`, `2`, `3`, `4`, `5`), what does `seq 1 5 | paste -s -d ':,\\n' -` output?",
    options: [
      "`1:2:3:4:5` joined onto a single line",
      "Five separate lines, each ending in `:`",
      "`1,2:3` on line 1 and `4,5` on line 2",
      "`1:2,3` on line 1 and `4:5` on line 2"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "That would happen with `-d :`, not cycling `':,\\n'`.",
      "1": "`-s` serializes the input stream using the delimiter list cyclically rather than keeping five lines.",
      "2": "The first delimiter is `:`, the second is `,`, and the third is `\\n`."
    },
    explanation: "`paste -s` joins all lines from stdin (`-`) into rows, cycling through the delimiter list `:`, `,`, `\\n`. So `1:2,3\\n4:5` (analogous to `ls | paste -s -d '\\t\\t\\n' -` on Lecture 6 Slide 9).",
    revisionTip: "Review Module 6 (paste) and Lecture 6, Slides 7–9."
  },
  {
    id: "M6-I-03",
    moduleId: 6,
    difficulty: "intermediate",
    type: "tf",
    concept: "sed line deletion vs substring deletion",
    lectureRef: "Lecture 6, Slide 22",
    prompt: "True or False: `sed '/Paul/d'` deletes ONLY the word `Paul` from matching lines (leaving the rest of the line intact), whereas `sed 's/Paul//g'` deletes entire lines containing `Paul`.",
    correctBool: false,
    explanation: "False — it is the exact opposite! Lecture 6, Slide 22 shows `/Paul/d` deletes **entire lines** matching `Paul`, while `s/Paul//g` removes only the substring `Paul`.",
    revisionTip: "Review Module 6 (sed Deletion) and Lecture 6, Slide 22."
  },
  {
    id: "M6-I-04",
    moduleId: 6,
    difficulty: "intermediate",
    type: "mcq",
    concept: "tr character classes and complement",
    lectureRef: "Lecture 6, Slide 18–19",
    prompt: "What does `$ echo \"Billy goes home\" | tr -cs \"[A-Za-z]\" \"\\n\"` produce?",
    options: [
      "Prints `Billy`, `goes`, `home` on separate lines by squeezing non-letters into `\\n`.",
      "Deletes all alphabetic characters and squeezes spaces into a single blank line.",
      "Converts `Billy goes home` to uppercase letters separated by single newline chars.",
      "Extracts only printable ASCII characters while stripping every whitespace character."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`-c` complements `[A-Za-z]` (selecting non-letters), so letters are preserved and spaces become newlines.",
      "2": "Uppercase conversion requires `tr \"[a-z]\" \"[A-Z]\"`; here only one character class is given.",
      "3": "Binary string extraction uses `tr -cd \"[:print:]\"` (Slide 19), whereas `-cs` complements and squeezes."
    },
    explanation: "Lecture 6, Slide 19: `-c` complements `[A-Za-z]` (matches spaces/punctuation), translates them to `\\n`, and `-s` squeezes repeated `\\n` (from multiple spaces) into one newline, outputting one word per line.",
    revisionTip: "Review Module 6 (tr) and Lecture 6, Slides 18–19."
  },
  {
    id: "M6-A-01",
    moduleId: 6,
    difficulty: "advanced",
    type: "short",
    concept: "awk arithmetic aggregation trace",
    lectureRef: "Lecture 6, Slide 27",
    prompt: "Suppose `account.txt` has lines:\n`OP SUM`, `IN 10`, `OUT 5`, `IN 20`, `IN 3`, `OUT 25`.\nIn the Slide 27 script:\n`BEGIN { amount = 100 } /IN/ { amount += $2 } /OUT/ { amount -= $2 } END { print amount \" USD\" }`\nWhat exact line does `END` print?",
    acceptedAnswers: ["103 USD"],
    inputPlaceholder: "e.g., 50 USD",
    modelAnswer: "103 USD",
    explanation: "Starting at `amount = 100`: `OP SUM` matches neither `/IN/` nor `/OUT/`; then `100 + 10 - 5 + 20 + 3 - 25 = 103`. `END` prints `103 USD`.",
    revisionTip: "Review Module 6 (awk Pattern-Action) and Lecture 6, Slide 27."
  },
  {
    id: "M6-A-02",
    moduleId: 6,
    difficulty: "advanced",
    type: "mcq",
    concept: "sed BRE capture groups (Erratum E-10)",
    lectureRef: "Lecture 6, Slide 23",
    prompt: "In `sed 's,^\\([A-Z][A-Za-z]*\\) \\([A-Z][A-Za-z]*\\),\\2 \\1,'`, why are `(` and `)` preceded by `\\` even though the expression is inside single quotes `'...'`?",
    options: [
      "Single quotes pass `(` and `)` to Bash subshells unless escaped with a backslash.",
      "In `sed` BRE syntax, `\\(` `\\)` mark capture groups; unescaped `(` `)` match literals.",
      "Using `,` instead of `/` as the `s` delimiter forces parentheses to be escaped.",
      "The `\\(` and `\\)` tokens anchor the pattern to line start and end like `^` and `$`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Single quotes DO protect all characters from shell interpretation (Erratum E-10).",
      "2": "Delimiter choice (`,` vs `/`) does not change BRE grouping syntax.",
      "3": "Line anchors are `^` and `$`, not `\\(` and `\\)`."
    },
    explanation: "Correction to Slide 23 (Erratum E-10): single quotes already suppress shell interpretation; `\\(` and `\\)` are required by **BRE syntax** so `sed` treats them as capturing groups rather than literal `(` and `)` characters.",
    revisionTip: "Review Module 6 (sed BRE & Erratum E-10) and Lecture 6, Slide 23."
  },
  {
    id: "M6-A-03",
    moduleId: 6,
    difficulty: "advanced",
    type: "mcq",
    concept: "join sorted input & outer join (Erratum E-09)",
    lectureRef: "Lecture 6, Slide 12–13",
    prompt: "Given sorted files `f1` (`Ann 25`, `Alex 40`, `Paul 33` -> sorted: `Alex`, `Ann`, `Paul`) and `f2` (`Ann 4500`, `Paul 3000`), what does `join -a 1 f1 f2` output?",
    options: [
      "Only matched lines: `Ann 25 4500`, `Paul 33 3000`",
      "Only unpaired lines from `f1`: `Alex 40`",
      "A join error because `Alex` is missing from `f2`",
      "`Alex 40`, `Ann 25 4500`, and `Paul 33 3000`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Plain `join f1 f2` (without `-a 1`) prints only matched lines.",
      "1": "`-v 1` prints only unpaired lines; `-a 1` prints matched lines PLUS unpaired lines from file 1.",
      "2": "`join` handles missing keys cleanly (and expects sorted keys, Erratum E-09)."
    },
    explanation: "Lecture 6, Slide 12–13: `-a file_number` produces a line for each unpairable line in `file_number` in addition to joined lines (`join -a 1` keeps `Alex 40`). Always `sort` inputs on the join key first.",
    revisionTip: "Review Module 6 (join & Erratum E-09) and Lecture 6, Slides 12–13."
  },
  {
    id: "M6-A-04",
    moduleId: 6,
    difficulty: "advanced",
    type: "tf",
    concept: "bc trigonometric identity",
    lectureRef: "Lecture 6, Slide 15 & 17",
    prompt: "True or False: In `bc -l`, `4*a(1)` approximates $\\pi$, and `c(4*a(1))` evaluates $\\cos(\\pi) = -1$.",
    correctBool: true,
    explanation: "True. In `bc -l` (Lecture 6, Slides 15 & 17), `a(x)` is $\\arctan(x)$ and `c(x)` is $\\cos(x)$. Since $\\arctan(1) = \\pi/4$, `4*a(1)` $\\approx \\pi$, and `c(4*a(1))` outputs `-1.0000` (at `scale=4`).",
    revisionTip: "Review Module 6 (bc Functions) and Lecture 6, Slides 15 & 17."
  },

  // ======================== MODULE 7 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M7-F-01",
    moduleId: 7,
    difficulty: "fundamental",
    type: "mcq",
    concept: "SysV rc*.d naming convention",
    lectureRef: "Lecture 7, Slide 6–7",
    prompt: "Inside `/etc/rc3.d/`, what do symbolic links starting with `S` vs `K` (plus 2 digits) indicate in System V init?",
    options: [
      "`S` = start service in that runlevel; `K` = stop/kill service in that runlevel",
      "`S` = stop service during shutdown; `K` = keep service running across runlevels",
      "`S` = systemd `.service` unit link; `K` = kernel module loaded during boot",
      "`S` = single-user recovery script; `K` = kernel panic fallback handler"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`S` means Start and `K` means Kill (stop/disable), not Keep.",
      "2": "These belong to System V `rc*.d` symlinks pointing to `/etc/init.d/`, not systemd units or kernel modules.",
      "3": "Runlevel 3 is multi-user with networking; `S` and `K` control service start/stop order."
    },
    explanation: "Lecture 7, Slide 6: scripts in `/etc/rcN.d/` are symlinks to `/etc/init.d/` executed in **lexicographic order**; `K`+2 digits disables/stops and `S`+2 digits enables/starts.",
    revisionTip: "Review Module 7 (System V Interface) and Lecture 7, Slides 6–7."
  },
  {
    id: "M7-F-02",
    moduleId: 7,
    difficulty: "fundamental",
    type: "short",
    concept: "syslogd port and reload signal",
    lectureRef: "Lecture 8, Slide 5",
    prompt: "On which UDP port does `syslogd` run (per `/etc/services`), and which signal name makes it re-read `syslog.conf`?",
    acceptedAnswers: ["514, SIGHUP", "514 SIGHUP", "UDP 514, SIGHUP", "514, HUP"],
    inputPlaceholder: "e.g., 514, SIGHUP",
    modelAnswer: "UDP port 514, SIGHUP",
    explanation: "Lecture 8, Slide 5: `syslogd` runs on **UDP port 514** and reloads its configuration file (`syslog.conf`) upon receiving **`SIGHUP`** (`kill -HUP <syslogd_pid>`).",
    revisionTip: "Review Module 7 (Syslogd) and Lecture 8, Slide 5."
  },
  {
    id: "M7-F-03",
    moduleId: 7,
    difficulty: "fundamental",
    type: "tf",
    concept: "at vs cron vs anacron",
    lectureRef: "Lecture 8, Slide 9, 16, 17",
    prompt: "True or False: `at` schedules a one-time deferred execution of a command, whereas `cron` and `anacron` execute commands periodically.",
    correctBool: true,
    explanation: "True. `cron` runs periodic schedules assuming continuous uptime; `anacron` runs periodic day-granularity jobs even if the machine is powered off intermittently; `at` (`atd`) schedules a single future execution (`atq`, `atrm`).",
    revisionTip: "Review Module 7 (cron vs anacron vs at) and Lecture 8, Slides 9–17."
  },
  {
    id: "M7-F-04",
    moduleId: 7,
    difficulty: "fundamental",
    type: "mcq",
    concept: "System clock Unix epoch",
    lectureRef: "Lecture 8, Slide 20",
    prompt: "What does the Unix/Linux **system clock** represent?",
    options: [
      "The count of CPU clock cycles since BIOS POST",
      "The battery-backed CMOS RTC register value",
      "The seconds elapsed since 1 Jan 1970 00:00:00",
      "The number of processes spawned by `init`/PID 1"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "System clock tracks calendar time via kernel timer interrupts, not raw CPU cycles.",
      "1": "CMOS/RTC is the separate hardware clock (`hwclock`), not the kernel system clock.",
      "3": "Process counts are unrelated to system time."
    },
    explanation: "Lecture 8, Slide 20: the system clock is a kernel component driven by timer interrupts, initialized at boot from the HW clock, representing seconds since the Unix epoch (`1 Jan 1970 00:00:00`).",
    revisionTip: "Review Module 7 (HW vs System Clock) and Lecture 8, Slides 19–20."
  },
  {
    id: "M7-I-01",
    moduleId: 7,
    difficulty: "intermediate",
    type: "mcq",
    concept: "5-step daemonization chdir /",
    lectureRef: "Lecture 8, Slide 4",
    prompt: "Why must a daemon change its current working directory to `/` (Step 2 of turning a program into a daemon)?",
    options: [
      "So the daemon inherits `root` (`UID=0`) privileges from `/` directory ownership.",
      "Because `syslogd` drops log messages from daemons whose CWD is outside `/`.",
      "Because closing `stdin`, `stdout`, and `stderr` fails unless CWD is `/`.",
      "So the daemon never blocks `umount` on a mounted filesystem, unlike `/home`."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Changing CWD with `chdir(\"/\")` does not elevate UID.",
      "1": "`syslogd` does not check or restrict a daemon's CWD.",
      "2": "File descriptors are closed independently of CWD."
    },
    explanation: "Lecture 8, Slide 4 explicitly explains: 'if the daemon's working directory were on a file system and the daemon continued to work there, that file system could not be unmounted (`umount`)' (and core files save in CWD).",
    revisionTip: "Review Module 7 (Daemonization Steps) and Lecture 8, Slide 4."
  },
  {
    id: "M7-I-02",
    moduleId: 7,
    difficulty: "intermediate",
    type: "short",
    concept: "crontab field syntax",
    lectureRef: "Lecture 8, Slide 14–15",
    prompt: "Write the 5 time fields of a `crontab` entry that runs at **15 minutes past the hour, every 3 hours (starting at 00:15), on Monday through Friday**.",
    acceptedAnswers: ["15 0-23/3 * * 1-5", "15 */3 * * 1-5"],
    inputPlaceholder: "min hour dom month dow",
    modelAnswer: "15 0-23/3 * * 1-5",
    explanation: "Fields: `min=15`, `hour=0-23/3` (or `*/3`), `dom=*`, `month=*`, `dow=1-5` (Mon–Fri, cf. Slide 14–15).",
    revisionTip: "Review Module 7 (crontab Format) and Lecture 8, Slides 14–15."
  },
  {
    id: "M7-I-03",
    moduleId: 7,
    difficulty: "intermediate",
    type: "tf",
    concept: "syslog default level and facility",
    lectureRef: "Lecture 8, Slide 6–7",
    prompt: "True or False: In `syslog`, message levels range from `0` to `7` (where `0` is emergency), with default level `LOG_NOTICE` (5) and default facility `LOG_USER`.",
    correctBool: true,
    explanation: "True. Lecture 8, Slides 6–7 state: level `0..7` (default `LOG_NOTICE` = 5), facility (default `LOG_USER`), and the `(level, facility)` combination is called `priority`.",
    revisionTip: "Review Module 7 (syslog Priority) and Lecture 8, Slides 6–7."
  },
  {
    id: "M7-I-04",
    moduleId: 7,
    difficulty: "intermediate",
    type: "mcq",
    concept: "time real vs user + sys",
    lectureRef: "Lecture 8, Slide 21",
    prompt: "When you run `$ time sleep 5` on an otherwise idle Linux system, what approximate values will `real`, `user`, and `sys` report?",
    options: [
      "`real ~ 5s`, `user ~ 0s`, `sys ~ 0s`",
      "`real ~ 5s`, `user ~ 5s`, `sys ~ 0s`",
      "`real ~ 0s`, `user ~ 5s`, `sys ~ 0s`",
      "`real ~ 0s`, `user ~ 0s`, `sys ~ 5s`"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`sleep` blocks in the kernel waiting for a timer without burning user-space CPU cycles.",
      "2": "Elapsed wall-clock time (`real`) is 5 seconds, not 0.",
      "3": "Sleeping does not consume 5 seconds of kernel CPU time (`sys`)."
    },
    explanation: "`real` measures wall-clock elapsed time (~5s). Because `sleep 5` yields the CPU and waits, CPU time spent in user space (`user`) and kernel space (`sys`) are both near `0s`.",
    revisionTip: "Review Module 7 (time Command) and Lecture 8, Slide 21."
  },
  {
    id: "M7-A-01",
    moduleId: 7,
    difficulty: "advanced",
    type: "mcq",
    concept: "crontab DOM-vs-DOW OR rule (Erratum E-13)",
    lectureRef: "Lecture 8, Slide 15",
    prompt: "In Lecture 8 Slide 15, why does the professor write `0 4 8-14 * * test $(date +\\%u) -eq 6 && echo \"2nd Saturday\"` instead of simply `0 4 8-14 * 6 echo \"2nd Saturday\"`?",
    options: [
      "Because `6` is outside the valid `0-5` range in the `crontab` day-of-week field.",
      "Because `cron` ORs non-`*` DOM and DOW fields instead of ANDing them together.",
      "Because `crontab` disallows `echo` commands unless preceded by a `test` condition.",
      "Because `date +%u` returns `0` for Saturday while `cron` starts weekdays at `1`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`0-7` are valid in day-of-week (`6` = Saturday).",
      "2": "`echo` runs directly in other lines on Slide 15.",
      "3": "In ISO weekday (`%u`), Monday=1 .. Saturday=6, Sunday=7."
    },
    explanation: "Standard `cron` ORs `dom` and `dow` when both are non-`*` (`0 4 8-14 * 6` would fire on days 8–14 PLUS every Saturday all month!). Thus Slide 15 uses `8-14 * *` and checks Saturday via `test $(date +\\%u) -eq 6`, escaping `%` with `\\` because unescaped `%` becomes a newline/stdin in `crontab`.",
    revisionTip: "Review Module 7 (crontab % & DOM-OR-DOW) and Lecture 8, Slides 14–15."
  },
  {
    id: "M7-A-02",
    moduleId: 7,
    difficulty: "advanced",
    type: "short",
    concept: "systemd Unit vs Install sections (Erratum E-12)",
    lectureRef: "Lecture 7, Slide 16–17",
    prompt: "In the `ssh.service` systemd unit file (Lecture 7, Slide 17), which section contains `After=network.target auditd.service` (runtime ordering), and which section contains `WantedBy=multi-user.target` (enable-time target symlink)?",
    acceptedAnswers: ["[Unit] and [Install]", "[Unit], [Install]", "Unit and Install", "Unit, Install"],
    inputPlaceholder: "[Section1] and [Section2]",
    modelAnswer: "[Unit] and [Install]",
    explanation: "`After=` (ordering/runtime dependency) belongs in **`[Unit]`**, whereas `WantedBy=` (used by `systemctl enable` to hook the unit into a target) belongs in **`[Install]`** (clarifying Slide 16's loose wording, Erratum E-12).",
    revisionTip: "Review Module 7 (systemd Unit Files & Erratum E-12) and Lecture 7, Slides 16–17."
  },
  {
    id: "M7-A-03",
    moduleId: 7,
    difficulty: "advanced",
    type: "mcq",
    concept: "crontab environment variable dereferencing",
    lectureRef: "Lecture 8, Slide 13 & 15",
    prompt: "Why does `PATH=$HOME/bin:$PATH` fail in a `crontab` header, whereas `$HOME/bin/daily.job` works inside a `crontab` command line?",
    options: [
      "`crond` unsets `$HOME` in the job environment before spawning any child command.",
      "`$PATH` is marked read-only by `crond` after parsing `/etc/crontab` at startup.",
      "Only `root`'s `crontab` permits `$HOME` expansion inside header assignments.",
      "`crond` parses header assignments literally; `$SHELL` expands vars in commands."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`HOME` is initialized from `/etc/passwd` for cron jobs.",
      "1": "`PATH` can be set literally in crontab (e.g., `PATH=/home/u/bin:/usr/bin:/bin`).",
      "2": "Any user's crontab commands run under `$SHELL`, while no user gets variable expansion in header lines."
    },
    explanation: "Lecture 8, Slide 13 notes `crond` does not expand variables in `NAME=VALUE` lines (`PATH=$HOME/bin:$PATH` becomes literal `$HOME`), while Slide 14–15 shows commands are executed by `/bin/sh` or `$SHELL`, which expands `$HOME` at runtime.",
    revisionTip: "Review Module 7 (crontab Environment) and Lecture 8, Slides 13–15."
  },
  {
    id: "M7-A-04",
    moduleId: 7,
    difficulty: "advanced",
    type: "tf",
    concept: "Daemon stdin/stdout/stderr to /dev/null",
    lectureRef: "Lecture 8, Slide 4",
    prompt: "True or False: After closing inherited file descriptors, a daemon redirects `stdin`, `stdout`, and `stderr` to `/dev/null` (rather than leaving FDs 0, 1, 2 closed) so library functions expecting open standard descriptors do not fail or accidentally reuse FD 0/1/2 for real files.",
    correctBool: true,
    explanation: "True. Lecture 8, Slide 4 explicitly explains: redirecting `stdin`, `stdout`, `stderr` to `/dev/null` guarantees those descriptors remain open (reads return EOF, writes are discarded) so library calls assuming FDs 0–2 do not fail.",
    revisionTip: "Review Module 7 (Daemonization Step 4) and Lecture 8, Slide 4."
  },

  // ======================== MODULE 8 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M8-F-01",
    moduleId: 8,
    difficulty: "fundamental",
    type: "mcq",
    concept: "HDD cylinder definition",
    lectureRef: "Lecture 9, Slide 4",
    prompt: "In a multi-platter hard disk drive (HDD), what is a **cylinder**?",
    options: [
      "A single 512-byte sector located on the outermost track of platter 0",
      "The set of tracks at the same radius from the spindle across all platters",
      "The central spindle motor shaft that rotates all stacked magnetic platters",
      "The DRAM cache chip mounted on the disk controller PCB for buffering reads"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "A sector is a subdivision of a single track on one surface.",
      "2": "The spindle is the rotating central axis, not a cylinder of data.",
      "3": "The disk controller handles logical interaction, not 3D track geometry."
    },
    explanation: "Lecture 9, Slide 4: a platter's surface is divided into tracks (each divided into sectors), and across multiple platters 'the set of tracks at the same distance from the spindle forms a **cylinder**'.",
    revisionTip: "Review Module 8 (HDD Geometry) and Lecture 9, Slide 4."
  },
  {
    id: "M8-F-02",
    moduleId: 8,
    difficulty: "fundamental",
    type: "short",
    concept: "Block device major and minor numbers",
    lectureRef: "Lecture 9, Slide 7",
    prompt: "In `$ mknod /dev/sdc1 b 8 1`, what does `b` stand for, and what do `8` (major number) and `1` (minor number) identify?",
    acceptedAnswers: [
      "block device, driver, unit",
      "block, driver, unit",
      "b = block, 8 = driver (major), 1 = unit (minor)"
    ],
    inputPlaceholder: "type, major meaning, minor meaning",
    modelAnswer: "b = block special file; 8 (major) = associated device driver; 1 (minor) = unit/instance number of that device",
    explanation: "Lecture 9, Slide 7: `b` creates a block special file; the **major number** (`8`) identifies the kernel driver associated with the device, and the **minor number** (`1`) identifies the specific unit/partition of that type.",
    revisionTip: "Review Module 8 (Block Devices) and Lecture 9, Slide 7."
  },
  {
    id: "M8-F-03",
    moduleId: 8,
    difficulty: "fundamental",
    type: "tf",
    concept: "VFS purpose",
    lectureRef: "Lecture 2, Slide 18; Lecture 9, Slide 12",
    prompt: "True or False: The Virtual Filesystem Switch (VFS) allows modern OSs to integrate filesystems of different formats (e.g., `ext4`, `ntfs`, `vfat`, `nfs`) seamlessly into a single directory hierarchy.",
    correctBool: true,
    explanation: "True. Lecture 9, Slide 12 (and Lecture 2, Slide 18) defines VFS as the OS layer integrating heterogeneous filesystem formats into one unified directory tree via `mount`.",
    revisionTip: "Review Module 8 (VFS) and Lecture 9, Slide 12."
  },
  {
    id: "M8-F-04",
    moduleId: 8,
    difficulty: "fundamental",
    type: "mcq",
    concept: "tmpfs vs RAM disk",
    lectureRef: "Lecture 9, Slide 20",
    prompt: "How does `tmpfs` differ from a traditional RAM disk?",
    options: [
      "`tmpfs` is non-volatile and preserves files across clean system reboots.",
      "`tmpfs` requires an explicit `/dev/ram0` block device argument in `mount`.",
      "`tmpfs` provides FS abstractions directly in RAM/swap, not a block device.",
      "`tmpfs` acts as a fixed-size block device formatted with `mkfs.ext4` first."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`tmpfs` is volatile: contents are lost on `umount`, reboot, or power failure.",
      "1": "Lecture 9 Slide 20 explicitly notes there is no block device argument (`mount -t tmpfs ramfs /mnt -o size=1g`).",
      "3": "Formatting a virtual block device with `mkfs` describes a RAM disk, whereas `tmpfs` needs no block device or `mkfs`."
    },
    explanation: "Lecture 9, Slide 20: `tmpfs` is a volatile FS in RAM that provides FS abstractions directly, benefits from swap space (avoiding fixed OOM limits), and is NOT a block-level RAM disk.",
    revisionTip: "Review Module 8 (tmpfs) and Lecture 9, Slide 20."
  },
  {
    id: "M8-I-01",
    moduleId: 8,
    difficulty: "intermediate",
    type: "short",
    concept: "dd loop image byte size calculation",
    lectureRef: "Lecture 9, Slide 21–22",
    prompt: "Compute the exact file size (in **GiB**, or in bytes) created by:\n`$ dd if=/dev/zero of=~/ext4.img bs=1K count=1M`\n(Use binary units: $1\\text{K} = 1024$, $1\\text{M} = 1024^2$.)",
    acceptedAnswers: ["1 GiB", "1GiB", "1073741824", "1073741824 bytes", "1024 MiB"],
    inputPlaceholder: "e.g., 1 GiB or 1073741824",
    modelAnswer: "1 GiB (1,073,741,824 bytes)",
    explanation: "$\\text{Size} = \\text{bs} \\times \\text{count} = 1024 \\times 1{,}048{,}576 = 2^{10} \\times 2^{20} = 2^{30}\\text{ bytes} = 1{,}073{,}741{,}824\\text{ bytes} = 1\\text{ GiB}$ ($1024\\text{ MiB}$).",
    revisionTip: "Review Module 8 (Loop Devices & dd Formula) and Lecture 9, Slides 21–22."
  },
  {
    id: "M8-I-02",
    moduleId: 8,
    difficulty: "intermediate",
    type: "mcq",
    concept: "/etc/fstab fs_passno rules",
    lectureRef: "Lecture 9, Slide 14–15",
    prompt: "In `/etc/fstab`, what values must field 6 (`fs_passno`) take for (1) the root `/` filesystem, (2) `/home` local ext4 partition, and (3) a remote NFS mount?",
    options: [
      "`0`, `1`, `2`",
      "`2`, `1`, `0`",
      "`1`, `1`, `1`",
      "`1`, `2`, `0`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`0` disables `fsck` at boot, so `/` would never be checked first.",
      "1": "Root `/` must be checked first (`1`) before other local filesystems (`2`).",
      "2": "Remote NFS mounts should not be `fsck`'d by the client at boot (`0`)."
    },
    explanation: "Lecture 9, Slide 15: `fs_passno` controls `fsck` order at boot: `1` for root `/`, `2` for other local mount points, `0` to skip `fsck` (default, standard for remote FSs like NFS).",
    revisionTip: "Review Module 8 (/etc/fstab Fields) and Lecture 9, Slides 14–15."
  },
  {
    id: "M8-I-03",
    moduleId: 8,
    difficulty: "intermediate",
    type: "tf",
    concept: "df vs du distinction",
    lectureRef: "Lecture 9, Slide 10",
    prompt: "True or False: `df -h` estimates the disk space used by individual files/directories in a folder (`du -sh *`), whereas `du` reports total/available space per mounted filesystem.",
    correctBool: false,
    explanation: "False — they are swapped! Lecture 9, Slide 10: `df` reports disk space usage of mounted **filesystems**; `du` estimates the space used by **files/directories**.",
    revisionTip: "Review Module 8 (Disk Commands) and Lecture 9, Slide 10."
  },
  {
    id: "M8-I-04",
    moduleId: 8,
    difficulty: "intermediate",
    type: "mcq",
    concept: "procfs vs sysfs",
    lectureRef: "Lecture 9, Slide 24–26",
    prompt: "Which pseudo-filesystem exposes `/proc/[pid]/` per-process state, `/proc/cpuinfo`, `/proc/meminfo`, and `/proc/mounts`, versus the structured device/driver/module tree (`/sys/block`, `/sys/devices`, `/sys/module`)?",
    options: [
      "`procfs` (`/proc`) for processes & stats; `sysfs` (`/sys`) for devices & modules",
      "`sysfs` (`/sys`) for per-process stats; `procfs` (`/proc`) for `/sys/block` tree",
      "`tmpfs` (`/tmp`) for both process tables and hardware device/module hierarchies",
      "`ext4` for `/proc` runtime metrics and `nfs` for `/sys` kernel driver trees"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "They are reversed: `/proc` is `procfs` and `/sys` is `sysfs`.",
      "2": "`tmpfs` is a volatile RAM file store, not a kernel-interface pseudo-FS.",
      "3": "`ext4` and `nfs` are disk and network filesystems, not pseudo-filesystems."
    },
    explanation: "Lecture 9, Slides 24–26: `procfs` (`/proc`) exposes processes (`/proc/[pid]`) and runtime kernel metrics (`meminfo`, `cpuinfo`, `loadavg`, `mounts`); `sysfs` (`/sys`) exports device trees, block symlinks, `fs/cgroup`, `kernel/mm`, and `module`.",
    revisionTip: "Review Module 8 (procfs & sysfs) and Lecture 9, Slides 24–26."
  },
  {
    id: "M8-A-01",
    moduleId: 8,
    difficulty: "advanced",
    type: "mcq",
    concept: "Journaling filesystem crash recovery",
    lectureRef: "Lecture 9, Slide 17–19",
    prompt: "In a journaling filesystem (`ext4`, `xfs`), when is a metadata update considered **committed**, and how does crash recovery avoid a slow full-disk `fsck`?",
    options: [
      "Committed only after all data blocks overwrite in place; crash recovery scans every inode.",
      "Committed in volatile `tmpfs` buffers; crash recovery discards all pending metadata edits.",
      "Committed once written sequentially to the journal; crash recovery replays only log entries.",
      "Committed when moved to `lost+found`; crash recovery rebuilds the superblock from backups."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Scanning every inode is precisely the slow non-journaling `fsck` problem that journaling solves.",
      "1": "Journals reside on non-volatile storage (disk partition or dedicated device), not volatile `tmpfs`.",
      "3": "`lost+found` is used by `fsck` for orphaned inodes after FS inconsistencies, not normal journal replay."
    },
    explanation: "Lecture 9, Slide 19: metadata updates are written sequentially as transactions to the journal (committed once in the log), then applied asynchronously to main FS structures and retired. After a crash, replaying only remaining log entries yields fast recovery and eliminates metadata inconsistencies.",
    revisionTip: "Review Module 8 (Journaling FS) and Lecture 9, Slides 17–19."
  },
  {
    id: "M8-A-02",
    moduleId: 8,
    difficulty: "advanced",
    type: "short",
    concept: "Open unlinked file & df vs du",
    lectureRef: "Lecture 9, Slide 18",
    prompt: "A daemon opens `/var/log/big.log` (10 GB) and keeps running. A user runs `rm /var/log/big.log`. Why is the 10 GB NOT immediately freed on disk?",
    acceptedAnswers: [
      "The process still has an open file descriptor/reference to the inode",
      "open reference to the file",
      "inode is only deleted when the program closes the file"
    ],
    inputPlaceholder: "Explain why inode persists",
    modelAnswer: "Because the daemon still holds an open reference (FD) to the file; the kernel removes the directory entry immediately but only frees the inode and data blocks once the last open FD is closed.",
    explanation: "Lecture 9, Slide 18 explicitly details this scenario: 'because the program still has an open reference to the file, the inode is not deleted from the FS (it will actually be deleted only when the program closes the file)'.",
    revisionTip: "Review Module 8 (FS Inconsistency Scenario) and Lecture 9, Slide 18."
  },
  {
    id: "M8-A-03",
    moduleId: 8,
    difficulty: "advanced",
    type: "mcq",
    concept: "NFS marshalling via XDR/ASN.1",
    lectureRef: "Lecture 9, Slide 23",
    prompt: "In Network File System (NFS), what are **marshalling** and **unmarshalling**, and which formats are used?",
    options: [
      "Splitting and archiving disk blocks with `split` and `tar` over TCP",
      "Attaching remote disk image files to `/dev/loop0` using `losetup`",
      "Running parallel `fsck` passes over `/proc/mounts` during NFS mount",
      "Converting RPC args/results to/from `XDR` or `ASN.1` network format"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "File splitting/archiving is unrelated to RPC parameter serialization.",
      "1": "`losetup` binds local image files to loop block devices.",
      "2": "`/proc/mounts` is local kernel mount state, unrelated to RPC encoding."
    },
    explanation: "Lecture 9, Slide 23: NFS uses RPC; the stub client/server convert call parameters and return values between local machine format and network format (`XDR`, `ASN.1`) and back via **marshalling/unmarshalling**.",
    revisionTip: "Review Module 8 (NFS / RPC) and Lecture 9, Slide 23."
  },
  {
    id: "M8-A-04",
    moduleId: 8,
    difficulty: "advanced",
    type: "tf",
    concept: "fstab UUID preference",
    lectureRef: "Lecture 9, Slide 14",
    prompt: "True or False: Using `UUID=...` or `LABEL=...` in `/etc/fstab` field 1 (`fs_spec`) is preferred over `/dev/sda7` because kernel device names can shift when disks are added or removed.",
    correctBool: true,
    explanation: "True. Lecture 9, Slide 14 notes that `LABEL`s or `UUID`s (discoverable via `blkid` or `lsblk -f`) are preferred because `/dev/sd*` names can change when hardware devices are added or removed.",
    revisionTip: "Review Module 8 (/etc/fstab) and Lecture 9, Slide 14."
  },

  // ======================== MODULE 9 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M9-F-01",
    moduleId: 9,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Static vs dynamic executables",
    lectureRef: "Lecture 10, Slide 3",
    prompt: "What is the key structural difference between a **static** executable and a **dynamic** executable?",
    options: [
      "Static binaries strip symbol tables so `gdb` cannot attach or set breakpoints.",
      "Static bundles all library code inside itself; dynamic links `.so` at load/run.",
      "Dynamic executables are `.a` archives packed by `ar -r` before linking `a.out`.",
      "Static binaries resolve library calls at compile time and cannot read `stdin`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Static executables compiled with `-g` can be debugged in `gdb`.",
      "2": "`ar -r` creates a static library archive (`.a`), not a dynamic executable.",
      "3": "Both static and dynamic executables run normally and use standard I/O at run time."
    },
    explanation: "Lecture 10, Slide 3: static executables embed all objects and libraries inside the final binary; dynamic executables contain their own code/data + stubs and reference separate shared library files.",
    revisionTip: "Review Module 9 (Static vs Dynamic Executables) and Lecture 10, Slide 3."
  },
  {
    id: "M9-F-02",
    moduleId: 9,
    difficulty: "fundamental",
    type: "short",
    concept: "Compiling to object file only",
    lectureRef: "Lecture 10, Slide 9",
    prompt: "Which `cc` / `gcc` flag stops compilation after producing an object file (`.o`) without invoking the linker to build an executable?",
    acceptedAnswers: ["-c"],
    inputPlaceholder: "e.g., -...",
    modelAnswer: "-c",
    explanation: "Lecture 10, Slide 9: `$ cc -c hello.c` produces `hello.o` and stops without linking.",
    revisionTip: "Review Module 9 (Objects & Flags) and Lecture 10, Slide 9."
  },
  {
    id: "M9-F-03",
    moduleId: 9,
    difficulty: "fundamental",
    type: "tf",
    concept: "Makefile TAB indentation requirement",
    lectureRef: "Lecture 10, Slide 19",
    prompt: "True or False: In a `Makefile`, recipe commands beneath a `target: dependencies` line may be indented with either spaces or a TAB character interchangeably.",
    correctBool: false,
    explanation: "False. Lecture 10, Slide 19 warns: '**Attention!** – there is a TAB before commands'. Using spaces instead of a literal TAB causes `make` to fail with `missing separator`.",
    revisionTip: "Review Module 9 (Makefile Format) and Lecture 10, Slide 19."
  },
  {
    id: "M9-F-04",
    moduleId: 9,
    difficulty: "fundamental",
    type: "mcq",
    concept: "gdb basic commands",
    lectureRef: "Lecture 10, Slide 15–16",
    prompt: "In `gdb`, what is the difference between a **breakpoint** and a **watchpoint**, and which command advances to the next instruction/line after stopping?",
    options: [
      "Breakpoint inspects variables; watchpoint compiles with `-g`; `run` steps one line.",
      "Breakpoint pauses on signals; watchpoint logs stdout; `quit` advances one source line.",
      "Breakpoint stops at code/symbol; watchpoint triggers on value change; `next` steps.",
      "Breakpoint dumps registers; watchpoint prints stack frames; `continue` exits `gdb`."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`run` starts execution from the beginning, not single-stepping.",
      "1": "`quit` exits `gdb`; `break` and `watch` halt execution on code vs data conditions.",
      "3": "Stack trace is `backtrace`; `continue` resumes until the next stop/exit."
    },
    explanation: "Lecture 10, Slides 15–16: `break` stops at a symbol/line/instruction; `watch` stops when a specified variable/memory condition occurs; `next` executes the next source line.",
    revisionTip: "Review Module 9 (gdb) and Lecture 10, Slides 15–16."
  },
  {
    id: "M9-I-01",
    moduleId: 9,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Load-time vs run-time dynamic linking",
    lectureRef: "Lecture 10, Slide 4–5",
    prompt: "How does **run-time** dynamic dependency resolution differ from **load-time** resolution?",
    options: [
      "Load-time links `.a` archives into `a.out`; run-time injects `.o` files into RAM.",
      "Run-time resolution ignores missing `.so` libraries and skips calls silently.",
      "Load-time resolution runs only inside `gdb`; production runs always defer to `dlopen`.",
      "Load-time loads all libraries upfront; run-time resolves needed ones lazily on call."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Both load-time and run-time resolution apply to dynamic executables using shared libraries.",
      "1": "Lecture 10 Slide 5 step 4 explicitly notes that if a required library is missing at run time, execution is aborted.",
      "2": "The OS dynamic loader handles load-time linking for normal program launches."
    },
    explanation: "Lecture 10, Slides 4–5: load-time loads all referenced libraries before starting; run-time (lazy/on-demand) pauses during execution when a library function is needed, loads that library, and resumes.",
    revisionTip: "Review Module 9 (Load-Time vs Run-Time) and Lecture 10, Slides 4–5."
  },
  {
    id: "M9-I-02",
    moduleId: 9,
    difficulty: "intermediate",
    type: "short",
    concept: "Building and running a shared library",
    lectureRef: "Lecture 10, Slide 12–13",
    prompt: "You compiled `hello.c` into position-independent code and built `libhello.so` in the current directory, then linked `main` with `gcc -o main main.c -L. -lhello`. Running `./main` fails to find `libhello.so`. Write the exact one-line command to run `./main` by setting `LD_LIBRARY_PATH` to the current directory.",
    acceptedAnswers: ["LD_LIBRARY_PATH=. ./main"],
    inputPlaceholder: "VAR=value ./main",
    modelAnswer: "LD_LIBRARY_PATH=. ./main",
    explanation: "Lecture 10, Slide 13: `$ LD_LIBRARY_PATH=. ./main` tells the runtime dynamic linker to search `.` for `libhello.so`.",
    revisionTip: "Review Module 9 (Dynamic Libraries) and Lecture 10, Slides 12–13."
  },
  {
    id: "M9-I-03",
    moduleId: 9,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Makefile automatic variables",
    lectureRef: "Lecture 10, Slide 21–22",
    prompt: "In a `Makefile` rule:\n```makefile\napp: main.o utils.o\n\t$(CC) -o $@ $^\n```\nWhat do `$@`, `$^`, and `$<` evaluate to for this rule?",
    options: [
      "`$@` = `app`, `$^` = `main.o utils.o`, `$<` = `main.o`",
      "`$@` = `main.o utils.o`, `$^` = `app`, `$<` = `utils.o`",
      "`$@` = `main.o`, `$^` = `app`, `$<` = `main.o utils.o`",
      "`$@` = `$(CC)`, `$^` = `main.o`, `$<` = `app utils.o`"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`$@` is the target (LHS), not the dependencies.",
      "2": "`$^` expands to ALL dependencies, not the target.",
      "3": "`$(CC)` is the compiler variable, not `$@`, and `$<` is the first prerequisite."
    },
    explanation: "Lecture 10, Slide 21: `$@` = current target (`app`), `$^` = all dependencies (`main.o utils.o`), `$<` = first dependency (`main.o`).",
    revisionTip: "Review Module 9 (Makefile Variables) and Lecture 10, Slide 21."
  },
  {
    id: "M9-I-04",
    moduleId: 9,
    difficulty: "intermediate",
    type: "tf",
    concept: "Static library inspection tools",
    lectureRef: "Lecture 10, Slide 11",
    prompt: "True or False: Static libraries are `.a` archives created with `ar -r`, whose contents and symbol tables can be inspected using `ar -t`, `objdump -p`, and `nm`.",
    correctBool: true,
    explanation: "True. Lecture 10, Slide 11 lists `$ ar -r libhello.a hello.o` to create, and `$ ar -t`, `$ objdump -p`, `$ nm` to check/inspect the archive.",
    revisionTip: "Review Module 9 (Static Libraries) and Lecture 10, Slide 11."
  },
  {
    id: "M9-A-01",
    moduleId: 9,
    difficulty: "advanced",
    type: "short",
    concept: "Makefile variable substitution & suffix rule",
    lectureRef: "Lecture 10, Slide 21–22",
    prompt: "In a `Makefile`:\n```makefile\nSRCS=main.c io.c net.c\nOBJS=$(SRCS:.c=.o)\n```\nWhat does `$(OBJS)` expand to?",
    acceptedAnswers: ["main.o io.o net.o"],
    inputPlaceholder: "List of object files",
    modelAnswer: "main.o io.o net.o",
    explanation: "Lecture 10, Slide 21–22: `$(VAR:old=new)` replaces the suffix `old` with `new` on every space-separated word in `VAR`, transforming `main.c io.c net.c` into `main.o io.o net.o`.",
    revisionTip: "Review Module 9 (Makefile Substitution) and Lecture 10, Slides 21–22."
  },
  {
    id: "M9-A-02",
    moduleId: 9,
    difficulty: "advanced",
    type: "mcq",
    concept: "gcc defaults & make default target (Erratum E-15)",
    lectureRef: "Lecture 10, Slide 14 & 19",
    prompt: "Which statement accurately corrects two common traps in Lecture 10 regarding `gcc` optimization and `make` default targets?",
    options: [
      "`gcc` defaults to `-O2`, and `make` searches the whole Makefile for a target named `all`.",
      "`gcc` defaults to `-g`, and `make` automatically executes `clean` first if present.",
      "`gcc` defaults to `-O0` (no optimization), and `make` runs the first target by default.",
      "`gcc` defaults to `-O3`, and `make` executes all targets in alphabetical order."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "That repeats the exact slide inaccuracies (Erratum E-15).",
      "1": "`-g` must be requested explicitly; `clean` is never the default unless placed first.",
      "3": "Neither `-O3` nor alphabetical execution is true."
    },
    explanation: "Erratum E-15: despite Slide 14 claiming `-O2` is default, `gcc`/`clang` default to **`-O0`**. And despite Slide 19's phrasing, GNU `make` always executes the **first non-dot target** in the file (`all` is standard convention placed at the top).",
    revisionTip: "Review Module 9 (Erratum E-15) and Lecture 10, Slides 14 & 19."
  },
  {
    id: "M9-A-03",
    moduleId: 9,
    difficulty: "advanced",
    type: "mcq",
    concept: "gcc -l flag syntax and library search",
    lectureRef: "Lecture 10, Slide 10–12",
    prompt: "What happens if you run `gcc hello.c -l m` (with a space between `-l` and `m`) or forget `-fpic`/`-fPIC` when building a shared library `.so`?",
    options: [
      "`gcc` accepts `-l m` cleanly, and `-fPIC` is required only for static `.a` archives.",
      "`-l m` looks for a file named `m` (needs `-lm`); missing `-fPIC` breaks `.so` linking.",
      "`-lm` links `libmain.so`, while omitting `-fPIC` silently builds a static binary.",
      "`ldconfig` automatically injects `-fPIC` and normalizes `-l m` during linking."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Lecture 10 Slide 10 stresses `-lname (no spaces!)`, and `-fPIC` is for shared `.so` objects, not `.a`.",
      "2": "`-lm` links `libm.a` or `libm.so` (the math library), and missing `-fPIC` fails linking on x86_64.",
      "3": "`ldconfig` updates the runtime library cache, not compiler flags."
    },
    explanation: "Lecture 10, Slides 10 & 12: external libraries use `-lname` with **no space** (mapping to `libname.a`/`libname.so`), and shared library object files must be compiled with `-fpic`/`-fPIC` before `gcc -shared`.",
    revisionTip: "Review Module 9 (Libraries) and Lecture 10, Slides 10–12."
  },
  {
    id: "M9-A-04",
    moduleId: 9,
    difficulty: "advanced",
    type: "tf",
    concept: "Kernel build modules target (Erratum E-01)",
    lectureRef: "Course 1, Slide 15",
    prompt: "True or False: In Linux kernel compilation, `make modules` installs compiled kernel modules directly inside the `/boot/vmlinuz` kernel image binary.",
    correctBool: false,
    explanation: "False (Erratum E-01). `make modules` only compiles loadable kernel modules (`.ko`); `make modules_install` installs them into `/lib/modules/<kernel-version>/`, NOT into `vmlinuz`.",
    revisionTip: "Review Module 9 (Erratum E-01) and Course 1, Slide 15."
  },

  // ======================== MODULE 10 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M10-F-01",
    moduleId: 10,
    difficulty: "fundamental",
    type: "mcq",
    concept: "OSI vs DoD layer mapping",
    lectureRef: "Lecture 11, Slide 6–7",
    prompt: "How does the 4-layer DoD/Internet protocol model collapse the 7 layers of the OSI model?",
    options: [
      "Merges Physical+Data Link into Link and Session+Presentation+App into Application",
      "Combines Network and Transport into Internet while keeping Session and Presentation",
      "Drops Physical and Data Link layers entirely and merges Network into Transport",
      "Collapses all 7 OSI layers directly into TCP and IP without an Application layer"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Internet (Network) and Transport remain two distinct layers in the 4-layer DoD model.",
      "2": "Link covers Physical + Data Link, and Internet covers Network.",
      "3": "Application remains its own layer above Transport in the DoD model."
    },
    explanation: "Lecture 11, Slide 6: DoD merges Physical + Data Link into `link`, keeps `internet` (Network) and `transport`, and merges Session + Presentation + Application into `application`.",
    revisionTip: "Review Module 10 (OSI vs DoD Model) and Lecture 11, Slide 6."
  },
  {
    id: "M10-F-02",
    moduleId: 10,
    difficulty: "fundamental",
    type: "short",
    concept: "HTTP, HTTPS, POP3, IMAP, SMTP default ports",
    lectureRef: "Lecture 11, Slide 16, 18, 19",
    prompt: "List the standard unencrypted TCP ports for HTTP, POP3, IMAP, and SMTP (in that exact order, separated by commas).",
    acceptedAnswers: ["80, 110, 143, 25", "80,110,143,25"],
    inputPlaceholder: "port1, port2, port3, port4",
    modelAnswer: "80, 110, 143, 25",
    explanation: "Lecture 11, Slides 16, 18, 19: HTTP = `80` (HTTPS = `443`), POP = `110` (POP3S = `995`), IMAP = `143` (IMAPS = `993`), SMTP = `25`.",
    revisionTip: "Review Module 10 (Well-Known Ports) and Lecture 11, Slides 16–19."
  },
  {
    id: "M10-F-03",
    moduleId: 10,
    difficulty: "fundamental",
    type: "tf",
    concept: "Protocol specification vs implementation",
    lectureRef: "Lecture 11, Slide 5",
    prompt: "True or False: A network communication protocol (such as an IETF RFC) is a formal specification of rules and formats, NOT a concrete software implementation.",
    correctBool: true,
    explanation: "True. Lecture 11, Slide 5 highlights in bold: '**Note**: a protocol is a specification, not an implementation.' Multiple independent programs can implement the same RFC.",
    revisionTip: "Review Module 10 (Protocols & RFCs) and Lecture 11, Slide 5."
  },
  {
    id: "M10-F-04",
    moduleId: 10,
    difficulty: "fundamental",
    type: "mcq",
    concept: "IPv4 vs IPv6 bit width",
    lectureRef: "Lecture 11, Slide 8",
    prompt: "How many bits long are IPv4 and IPv6 addresses, respectively?",
    options: [
      "8 bits and 32 bits",
      "16 bits and 64 bits",
      "32 bits and 128 bits",
      "64 bits and 256 bits"
    ],
    preserveOptionOrder: true,
    correctIndex: 2,
    wrongReasons: {
      "0": "Each octet of IPv4 is 8 bits, making 4 octets = 32 bits total.",
      "1": "16 bits is a TCP/UDP port number width, not IPv4.",
      "3": "IPv6 is 128 bits, not 256."
    },
    explanation: "Lecture 11, Slide 8: IPv4 (RFC 791) uses **32 bits** (4 bytes `0.0.0.0`–`255.255.255.255`); IPv6 uses **128 bits**.",
    revisionTip: "Review Module 10 (Internet Protocol) and Lecture 11, Slide 8."
  },
  {
    id: "M10-I-01",
    moduleId: 10,
    difficulty: "intermediate",
    type: "mcq",
    concept: "TCP vs UDP socket semantics",
    lectureRef: "Lecture 11, Slide 13–14",
    prompt: "Which statement accurately contrasts TCP sockets and UDP sockets?",
    options: [
      "TCP preserves message boundaries; UDP exposes an unstructured, reliable byte stream.",
      "TCP gives a reliable ordered byte stream; UDP sends unreliable discrete datagrams.",
      "UDP automatically retransmits dropped packets; TCP leaves recovery to the caller.",
      "Both TCP and UDP establish a persistent 3-way handshake before sending any bytes."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Reversed: TCP is a byte stream; UDP preserves datagram (message) boundaries.",
      "2": "Only TCP automatically retransmits lost/corrupted packets.",
      "3": "UDP is connectionless and does not perform a 3-way handshake."
    },
    explanation: "Lecture 11, Slides 13–14: TCP guarantees ordered, reliable delivery with **byte-stream** semantics (bytes are read, not whole messages); UDP has no delivery/order guarantees and reads one whole **datagram** at a time.",
    revisionTip: "Review Module 10 (TCP vs UDP Sockets) and Lecture 11, Slides 13–14."
  },
  {
    id: "M10-I-02",
    moduleId: 10,
    difficulty: "intermediate",
    type: "short",
    concept: "HTTP/1.1 raw telnet request",
    lectureRef: "Lecture 11, Slide 17",
    prompt: "When testing an HTTP/1.1 server manually via `telnet fmi.unibuc.ro 80`, which TWO lines (plus a trailing blank line) must you send to request `/`?",
    acceptedAnswers: [
      "GET / HTTP/1.1 and Host: fmi.unibuc.ro",
      "GET / HTTP/1.1 Host: fmi.unibuc.ro",
      "GET / HTTP/1.1"
    ],
    inputPlaceholder: "Line 1 and Line 2",
    modelAnswer: "GET / HTTP/1.1  followed by  Host: fmi.unibuc.ro  (plus blank line <cr/lf>)",
    explanation: "Lecture 11, Slide 17 shows: `GET / HTTP/1.1`, then `Host: <host>`, followed by an empty `<cr/lf>` line terminating the HTTP headers.",
    revisionTip: "Review Module 10 (HTTP Example) and Lecture 11, Slide 17."
  },
  {
    id: "M10-I-03",
    moduleId: 10,
    difficulty: "intermediate",
    type: "tf",
    concept: "POP vs IMAP and mbox vs maildir",
    lectureRef: "Lecture 11, Slide 18",
    prompt: "True or False: By default, POP copies messages locally and deletes them from the mail server, whereas IMAP manipulates messages directly on the server; additionally, `mbox` stores all messages in one file while `maildir` stores each message in a separate file.",
    correctBool: true,
    explanation: "True. Lecture 11, Slide 18 states every one of these distinctions accurately.",
    revisionTip: "Review Module 10 (POP vs IMAP) and Lecture 11, Slide 18."
  },
  {
    id: "M10-I-04",
    moduleId: 10,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Socket endpoint and 5-tuple",
    lectureRef: "Lecture 11, Slide 12",
    prompt: "In `<TCP, 192.168.1.6:4444, 193.226.51.6:80>`, what do `4444` and `80` identify?",
    options: [
      "`4444` is the server service port; `80` is the client process PID.",
      "`4444` is the client ephemeral port; `80` is the HTTP server port.",
      "Both numbers are 16-bit Ethernet MAC identifiers assigned by ARP.",
      "Both numbers are line offsets inside `/etc/hosts` and `/etc/inetd`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Port `80` is the HTTP server port; `4444` is the ephemeral client port.",
      "2": "MAC addresses are 48-bit Data Link identifiers, not TCP ports.",
      "3": "Ports come from `/etc/services` (server) and OS ephemeral allocation (client)."
    },
    explanation: "Lecture 11, Slide 12: an endpoint = `(IP address, port)`. The server port (`80`, listed in `/etc/services`) identifies the service; the client port (`4444`) identifies the client process.",
    revisionTip: "Review Module 10 (Sockets) and Lecture 11, Slide 12."
  },
  {
    id: "M10-A-01",
    moduleId: 10,
    difficulty: "advanced",
    type: "mcq",
    concept: "OSI Layer mapping of RPC & XDR",
    lectureRef: "Lecture 11, Slide 7; Lecture 9, Slide 23",
    prompt: "According to Lecture 11 Slide 7, which OSI layers do **RPC** and **XDR / ASN.1** belong to respectively?",
    options: [
      "Network (L3) and Data Link (L2)",
      "Transport (L4) and Application (L7)",
      "Physical (L1) and Transport (L4)",
      "Session (L5) and Presentation (L6)"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "L3 is IP and L2 is Ethernet/Token Ring/ATM/Wireless.",
      "1": "L4 is TCP/UDP/SCTP and L7 is DNS/SMTP/HTTP/FTP/SSH.",
      "2": "L1 is physical medium; L4 is transport."
    },
    explanation: "Lecture 11, Slide 7 explicitly classifies: Data Link (Ethernet, Token Ring, ATM, Wireless), Network (IP), Transport (TCP, UDP, SCTP), **Session (`RPC`)**, **Presentation (`XDR`, `ASN.1`, encryption, compression)**, Application (DNS, SMTP, HTTP, FTP, SSH).",
    revisionTip: "Review Module 10 (Protocol Examples) and Lecture 11, Slide 7."
  },
  {
    id: "M10-A-02",
    moduleId: 10,
    difficulty: "advanced",
    type: "short",
    concept: "SMTP spoofing & anti-spam protocols",
    lectureRef: "Lecture 11, Slide 19",
    prompt: "Name the three anti-email-spoofing DNS/cryptographic mechanisms listed in Lecture 11 Slide 19 to secure SMTP.",
    acceptedAnswers: ["SPF, DKIM, DMARC", "SPF,DKIM,DMARC", "SPF DKIM DMARC"],
    inputPlaceholder: "Three acronyms",
    modelAnswer: "SPF, DKIM, DMARC",
    explanation: "Lecture 11, Slide 19: because classic SMTP (RFC 821) lacked sender verification and authentication, anti-spam/anti-spoofing uses reverse DNS, user/password auth + encryption, IP blocklists, and **SPF** (Sender Policy Framework), **DKIM** (DomainKeys Identified Mail), and **DMARC**.",
    revisionTip: "Review Module 10 (SMTP & Anti-Spam) and Lecture 11, Slide 19."
  },
  {
    id: "M10-A-03",
    moduleId: 10,
    difficulty: "advanced",
    type: "mcq",
    concept: "IP vs TCP responsibilities & DNS architecture (Erratum E-16)",
    lectureRef: "Lecture 11, Slide 9–10",
    prompt: "Which statement accurately assigns routing vs reliability AND describes real DNS architecture?",
    options: [
      "`IP` routes packets; `TCP` handles ordering/retransmission; `DNS` is hierarchical.",
      "`TCP` routes around failed links; `IP` retransmits drops; `DNS` uses one root server.",
      "`IP` guarantees in-order delivery; `UDP` handles congestion; `DNS` runs inside `ARP`.",
      "`DNS` maps MAC addresses to `/etc/services` ports without caching or hierarchy."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Swaps TCP and IP responsibilities and misstates DNS as a single server (Erratum E-16).",
      "2": "IP is best-effort (no order guarantee); UDP has no congestion control; ARP resolves IP-to-MAC.",
      "3": "DNS maps hostnames (`fmi.unibuc.ro`) to IP addresses (`193.226.51.6`) via a distributed hierarchy."
    },
    explanation: "Lecture 11, Slide 9 distinguishes IP (packet routing over alternative paths) from TCP (segmentation, ordering, retransmission, congestion control). Slide 10 describes root name servers & name servers—technically a **distributed hierarchy** rather than a single central machine.",
    revisionTip: "Review Module 10 (TCP/IP & DNS) and Lecture 11, Slides 9–10."
  },
  {
    id: "M10-A-04",
    moduleId: 10,
    difficulty: "advanced",
    type: "tf",
    concept: "inetd/xinetd superserver multiplexing",
    lectureRef: "Lecture 11, Slide 15",
    prompt: "True or False: `inetd` / `xinetd` is an Internet superserver daemon that multiplexes several lightweight services (configured under `/etc/xinetd.d`), such as `daytime`, `echo`, and `time`.",
    correctBool: true,
    explanation: "True. Lecture 11, Slide 15 describes `inetd`/`xinetd` as a superserver multiplexing multiple services configured in `/etc/xinetd.d`.",
    revisionTip: "Review Module 10 (xinetd) and Lecture 11, Slide 15."
  }
];
