window.TTCS_MODULES = [
  {
    id: 1,
    code: "M1",
    title: "OS Foundations & Booting",
    lectures: "Course 1, Lecture 2 (S3–S9)",
    priority: "Medium",
    summary: "Computer system components, DMA vs programmed I/O, OS services, BIOS/UEFI, MBR/GPT, GRUB, kernel init, runlevels 0–6, and getty/login flow.",
    checklist: [
      { id: "M1-C1", text: "Explain the 4 computer system components & system bus memory contention", category: "Architecture" },
      { id: "M1-C2", text: "Contrast programmed I/O vs DMA and interrupt-driven execution", category: "Architecture" },
      { id: "M1-C3", text: "Distinguish kernel, system programs, middleware, and applications", category: "OS Concepts" },
      { id: "M1-C4", text: "Trace BIOS/UEFI -> MBR/GPT -> GRUB (sector map vs FS driver) -> /boot/vmlinuz -> /sbin/init", category: "Booting" },
      { id: "M1-C5", text: "Recall all 7 runlevels (0–6) and runlevel / telinit commands", category: "Runlevels" },
      { id: "M1-C6", text: "Trace non-GUI login: init -> getty -> /bin/login -> /etc/passwd & /etc/shadow -> shell", category: "Login" }
    ]
  },
  {
    id: 2,
    code: "M2",
    title: "Users, Files, Permissions & I/O Redirection",
    lectures: "Lecture 2 (S10–S22), Lecture 3 (S12–S19), Lecture 4 (S3)",
    priority: "Very High",
    summary: "UID/GID, real vs effective vs saved IDs, 7 Unix file types, octal/symbolic chmod, bitwise umask, hard vs symbolic links, and FD redirection.",
    checklist: [
      { id: "M2-C1", text: "Explain UID, GID, supplementary GIDs, UID=0, /etc/passwd, /etc/group, id", category: "Identity" },
      { id: "M2-C2", text: "Contrast real, effective, and saved set-UID/GID (e.g., passwd & /etc/shadow)", category: "Identity" },
      { id: "M2-C3", text: "Identify all 7 file types (-, d, c, b, p, s, l) and use file(1)", category: "Files" },
      { id: "M2-C4", text: "Compute octal/symbolic chmod modes including SUID (4), SGID (2), sticky (1)", category: "Permissions" },
      { id: "M2-C5", text: "Compute default file (0666 & ~umask) and directory (0777 & ~umask) permissions", category: "Permissions" },
      { id: "M2-C6", text: "Compare hard links vs symbolic links, rm directory perms (w+x), and dereferencing", category: "Links" },
      { id: "M2-C7", text: "Redirect FDs 0, 1, 2 with <, >, >>, << marker, and 2>&1", category: "Redirection" }
    ]
  },
  {
    id: 3,
    code: "M3",
    title: "Shell Environment, Jobs, Regex & Search",
    lectures: "Lecture 3 (S3–S11), Lecture 4 (S4–S6)",
    priority: "High",
    summary: "Local vs environment variables, Bash startup files, pipelines & short-circuit lists, job control, shell globbing vs BRE/ERE, grep, and find.",
    checklist: [
      { id: "M3-C1", text: "Distinguish local shell variables from exported environment variables (export, env, envp[])", category: "Environment" },
      { id: "M3-C2", text: "Trace /etc/profile, ~/.bash_profile, ~/.bashrc, ~/.bash_logout, and source/.", category: "Environment" },
      { id: "M3-C3", text: "Use pipelines (|, |&) and command lists (;, &&, ||) with exit code $?", category: "Execution" },
      { id: "M3-C4", text: "Manage jobs (&, Ctrl-Z, jobs, fg, bg, kill %n) and history (!n, ^s1^s2, Ctrl-r)", category: "Jobs & History" },
      { id: "M3-C5", text: "Distinguish shell globbing (*, ?, [...]) from regex (BRE vs ERE)", category: "Patterns" },
      { id: "M3-C6", text: "Use grep (-r/-R, -i, -n, -w, -v) and find (-name, -iname, -type, -maxdepth, -exec)", category: "Search" }
    ]
  },
  {
    id: 4,
    code: "M4",
    title: "Processes, C Memory Layout, IPC & Signals",
    lectures: "Lecture 4 (S7–S18)",
    priority: "Very High",
    summary: "Process abstraction & PID, 6-region C memory layout, shared memory vs message passing, rendez-vous, pipes/FIFOs, and Unix signals.",
    checklist: [
      { id: "M4-C1", text: "Define a process and inspect processes with ps", category: "Processes" },
      { id: "M4-C2", text: "Map C variables & malloc to text, initialized data, BSS, heap, stack, argc/argv/env", category: "Memory" },
      { id: "M4-C3", text: "Compare shared memory vs message passing, direct vs mailbox naming, and rendez-vous", category: "IPC" },
      { id: "M4-C4", text: "Compare anonymous pipes (|) vs named pipes (mkfifo / mknod p)", category: "IPC" },
      { id: "M4-C5", text: "Explain signal sources, ignore/terminate/catch dispositions, and uncatchable SIGKILL/SIGSTOP", category: "Signals" },
      { id: "M4-C6", text: "Use kill -l, SIGTERM (15), SIGKILL (9), SIGINT (2, Ctrl-C), SIGTSTP (20, Ctrl-Z)", category: "Signals" }
    ]
  },
  {
    id: 5,
    code: "M5",
    title: "Shell Scripting & Automation",
    lectures: "Lecture 5 (S1–S41)",
    priority: "Very High",
    summary: "Shebangs, quoting rules, $(), $((expr)) side effects, special variables ($#, $*, $@, $?, $$, $!, shift), test/[ ], loops, case, functions, scope, recursion, source, read, sh -x.",
    checklist: [
      { id: "M5-C1", text: "Compare sh, csh, ksh, bash and write portable #! directives", category: "Basics" },
      { id: "M5-C2", text: "Apply assignment syntax (no spaces around =), quoting (' vs \" vs `), $(cmd), and $((expr))", category: "Expansions" },
      { id: "M5-C3", text: "Use $0, $1..${10}, $#, $*, $@, $?, $$, $!, and shift", category: "Variables" },
      { id: "M5-C4", text: "Write if/elif/else/fi and test/[ ] numeric, string, and file checks", category: "Conditionals" },
      { id: "M5-C5", text: "Write while, until, for-in, C-style for (( )), and case ... esac blocks", category: "Loops & Case" },
      { id: "M5-C6", text: "Trace functions, global variable scope, recursion, return vs exit, and source libraries", category: "Functions" },
      { id: "M5-C7", text: "Read stdin with read / $REPLY and debug scripts with sh -x", category: "I/O & Debug" }
    ]
  },
  {
    id: 6,
    code: "M6",
    title: "Text Processing Pipelines, sed & awk",
    lectures: "Lecture 6 (S1–S30)",
    priority: "Very High",
    summary: "Filters, cut, paste, split, join, bc (-l, scale, math funcs), tr (-c, -d, -s), sed (substitution, flags, delete, ranges, BRE backreferences), and awk.",
    checklist: [
      { id: "M6-C1", text: "Extract fields/chars/bytes with cut (-f, -c, -b, -d, -s, -n)", category: "Filters" },
      { id: "M6-C2", text: "Merge columns and serialize lines with paste (-d delimiter cycling, -s, -)", category: "Filters" },
      { id: "M6-C3", text: "Use split (-l, -b, -a, prefix) and sorted-key join (-1, -2, -a)", category: "Filters" },
      { id: "M6-C4", text: "Evaluate floating-point and trigonometric expressions in bc -l with scale", category: "Math" },
      { id: "M6-C5", text: "Transform/delete/squeeze characters with tr (-c/-C, -d, -s, [:print:])", category: "Characters" },
      { id: "M6-C6", text: "Trace sed s/// flags (g, N, wfile), /pat/d, line ranges, and BRE \\( \\) \\1 \\2", category: "sed" },
      { id: "M6-C7", text: "Write awk scripts using BEGIN, pattern {action}, END, FS, NF, NR, FILENAME, getline", category: "awk" }
    ]
  },
  {
    id: 7,
    code: "M7",
    title: "System Services, Daemons, Logging & Time",
    lectures: "Lecture 7 (S1–S18), Lecture 8 (S1–S21)",
    priority: "High",
    summary: "SysV rc*.d & init.d, Upstart events & initctl, systemd 12 unit types/targets/systemctl, 5-step daemonization, syslogd, cron/anacron/at, hwclock/date/time.",
    checklist: [
      { id: "M7-C1", text: "Contrast SysV (inittab, rc*.d S/K, LSB headers, service), Upstart (initctl), and systemd (systemctl)", category: "Init Systems" },
      { id: "M7-C2", text: "Read and write systemd unit files ([Unit], [Service], [Install]) and targets", category: "systemd" },
      { id: "M7-C3", text: "Explain the 5 steps to daemonize a process (including chdir / and /dev/null)", category: "Daemons" },
      { id: "M7-C4", text: "Use syslogd/rsyslogd (UDP 514, SIGHUP, level 0–7, facility, logger, tail -f)", category: "Logging" },
      { id: "M7-C5", text: "Write crontab schedules (5 fields, DOM-OR-DOW rule, % stdin, env rules, allow/deny)", category: "Scheduling" },
      { id: "M7-C6", text: "Contrast cron, anacron (/etc/anacrontab), and at/atq/atrm", category: "Scheduling" },
      { id: "M7-C7", text: "Manage hwclock (--hctosys, --systohc, --adjust), date +fmt, and time (real/user/sys)", category: "Time" }
    ]
  },
  {
    id: 8,
    code: "M8",
    title: "Data Storage, Block Devices & File Systems",
    lectures: "Lecture 9 (S1–S26)",
    priority: "High",
    summary: "HDD geometry, storage hierarchy, DMA, /dev major/minor, mknod, mkfs, swap, parted/blkid/lsblk/df/du/free, inodes, VFS, fstab, fsck, journaling, tmpfs, loop FS, NFS, procfs, sysfs.",
    checklist: [
      { id: "M8-C1", text: "Describe HDD geometry (platters, tracks, sectors, cylinders) and storage hierarchy", category: "Hardware" },
      { id: "M8-C2", text: "Explain /dev block devices, major/minor numbers, mknod, mkfs, and swap (mkswap/swapon)", category: "Block Devices" },
      { id: "M8-C3", text: "Interpret parted, blkid, lsblk -f, df -h, du -sh, and free -h", category: "Disk Tools" },
      { id: "M8-C4", text: "Explain inodes, VFS, mount/umount, and all 6 /etc/fstab fields (including fs_passno)", category: "Mounting" },
      { id: "M8-C5", text: "Trace crash inconsistency (fsck, lost+found) and journaling FS metadata recovery", category: "Reliability" },
      { id: "M8-C6", text: "Configure tmpfs and loop device FS/swap (dd byte math + losetup)", category: "Special FSs" },
      { id: "M8-C7", text: "Explain NFS (RPC, XDR/ASN.1), procfs (/proc/[pid] & system files), and sysfs (/sys)", category: "NFS & Pseudo-FS" }
    ]
  },
  {
    id: 9,
    code: "M9",
    title: "Compiling, Linking, Libraries, gdb & Makefile",
    lectures: "Lecture 10 (S1–S22), Course 1 (S15)",
    priority: "Very High",
    summary: "Static vs dynamic executables, load-time vs run-time linking, gcc flags, ar/nm/objdump, -fPIC -shared, ldconfig/LD_LIBRARY_PATH/ldd, gdb commands, Makefile DAG & variables.",
    checklist: [
      { id: "M9-C1", text: "Trace source -> object (.o) -> linker -> static/dynamic executable (load-time vs run-time)", category: "Build Pipeline" },
      { id: "M9-C2", text: "Use gcc/cc flags: -c, -o, -lname, -Ldir, -Wall, -g, -O0, -O2", category: "Compiler" },
      { id: "M9-C3", text: "Build & inspect static libraries (ar -r/-t, nm, objdump -p) and shared libs (-fPIC -shared, ldd, LD_LIBRARY_PATH)", category: "Libraries" },
      { id: "M9-C4", text: "Debug with gdb (breakpoint, watchpoint, backtrace, break, run, next, continue, print, quit)", category: "Debugging" },
      { id: "M9-C5", text: "Write & trace Makefiles (TAB rule, first target/all, $@, $^, $<, .c.o:, $(VAR:old=new))", category: "Make" }
    ]
  },
  {
    id: 10,
    code: "M10",
    title: "Computer Networking, Sockets & Protocols",
    lectures: "Lecture 11 (S1–S19)",
    priority: "Medium-High",
    summary: "Pipe vs TCP/IP socket, RFCs, OSI (7) vs DoD (4) layers, IPv4/IPv6, TCP vs IP, DNS, TCP byte-stream vs UDP datagrams, xinetd, HTTP/HTTPS, POP vs IMAP, SMTP & anti-spam.",
    checklist: [
      { id: "M10-C1", text: "Compare local pipes vs networked sockets and explain RFCs (IETF/ISOC)", category: "Concepts" },
      { id: "M10-C2", text: "Map the 7 OSI layers to the 4 DoD/Internet layers and classify protocols per layer", category: "Models" },
      { id: "M10-C3", text: "Explain IPv4 (32-bit, private vs public), IPv6 (128-bit), TCP vs IP, and DNS tools", category: "Core Protocols" },
      { id: "M10-C4", text: "Contrast TCP byte-stream sockets vs UDP datagram sockets and 5-tuple endpoints", category: "Sockets" },
      { id: "M10-C5", text: "Explain inetd/xinetd, HTTP/HTTPS (80/443, GET), POP vs IMAP (mbox/maildir), and SMTP/SPF/DKIM/DMARC", category: "App Protocols" }
    ]
  },
  {
    id: 11,
    code: "M11",
    isBonus: true,
    title: "Version Control with Git & Collaboration",
    lectures: "Bonus / Likely Exam (FMI Labs & Lectures 12+)",
    priority: "Bonus — High Lab/Exam Likelihood",
    summary: "Git 3 areas (working tree, staging index, repository), init/clone/add/commit/status/diff/log, .gitignore, branching, merging, conflict resolution, and remotes (fetch/pull/push).",
    checklist: [
      { id: "M11-C1", text: "Explain Git's 3 areas (Working Directory, Staging Area/Index, Repository) and SHA-1/commit snapshots", category: "Architecture" },
      { id: "M11-C2", text: "Use git init, clone, status, add, commit, diff, log, and .gitignore", category: "Workflow" },
      { id: "M11-C3", text: "Create and switch branches (git branch, switch/checkout) and explain HEAD", category: "Branching" },
      { id: "M11-C4", text: "Contrast fast-forward vs 3-way merge and resolve conflict markers (<<<<<<< ======= >>>>>>>)", category: "Merging" },
      { id: "M11-C5", text: "Contrast git fetch vs git pull and push commits to remotes (origin)", category: "Remotes" }
    ]
  },
  {
    id: 12,
    code: "M12",
    isBonus: true,
    title: "SSH, Archives (tar/gzip), Packages & LaTeX",
    lectures: "Bonus / Likely Exam (FMI Labs & Lectures 12+)",
    priority: "Bonus — Likely Exam Topics",
    summary: "SSH public-key auth (ssh-keygen, authorized_keys, scp/sftp), tar/gzip/zip archiving & compression, Debian apt/dpkg package management, vim/tmux basics, and LaTeX document essentials.",
    checklist: [
      { id: "M12-C1", text: "Explain SSH port 22, public vs private keys (ssh-keygen), ~/.ssh/authorized_keys, scp, and sftp", category: "SSH" },
      { id: "M12-C2", text: "Distinguish archiving (tar) from compression (gzip/bzip2) and use tar -czvf / -xzvf / -tf", category: "Archives" },
      { id: "M12-C3", text: "Contrast apt update vs apt upgrade, apt install, and dpkg -i / -l", category: "Packages" },
      { id: "M12-C4", text: "Navigate vim modes (Normal, Insert, Command) and terminal multiplexers (tmux)", category: "Productivity" },
      { id: "M12-C5", text: "Write basic LaTeX structure (\\documentclass, \\begin{document}, math $...$, \\includegraphics, BibTeX)", category: "LaTeX" }
    ]
  }
];

window.TTCS_ERRATA = [
  {
    id: "E-01",
    moduleId: 9,
    lectureRef: "Course 1, Slide 15",
    slideClaim: "Install the kernel modules into vmlinuz using 'make modules'.",
    actualBehavior: "`make modules` compiles kernel modules; `make modules_install` installs them into `/lib/modules/<version>/`, not inside `vmlinuz`.",
    examAdvice: "Know that `make modules_install` is the actual install target and modules live under `/lib/modules/`."
  },
  {
    id: "E-02",
    moduleId: 2,
    lectureRef: "Lecture 2, Slide 15 vs Lecture 9, Slide 11",
    slideClaim: "L2 S15 states directory entries contain the (UID, GID) owner pair; L9 S11 states file owner & metadata are part of the inode.",
    actualBehavior: "L9 S11 is correct: Unix directory entries store `(filename, inode_number)`, while owner UID/GID, permissions, and size reside in the inode.",
    examAdvice: "If asked where ownership/permissions are stored, answer: in the inode."
  },
  {
    id: "E-03",
    moduleId: 3,
    lectureRef: "Lecture 3, Slide 11",
    slideClaim: "Lists `pwd` and `echo` purely as External commands.",
    actualBehavior: "Although `/bin/pwd` and `/bin/echo` exist as external binaries, in `bash`/`sh` both are also shell built-ins that take precedence unless invoked by path.",
    examAdvice: "Remember `echo` builtin behavior differs across shells (`echo -e` in bash vs `echo` in POSIX/dash)."
  },
  {
    id: "E-04",
    moduleId: 4,
    lectureRef: "Lecture 3, Slide 12 vs Lecture 4, Slide 14",
    slideClaim: "L3 S12 describes FIFOs (named pipes) as 'bidirectional, unlike |'.",
    actualBehavior: "Standard POSIX FIFO usage is unidirectional (one writer, one reader, as shown in L4 S14). Opening one FIFO read-write causes a process to read its own writes; two-way IPC uses two FIFOs or sockets.",
    examAdvice: "Describe FIFOs as unidirectional byte-stream files between unrelated processes (use two FIFOs for bidirectional IPC)."
  },
  {
    id: "E-05",
    moduleId: 3,
    lectureRef: "Lecture 4, Slide 4 & Lecture 5, Slide 32",
    slideClaim: "L4 S4 titles regex operators (^, $, *, +, ?) as 'Wildcards interpreted by the shell'; L5 S32 equates `case` patterns with `grep(1)` wildcards.",
    actualBehavior: "Shell globbing (`ls *.c`, `case`) uses `*` for any string and `?` for one char. Regular expressions (`grep`, `sed`, `awk`) apply `*`, `+`, `?` to the preceding atom; default `grep`/`sed` use BRE (`\\+`, `\\?`, `\\(\\)`), whereas `grep -E`/`awk` use ERE.",
    examAdvice: "Never confuse shell globs (`*.c`) with regex (`.*\\.c$`) on exams."
  },
  {
    id: "E-06",
    moduleId: 5,
    lectureRef: "Lecture 5, Slides 5, 7, 17",
    slideClaim: "S5 warns `x=1 (no spaces!)`, yet S7 writes `$ V = 2` and S17 writes `sum = $1`.",
    actualBehavior: "Spaces around `=` are syntax errors in `sh`/`bash` variable assignments (the shell executes `V` or `sum` as a command).",
    examAdvice: "Always write `V=2` and `sum=$1` with zero spaces around `=`."
  },
  {
    id: "E-07",
    moduleId: 5,
    lectureRef: "Lecture 5, Slide 16",
    slideClaim: "Says braces are needed if argument number has 'more than two digits', and defines `$!` as 'ID of the last process suspended from execution'.",
    actualBehavior: "Braces are required for **more than one digit** (`${10}`, `${11}`, ...). `$!` is the PID of the last **background** process (`&`), not a suspended (`Ctrl-Z`) job.",
    examAdvice: "Use `${10}` for 2+ digits and remember `$!` = last background PID."
  },
  {
    id: "E-08",
    moduleId: 5,
    lectureRef: "Lecture 5, Slide 24",
    slideClaim: "Lists `[ str1 == str2 ]` in a `#!/bin/sh` context.",
    actualBehavior: "Inside `[ ... ]`, `=` is standard POSIX; `==` is a bash extension that fails under strict `/bin/sh` (`dash`).",
    examAdvice: "Prefer `[ \"$a\" = \"$b\" ]` for portable `#!/bin/sh` scripts."
  },
  {
    id: "E-09",
    moduleId: 6,
    lectureRef: "Lecture 6, Slide 13",
    slideClaim: "`join age.txt income.txt` is shown on unsorted files (`Paul`, `Alex`, `Ann`).",
    actualBehavior: "POSIX/GNU `join(1)` requires both files to be sorted on the join key; unsorted inputs can miss matches (`Ann`).",
    examAdvice: "Always `sort` files by the join field before `join`."
  },
  {
    id: "E-10",
    moduleId: 6,
    lectureRef: "Lecture 6, Slide 23",
    slideClaim: "Says `\\(` and `\\)` inside single quotes are escaped 'so that they are not interpreted by the shell'.",
    actualBehavior: "Single quotes already stop all shell interpretation; the backslashes are required by **BRE syntax** in `sed` to create capture groups.",
    examAdvice: "In `sed` (BRE), use `\\( \\)`; in `sed -E` (ERE), use `( )`."
  },
  {
    id: "E-11",
    moduleId: 6,
    lectureRef: "Lecture 6, Slide 30",
    slideClaim: "`cmd = \"basename\" $7;` in `awk`.",
    actualBehavior: "Missing space after `basename` concatenates into `\"basename/bin/ksh\"`; it must be `\"basename \" $7`.",
    examAdvice: "Watch string concatenation spacing in `awk` expressions."
  },
  {
    id: "E-12",
    moduleId: 7,
    lectureRef: "Lecture 7, Slides 9, 11, 14, 15, 16",
    slideClaim: "Typos `service -status-all`, `/etc/system/system`, `default-target`; claims `[Install]` expresses dependencies.",
    actualBehavior: "Correct forms: `service --status-all`, `/etc/systemd/system`, `default.target`. Runtime ordering/dependencies (`After=`, `Requires=`, `Wants=`) go in **`[Unit]`**; `[Install]` defines enable-time symlinks (`WantedBy=`, `Alias=`).",
    examAdvice: "Place `After=`/`Requires=` in `[Unit]` and `WantedBy=` in `[Install]`."
  },
  {
    id: "E-13",
    moduleId: 7,
    lectureRef: "Lecture 8, Slides 9, 13, 15, 16",
    slideClaim: "Typo `/etc/crond.daily`; claims env dereferencing doesn't work (yet uses `$HOME` in S15); claims `anacron` job id must match a command arg.",
    actualBehavior: "Correct dir: `/etc/cron.daily`. Env dereferencing fails in crontab **assignment lines**, NOT in the command field (run by `$SHELL`). Also note S15's `test $(date +\\%u) -eq 6` workaround is needed because cron **ORs** `dom` and `dow` when both are non-`*`.",
    examAdvice: "Know the cron DOM-OR-DOW rule and `\\`-escape `%` inside crontab commands."
  },
  {
    id: "E-14",
    moduleId: 8,
    lectureRef: "Lecture 9, Slides 15, 17–19, 22",
    slideClaim: "Typo `fs_req` and `umount/dev/loop0`; calls `ext4`/`xfs` 'log-structured/journaling FS'.",
    actualBehavior: "fstab field 5 is `fs_freq`. `ext4`/`xfs` are **journaling** filesystems (journal + in-place updates), distinct from true **log-structured** filesystems (append-only log for all writes).",
    examAdvice: "Use `fs_freq` and clearly distinguish journaling FS from true LFS."
  },
  {
    id: "E-15",
    moduleId: 9,
    lectureRef: "Lecture 10, Slides 10, 13, 14, 19, 22",
    slideClaim: "Links `ldconfig` to compile-time search and `rpath`; claims `-O2` is default; implies `all` always runs by default; splits `CFLAGS` across 2 lines.",
    actualBehavior: "`ldconfig` manages the **runtime** loader cache (`/etc/ld.so.cache`), distinct from `-L` (link-time) and `rpath`. **`-O0` is the default** in `gcc`/`clang`. `make` always runs the **first** target by default (`all` only if placed first).",
    examAdvice: "Default `gcc` optimization is `-O0`; default `make` target is the first target in the Makefile."
  },
  {
    id: "E-16",
    moduleId: 10,
    lectureRef: "Lecture 11, Slides 7, 9, 10, 19",
    slideClaim: "Omits OSI Layer 1 on S7; expands TCP as 'Transport Control Protocol'; calls DNS 'centralized'; expands SMTP as 'Simple Message Transfer Protocol'.",
    actualBehavior: "TCP = **Transmission** Control Protocol; SMTP = **Simple Mail Transfer Protocol**; DNS is **distributed and hierarchical** (not one central database).",
    examAdvice: "Use exact standard expansions and describe DNS as distributed & hierarchical."
  }
];
