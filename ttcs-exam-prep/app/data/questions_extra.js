window.TTCS_QUESTIONS_EXTRA = [
  // ======================== MODULE 1 (4 questions: M1-L1 .. M1-L4) ========================
  {
    id: "EX-M1-01",
    moduleId: 1,
    lessonId: "M1-L1",
    conceptIds: ["interrupt", "dma", "kernel"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "Hardware interrupts vs. polling",
    lectureRef: "Course 1, Slides 5–6; Lecture 2, Slide 6",
    prompt: "When a disk controller finishes transferring a 4 KiB block via **DMA** into RAM, how does it notify the CPU that the data is ready without the CPU wasting cycles polling in a loop?",
    options: [
      "It sets a flag inside a dedicated DMA memory-mapped register that user space polls via `sysctl`.",
      "It issues a software `trap` instruction that spawns a new kernel thread to wake the process.",
      "It asserts a hardware **interrupt (IRQ)** line so the CPU runs the kernel's Interrupt Service Routine.",
      "It triggers a Non-Maskable Reset so the CPU flushes its pipeline and restarts from the BIOS."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`sysctl` reads kernel parameters; the CPU does not require user-space polling after DMA.",
      "1": "Software `trap` instructions are executed synchronously by the CPU, not asserted by disk controllers.",
      "3": "A reset would reboot the machine and wipe RAM; devices signal completion via IRQ lines."
    },
    explanation: "Course 1 Slide 6: DMA transfers data directly between the device controller and memory, then the controller raises a **hardware interrupt** so the interrupt-driven kernel can wake the waiting process.",
    revisionTip: "Review Module 1 Lesson 1 (DMA & Hardware Interrupts) and the animated CPU/Bus/DMA Lab."
  },
  {
    id: "EX-M1-02",
    moduleId: 1,
    lessonId: "M1-L2",
    conceptIds: ["mbr", "gpt", "uefi", "bios"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "MBR vs. GPT architecture & limits",
    lectureRef: "Lecture 2, Slides 3–4",
    prompt: "Why do modern UEFI computers replace **MBR** (sector 0) with **GPT (GUID Partition Table)**?",
    options: [
      "GPT embeds the entire Linux kernel and initramfs directly inside the 446-byte bootstrap region of LBA sector 0.",
      "GPT removes MBR's 2 TiB and 4-partition limits via 64-bit LBAs, 128 partitions, CRC32, and a backup.",
      "MBR supports only legacy `ext2`/`ext4` Linux filesystems, whereas GPT adds native support for NTFS and FAT32.",
      "GPT eliminates the need for an EFI System Partition or bootloader by letting UEFI execute `/sbin/init` directly."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "446-byte bootstrap code is MBR's layout; GPT boots `.efi` files from a FAT32 EFI System Partition (ESP).",
      "2": "Partition tables describe partition bounds, not a restriction to `ext4` vs `ntfs`.",
      "3": "UEFI+GPT still uses an `.efi` bootloader (e.g., `grubx64.efi`) inside the ESP."
    },
    explanation: "MBR uses 32-bit LBA sector counts (capping disks at 2 TiB) and allocates just 64 bytes in sector 0 for 4 primary entries (requiring extended/logical partitions for 5+), with no backup or checksums. GPT uses 64-bit LBAs (~9.4 ZB), 128 default flat entries, unique 128-bit GUIDs, CRC32 integrity checks, a backup GPT at disk end, and a Protective MBR in LBA 0.",
    revisionTip: "Review Module 1 Lesson 2 (`MBR` vs. `GPT` table & Disk Sector 0 Inspector)."
  },
  {
    id: "EX-M1-03",
    moduleId: 1,
    lessonId: "M1-L3",
    conceptIds: ["kernel", "init-pid1", "runlevels"],
    difficulty: "intermediate",
    type: "tf",
    concept: "Kernel subsystems & init PID 1",
    lectureRef: "Lecture 2, Slide 6",
    prompt: "True or False: After `/boot/vmlinuz` initializes hardware and launches PID 1 (`/sbin/init`), the Linux kernel exits from RAM so user programs have more memory.",
    correctBool: false,
    explanation: "**False.** The kernel is the *one program running continuously* on the machine (Course 1 Slide 9 & Lecture 2 Slide 6); it remains resident in memory as an interrupt-driven program managing syscalls, processes, memory, and devices.",
    revisionTip: "Review Module 1 Lessons 1 & 3 (Kernel definition and boot sequence)."
  },
  {
    id: "EX-M1-04",
    moduleId: 1,
    lessonId: "M1-L4",
    conceptIds: ["getty-login", "uid-gid"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "/etc/passwd vs. /etc/shadow separation",
    lectureRef: "Lecture 2, Slides 9–13",
    prompt: "During Linux text login, why are encrypted password hashes stored in `/etc/shadow` instead of directly inside `/etc/passwd`?",
    options: [
      "`/etc/passwd` is capped at 7 colon-separated fields per line and lacks a column wide enough for 128-bit salted hashes.",
      "`/etc/shadow` resides on a temporary `tmpfs` mount that is cleared after `getty` finishes authenticating the user.",
      "`/etc/passwd` is encrypted with the user's login password, whereas `/etc/shadow` stores plaintext keys for `systemd`.",
      "`/etc/passwd` must stay world-readable for UID-to-username lookups, while `/etc/shadow` keeps hashes readable only by `root`."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`/etc/passwd` is a plain-text colon-delimited database that stores `x` in field 2, not due to line-width limits.",
      "1": "`/etc/shadow` persists on disk so `/bin/login` and `passwd` can verify future logins.",
      "2": "Both files are unencrypted text databases; `/etc/shadow` stores salted hashes protected by `0640`/`0000` permissions."
    },
    explanation: "Putting `x` in field 2 of world-readable `/etc/passwd` while keeping salted password hashes in root-only `/etc/shadow` prevents unprivileged users from harvesting hashes for offline cracking.",
    revisionTip: "Review Module 1 Lesson 4 (`/etc/passwd` vs. `/etc/shadow`)."
  },

  // ======================== MODULE 2 (4 questions: M2-L1 .. M2-L4) ========================
  {
    id: "EX-M2-01",
    moduleId: 2,
    lessonId: "M2-L1",
    conceptIds: ["uid-gid"],
    difficulty: "fundamental",
    type: "short",
    concept: "UID=0 and primary/supplementary GID inspection",
    lectureRef: "Lecture 2, Slides 14–15",
    prompt: "Which command prints your numeric `uid`, primary `gid`, and all supplementary `groups` (used as `/usr/bin/id` in Lecture 2)?",
    acceptedAnswers: ["id", "/usr/bin/id"],
    inputPlaceholder: "command name",
    modelAnswer: "id",
    explanation: "Running `id` (or `/usr/bin/id`, and `id root` for another user) prints `uid=... gid=... groups=...`, showing both primary and supplementary GIDs.",
    revisionTip: "Review Module 2 Lesson 1 (`/etc/group` & `/usr/bin/id`)."
  },
  {
    id: "EX-M2-02",
    moduleId: 2,
    lessonId: "M2-L2",
    conceptIds: ["unix-file-types", "inode"],
    difficulty: "intermediate",
    type: "tf",
    concept: "file(1) magic bytes vs. filename extensions",
    lectureRef: "Lecture 2, Slide 16; Lecture 3, Slide 12",
    prompt: "True or False: In Linux, renaming an ELF compiled executable from `a.out` to `photo.jpg` makes the `file` command identify it as a JPEG image.",
    correctBool: false,
    explanation: "**False.** Linux treats regular files as unstructured byte streams and ignores filename extensions for file-type detection; `file(1)` inspects header **magic bytes** (`\\x7fELF...`) inside the file.",
    revisionTip: "Review Module 2 Lesson 2 (7 Unix File Types & `file(1)`)."
  },
  {
    id: "EX-M2-03",
    moduleId: 2,
    lessonId: "M2-L3",
    conceptIds: ["umask", "setuid"],
    difficulty: "advanced",
    type: "mcq",
    concept: "POSIX C permission constants & Sticky Bit",
    lectureRef: "Lecture 3, Slides 14–15",
    prompt: "What does setting mode `1777` (`drwxrwxrwt`) on `/tmp` accomplish, and which POSIX C constant represents owner execute permission?",
    options: [
      "Sticky bit (`1`) limits file deletion or renaming to the file owner, directory owner, or `root`; owner execute is `S_IXUSR`.",
      "Sticky bit (`1`) elevates binaries launched from `/tmp` to run with `root` privileges; owner execute is `S_IRUSR`.",
      "Mode `1777` enables Set-UID (`1`) on the directory so new files inherit the parent's owner; owner execute is `S_IROTH`.",
      "Sticky bit (`1`) prevents anyone except `root` from creating or modifying files in `/tmp`; owner execute is `S_IWGRP`."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Running binaries as owner is Set-UID (`4`, `S_ISUID`), and `S_IRUSR` is owner read.",
      "2": "Octal `4` = Set-UID, `2` = Set-GID, `1` = Sticky bit; `S_IROTH` is others read.",
      "3": "Everyone can create files in `1777` `/tmp`; sticky bit restricts deletion, and `S_IWGRP` is group write."
    },
    explanation: "On a shared world-writable directory like `/tmp` (`1777`), the **sticky bit (`1`)** prevents user A from deleting user B's files. In C `<sys/stat.h>`, owner read/write/exec are `S_IRUSR`, `S_IWUSR`, `S_IXUSR`.",
    revisionTip: "Review Module 2 Lesson 3 (`chmod` special bits & POSIX `S_I*` macros)."
  },
  {
    id: "EX-M2-04",
    moduleId: 2,
    lessonId: "M2-L4",
    conceptIds: ["file-descriptors", "hard-link", "symlink"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "Here-documents (<<) and append redirection (>>)",
    lectureRef: "Lecture 2, Slides 21–22",
    prompt: "What does `$ cat << EOF >> notes.txt` do?",
    options: [
      "Reads the file named `EOF`, truncates `notes.txt`, and writes `EOF`'s contents into it.",
      "Redirects `notes.txt` as `stdin` to `cat` and creates an empty marker file named `EOF`.",
      "Reads inline lines up to an `EOF` delimiter on `stdin` and appends them to `notes.txt`.",
      "Copies `stderr` (FD 2) from `cat` into `EOF` and appends `stdout` into `notes.txt`."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`<< EOF` is a here-document delimiter, not a filename, and `>>` appends rather than truncates (`>`).",
      "1": "`<<` feeds an inline here-document to `stdin`; it never reads `notes.txt` or creates an `EOF` file.",
      "3": "FD 2 (`stderr`) is not redirected (`2>`), and `EOF` is only the closing delimiter."
    },
    explanation: "Lecture 2 Slide 21 & Lecture 3 Slide 3: `<< marker` supplies a multi-line **here-document** to `stdin`, and `>>` appends `stdout` to the target file.",
    revisionTip: "Review Module 2 Lesson 4 (Redirection operators `<`, `<<`, `>`, `>>`)."
  },

  // ======================== MODULE 3 (4 questions: M3-L1 .. M3-L4) ========================
  {
    id: "EX-M3-01",
    moduleId: 3,
    lessonId: "M3-L1",
    conceptIds: ["env-vars", "bash-startup"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "$CPATH, $LIBRARY_PATH vs. $LD_LIBRARY_PATH",
    lectureRef: "Lecture 3, Slide 5",
    prompt: "Which environment variable tells the **runtime** dynamic linker (`ld.so`) where to search for `.so` shared libraries when running `./app`, as opposed to compile/link time?",
    options: [
      "`LIBRARY_PATH`",
      "`LD_LIBRARY_PATH`",
      "`C_INCLUDE_PATH`",
      "`PKG_CONFIG_PATH`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`LIBRARY_PATH` is read by `gcc`/`ld` during **compile/link time**, not at runtime.",
      "2": "`C_INCLUDE_PATH` sets C `#include` header search paths at compile time.",
      "3": "`PKG_CONFIG_PATH` tells `pkg-config` where to find `.pc` build metadata files."
    },
    explanation: "Lecture 3 Slide 5 & Lecture 10 Slide 13: `CPATH` (headers) and `LIBRARY_PATH` (compile-time `-L`) are used during build; **`LD_LIBRARY_PATH`** is used when executing the compiled binary.",
    revisionTip: "Review Module 3 Lesson 1 (Environment Variables) & Module 9 Lesson 2."
  },
  {
    id: "EX-M3-02",
    moduleId: 3,
    lessonId: "M3-L2",
    conceptIds: ["job-control", "pipeline"],
    difficulty: "fundamental",
    type: "tf",
    concept: "Internal shell builtins vs. external binaries",
    lectureRef: "Lecture 3, Slide 11",
    prompt: "True or False: `cd` must be implemented as an internal shell builtin rather than an external `/bin/cd` executable because a child process cannot change its parent shell's working directory.",
    correctBool: true,
    explanation: "**True.** If `cd` ran in a forked child process, `chdir()` would alter only the child's directory and immediately vanish on exit, leaving the parent shell unchanged. Builtins like `cd`, `export`, `alias`, `fg`, `bg`, and `exec` run inside the shell itself.",
    revisionTip: "Review Module 3 Lesson 2 (Internal vs. External Commands)."
  },
  {
    id: "EX-M3-03",
    moduleId: 3,
    lessonId: "M3-L3",
    conceptIds: ["glob-vs-regex"],
    difficulty: "intermediate",
    type: "short",
    concept: "ERE one-or-more quantifier vs. glob",
    lectureRef: "Lecture 4, Slide 4",
    prompt: "In an **Extended Regular Expression (ERE)** like `grep -E`, which regex matches one or more digits followed by `.log` from start to end of line: write `^[0-9]+\\.log$` or `^[0-9]*\\.log$`?",
    acceptedAnswers: ["^[0-9]+\\.log$", "^[0-9]+.log$"],
    inputPlaceholder: "regex",
    modelAnswer: "^[0-9]+\\.log$",
    explanation: "`+` means **one or more** of the preceding atom (`[0-9]`), whereas `*` means *zero* or more (which would wrongly match `.log` with zero digits!).",
    revisionTip: "Review Module 3 Lesson 3 (Glob vs. BRE/ERE Quantifiers) and test it in the Glob vs Regex Lab."
  },
  {
    id: "EX-M3-04",
    moduleId: 3,
    lessonId: "M3-L4",
    conceptIds: ["grep-find"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "find -maxdepth & -iname",
    lectureRef: "Lecture 4, Slide 6",
    prompt: "Which `find` command searches **only the current directory and its immediate subdirectories** (max 2 levels deep) for regular files matching `report` case-insensitively?",
    options: [
      "`find . -maxdepth 1 -type d -iname '*report*'`",
      "`find . -mindepth 2 -type f -name '*report*'`",
      "`grep -r -i --max-depth=2 'report' .`",
      "`find . -maxdepth 2 -type f -iname '*report*'`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`-maxdepth 1` checks only `.` (no subdirectories), and `-type d` matches directories rather than regular files.",
      "1": "`-mindepth 2` skips files in `.`, and `-name` is case-sensitive.",
      "2": "`grep` searches inside file *contents*, not filenames, and doesn't have `--max-depth`."
    },
    explanation: "`-maxdepth 2` bounds recursion depth, `-type f` restricts to regular files, and `-iname` performs case-insensitive glob matching.",
    revisionTip: "Review Module 3 Lesson 4 (`find` flags)."
  },

  // ======================== MODULE 4 (4 questions: M4-L1 .. M4-L4) ========================
  {
    id: "EX-M4-01",
    moduleId: 4,
    lessonId: "M4-L1",
    conceptIds: ["elf-segments", "c-memory-map"],
    difficulty: "intermediate",
    type: "tf",
    concept: "ELF .bss section disk size",
    lectureRef: "Lecture 4, Slide 8",
    prompt: "True or False: Declaring a huge uninitialized global array `int buf[1000000];` (4 MB) in C increases the compiled ELF executable's size on disk by ~4 MB.",
    correctBool: false,
    explanation: "**False.** Uninitialized globals go into the **`.bss`** section, which stores only its byte count in the ELF header (**0 bytes of zeroes stored on disk**) and is zero-allocated by the kernel at load time.",
    revisionTip: "Review Module 4 Lesson 1 (C 6-Region Memory Map & `.bss`)."
  },
  {
    id: "EX-M4-02",
    moduleId: 4,
    lessonId: "M4-L2",
    conceptIds: ["ipc-models"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "Direct vs. Indirect (Mailbox) IPC",
    lectureRef: "Lecture 4, Slides 11–13",
    prompt: "In IPC message passing, what distinguishes **indirect communication** from **direct communication**?",
    options: [
      "Indirect communication buffers messages in a user-space pipe on disk, whereas direct communication writes straight into the peer's stack frame.",
      "Indirect communication exchanges messages via shared mailboxes (`send(A, msg)`), while direct communication names the peer (`send(P, msg)`).",
      "Direct communication requires non-blocking `receive()` primitives, whereas indirect communication enforces a blocking rendez-vous on every call.",
      "Indirect communication shares raw virtual pointers across processes without kernel calls, whereas direct communication copies bytes via the kernel."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "IPC message passing goes through kernel memory queues, not user-space disk files or another process's stack.",
      "2": "Both direct and indirect communication can use blocking or non-blocking synchronization.",
      "3": "Sharing pointers without kernel message calls is the **Shared Memory** model."
    },
    explanation: "Lecture 4 Slides 11–12: Direct naming uses `send(P, msg)` / `receive(Q, msg)` naming processes; Indirect naming uses shared mailboxes/ports (`send(A, msg)` / `receive(A, msg)`).",
    revisionTip: "Review Module 4 Lesson 2 (IPC Naming & Synchronization)."
  },
  {
    id: "EX-M4-03",
    moduleId: 4,
    lessonId: "M4-L3",
    conceptIds: ["named-pipe", "unix-signals"],
    difficulty: "advanced",
    type: "mcq",
    concept: "Pipe closed read-end & SIGPIPE",
    lectureRef: "Lecture 4, Slide 14",
    prompt: "What happens if Process A writes to a pipe or FIFO after **every reading process has closed its read end**?",
    options: [
      "The kernel sends **`SIGPIPE`** to Process A, terminating it by default or returning `EPIPE`.",
      "The kernel spools the bytes into a temporary buffer in `/tmp` until a new reader opens the pipe.",
      "Process A blocks indefinitely inside `write()` until another process opens the read end again.",
      "`write()` silently discards the data and returns `0` (EOF) without signaling Process A."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Pipes live purely in kernel RAM and never spill to `/tmp`.",
      "2": "Writing to a broken pipe raises `SIGPIPE` immediately rather than blocking.",
      "3": "`read()` returns `0` (EOF) when writers close, whereas `write()` with no readers raises `SIGPIPE`."
    },
    explanation: "Test this in the Pipe Animator! When all read ends close, any `write()` raises **`SIGPIPE`**. Conversely, when all write ends close and the buffer drains, `read()` returns `0` (**EOF**).",
    revisionTip: "Review Module 4 Lesson 3 and experiment with Close Read-End in the Pipe Animator."
  },
  {
    id: "EX-M4-04",
    moduleId: 4,
    lessonId: "M4-L4",
    conceptIds: ["unix-signals", "process", "init-pid1"],
    difficulty: "intermediate",
    type: "short",
    concept: "SIGCHLD kernel signal on child termination",
    lectureRef: "Lecture 4, Slide 15",
    prompt: "Which signal name does the Linux kernel automatically send to a parent process when one of its child processes terminates or stops?",
    acceptedAnswers: ["SIGCHLD", "CHLD"],
    inputPlaceholder: "SIG...",
    modelAnswer: "SIGCHLD",
    explanation: "Lecture 4 Slide 15 lists **`SIGCHLD`** as a kernel-generated signal sent to a parent so it can call `wait()` and reap the child (preventing zombie accumulation).",
    revisionTip: "Review Module 4 Lesson 4 (Kernel-Generated Signals)."
  },

  // ======================== MODULE 5 (4 questions: M5-L1 .. M5-L4) ========================
  {
    id: "EX-M5-01",
    moduleId: 5,
    lessonId: "M5-L1",
    conceptIds: ["shell-quoting", "shebang"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "$(cmd) command substitution vs. single quotes",
    lectureRef: "Lecture 5, Slides 9–10",
    prompt: "What does `echo '$(date +%Y)'` print in Bash?",
    options: [
      "The current 4-digit year (e.g., `2026`), expanded by `$(...)`.",
      "An empty string, because `date +%Y` runs as a subshell variable.",
      "Literally `$(date +%Y)`, because single quotes suppress expansion.",
      "A syntax error, because `%` inside `date` must be escaped as `\\%`."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Command substitution `$(...)` only expands unquoted or inside **double quotes** `\"$(...)\"`, never inside single quotes `'...'`.",
      "1": "Single quotes preserve every character literally rather than yielding an empty string.",
      "3": "`%` only needs escaping in `crontab`, not inside single quotes in Bash."
    },
    explanation: "Inside `'...'`, `$`, `` ` ``, and `\\` lose all special meaning. Use `\"$(date +%Y)\"` if you want command substitution.",
    revisionTip: "Review Module 5 Lesson 1 (Quoting Rules)."
  },
  {
    id: "EX-M5-02",
    moduleId: 5,
    lessonId: "M5-L2",
    conceptIds: ["shell-test", "special-params"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "test / [ ] file check operators & spacing",
    lectureRef: "Lecture 5, Slides 20–25",
    prompt: "Which `if` header correctly checks in POSIX `sh` whether `$path` is an existing **directory**?",
    options: [
      "`if [-d \"$path\"]; then`",
      "`if [ -f \"$path\" ]; then`",
      "`if [ \"$path\" -gt 0 ]; then`",
      "`if [ -d \"$path\" ]; then`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Missing spaces next to `[` and `]`—`[` is a command name and requires whitespace around it.",
      "1": "`-f` tests for a **regular file**, whereas `-d` tests for a **directory**.",
      "2": "`-gt` is an integer comparison operator."
    },
    explanation: "`[` is a builtin command requiring spaces around brackets (`[ -d \"$path\" ]`), and `-d` tests directory existence (`-e` exists, `-f` regular file).",
    revisionTip: "Review Module 5 Lesson 2 (`test` / `[ ]` operators)."
  },
  {
    id: "EX-M5-03",
    moduleId: 5,
    lessonId: "M5-L3",
    conceptIds: ["shell-loops-case", "glob-vs-regex"],
    difficulty: "intermediate",
    type: "tf",
    concept: "case ... esac pattern matching",
    lectureRef: "Lecture 5, Slides 32–33",
    prompt: "True or False: In a shell `case \"$ext\" in *.tar.gz|*.tgz) ... ;; esac` statement, the patterns use **shell globs** (not regular expressions), and each branch ends with `;;`.",
    correctBool: true,
    explanation: "**True.** `case` matches the target string against shell glob patterns (`*`, `?`, `[...]`) separated by `|` and terminates each branch with `;;` (closing the block with `esac`).",
    revisionTip: "Review Module 5 Lesson 3 (`case ... esac`)."
  },
  {
    id: "EX-M5-04",
    moduleId: 5,
    lessonId: "M5-L4",
    conceptIds: ["shell-functions"],
    difficulty: "fundamental",
    type: "short",
    concept: "Tracing shell scripts with sh -x",
    lectureRef: "Lecture 5, Slide 41",
    prompt: "Which single-letter option flag passed to `sh` (e.g. `sh <flag> script.sh`) prints each expanded command to `stderr` prefixed with `+` as it executes?",
    acceptedAnswers: ["-x", "x"],
    inputPlaceholder: "-?",
    modelAnswer: "-x",
    explanation: "Lecture 5 Slide 41: running `sh -x script.sh` (or `set -x` inside a script) enables execution tracing for debugging.",
    revisionTip: "Review Module 5 Lesson 4 (Debugging with `sh -x`)."
  },

  // ======================== MODULE 6 (4 questions: M6-L1 .. M6-L4) ========================
  {
    id: "EX-M6-01",
    moduleId: 6,
    lessonId: "M6-L1",
    conceptIds: ["text-filters"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "cut -s suppressing delimiter-less lines",
    lectureRef: "Lecture 6, Slides 4–6",
    prompt: "If `data.txt` contains a header line `SUMMARY` (no colon) followed by `alice:10`, what does `cut -d: -f2 -s data.txt` output?",
    options: [
      "`SUMMARY` followed by `10` on the next line",
      "`10` only (`-s` skips lines lacking the delimiter)",
      "An error exit because `SUMMARY` lacks a colon",
      "`alice` only (matching field 1 instead of 2)"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Without `-s`, `cut` prints delimiter-less lines unchanged (`SUMMARY`), whereas `-s` (`--only-delimited`) skips them.",
      "2": "`cut` never errors on lines missing the delimiter.",
      "3": "`cut` uses 1-based field indices (`-f2` selects `10`, not `alice`), and `-s` suppresses `SUMMARY`."
    },
    explanation: "Lecture 6 Slide 6: by default `cut` passes through lines lacking the delimiter; **`-s`** suppresses those lines.",
    revisionTip: "Review Module 6 Lesson 1 (`cut` flags `-d`, `-f`, `-s`)."
  },
  {
    id: "EX-M6-02",
    moduleId: 6,
    lessonId: "M6-L2",
    conceptIds: ["bc-tr"],
    difficulty: "fundamental",
    type: "short",
    concept: "tr -s squeeze repeated characters",
    lectureRef: "Lecture 6, Slides 18–19",
    prompt: "What does `echo 'a    b  c' | tr -s ' '` output?",
    acceptedAnswers: ["a b c"],
    inputPlaceholder: "exact output",
    modelAnswer: "a b c",
    explanation: "`tr -s ' '` **squeezes** consecutive occurrences of `' '` into a single space, turning `'a    b  c'` into `'a b c'`.",
    revisionTip: "Review Module 6 Lesson 2 (`tr` flags `-c`, `-d`, `-s`)."
  },
  {
    id: "EX-M6-03",
    moduleId: 6,
    lessonId: "M6-L3",
    conceptIds: ["sed-bre", "regex-capture"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "sed custom delimiters & write flag",
    lectureRef: "Lecture 6, Slides 20–24",
    prompt: "In `sed 's,/usr/bin,/opt/bin,g w changed.txt' input.txt`, why are commas `,` used instead of slashes `/`?",
    options: [
      "Commas switch `sed` to Extended Regular Expressions (ERE) mode so slashes in directory paths need no escaping.",
      "Commas enable in-place editing of `input.txt`, while `w changed.txt` creates a backup copy of the original file.",
      "`sed` accepts any character after `s` as the delimiter, avoiding `\\/` escaping in paths, while `w` logs changed lines.",
      "The `s` command requires commas whenever input lines contain multiple path segments or CSV-formatted fields."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`sed -E` (or `-r`) enables ERE, not the delimiter choice.",
      "1": "`sed -i` edits in place, not commas.",
      "3": "The delimiter character is purely syntactic and works on any text input."
    },
    explanation: "Lecture 6 Slide 21: `s,old,new,` lets you replace directory paths cleanly without escaping every `/`, and the `w file` flag logs substituted lines.",
    revisionTip: "Review Module 6 Lesson 3 (`sed` delimiters and flags)."
  },
  {
    id: "EX-M6-04",
    moduleId: 6,
    lessonId: "M6-L4",
    conceptIds: ["awk-lang"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "awk BEGIN, END, FS & NF",
    lectureRef: "Lecture 6, Slides 25–30",
    prompt: "What does `awk -F: 'BEGIN { c=0 } $3 >= 1000 { c++ } END { print c }' /etc/passwd` compute?",
    options: [
      "The count of `/etc/passwd` accounts whose field 3 (UID) is `>= 1000`.",
      "The total number of lines `NR` in `/etc/passwd` that contain at least three fields.",
      "The sum of all numeric UID values (`$3`) across accounts with UID `>= 1000`.",
      "Nothing, because `BEGIN` runs after `END` and resets `c` back to zero at exit."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "It increments `c` only on lines where `$3 >= 1000`, not on every line.",
      "2": "`c++` increments a counter by 1 per matching line rather than summing `$3`.",
      "3": "`BEGIN` always runs once *before* line 1, and `END` runs once *after* the last line."
    },
    explanation: "`-F:` sets field separator `FS=\":\"`, `BEGIN` initializes `c=0`, each line with UID (`$3`) `>= 1000` increments `c`, and `END` prints the final count.",
    revisionTip: "Review Module 6 Lesson 4 (`awk` `BEGIN`/`END` lifecycle)."
  },

  // ======================== MODULE 7 (4 questions: M7-L1 .. M7-L4) ========================
  {
    id: "EX-M7-01",
    moduleId: 7,
    lessonId: "M7-L1",
    conceptIds: ["upstart", "sysvinit", "systemd"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "Upstart event-driven jobs & initctl",
    lectureRef: "Lecture 7, Slides 10–11",
    prompt: "In Ubuntu's **Upstart** init system, where are job configuration files like `tty1.conf` stored and which CLI tool manages them?",
    options: [
      "`/etc/rc3.d/S*`, managed via `chkconfig`",
      "`/etc/systemd/system/*.service`, managed via `systemctl`",
      "`/etc/inittab.d/*.job`, managed via `telinit`",
      "`/etc/init/*.conf`, managed via `initctl`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`/etc/rc*.d` and `chkconfig` belong to System V init.",
      "1": "`/etc/systemd/system` and `systemctl` belong to `systemd`.",
      "2": "`/etc/inittab` and `telinit` belong to System V init, not Upstart."
    },
    explanation: "Lecture 7 Slides 10–11: Upstart stores event-driven job configs in `/etc/init/*.conf` (e.g., `tty1.conf` with `respawn` and `exec /sbin/getty`) and uses `initctl`.",
    revisionTip: "Review Module 7 Lesson 1 (SysV vs. Upstart vs. `systemd`)."
  },
  {
    id: "EX-M7-02",
    moduleId: 7,
    lessonId: "M7-L2",
    conceptIds: ["systemd", "daemon"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "systemd EnvironmentFile & RestartPreventExitStatus",
    lectureRef: "Lecture 7, Slide 17",
    prompt: "In a `systemd` `.service` file (`[Service]` section), what does `EnvironmentFile=-/etc/default/ssh` (with a leading `-`) mean?",
    options: [
      "Load variables from `/etc/default/ssh` once on boot, then remove the file from disk.",
      "Load variables from `/etc/default/ssh` if present, without failing if the file is missing.",
      "Unset any matching environment variables listed inside `/etc/default/ssh` before `ExecStart`.",
      "Require `/etc/default/ssh` to exist, and suppress `Restart=` if loading it returns an error."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "The leading `-` means 'ignore missing file', not 'delete'.",
      "2": "It loads `KEY=VALUE` lines into the unit's environment rather than unsetting them.",
      "3": "Preventing restart on specific exit codes is `RestartPreventExitStatus=`, and `-` makes the file optional."
    },
    explanation: "In `systemd.exec(5)` (shown in Lecture 7 Slide 17's `ssh.service`), prefixing a path in `EnvironmentFile=-/path` tells `systemd` the file is optional.",
    revisionTip: "Review Module 7 Lesson 2 (`systemd` `[Service]` directives)."
  },
  {
    id: "EX-M7-03",
    moduleId: 7,
    lessonId: "M7-L3",
    conceptIds: ["syslog"],
    difficulty: "fundamental",
    type: "short",
    concept: "Sending syslog messages from shell scripts",
    lectureRef: "Lecture 8, Slide 8",
    prompt: "Which command sends a custom message from a shell script into `syslogd` (e.g., `<cmd> -p user.info \"Done\"`)?",
    acceptedAnswers: ["logger"],
    inputPlaceholder: "command name",
    modelAnswer: "logger",
    explanation: "Lecture 8 Slide 8: `logger -p user.info \"Some message\"` writes a syslog entry from CLI or shell scripts.",
    revisionTip: "Review Module 7 Lesson 3 (`logger` & `tail -f`)."
  },
  {
    id: "EX-M7-04",
    moduleId: 7,
    lessonId: "M7-L4",
    conceptIds: ["cron-anacron-at"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "hwclock --hctosys vs. --systohc",
    lectureRef: "Lecture 8, Slide 18",
    prompt: "After syncing your Linux system clock over NTP, you want to save the accurate OS time back into the motherboard's battery-backed RTC hardware clock. Which flag do you pass to `hwclock`?",
    options: [
      "`hwclock --hctosys` (Hardware Clock -> System Time)",
      "`hwclock --predict` (Estimate RTC drift via adjtime)",
      "`hwclock --systohc` (System Time -> Hardware Clock)",
      "`hwclock --adjust` (Sync kernel time to UTC via cron)"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`--hctosys` copies in the opposite direction (Hardware -> System, normally done at boot).",
      "1": "`--predict` estimates drift using `/etc/adjtime` without writing the RTC.",
      "3": "`--adjust` corrects the RTC for systematic drift based on `/etc/adjtime`, rather than writing current NTP system time."
    },
    explanation: "Lecture 8 Slide 18: `--systohc` writes **sys**tem time **to** **h**ardware **c**lock; `--hctosys` sets system time from the hardware clock.",
    revisionTip: "Review Module 7 Lesson 4 (`hwclock` options)."
  },

  // ======================== MODULE 8 (4 questions: M8-L1 .. M8-L4) ========================
  {
    id: "EX-M8-01",
    moduleId: 8,
    lessonId: "M8-L1",
    conceptIds: ["memory-hierarchy"],
    difficulty: "fundamental",
    type: "tf",
    concept: "Memory hierarchy volatility & speed",
    lectureRef: "Lecture 9, Slides 3–6",
    prompt: "True or False: In the computer storage hierarchy, Registers, CPU Cache, and Main Memory (DRAM) are **volatile** primary storage, whereas SSDs/HDDs and magnetic tapes are **non-volatile** secondary/tertiary storage.",
    correctBool: true,
    explanation: "**True.** Volatile tiers lose contents when power is removed; secondary (`SSD`/`HDD`) and tertiary (`optical`/`tape`) retain data persistently.",
    revisionTip: "Review Module 8 Lesson 1 (Memory Hierarchy)."
  },
  {
    id: "EX-M8-02",
    moduleId: 8,
    lessonId: "M8-L2",
    conceptIds: ["vfs", "fstab-mount"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "Mounting over non-empty directories & target is busy",
    lectureRef: "Lecture 9, Slides 11–13",
    prompt: "Suppose `/mnt/usb` already contains `old_note.txt` on the root `ext4` drive. You run `mount /dev/sdb1 /mnt/usb`. What happens to `old_note.txt`?",
    options: [
      "`old_note.txt` stays intact on the root disk, hidden while `/dev/sdb1` is mounted, and reappears on `umount`.",
      "`old_note.txt` is unlinked from the root directory table and overwritten by `/dev/sdb1`'s root inode.",
      "`old_note.txt` is merged into `/mnt/usb` via VFS unioning so both filesystems' files stay visible.",
      "`mount` aborts with `Device or resource busy` unless `/mnt/usb` is completely empty beforehand."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`mount` never deletes or overwrites underlying files.",
      "2": "Standard `mount` grafts the new filesystem over the mountpoint rather than merging directories.",
      "3": "Linux allows mounting over non-empty directories (though it hides existing files)."
    },
    explanation: "Try it in the VFS Mount Animator! Mounting covers the mountpoint directory in VFS, hiding previous contents until `umount`.",
    revisionTip: "Review Module 8 Lesson 2 and the VFS Mount Animator."
  },
  {
    id: "EX-M8-03",
    moduleId: 8,
    lessonId: "M8-L3",
    conceptIds: ["inode", "loop-device", "fstab-mount"],
    difficulty: "advanced",
    type: "mcq",
    concept: "Inode exhaustion (df -i)",
    lectureRef: "Lecture 9, Slides 11 & 16",
    prompt: "A disk reports `50%` free space in `df -h`, yet `touch newfile` fails with `No space left on device`. Which diagnostic command reveals the likely cause?",
    options: [
      "`du -sh` — hidden dot-files or sparse files consumed uncounted `ext4` data blocks.",
      "`lsblk -f` — loop-mounted disk images locked the superblock's block allocator.",
      "`free -m` — swap space filled up and blocked kernel VFS metadata allocation.",
      "`df -i` — the filesystem exhausted all free **inodes** due to many small files."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`du` sums allocated block sizes, not inode counts, and `df -h` already reports block usage.",
      "1": "`lsblk -f` lists block devices and filesystem types; loop images do not lock unrelated superblocks.",
      "2": "Swap exhaustion causes OOM failures, not `No space left on device` on disk inodes."
    },
    explanation: "Every file requires 1 inode. Millions of 0-byte or tiny files can use `100%` of inodes (`df -i` = `100% IUse%`) while data blocks (`df -h`) still show free space!",
    revisionTip: "Review Module 8 Lesson 1/2 (`df -i` & inode table)."
  },
  {
    id: "EX-M8-04",
    moduleId: 8,
    lessonId: "M8-L4",
    conceptIds: ["nfs-proc-sys", "vfs"],
    difficulty: "fundamental",
    type: "tf",
    concept: "Pseudo-filesystems /proc and /sys storage",
    lectureRef: "Lecture 9, Slides 20–21",
    prompt: "True or False: Files under `/proc` and `/sys` occupy permanent blocks on `/dev/sda1`, which is why reading `/proc/cpuinfo` reads sectors from disk.",
    correctBool: false,
    explanation: "**False.** `/proc` (`procfs`) and `/sys` (`sysfs`) are **kernel pseudo-filesystems** generated dynamically in RAM from live kernel data structures—zero bytes live on disk.",
    revisionTip: "Review Module 8 Lesson 4 (`/proc`, `/sys`, and NFS)."
  },

  // ======================== MODULE 9 (4 questions: M9-L1 .. M9-L4) ========================
  {
    id: "EX-M9-01",
    moduleId: 9,
    lessonId: "M9-L1",
    conceptIds: ["compile-link"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "C compilation pipeline stages (-E, -S, -c)",
    lectureRef: "Lecture 10, Slides 3–7",
    prompt: "Which sequence of `gcc` flags correctly matches **Preprocessing -> Compilation to Assembly -> Assembly to Object File**?",
    options: [
      "`-c` (`.i`) -> `-E` (`.s`) -> `-S` (`.o`)",
      "`-E` (`.i`) -> `-S` (`.s`) -> `-c` (`.o`)",
      "`-S` (`.i`) -> `-c` (`.s`) -> `-E` (`.o`)",
      "`-P` (`.i`) -> `-C` (`.s`) -> `-o` (`.o`)"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`-c` produces `.o` object files, while `-E` stops after preprocessing.",
      "2": "`-S` emits `.s` assembly, not `.i` preprocessed output.",
      "3": "`-P` omits line markers, `-C` preserves comments in preprocessing, and `-o` names the output file."
    },
    explanation: "`gcc -E` runs the preprocessor (`cpp`), `gcc -S` emits assembly (`cc1`), `gcc -c` assembles into `.o` (`as`), and linking (`ld`) produces the final executable.",
    revisionTip: "Review Module 9 Lesson 1 and the Compilation Pipeline Animator."
  },
  {
    id: "EX-M9-02",
    moduleId: 9,
    lessonId: "M9-L2",
    conceptIds: ["fpic-shared-lib", "static-vs-dynamic"],
    difficulty: "intermediate",
    type: "short",
    concept: "Position-Independent Code flag for .so libraries",
    lectureRef: "Lecture 10, Slide 13",
    prompt: "Which `gcc` flag (case-insensitive form accepted, e.g. `-fPIC` or `-fpic`) generates Position-Independent Code required when compiling `.o` files for a `.so` shared library?",
    acceptedAnswers: ["-fpic", "-fPIC"],
    inputPlaceholder: "-f...",
    modelAnswer: "-fPIC",
    explanation: "Lecture 10 Slide 13: compile with `gcc -c -fPIC foo.c`, then link with `gcc -shared -o libfoo.so foo.o` so the shared library's code can map at any virtual address.",
    revisionTip: "Review Module 9 Lesson 2 (`-fPIC` & `-shared`)."
  },
  {
    id: "EX-M9-03",
    moduleId: 9,
    lessonId: "M9-L3",
    conceptIds: ["gdb-debugger"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "gdb backtrace & next vs. step",
    lectureRef: "Lecture 10, Slides 15–17",
    prompt: "Inside `gdb`, your program crashes with `SIGSEGV` inside a nested helper function. Which command displays the full chain of active function calls leading to the crash, and how do `next` and `step` differ?",
    options: [
      "`watch` shows the call stack; `next` enters called functions while `step` skips over them.",
      "`info locals` shows the call stack; `next` and `step` both execute one assembly instruction.",
      "`backtrace` (`bt`) shows the call stack; `next` steps over calls while `step` enters them.",
      "`continue` (`c`) shows the call stack; `step` skips to the next line without stopping inside."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`watch` sets a data watchpoint; additionally `step` enters calls while `next` steps over them.",
      "1": "`info locals` prints local variables in the current frame; `nexti`/`stepi` step by assembly instruction.",
      "3": "`continue` resumes execution until the next breakpoint or signal."
    },
    explanation: "Lecture 10 Slides 16–17: `bt` (`backtrace`) dumps stack frames; `next` executes a function call as one line while `step` enters the called function.",
    revisionTip: "Review Module 9 Lesson 3 (`gdb` commands)."
  },
  {
    id: "EX-M9-04",
    moduleId: 9,
    lessonId: "M9-L4",
    conceptIds: ["makefile-dag"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "Makefile .PHONY targets",
    lectureRef: "Lecture 10, Slides 18–22",
    prompt: "Why should a `Makefile` declare `.PHONY: clean all`?",
    options: [
      "So `make clean` runs its recipe even when a file named `clean` exists.",
      "So `make` accepts spaces instead of leading TAB characters inside target recipes.",
      "So `make` executes `clean` and `all` in parallel without checking file timestamps.",
      "So `$<` expands to every prerequisite rather than only the first dependency listed."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Makefile recipes always require literal TABs (unless `.RECIPEPREFIX` is set).",
      "2": "Parallel execution is controlled by `make -j`, not `.PHONY`.",
      "3": "`$<` is always the first prerequisite; `$^` is all prerequisites."
    },
    explanation: "Without `.PHONY: clean`, if someone runs `touch clean`, `make clean` sees `clean` has no prerequisites and prints `'clean' is up to date`!",
    revisionTip: "Review Module 9 Lesson 4 (Makefile rules & `.PHONY`)."
  },

  // ======================== MODULE 10 (4 questions: M10-L1 .. M10-L4) ========================
  {
    id: "EX-M10-01",
    moduleId: 10,
    lessonId: "M10-L1",
    conceptIds: ["osi-vs-dod"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "OSI Layer 2/3/4 PDUs & encapsulation",
    lectureRef: "Lecture 11, Slides 6–7",
    prompt: "During network encapsulation down the stack, what are the standard Protocol Data Units at **Layer 4 (Transport)**, **Layer 3 (Network)**, and **Layer 2 (Data Link)** in order?",
    options: [
      "Frame (L4) -> Segment (L3) -> Packet (L2)",
      "Packet (L4) -> Frame (L3) -> Bit (L2)",
      "Datagram (L4) -> Frame (L3) -> Packet (L2)",
      "Segment (L4) -> Packet (L3) -> Frame (L2)"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Frames belong to Layer 2 (Data Link / Ethernet), not Layer 4.",
      "1": "Packet is Layer 3 (IP), and bits are Layer 1 (Physical).",
      "2": "Datagram is a UDP Layer 4 PDU, while Frame is Layer 2 and Packet is Layer 3."
    },
    explanation: "Watch the Network Encapsulation Animator: Application data -> Transport **Segment** (TCP) -> Network **Packet** (IP) -> Data Link **Frame** (Ethernet) -> Physical bits.",
    revisionTip: "Review Module 10 Lesson 1 and the Protocol Encapsulation Animator."
  },
  {
    id: "EX-M10-02",
    moduleId: 10,
    lessonId: "M10-L2",
    conceptIds: ["ip-routing", "dns"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "RFC 1918 private IPv4 ranges",
    lectureRef: "Lecture 11, Slides 9–12",
    prompt: "Which of the following IPv4 addresses is **NOT** in an RFC 1918 private (non-routable on the public Internet) address block?",
    options: [
      "`10.24.0.5`",
      "`172.16.42.10`",
      "`8.8.8.8`",
      "`192.168.1.254`"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`10.0.0.0/8` is an RFC 1918 private block.",
      "1": "`172.16.0.0/12` (`172.16.x.x`–`172.31.x.x`) is an RFC 1918 private block.",
      "3": "`192.168.0.0/16` is an RFC 1918 private block."
    },
    explanation: "The three private IPv4 blocks (Lecture 11 Slide 9) are `10.0.0.0/8`, `172.16.0.0/12`, and `192.168.0.0/16`. `8.8.8.8` is a public routable IP (Google Public DNS).",
    revisionTip: "Review Module 10 Lesson 2 (Private vs. Public IPv4)."
  },
  {
    id: "EX-M10-03",
    moduleId: 10,
    lessonId: "M10-L3",
    conceptIds: ["sockets", "tcp-vs-udp"],
    difficulty: "intermediate",
    type: "tf",
    concept: "Socket 5-tuple multiplexing",
    lectureRef: "Lecture 11, Slides 13–14",
    prompt: "True or False: Two different browser tabs on your laptop can connect simultaneously to the same web server (`93.184.216.34:443`) because each tab gets a distinct **ephemeral source port**, making their 5-tuples unique.",
    correctBool: true,
    explanation: "**True.** A connection is uniquely identified by the 5-tuple `<proto, srcIP:srcPort, dstIP:dstPort>`. Different client `srcPort` values allow thousands of concurrent connections to the same `dstIP:443`.",
    revisionTip: "Review Module 10 Lesson 3 (Sockets & 5-Tuple)."
  },
  {
    id: "EX-M10-04",
    moduleId: 10,
    lessonId: "M10-L4",
    conceptIds: ["http-email"],
    difficulty: "fundamental",
    type: "short",
    concept: "HTTPS default TCP port",
    lectureRef: "Lecture 11, Slide 16",
    prompt: "Plain HTTP uses TCP port `80`. Which default TCP port number does **HTTPS** (HTTP over TLS) use?",
    acceptedAnswers: ["443"],
    inputPlaceholder: "port number",
    modelAnswer: "443",
    explanation: "Lecture 11 Slide 16: HTTP uses TCP port `80`, and **HTTPS** uses TCP port **`443`**.",
    revisionTip: "Review Module 10 Lesson 4 (Well-Known Ports)."
  },

  // ======================== MODULE 11 (4 questions: M11-L1 .. M11-L4) ========================
  {
    id: "EX-M11-01",
    moduleId: 11,
    lessonId: "M11-L1",
    conceptIds: ["git-areas"],
    difficulty: "fundamental",
    type: "tf",
    concept: "Git immutable content-addressed commits",
    lectureRef: "Bonus Module (Pro Git)",
    prompt: "True or False: In Git, each commit in `.git/` is identified by a cryptographic hash (SHA-1) derived from its snapshot contents, metadata, and parent commit hash.",
    correctBool: true,
    explanation: "**True.** Git stores an immutable content-addressed DAG inside `.git/`; changing even one byte in history changes the commit hash and every descendant hash.",
    revisionTip: "Review Module 11 Lesson 1 (Git 3 Areas & `.git`)."
  },
  {
    id: "EX-M11-02",
    moduleId: 11,
    lessonId: "M11-L2",
    conceptIds: ["git-areas", "git-remotes"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "git init vs. git clone",
    lectureRef: "Bonus Module (Pro Git)",
    prompt: "What does `git clone <url>` do that `git init` alone does NOT?",
    options: [
      "`git clone` downloads only the latest working-tree snapshot and strips `.gitignore` from the repo.",
      "`git clone` fetches the remote history, checks out the default branch, and configures `origin`.",
      "`git clone` initializes a bare working directory without a `.git/` object database or branches.",
      "`git clone` copies the remote files over HTTP without setting up tracking refs or `origin`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`git clone` downloads full history and preserves `.gitignore` from the remote repo.",
      "2": "`git clone` creates a working tree plus `.git/` inside it (unless `--bare` is passed).",
      "3": "`git clone` automatically configures the `origin` remote and remote-tracking branches."
    },
    explanation: "`git init` creates a brand-new empty local repository with no remotes; `git clone` copies an existing repository and sets `origin` automatically.",
    revisionTip: "Review Module 11 Lesson 2 (`init`, `clone`, `log`)."
  },
  {
    id: "EX-M11-03",
    moduleId: 11,
    lessonId: "M11-L3",
    conceptIds: ["git-branch-merge"],
    difficulty: "intermediate",
    type: "short",
    concept: "Creating and switching to a new Git branch",
    lectureRef: "Bonus Module (Pro Git)",
    prompt: "Give either modern (`git switch ...`) or classic (`git checkout ...`) single command to **create and immediately switch to** a new branch named `lab2`.",
    acceptedAnswers: ["git switch -c lab2", "git checkout -b lab2"],
    inputPlaceholder: "git ... lab2",
    modelAnswer: "git switch -c lab2",
    explanation: "Both `git switch -c lab2` and `git checkout -b lab2` create the branch pointer at `HEAD` and switch `HEAD` onto it in one step.",
    revisionTip: "Review Module 11 Lesson 3 and the Git Branch/Merge Animator."
  },
  {
    id: "EX-M11-04",
    moduleId: 11,
    lessonId: "M11-L4",
    conceptIds: ["git-remotes", "git-branch-merge"],
    difficulty: "intermediate",
    type: "mcq",
    concept: "Pull Requests & Fork collaboration",
    lectureRef: "Bonus Module (Pro Git)",
    prompt: "In a collaborative Git workflow using feature branches and Pull Requests (PRs), what is the standard sequence before merging a feature branch into `main`?",
    options: [
      "Push the feature branch (`git push -u origin feat`), open a PR for review/CI, and merge when approved.",
      "Rebase `main` onto the feature branch locally and run `git push --force origin main` directly.",
      "Commit directly on `main`, then run `git stash` on the remote to isolate unfinished changes.",
      "Run `git fetch` on the feature branch to auto-merge commits into `main` without a review."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Force-pushing `main` bypasses review and risks erasing teammates' commits.",
      "2": "`git stash` is local-only and cannot isolate commits on a remote repository.",
      "3": "`git fetch` only downloads remote tracking refs and never merges into `main`."
    },
    explanation: "Feature branches + Pull Requests isolate changes, enable diff review and automated tests before integration, and keep `main` stable.",
    revisionTip: "Review Module 11 Lesson 4 (Remotes & Pull Requests)."
  },

  // ======================== MODULE 12 (4 questions: M12-L1 .. M12-L4) ========================
  {
    id: "EX-M12-01",
    moduleId: 12,
    lessonId: "M12-L1",
    conceptIds: ["ssh-keys"],
    difficulty: "intermediate",
    type: "tf",
    concept: "SSH private key never leaves client",
    lectureRef: "Bonus Module (OpenSSH)",
    prompt: "True or False: During SSH public-key authentication, your client uploads your private key (`~/.ssh/id_ed25519`) to the remote server so `sshd` can compare it against `authorized_keys`.",
    correctBool: false,
    explanation: "**False!** Your private key **never leaves your machine**. The server sends a challenge using the public key stored in `~/.ssh/authorized_keys`, and your client proves possession by signing it locally with the private key.",
    revisionTip: "Review Module 12 Lesson 1 and the SSH Handshake Animator."
  },
  {
    id: "EX-M12-02",
    moduleId: 12,
    lessonId: "M12-L2",
    conceptIds: ["tar-gzip"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "tar compression flags (-z, -j, -J)",
    lectureRef: "Bonus Module (GNU tar)",
    prompt: "In `tar`, which compression filter flag corresponds to **`.tar.gz` (`gzip`)**, **`.tar.bz2` (`bzip2`)**, and **`.tar.xz` (`xz`)** respectively?",
    options: [
      "`-f` (gzip), `-v` (bzip2), `-c` (xz)",
      "`-x` (gzip), `-t` (bzip2), `-C` (xz)",
      "`-r` (gzip), `-R` (bzip2), `-p` (xz)",
      "`-z` (gzip), `-j` (bzip2), `-J` (xz)"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`-f` specifies archive filename, `-v` verbose, `-c` create.",
      "1": "`-x` extracts, `-t` lists, `-C` changes target directory.",
      "2": "Those are not `tar` compression filters."
    },
    explanation: "`tar` delegates compression to external filters via `-z` (`gzip`), `-j` (`bzip2`), and `-J` (`xz`).",
    revisionTip: "Review Module 12 Lesson 2 (`tar` flags)."
  },
  {
    id: "EX-M12-03",
    moduleId: 12,
    lessonId: "M12-L3",
    conceptIds: ["vim-tmux", "apt-dpkg"],
    difficulty: "intermediate",
    type: "short",
    concept: "vim quit without saving",
    lectureRef: "Bonus Module (vim & tmux)",
    prompt: "In `vim`, if you accidentally edited a configuration file and want to **quit immediately WITHOUT saving** changes, what command do you type in Normal mode?",
    acceptedAnswers: [":q!"],
    inputPlaceholder: ":...",
    modelAnswer: ":q!",
    explanation: "In `vim`, `:wq` saves and quits, `:q` quits only if unchanged, and **`:q!`** forces quit discarding unsaved changes.",
    revisionTip: "Review Module 12 Lesson 3 (`vim` modes & `tmux`)."
  },
  {
    id: "EX-M12-04",
    moduleId: 12,
    lessonId: "M12-L4",
    conceptIds: ["latex"],
    difficulty: "fundamental",
    type: "mcq",
    concept: "LaTeX preamble vs. document body",
    lectureRef: "Bonus Module (LaTeX)",
    prompt: "Where must `\\usepackage{amsmath}` be placed in a valid `.tex` LaTeX file?",
    options: [
      "In the **preamble** (between `\\documentclass{...}` and `\\begin{document}`).",
      "Inside the document body, between `\\begin{document}` and `\\maketitle`.",
      "After `\\end{document}` at the bottom of the `.tex` source file.",
      "Inside any inline math expression (`$ ... $`) where macros appear."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Loading packages inside the document body raises a LaTeX `Can be used only in preamble` error.",
      "2": "Anything after `\\end{document}` is ignored.",
      "3": "Packages cannot be loaded inside math mode."
    },
    explanation: "LaTeX separates configuration (`\\documentclass`, `\\usepackage`, `\\title`) in the **preamble** before `\\begin{document}` from content inside the document environment.",
    revisionTip: "Review Module 12 Lesson 4 (LaTeX structure)."
  }
];
