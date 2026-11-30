# Phase 5 — Adjustable 7-Day Exam Preparation Schedule (Nov 30 – Dec 6, 2026)

- **Examination Date:** Monday, December 7, 2026
- **Current Date:** Monday, November 30, 2026 (7 preparation days: Nov 30 – Dec 6)
- **Core Rule:** Spend **~35% of your time** on active reading/worked derivations in [`02_CURRICULUM_AND_STUDY_GUIDE.md`](file:///e:/antigravity%20projects/ttcs-exam-prep/02_CURRICULUM_AND_STUDY_GUIDE.md) and **~65% of your time** on active retrieval, calculations, tracing, and mock exams in the [Interactive Testing App](file:///e:/antigravity%20projects/ttcs-exam-prep/app/index.html) or our interactive tutoring sessions.

---

## Choose Your Daily Time Track

| Track | Daily Budget | Best For | How to Adjust Each Day |
| :--- | :---: | :--- | :--- |
| **Track A — Light** | **3 hours/day** | Heavy concurrent coursework or late start | Keep **all** retrieval drills & Mock Exams 2–3; trim external reading to **Essential** summaries only and cut Fundamental flashcards once mastered. |
| **Track B — Standard (Recommended)** | **5 hours/day** | Balanced mastery + top grade target | Follow every block below as written. |
| **Track C — Intensive** | **7 hours/day** | Maximum depth, extra lab-style coding & full external readings | Add the **Intensive Extension** blocks (writing & running scripts in Bash/ShellCheck, `sed`/`awk`, `Makefile`, `gdb`). |

> [!IMPORTANT]
> **Never skip these even on Track A (Light):**
> 1. Daily 20–30 min **Spaced-Repetition / Due Queue** review in the Testing App.
> 2. Bitwise `umask` (`0666 & ~umask`), `chmod`, C memory layout, Shell quoting/scope/`$((x++))`, `sed`/`awk` traces, `crontab` `%` + DOM-OR-DOW, `/etc/fstab`, `dd` size math, and `Makefile` `$@`/`$^`/`$<`.
> 3. **Mock Exam 2** (Dec 5) and **Mock Exam 3** (Dec 6) + full error autopsy.

---

## Day-by-Day Schedule (Weighted by Exam Importance & Difficulty)

### Day 1 — Monday, Nov 30: Foundations, Identity, Permissions & Redirection (M1 + M2)
*Time allocation: M1 (25%) — M2 (75%, Very High priority).*
- **Block 1 (30m | Baseline):** Run a quick 10-question diagnostic across M1–M10 (or in Phase 6 tutoring) to establish baseline accuracy.
- **Block 2 (60m | M1):** Study Module 1 (OS structure, DMA vs PIO, BIOS/UEFI, MBR/GPT, GRUB sector map vs FS driver, runlevels `0`–`6`, `getty`/`login`). Answer all 12 M1 questions in the Testing App.
- **Block 3 (120m | M2):** Study Module 2 deeply: `UID`/`GID`, `set-UID`, 7 file types, octal `chmod`, bitwise **`umask`** (`0666 & ~mask` vs `0777 & ~mask` — practice `022`, `027`, `037`, `0111`), hard vs symlinks, `rm` dir perms (`w+x`), FD redirection (`<`, `>`, `>>`, `<<`, `2>&1`).
- **Block 4 (60m | Retrieval & Checklist):** Complete all 12 M2 questions (`Fundamental` → `Advanced`), check off M1–M2 items in the Syllabus Checklist, and review Erratum `E-02`.
- *Standard: 4.5h | Light (3h): shorten M1 reading to 30m, M2 reading to 75m | Intensive (+2h): test `chmod`, `umask`, `ln`, `ln -s`, and `2>&1` live in a Linux/WSL terminal or Explainshell.*

### Day 2 — Tuesday, Dec 1: Shell Environment, Search, Processes, IPC & Signals (M3 + M4)
*Time allocation: Spaced Review (15%) — M3 (40%) — M4 (45%, Very High priority).*
- **Block 1 (25m | Spaced Review):** Clear `Due for Review` queue (M1–M2) in Testing App.
- **Block 2 (100m | M3):** Study Module 3: local vs `export` env vars, `.bash_profile` vs `.bashrc`, `|` vs `|&`, `;`/`&&`/`||`, job control (`&`, `Ctrl-Z`, `fg`/`bg`, `kill %n`), **Globbing vs BRE/ERE** (`E-05`), `grep` flags, `find -exec {} \;`. Complete M3 drills (12 questions).
- **Block 3 (120m | M4):** Study Module 4: Process/PID, **6-region C memory layout** (text, init data, BSS, heap, stack, `argc`/`argv`/env), Shared Memory vs Message Passing (direct/indirect, **rendez-vous**), anonymous pipes vs FIFOs (`E-04`), Signals (`SIGKILL -9`, `SIGSTOP`, `SIGTERM -15`, `SIGINT -2`, `SIGTSTP -20`, `SIGCHLD`, `SIGFPE`, `SIGSEGV`). Complete M4 drills (12 questions).
- **Block 4 (45m | Interleaved Quiz):** Run a 15-question interleaved drill across **M1–M4** (`Intermediate` + `Advanced`).
- *Standard: 4.8h | Light (3h): focus on Glob vs Regex, C memory layout, and Signals | Intensive (+2h): read OSTEP "Mechanism: Limited Direct Execution" & test `grep`/`find` patterns on Regex101.*

### Day 3 — Wednesday, Dec 2: Mastering Shell Scripting (M5 — Single-Module Deep Dive)
*Time allocation: Spaced Review (15%) — M5 (85%, Very High exam weight & 41 slides).*
- **Block 1 (30m | Spaced Review):** Clear `Due for Review` queue + missed M1–M4 concepts.
- **Block 2 (120m | M5 Theory & Traps):** Study Module 5: `#!` & portability (`sh` vs `bash`), no-space `=`, quoting (`'` vs `"` vs `` ` ``), `$((x++))` vs `$((++x))`, `$0`..`${10}`, `$#`, `$*` vs `$@`, `$?`, `$$`, `$!`, `shift`, `[ ]` numeric/string/file tests (`E-06`, `E-07`, `E-08`), `while`/`until`/`for`/`case`.
- **Block 3 (90m | Functions & Tracing):** Trace `add_host`, `scope.sh` (global scope!), `factorial.sh` (recursion), `renamelib.sh` (`source` without `#!`), `read`/`$REPLY`, `sh -x`.
- **Block 4 (60m | M5 Drills):** Complete all 12 M5 questions + inspect 3 scripts in [ShellCheck](https://www.shellcheck.net/).
- *Standard: 5.0h | Light (3h): prioritize quoting, `$(( ))`, special vars, `[ ]`, and scope | Intensive (+2h): complete MIT Missing Semester Shell Scripting exercises.*

### Day 4 — Thursday, Dec 3: Text Pipelines (`sed`, `awk`, Filters) + Mock Exam 1 (M6 + M1–M6)
*Time allocation: Spaced Review (10%) — M6 (65%, Very High priority) — Mock Exam 1 (25%).*
- **Block 1 (25m | Spaced Review):** Clear `Due for Review` queue (especially M5 missed items).
- **Block 2 (135m | M6 Deep Study):** Study Module 6: `cut` (`-f`, `-c`, `-b`, `-d`, `-s`), `paste` (`-s`, `-d` cycling), `split`, `join` (sorted-input rule `E-09` & `-a`), `bc -l` (`scale`, `4*a(1)`), `tr` (`-c`, `-d`, `-s`), `sed` (`s///` flags `g`/`2`/`wfile`, `/pat/d`, ranges `1,3s`, BRE `\( \)` `\1 \2` `E-10`), `awk` (`BEGIN`, `END`, `$0..$NF`, `FS`, `NF`, `NR`, `getline` `E-11`).
- **Block 3 (60m | M6 Drills):** Complete all 12 M6 questions + test 3 regexes in [Regex101](https://regex101.com/).
- **Block 4 (65m | Mock Exam 1):** Take **Mock Exam 1 (Modules 1–6, 24 questions, 45 min timed)** in the Testing App, then spend 20 min reviewing every missed concept.
- *Standard: 4.8h | Light (3h): condense filter reading and run Mock 1 untimed or 35m | Intensive (+2h): trace MIT Missing Semester Data Wrangling (`sed`/`awk`) exercises.*

### Day 5 — Friday, Dec 4: Services, Daemons, Logging, Scheduling & Storage/FS (M7 + M8)
*Time allocation: Mock 1 Repair (15%) — M7 (40%) — M8 (45%).*
- **Block 1 (40m | Mock 1 Autopsy):** Run an Adaptive Weakness Drill targeting M1–M6 concepts missed in Mock 1.
- **Block 2 (115m | M7):** Study Module 7: SysV (`inittab`, `rc*.d` `S`/`K`, LSB headers, `service`), Upstart (`initctl`), `systemd` (12 unit types, targets, `[Unit]` vs `[Install]` `E-12`, `systemctl`), 5-step daemonization, `syslogd` (UDP 514, `SIGHUP`, `0..7`, `LOG_NOTICE`, `logger`), `cron`/`crontab` (`%` stdin, DOM-OR-DOW rule `E-13`), `anacron`, `at`, `hwclock`, `date`, `time` (`real`/`user`/`sys`). Complete M7 drills (12 questions) & test expressions in [Crontab Guru](https://crontab.guru/).
- **Block 3 (125m | M8):** Study Module 8: HDD geometry, storage hierarchy, DMA, `/dev` major/minor (`mknod`), `mkfs`/`mkswap`/`swapon`, `parted`/`blkid`/`lsblk`/`df`/`du`/`free`, inodes, VFS, `/etc/fstab` (6 fields + `fs_passno`), `fsck`/`lost+found` vs journaling FS (`E-14`), `tmpfs`, loop devices + `dd` size math, NFS (RPC/XDR/ASN.1), `/proc` & `/sys`. Complete M8 drills (12 questions).
- *Standard: 4.7h | Light (3h): focus on `systemd` units, `crontab`, `fstab`, `dd` math, `df` vs `du`, journaling | Intensive (+2h): read OSTEP "Crash Consistency: FSCK and Journaling".*

### Day 6 — Saturday, Dec 5: Compiling, Libraries, `gdb`, `Make`, Networking + Mock Exam 2 (M9 + M10 + Full)
*Time allocation: Spaced Review (10%) — M9 (35%) — M10 (25%) — Mock Exam 2 (30%).*
- **Block 1 (25m | Spaced Review):** Clear `Due for Review` queue (M7–M8).
- **Block 2 (105m | M9):** Study Module 9: static vs dynamic (load-time vs run-time), `gcc` flags (`-c`, `-o`, `-l` no space, `-L`, `-Wall`, `-g`, `-O0` default `E-15`), static libs (`ar`, `nm`, `objdump`), shared libs (`-fPIC -shared`, `ldconfig`, `LD_LIBRARY_PATH`, `ldd`), `gdb`, `Makefile` (TAB rule, first target, `$@`, `$^`, `$<`, `.c.o:`, `$(VAR:old=new)`). Complete M9 drills (12 questions).
- **Block 3 (75m | M10):** Study Module 10: pipe vs socket, RFCs, OSI 7 vs DoD 4 layers, IPv4/IPv6, TCP vs IP, DNS, TCP byte-stream vs UDP datagrams, `xinetd`, HTTP/HTTPS (`80`/`443`), POP vs IMAP (`mbox`/`maildir`), SMTP (`25`) & SPF/DKIM/DMARC (`E-16`). Complete M10 drills (12 questions).
- **Block 4 (95m | Mock Exam 2):** Take **Mock Exam 2 (Full Syllabus M1–M10, 35 questions, 75 min timed)** + record every failed concept.
- *Standard: 5.0h | Light (3h): condense M10 review to 45m, run Mock 2 in full | Intensive (+2h): write & debug a 2-file C project with a `Makefile`, static/shared library, and `gdb`.*

### Day 7 — Sunday, Dec 6: Consolidation, Errata Mastery & Mock Exam 3 (NO Heavy New Material)
*Rule: Zero large new topics today—only consolidation, active recall, error repair, and exam simulation.*
- **Block 1 (60m | Morning Autopsy & Errata):** Review every mistake from Mock Exam 2, then open the **Errata & Traps** tab and drill all 16 items (`E-01`..`E-16`) so zero slide quirks catch you off guard.
- **Block 2 (45m | Blank-Page Active Recall):** On a blank sheet of paper, write from memory:
  1. `umask` formula (`0666 & ~mask`, `0777 & ~mask`) & 7 file types
  2. 6-region C memory layout (low → high)
  3. Special shell vars (`$0`, `$#`, `$*`, `$@`, `$?`, `$$`, `$!`) & `[ ]` operators
  4. `sed` BRE capture syntax & `awk` built-ins (`FS`, `NF`, `NR`)
  5. `/etc/fstab` 6 fields & `crontab` 5 fields + `%` rule
  6. `Makefile` `$@`, `$^`, `$<` & `gcc -fPIC -shared` / `LD_LIBRARY_PATH`
  7. OSI 7 ↔ DoD 4 mapping + ports (`25`, `80`, `110`, `143`, `443`, `514`, `993`, `995`)
- **Block 3 (110m | Mock Exam 3):** Take **Mock Exam 3 (Advanced & Unfamiliar Scenarios, 35 questions, 90 min timed)**, then review every missed solution carefully.
- **Block 4 (45m | Final Adaptive Drill & Rest):** Clear any remaining `Due for Review` items and verify your **Syllabus Checklist** is at ~100%. **Stop studying early in the evening and get a full night's sleep before Dec 7.**
