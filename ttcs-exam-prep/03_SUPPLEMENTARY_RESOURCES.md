# Phase 3 — Curated & Verified Supplementary Learning Resources

Only high-authority university courses, textbooks, official manuals, and interactive tools directly aligned with the **10 TTCS Modules** are included below. Prioritize **Essential** resources first when you have limited study time (Nov 30 – Dec 6, 2026).

---

## 1. Essential University Courses, Textbooks & References

| Resource & Direct Link | Modules Helped | Essential / Supplementary | Why It Is Worth Using |
| :--- | :--- | :--- | :--- |
| **MIT — *The Missing Semester of Your CS Education***<br>https://missing.csail.mit.edu/ | M2, M3, M5, M6, M9 | **Essential** | Concise lecture notes, video walkthroughs, and exercises on Shell Tools & Scripting, Data Wrangling (`sed`/`awk`), Debugging (`gdb`), and Build Systems (`make`). Directly clarifies Bash quoting, globbing vs regex, and pipelines. |
| **Silberschatz, Galvin, Gagne — *Operating System Concepts* Companion Site**<br>https://codex.cs.yale.edu/avi/os-book/ | M1, M4, M8, M9 | **Essential** | **Explicitly cited in Lecture 10 Slide 6** (and the source of diagrams in Course 1 & Lecture 4!). Provides slides, C source examples, and practice exercises on OS structure, processes, IPC, storage hierarchy, and linking/loading. |
| **Arpaci-Dusseau — *Operating Systems: Three Easy Pieces (OSTEP)***<br>https://www.ostep.org/ | M1, M4, M8 | **Essential** | Free, crystal-clear chapters on Process execution, File Systems & Inodes (*Files and Directories*), *Crash Consistency: FSCK and Journaling* (explains Lecture 9 Slides 17–19 rigorously!), and *Network File System (NFS)*. |
| **Cornell CS 2043 — *Unix Tools and Scripting***<br>https://www.cs.cornell.edu/courses/cs2043/ | M3, M5, M6 | **Essential** | **Explicitly cited in Lecture 5 Slide 3.** Matches your professor's exact approach to Bash scripting, `grep`/`find`, `sed`, and `awk` with worked exercises. |
| **Linux `man-pages` Project (`man7.org`)**<br>https://man7.org/linux/man-pages/ | M2–M10 | **Essential** | Authoritative reference for every system call (`kill(2)`, `lstat(2)`), file format (`fstab(5)`, `crontab(5)`, `proc(5)`), and signal (`signal(7)`). Resolves slide ambiguities immediately. |

---

## 2. Essential Interactive Simulators & Practice Tools

| Tool & Direct Link | Modules Helped | Essential / Supplementary | Why It Is Worth Using |
| :--- | :--- | :--- | :--- |
| **Explainshell**<br>https://explainshell.com/ | M2, M3, M5, M6 | **Essential** | Paste any dense pipeline or `find`/`cut`/`tr`/`chmod` command to see every flag mapped visually to its exact `man` page explanation. |
| **Crontab Guru**<br>https://crontab.guru/ | M7 | **Essential** | Interactive validator for 5-field `crontab` expressions—translates schedules to plain English and lists upcoming run times (great for testing the DOM-vs-DOW edge cases from Lecture 8). |
| **ShellCheck**<br>https://www.shellcheck.net/ | M5 | **Essential** | Paste any shell script from Lecture 5 or practice exercises to catch quoting bugs, `=` spacing errors, POSIX `sh` vs `bash` portability traps (`==` in `[ ]`), and `$(( ))` pitfalls. |
| **Regex101**<br>https://regex101.com/ | M3, M6 | **Essential** | Visualizes regex matches step-by-step with plain-English explanations—ideal for mastering `grep`, `sed` capture groups `\1`/`\2`, and `awk` pattern rules. |

---

## 3. Supplementary Official Manuals & Deep-Dive Texts

| Resource & Direct Link | Modules Helped | Essential / Supplementary | Why It Is Worth Using |
| :--- | :--- | :--- | :--- |
| **GNU Bash Reference Manual**<br>https://www.gnu.org/software/bash/manual/ | M3, M5 | Supplementary | Authoritative specification for Bash startup files, variable expansion, quoting, exit codes, and `[[ ]]` vs `[ ]`. |
| **GNU `sed` Manual**<br>https://www.gnu.org/software/sed/manual/ | M6 | Supplementary | Resolves BRE vs ERE syntax, address ranges (`1,3s`), and flags (`g`, `w`, occurrence number). |
| **GAWK: Effective AWK Programming**<br>https://www.gnu.org/software/gawk/manual/gawk.html | M6 | Supplementary | Complete reference for `BEGIN`/`END`, `FS`, `NF`, `NR`, built-in functions, and `getline` pipes. |
| **GNU `make` Manual**<br>https://www.gnu.org/software/make/manual/ | M9 | Supplementary | Authoritative reference for `Makefile` rules, automatic variables (`$@`, `$^`, `$<`), pattern/suffix rules, and timestamp dependency resolution. |
| **Debugging with GDB (Official Manual)**<br>https://sourceware.org/gdb/current/onlinedoc/gdb/ | M9 | Supplementary | Official guide to `break`, `watch`, `backtrace`, `next`, `step`, `print`, and inspecting C stack frames. |
| **systemd Documentation (`freedesktop.org`)**<br>https://www.freedesktop.org/wiki/Software/systemd/ | M7 | Supplementary | Official portal for `systemd.unit`, `systemd.service`, and `systemd.target`—clarifies `[Unit]` vs `[Install]` dependencies (Erratum E-16). |
| **Beej's Guide to Network Programming**<br>https://beej.us/guide/bgnet/ | M10 | Supplementary | The clearest university-level explanation of TCP byte-stream vs UDP datagram sockets, IPv4/IPv6 endpoints, and client-server communication. |
| **Stevens & Rago — *Advanced Programming in the UNIX Environment (APUE)***<br>http://www.apuebook.com/ | M2, M4, M7 | Supplementary | Industry-standard reference (source code & errata online) explaining real/effective/saved UID/GID, pipes/FIFOs, signals, and the 5-step daemonization recipe. |
| **IETF RFC Editor**<br>https://www.rfc-editor.org/retrieve/ | M10 | Supplementary | **Explicitly cited in Lecture 11 Slide 5.** Primary specifications for IPv4 (RFC 791), SMTP (RFC 821), DNS (RFC 1035), POP3 (RFC 1939), HTTP/1.1 (RFC 2616), and IMAP4 (RFC 3501). |
