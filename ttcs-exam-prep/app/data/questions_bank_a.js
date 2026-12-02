window.TTCS_QUESTIONS_BANK_A = [
  // ======================== MODULE 1 (14 questions: QB-M1-01 .. QB-M1-14) ========================
  {
    id: "QB-M1-01",
    moduleId: 1,
    lessonId: "M1-L1",
    conceptIds: ["kernel", "system-bus"],
    difficulty: "fundamental",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "4-layer computer system & user-space components",
    lectureRef: "Course 1, Slides 3–9",
    prompt: "Which of the following belong in **user space** rather than inside the **OS kernel**? (Select ALL that apply.)",
    options: [
      "The interrupt-driven process scheduler and memory allocator",
      "`/bin/bash` (interactive command-line shell)",
      "A relational database server or graphics middleware library",
      "`ls` and `grep` system utility binaries"
    ],
    correctIndices: [1, 2, 3],
    optionReasons: {
      "0": "Incorrect: CPU scheduling and memory management are core kernel subsystems.",
      "1": "Correct: shells are *system programs* running in unprivileged user space, outside the kernel.",
      "2": "Correct: middleware (databases, graphics stacks) and applications sit above the kernel.",
      "3": "Correct: standard CLI utilities are external system programs launched in user space."
    },
    explanation: "Course 1 Slide 9 strictly defines the **kernel** as the single continuously running core program; shells, utilities, middleware, and user apps all execute outside the kernel.",
    revisionTip: "Review Module 1 Lesson 1 (OS Kernel vs. System Programs vs. Middleware)."
  },
  {
    id: "QB-M1-02",
    moduleId: 1,
    lessonId: "M1-L1",
    conceptIds: ["system-bus", "dma"],
    difficulty: "intermediate",
    type: "fill",
    category: "Fill-in-the-Blank",
    sourceScope: "course",
    concept: "CPU caches reducing system bus contention",
    lectureRef: "Course 1, Slides 5–6",
    prompt: "To avoid stalling on slow main memory and reduce contention on the shared system bus, modern CPUs store recently accessed instructions and data inside fast on-chip _____.",
    acceptedAnswers: ["cache", "caches", "cpu cache", "cpu caches", "l1/l2/l3 cache"],
    inputPlaceholder: "hardware component",
    modelAnswer: "cache",
    explanation: "Course 1 Slide 6 shows each CPU core contains local **cache** memory; hitting cache avoids competing with DMA controllers on the common system bus.",
    revisionTip: "Review Module 1 Lesson 1 (Modern Computer Operation & Bus Contention)."
  },
  {
    id: "QB-M1-03",
    moduleId: 1,
    lessonId: "M1-L1",
    conceptIds: ["kernel"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Comparison",
    sourceScope: "course",
    concept: "Device viewpoints in Course 1",
    lectureRef: "Course 1, Slide 8",
    prompt: "Course 1 compares OS design priorities across devices. Which pairing accurately reflects **embedded systems** versus **supercomputers/mainframes**?",
    options: [
      "Embedded systems prioritize touchscreen responsiveness, whereas mainframes run directly on hardware without an OS kernel.",
      "Embedded systems run with little or no user interface, whereas mainframes maximize shared hardware utilization.",
      "Supercomputers prohibit multitasking to dedicate one CPU per user, whereas embedded controllers run full desktop GUIs.",
      "Both prioritize single-user interactive responsiveness and battery conservation over multi-user resource utilization."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Touchscreen responsiveness belongs to mobile/handheld viewpoints; mainframes rely heavily on resource-allocating OS kernels.",
      "2": "Supercomputers rely on heavy resource sharing/batching; embedded devices typically lack heavy GUIs.",
      "3": "Single-user convenience describes personal desktops/workstations, not mainframes."
    },
    explanation: "Course 1 Slide 8 contrasts desktops (ease + performance), mainframes/supercomputers (shared resource allocation), mobile (battery + touch/voice), and embedded systems (little/no UI).",
    revisionTip: "Review Module 1 Lesson 1 (Device Viewpoints table)."
  },
  {
    id: "QB-M1-04",
    moduleId: 1,
    lessonId: "M1-L1",
    conceptIds: ["dma", "interrupt"],
    difficulty: "advanced",
    type: "mcq",
    category: "Scenario",
    sourceScope: "course",
    concept: "Programmed I/O vs. DMA CPU overhead",
    lectureRef: "Course 1, Slide 6",
    prompt: "A 100 MB disk read runs on two machines: Machine A uses **Programmed I/O** and Machine B uses **DMA + Interrupts**. What happens to CPU utilization on Machine A compared to Machine B?",
    options: [
      "Machine A completes faster with lower CPU usage because controller registers bypass the shared system bus.",
      "Machine B spends more CPU cycles because the DMA controller triggers one hardware interrupt per byte transferred.",
      "Machine A's CPU busy-copies every word to RAM, whereas Machine B's CPU stays free until one completion interrupt.",
      "Both machines stall the CPU identically because handling DMA bus arbitration pauses all user-space threads."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "PIO still travels over the system bus via CPU load/store instructions and wastes CPU time.",
      "1": "DMA raises ONE interrupt per entire block transfer, not per byte.",
      "3": "DMA offloads byte movement to the controller hardware so the CPU executes other threads concurrently."
    },
    explanation: "In Programmed I/O, the CPU acts as the byte courier; DMA lets the controller stream the entire block straight into RAM and interrupt the CPU once at the end.",
    revisionTip: "Try toggling DMA vs. Programmed I/O in the M1-L1 animated visualizer."
  },
  {
    id: "QB-M1-05",
    moduleId: 1,
    lessonId: "M1-L2",
    conceptIds: ["mbr", "bios"],
    difficulty: "fundamental",
    type: "short",
    category: "Calculation",
    sourceScope: "supplementary",
    concept: "MBR Sector 0 byte budget",
    lectureRef: "Lecture 2, Slide 3",
    prompt: "A legacy MBR in sector 0 is 512 bytes total: 446 bytes of bootstrap code and 2 bytes for the `0x55AA` magic signature. How many bytes remain for the entire primary partition table (written as `<N> bytes` or `<N>`)?",
    acceptedAnswers: ["64", "64 bytes", "64 b", "64b"],
    inputPlaceholder: "bytes",
    modelAnswer: "64 bytes",
    explanation: "`512 - 446 - 2 = 64 bytes`, which holds exactly `4 × 16-byte` primary partition entries—explaining MBR's 4-primary-partition limit.",
    revisionTip: "Inspect the clickable Sector 0 bar in the Boot Relay Explorer."
  },
  {
    id: "QB-M1-06",
    moduleId: 1,
    lessonId: "M1-L2",
    conceptIds: ["gpt", "uefi", "mbr"],
    difficulty: "intermediate",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "supplementary",
    concept: "GPT structural upgrades over MBR",
    lectureRef: "Lecture 2, Slides 3–4",
    prompt: "Which of the following are genuine features of **GPT (GUID Partition Table)** compared to legacy **MBR**? (Select ALL that apply.)",
    options: [
      "Stores a **Backup GPT** header and partition array at the end of the disk, verified with **CRC32** checksums",
      "Restricts maximum disk capacity to **2 TiB** using 32-bit LBA sector counts",
      "Places a **Protective MBR** in LBA 0 so legacy MBR tools do not mistake the disk for unpartitioned space",
      "Supports **128 partitions** by default without needing an `extended`/`logical` container"
    ],
    correctIndices: [0, 2, 3],
    optionReasons: {
      "0": "Correct: GPT stores primary (LBA 1–33) and backup tables with CRC32 integrity checksums.",
      "1": "Incorrect: **2 TiB** is MBR's 32-bit limit; GPT uses 64-bit LBA (~9.4 ZB).",
      "2": "Correct: LBA 0 holds a dummy `0xEE` Protective MBR for backward safety.",
      "3": "Correct: GPT provides 128 equal partition slots by default (no extended/logical workaround)."
    },
    explanation: "GPT solves MBR's 2 TiB limit, 4-partition limit, and lack of redundancy/checksums while preserving a Protective MBR at sector 0.",
    revisionTip: "Review Module 1 Lesson 2 (`MBR` vs. `GPT` table) and the Concept Drawer for `gpt`."
  },
  {
    id: "QB-M1-07",
    moduleId: 1,
    lessonId: "M1-L2",
    conceptIds: ["uefi", "grub"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Comparison",
    sourceScope: "supplementary",
    concept: "UEFI EFI System Partition (ESP)",
    lectureRef: "Lecture 2, Slide 3",
    prompt: "On a modern UEFI + GPT Linux laptop, where does UEFI firmware locate the `.efi` bootloader binary (such as `grubx64.efi`)?",
    options: [
      "Inside a FAT32 **EFI System Partition (ESP)**, typically mounted at `/boot/efi`.",
      "Inside the 446-byte raw bootstrap code area at the start of LBA sector 0 (MBR).",
      "Inside the `/boot/grub` directory on an encrypted `ext4` root partition directly.",
      "Inside `/proc/efi` stored in non-volatile blocks on the primary GPT backup header."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Executing 446-byte raw code in LBA 0 is legacy **BIOS + MBR**, not UEFI.",
      "2": "UEFI firmware natively reads FAT32 on the ESP, not encrypted `ext4` root partitions.",
      "3": "`/proc` is an in-memory kernel pseudo-filesystem, not a boot partition."
    },
    explanation: "UEFI natively includes a FAT32 filesystem driver, allowing it to read `\\EFI\\...\\grubx64.efi` directly from the EFI System Partition.",
    revisionTip: "Review the `uefi` and `gpt` Concept Deep-Dives."
  },
  {
    id: "QB-M1-08",
    moduleId: 1,
    lessonId: "M1-L2",
    conceptIds: ["grub", "lilo"],
    difficulty: "advanced",
    type: "mcq",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "LILO vs. GRUB troubleshooting after kernel update",
    lectureRef: "Lecture 2, Slide 5",
    prompt: "After upgrading `/boot/vmlinuz` (so the kernel file now occupies different physical disk blocks), a legacy system using **LILO** fails to boot with garbage/hang, whereas a **GRUB** system boots normally. Why?",
    options: [
      "LILO only reads `ext2` partitions, whereas GRUB reformats `/boot` at every startup to re-index the new kernel blocks.",
      "GRUB copies `/boot/vmlinuz` into motherboard NVRAM on upgrade, whereas LILO expects the kernel inside sector 0.",
      "LILO requires PID 1 (`systemd`) to mount `/boot` first, whereas GRUB runs after the Linux kernel starts.",
      "LILO uses a hardcoded sector map that goes stale until `lilo` is re-run, whereas GRUB reads filesystems by path."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "GRUB only reads filesystems read-only; it never reformats `/boot`.",
      "1": "Motherboard NVRAM holds UEFI variables, not the multi-megabyte Linux kernel.",
      "2": "The kernel loads *before* PID 1 (`init`/`systemd`) starts."
    },
    explanation: "Lecture 2 Slide 5: because no OS filesystem drivers exist yet at boot, LILO hardcoded sector numbers (breaking when blocks move), whereas GRUB bundles lightweight FS drivers.",
    revisionTip: "Review Module 1 Lesson 2 (The Boot Loader's Chicken-and-Egg Problem)."
  },
  {
    id: "QB-M1-09",
    moduleId: 1,
    lessonId: "M1-L3",
    conceptIds: ["runlevels", "init-pid1"],
    difficulty: "fundamental",
    type: "fill",
    category: "Fill-in-the-Blank",
    sourceScope: "course",
    concept: "SysV single-user recovery runlevel",
    lectureRef: "Lecture 2, Slide 7",
    prompt: "In traditional System V runlevels (`0`–`6`), runlevel _____ boots into single-user administrative recovery mode (minimal services, root shell), whereas runlevel `5` starts multi-user mode with networking and GUI.",
    acceptedAnswers: ["1", "s", "1 / s", "1 or s"],
    inputPlaceholder: "runlevel number",
    modelAnswer: "1",
    explanation: "Runlevel `1` (or `S`) is single-user recovery mode; `0` = power-off, `2` = multi-user no net, `3` = multi-user + net (CLI), `4` = reserved, `5` = multi-user + net + GUI, `6` = reboot.",
    revisionTip: "Review Module 1 Lesson 3 (Runlevels 0–6 table)."
  },
  {
    id: "QB-M1-10",
    moduleId: 1,
    lessonId: "M1-L3",
    conceptIds: ["runlevels"],
    difficulty: "advanced",
    type: "mcq",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "Broken initdefault runlevel loop",
    lectureRef: "Lecture 2, Slide 7",
    prompt: "An administrator accidentally edits `/etc/inittab` to set `id:6:initdefault:`. What happens every time the machine powers on?",
    options: [
      "The system boots directly into single-user administrative recovery mode (`S`).",
      "The system starts `init`, enters runlevel `6`, and reboots in an endless loop.",
      "The system starts multi-user networking and launches the graphical desktop GUI.",
      "`init` rejects `6` as invalid in `/etc/inittab` and falls back to runlevel `3`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Single-user mode is runlevel `1`.",
      "2": "GUI multi-user mode is runlevel `5`.",
      "3": "`init` honors `initdefault`—which is why `0` (halt) and `6` (reboot) must never be set as `initdefault`."
    },
    explanation: "Module 1 Lesson 3 Sanity Check: setting `initdefault` to `0` (power-off) or `6` (reboot) causes immediate shutdown/reboot loops.",
    revisionTip: "Review Module 1 Lesson 3 Sanity Checks."
  },
  {
    id: "QB-M1-11",
    moduleId: 1,
    lessonId: "M1-L3",
    conceptIds: ["kernel"],
    difficulty: "intermediate",
    type: "mcq",
    category: "CLI Exercise",
    sourceScope: "course",
    concept: "Linux kernel build workflow (Course 1 Slide 15)",
    lectureRef: "Course 1, Slide 15",
    prompt: "When building a Linux kernel from source (`kernel.org`), which `make` sequence builds the compressed kernel, compiles loadable drivers, and installs those drivers into `/lib/modules/<ver>/`?",
    options: [
      "`make configure` -> `gcc -o /boot/vmlinuz` -> `make modules_load` -> `make clean`",
      "`make install` -> `make menuconfig` -> `make modules` -> `depmod /boot/vmlinuz`",
      "`make menuconfig` -> `make` -> `make modules` -> `make modules_install` -> `make install`",
      "`make menuconfig` -> `make modules_install` (into `/boot/vmlinuz`) -> `make install`"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Linux kernel builds use Kbuild `make` targets, not direct `gcc` on a single file.",
      "1": "Configuration (`menuconfig`) must precede compilation and installation.",
      "3": "Erratum E-01: `make modules_install` places `.ko` modules under `/lib/modules/<ver>/`, not inside `vmlinuz`."
    },
    explanation: "Course 1 Slide 15 + Erratum E-01: configure (`make menuconfig`), build kernel (`make`), build modules (`make modules`), install modules into `/lib/modules/` (`make modules_install`), and install kernel (`make install`).",
    revisionTip: "Review Erratum E-01 and Module 9 Lesson 2."
  },
  {
    id: "QB-M1-12",
    moduleId: 1,
    lessonId: "M1-L4",
    conceptIds: ["getty-login", "uid-gid"],
    difficulty: "fundamental",
    type: "tf",
    category: "Concept",
    sourceScope: "course",
    concept: "/etc/shells validation",
    lectureRef: "Lecture 2, Slide 10",
    prompt: "True or False: `/etc/shells` lists the valid login shells (such as `/bin/sh` and `/bin/bash`) recognized by tools like `chsh` on the system.",
    correctBool: true,
    explanation: "**True.** Lecture 2 Slide 10 introduces `/etc/shells` alongside `/bin/sh` and `/bin/bash`; tools such as `chsh` consult it to ensure a user's login shell is legitimate.",
    revisionTip: "Review Module 1 Lesson 4 (Login Files Walkthrough)."
  },
  {
    id: "QB-M1-13",
    moduleId: 1,
    lessonId: "M1-L4",
    conceptIds: ["getty-login", "env-vars"],
    difficulty: "intermediate",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "Environment variables initialized by /bin/login",
    lectureRef: "Lecture 2, Slide 9",
    prompt: "Which environment variables does `/bin/login` initialize for the newly authenticated user using fields from `/etc/passwd` before starting their shell? (Select ALL that apply.)",
    options: [
      "`USER`",
      "`SHELL`",
      "`LD_LIBRARY_PATH`",
      "`HOME`"
    ],
    correctIndices: [0, 1, 3],
    optionReasons: {
      "0": "Correct: Lecture 2 Slide 9 explicitly lists `USER` initialized from field 1 of `/etc/passwd`.",
      "1": "Correct: `SHELL` is initialized from field 7 of `/etc/passwd`.",
      "2": "Incorrect: `LD_LIBRARY_PATH` is a dynamic-linker search variable, not set from `/etc/passwd` during login.",
      "3": "Correct: `HOME` is initialized from field 6 of `/etc/passwd`."
    },
    explanation: "Lecture 2 Slide 9: after authenticating against `/etc/passwd` + `/etc/shadow`, `/bin/login` sets `USER`, `SHELL`, and `HOME` and executes the user's login shell.",
    revisionTip: "Review Module 1 Lesson 4 (5-Step Text Login Relay)."
  },
  {
    id: "QB-M1-14",
    moduleId: 1,
    lessonId: "M1-L4",
    conceptIds: ["getty-login", "init-pid1"],
    difficulty: "advanced",
    type: "mcq",
    category: "Scenario",
    sourceScope: "course",
    concept: "TTY virtual console switching vs. logout",
    lectureRef: "Lecture 2, Slides 8–9",
    prompt: "You are logged into `/dev/tty1` as `student` and press `Ctrl-Alt-F2`. What do you see on `tty2`, and what happens to your `bash` session on `tty1`?",
    options: [
      "`tty2` shows an independent `getty` `login:` prompt while your `bash` session on `tty1` stays active.",
      "Your `tty1` shell is logged out immediately and `init` drops the system into single-user runlevel `1`.",
      "`tty2` mirrors the exact `bash` session from `tty1`, sharing the same shell PID and environment.",
      "`Ctrl-Alt-F2` invokes `telinit 2`, switching the machine to multi-user mode without networking."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Switching virtual consoles never logs out or drops runlevel.",
      "2": "Each virtual terminal (`tty1`..`tty6`) has its own `getty` process and independent login session.",
      "3": "`Ctrl-Alt-F2` switches virtual terminal #2; it does NOT invoke `telinit 2`."
    },
    explanation: "`init` spawns a separate `getty` on each configured virtual terminal (`tty1`..`tty6`), so switching with `Ctrl-Alt-F1..F7` switches screens without killing active sessions.",
    revisionTip: "Review Module 1 Lessons 3 & 4 (Virtual Consoles vs. Runlevels)."
  },

  // ======================== MODULE 2 (14 questions: QB-M2-01 .. QB-M2-14) ========================
  {
    id: "QB-M2-01",
    moduleId: 2,
    lessonId: "M2-L1",
    conceptIds: ["uid-gid"],
    difficulty: "fundamental",
    type: "fill",
    category: "Fill-in-the-Blank",
    sourceScope: "course",
    concept: "Superuser root UID",
    lectureRef: "Lecture 2, Slide 14",
    prompt: "In Unix/Linux, the administrative superuser `root` always has numeric `UID` = _____ in `/etc/passwd`.",
    acceptedAnswers: ["0", "uid=0"],
    inputPlaceholder: "number",
    modelAnswer: "0",
    explanation: "Lecture 2 Slide 14: `root` always carries `UID = 0`, bypassing standard permission checks.",
    revisionTip: "Review Module 2 Lesson 1 (UIDs & root)."
  },
  {
    id: "QB-M2-02",
    moduleId: 2,
    lessonId: "M2-L1",
    conceptIds: ["setuid", "uid-gid"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Comparison",
    sourceScope: "course",
    concept: "Real vs. Effective vs. Saved Set-UID",
    lectureRef: "Lecture 3, Slide 13",
    prompt: "When regular user `bob` (`UID 1001`) executes `/usr/bin/passwd` (owned by `root`, mode `-rwsr-xr-x`), what are the process's **Real UID (RUID)** and **Effective UID (EUID)**?",
    options: [
      "`RUID = 0` (root), `EUID = 1001` (bob) — keeping effective permissions limited to bob.",
      "`RUID = 1001` (bob), `EUID = 1001` (bob) — failing on `/etc/shadow` with Permission Denied.",
      "`RUID = 0` (root), `EUID = 0` (root) — elevating bob to an unrestricted superuser session.",
      "`RUID = 1001` (bob), `EUID = 0` (root) — allowing `/etc/shadow` writes for bob's account."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Real UID tracks who *started* the process (`1001`), while Effective UID adopts the binary owner's UID (`0`) via Set-UID.",
      "1": "Because the Set-UID bit (`s`) is active on a `root`-owned file, EUID elevates to `0`.",
      "2": "RUID stays `1001` so `passwd` refuses to change other users' passwords without authorization."
    },
    explanation: "Lecture 3 Slide 13: Set-UID elevates **Effective UID** (used for kernel access checks) to the executable owner (`0`), while **Real UID** stays `bob` (`1001`).",
    revisionTip: "Test `passwd` in the Permissions & Set-UID Decision Cascade Lab (M2-L1)."
  },
  {
    id: "QB-M2-03",
    moduleId: 2,
    lessonId: "M2-L1",
    conceptIds: ["uid-gid"],
    difficulty: "intermediate",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "Fields of /etc/passwd and /etc/group",
    lectureRef: "Lecture 2, Slides 14–15",
    prompt: "Which statements accurately describe `/etc/passwd` and `/etc/group`? (Select ALL that apply.)",
    options: [
      "Any regular user can directly edit `/etc/passwd` to change their own UID to `0`.",
      "A single user can belong to one **primary GID** (in `/etc/passwd`) plus multiple **supplementary GIDs** (listed in `/etc/group`).",
      "The `x` in field 2 of `/etc/passwd` indicates the encrypted password hash is stored in `/etc/shadow`.",
      "Field 7 of `/etc/passwd` specifies the user's login shell (e.g., `/bin/bash`)."
    ],
    correctIndices: [1, 2, 3],
    optionReasons: {
      "0": "Incorrect: only `root` (`UID=0`) can write `/etc/passwd`.",
      "1": "Correct: Lecture 2 Slide 15 explains primary GID + supplementary GIDs from `/etc/group`.",
      "2": "Correct: `x` delegates hash storage to root-only `/etc/shadow`.",
      "3": "Correct: the 7 colon-separated fields end with `:home:login_shell`."
    },
    explanation: "`/etc/passwd` holds 7 fields (`name:x:UID:GID:GECOS:home:shell`), `/etc/group` adds supplementary groups, and only `root` may modify them.",
    revisionTip: "Review Module 2 Lesson 1 (Identity Databases)."
  },
  {
    id: "QB-M2-04",
    moduleId: 2,
    lessonId: "M2-L3",
    conceptIds: ["setuid", "umask"],
    difficulty: "advanced",
    type: "mcq",
    category: "Edge Case",
    sourceScope: "supplementary",
    concept: "Uppercase S vs. lowercase s in ls -l",
    lectureRef: "Lecture 3, Slides 13–15",
    prompt: "You run `ls -l tool` and see `-rwSr-xr-x 1 root root 14200 tool` (with an **uppercase `S`**). What does the uppercase `S` mean, and can anyone execute `tool` as owner?",
    options: [
      "Set-UID is **OFF** and the Sticky bit (`01000`) is enabled on the owner permission triad instead.",
      "Set-UID (`04000`) is enabled while owner execute (`x`) is **OFF**, preventing owner execution.",
      "The `S` indicates a special socket-backed binary whose execute bit is managed dynamically by `init`.",
      "Set-UID (`04000`) is active and forces non-root callers to run `tool` with `root`'s shell `umask`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Sticky bit appears in the others execute slot (`t`/`T`), not the owner slot.",
      "2": "File type `s` at position 0 marks a socket; `S` in the owner slot means Set-UID without `x`.",
      "3": "Set-UID elevates EUID to the file owner when executed with `x`, rather than altering shell `umask`."
    },
    explanation: "Lowercase `s` = Set-UID + `x` (`04755`); uppercase `S` = Set-UID without `x` (`04655`). Similarly, `T` = Sticky bit without others `x`.",
    revisionTip: "Review Module 2 Lesson 3 & `setuid` Concept Deep-Dive."
  },
  {
    id: "QB-M2-05",
    moduleId: 2,
    lessonId: "M2-L2",
    conceptIds: ["unix-file-types"],
    difficulty: "fundamental",
    type: "mcq",
    category: "Concept",
    sourceScope: "course",
    concept: "Identifying all 7 ls -l file type characters",
    lectureRef: "Lecture 3, Slide 12",
    prompt: "Match the first characters of `ls -l`: `p`, `s`, `c`, `b` in exact order:",
    options: [
      "program binary, symbolic link, compressed file, block file",
      "parent directory, sticky file, cached page, boot sector",
      "named pipe (FIFO), socket, character device, block device",
      "process entry, shell script, core dump, buffered stream"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Symlinks use `l`; regular executables use `-`.",
      "1": "Directories use `d`.",
      "3": "Processes live in `/proc` as directories (`d`) and regular files (`-`)."
    },
    explanation: "Lecture 3 Slide 12: `-` regular, `d` directory, `c` char device, `b` block device, `p` FIFO/pipe, `s` socket, `l` symbolic link.",
    revisionTip: "Inspect all 7 types in the Filesystem Tree Explorer (M2-L2)."
  },
  {
    id: "QB-M2-06",
    moduleId: 2,
    lessonId: "M2-L2",
    conceptIds: ["inode"],
    difficulty: "intermediate",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "What lives inside a Unix inode vs. directory",
    lectureRef: "Lecture 3, Slide 17; Lecture 9, Slide 11",
    prompt: "Which pieces of information are stored inside a file's **inode** rather than inside the parent directory? (Select ALL that apply.)",
    options: [
      "Owner `UID`, group `GID`, and `rwx` permission bits",
      "The file's human-readable filename (e.g., `report.txt`)",
      "Byte size, timestamps (`atime`/`mtime`/`ctime`), and hard-link count",
      "Pointers/addresses to the file's data blocks on disk"
    ],
    correctIndices: [0, 2, 3],
    optionReasons: {
      "0": "Correct: ownership and mode bits live in the inode.",
      "1": "Incorrect (Erratum E-02!): filenames live in the **directory entry**, mapped to an inode number.",
      "2": "Correct: size, timestamps, and link count live in the inode.",
      "3": "Correct: block pointers live in the inode."
    },
    explanation: "Erratum E-02: directories store `(filename, inode_number)` pairs; the inode stores everything else except the filename.",
    revisionTip: "Review Module 2 Lesson 2 and Erratum E-02."
  },
  {
    id: "QB-M2-07",
    moduleId: 2,
    lessonId: "M2-L3",
    conceptIds: ["umask"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Edge Case",
    sourceScope: "course",
    concept: "Directory execute (x) without read (r)",
    lectureRef: "Lecture 3, Slide 14",
    prompt: "Suppose directory `vault/` has mode `0711` (`drwx--x--x`) owned by `root`, and inside it `vault/secret.txt` is `0644`. What can a non-root user `alice` do?",
    options: [
      "`alice` cannot list `ls vault/`, but can `cat vault/secret.txt` if she knows its exact name.",
      "`alice` can list filenames via `ls vault/`, but gets Permission Denied on `cat vault/secret.txt`.",
      "`alice` can rename or delete `vault/secret.txt` with `rm` because `x` allows modifying entries.",
      "`alice` gets Permission Denied on both `ls vault/` and `cat vault/secret.txt` without `r`."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "That describes `r` without `x` (`0744`), the exact reverse.",
      "2": "Deleting files requires `w` + `x` on `vault/`.",
      "3": "`x` allows traversing to a known path (`vault/secret.txt`), and `0644` allows reading `secret.txt`."
    },
    explanation: "On a **directory**: `r` = list entries (`ls`), `w` = create/delete/rename entries (needs `x`), **`x` = traverse/access known filenames inside**.",
    revisionTip: "Review Module 2 Lesson 3 (`r`, `w`, `x` on directories vs. files)."
  },
  {
    id: "QB-M2-08",
    moduleId: 2,
    lessonId: "M2-L3",
    conceptIds: ["umask"],
    difficulty: "advanced",
    type: "short",
    category: "Calculation",
    sourceScope: "course",
    concept: "Bitwise umask calculation with 077 and 002",
    lectureRef: "Lecture 3, Slide 16",
    prompt: "With `umask 027`, what are the resulting **symbolic** permission strings (written as `-rwx..., drwx...`, including leading `-` and `d`) for a newly created regular file and directory?",
    acceptedAnswers: ["-rw-r-----, drwxr-x---", "-rw-r-----,drwxr-x---", "rw-r-----, rwxr-x---"],
    inputPlaceholder: "-rw-..., drwx...",
    modelAnswer: "-rw-r-----, drwxr-x---",
    explanation: "`umask 027` = `000 010 111`, so `~027` = `111 101 000`. File: `0666 & ~027 = 0640` (`-rw-r-----`). Dir: `0777 & ~027 = 0750` (`drwxr-x---`).",
    revisionTip: "Practice `umask 027` in the `chmod & umask` interactive calculator (M2-L3)."
  },
  {
    id: "QB-M2-09",
    moduleId: 2,
    lessonId: "M2-L4",
    conceptIds: ["symlink", "hard-link"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Edge Case",
    sourceScope: "supplementary",
    concept: "Relative path resolution inside symbolic links",
    lectureRef: "Lecture 3, Slide 18",
    prompt: "While your current working directory is `/home/student`, you run `$ ln -s config.ini sub/link.ini`. Where does `cat sub/link.ini` look for `config.ini`?",
    options: [
      "`/home/student/config.ini` — resolved relative to the CWD where `ln -s` was originally invoked.",
      "`$PWD/config.ini` — resolved relative to whichever directory the caller runs `cat` from later.",
      "Nowhere — `ln -s` rejects relative target paths and requires a canonical absolute target path.",
      "`/home/student/sub/config.ini` — resolved relative to the symlink's parent directory (`sub/`)."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Symlinks store the literal string `'config.ini'`; the kernel resolves it starting from `sub/` (the directory containing `link.ini`).",
      "1": "Resolution uses the symlink's parent directory (`sub/`), not the caller's `$PWD`.",
      "2": "`ln -s` accepts relative paths and stores the target string verbatim."
    },
    explanation: "Because a symlink simply stores a raw text path string, relative paths like `config.ini` are evaluated relative to the **directory containing the symlink (`sub/`)**, NOT your working directory!",
    revisionTip: "Review Module 2 Lesson 4 (`symlink` Concept Deep-Dive)."
  },
  {
    id: "QB-M2-10",
    moduleId: 2,
    lessonId: "M2-L4",
    conceptIds: ["hard-link", "symlink", "vfs"],
    difficulty: "intermediate",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "Hard links vs. symbolic links across filesystems and directories",
    lectureRef: "Lecture 3, Slides 17–18",
    prompt: "Which operations require a **symbolic link (`ln -s`)** because a **hard link (`ln`)** is disallowed? (Select ALL that apply.)",
    options: [
      "Linking `/home/ana/usb_data` to a file sitting on a different mounted USB partition `/mnt/usb/data.txt`",
      "Creating a link to a **directory** as a normal non-root user",
      "Creating a second equal filename in the **same** `ext4` directory that survives `rm` of the first filename",
      "Linking to a target path that does not exist yet (creating a pre-staged dangling link)"
    ],
    correctIndices: [0, 1, 3],
    optionReasons: {
      "0": "Correct: hard links cannot cross filesystem/partition boundaries because inode numbers are per-filesystem.",
      "1": "Correct: non-root users cannot hard-link directories (prevents directory loops).",
      "2": "Incorrect: surviving `rm` of the original in the same FS is the exact job of a **hard link**!",
      "3": "Correct: `ln -s` stores any path string even if the target doesn't exist yet; `ln` requires an existing target inode."
    },
    explanation: "Lecture 3 Slides 17–18: hard links are restricted to the same filesystem and non-directories; symlinks work across filesystems, on directories, and even with nonexistent targets.",
    revisionTip: "Experiment with hard vs. symlinks in the Inode Links Graph Simulator (M2-L4)."
  },
  {
    id: "QB-M2-11",
    moduleId: 2,
    lessonId: "M2-L4",
    conceptIds: ["symlink", "inode"],
    difficulty: "fundamental",
    type: "mcq",
    category: "Output Trace",
    sourceScope: "course",
    concept: "Identifying a symlink in ls -l output",
    lectureRef: "Lecture 3, Slides 12 & 18",
    prompt: "Which line of `ls -l` output represents a **symbolic link**?",
    options: [
      "`-rw-r--r-- 2 student student 512 Dec 1 10:00 hard_link_file`",
      "`lrwxrwxrwx 1 student student 10 Dec 1 10:00 link -> target`",
      "`prw-r--r-- 1 student student 0 Dec 1 10:00 named_pipe_fifo`",
      "`drwxr-xr-x 2 student student 4096 Dec 1 10:00 docs_dir_entry`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Type `-` with link count `2` is a regular file with 2 **hard links**.",
      "2": "Type `p` is a named pipe (FIFO).",
      "3": "Type `d` is a directory."
    },
    explanation: "A symlink starts with **`l`**, typically displays `rwxrwxrwx` on the link itself, has size equal to the target string length (`12`), and shows `-> target`.",
    revisionTip: "Review Module 2 Lessons 2 & 4."
  },
  {
    id: "QB-M2-12",
    moduleId: 2,
    lessonId: "M2-L4",
    conceptIds: ["hard-link", "vfs"],
    difficulty: "intermediate",
    type: "tf",
    category: "Comparison",
    sourceScope: "course",
    concept: "mv same-filesystem vs. cross-filesystem behavior",
    lectureRef: "Lecture 4, Slide 3",
    prompt: "True or False: Moving a 10 GB file with `mv` within the **same** filesystem copies all 10 GB of data blocks to a new inode before deleting the old one.",
    correctBool: false,
    explanation: "**False.** Inside the same filesystem, `mv` simply renames/re-links the directory entry to the **same inode** (0 data bytes copied, instant). Only cross-filesystem `mv` copies bytes and unlinks.",
    revisionTip: "Review Module 2 Lesson 4 (`mv` vs. `cp`)."
  },
  {
    id: "QB-M2-13",
    moduleId: 2,
    lessonId: "M2-L4",
    conceptIds: ["file-descriptors"],
    difficulty: "fundamental",
    type: "short",
    category: "CLI Exercise",
    sourceScope: "course",
    concept: "Checking current terminal device path",
    lectureRef: "Lecture 2, Slide 20",
    prompt: "Which command (shown as `/usr/bin/...` in Lecture 2 Slide 20) prints the device filename of the terminal connected to standard input (e.g., `/dev/pts/0` or `/dev/tty1`)?",
    acceptedAnswers: ["tty", "/usr/bin/tty"],
    inputPlaceholder: "command",
    modelAnswer: "tty",
    explanation: "`tty` (`/usr/bin/tty`) prints the terminal pathname associated with standard input (FD 0).",
    revisionTip: "Review Module 2 Lesson 4 (File Descriptors)."
  },
  {
    id: "QB-M2-14",
    moduleId: 2,
    lessonId: "M2-L2",
    conceptIds: ["inode", "unix-file-types"],
    difficulty: "advanced",
    type: "mcq",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "Inspecting inode metadata with stat & ls -i",
    lectureRef: "Lecture 2, Slide 16; Lecture 3, Slides 12–17",
    prompt: "You run `ls -i /bin/sh /usr/bin/dash` and see both entries print the exact same inode number (`#131082`), or `stat /bin/sh` says `File: /bin/sh -> dash`. Which statement accurately explains how to distinguish a hard link from a symlink when inspecting metadata?",
    options: [
      "Hard links show `h` at position 0 in `ls -l` with link count `1`, whereas symlinks show `s` and share the target's UID.",
      "Symlinks share the exact same inode number as their target file, whereas hard links allocate a distinct new inode.",
      "Hard links share the same inode number in `ls -i`, whereas a symlink has its own inode, type `l`, and `-> target`.",
      "`stat` inspects magic bytes inside the file header and filename extensions like `.lnk` to classify symlinks vs. hard links."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Position 0 of `ls -l` is `-` for regular hard-linked files and `l` for symlinks (`s` is a socket).",
      "1": "That is completely backwards: hard links share the target's inode; symlinks get their own separate inode.",
      "3": "Linux ignores filename extensions and reads the inode file-type mode bits (`S_IFLNK`)."
    },
    explanation: "Hard links share one inode number (`ls -i`) and show type `-` in `ls -l`; symlinks allocate a separate inode of type `l` storing the target path string.",
    revisionTip: "Compare inode numbers in the Inode Links Graph (M2-L4) and Filesystem Tree Explorer (M2-L2)."
  },

  // ======================== MODULE 3 (14 questions: QB-M3-01 .. QB-M3-14) ========================
  {
    id: "QB-M3-01",
    moduleId: 3,
    lessonId: "M3-L1",
    conceptIds: ["env-vars"],
    difficulty: "fundamental",
    type: "mcq",
    category: "CLI Exercise",
    sourceScope: "course",
    concept: "C main() accessing exported environment variables",
    lectureRef: "Lecture 3, Slide 5",
    prompt: "In C on Unix/Linux (Lecture 3 Slide 5), what is the 3-parameter `main` signature that receives exported environment variables directly?",
    options: [
      "`int main(int argc, char *argv[], char *envp[])`",
      "`int main(int envc, FILE *stdin, FILE *stdout)`",
      "`int main(int argc, char *argv[], char **PATH)`",
      "`int main(int pid, char *envv[], char *shell[])`"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Standard streams are global `FILE*` pointers, not `main` parameters.",
      "2": "Environment variables are passed as a `NULL`-terminated `char *envp[]` array of `KEY=VALUE` strings.",
      "3": "`main` never receives `pid` or `shell[]` as arguments."
    },
    explanation: "Lecture 3 Slide 5 explicitly shows `int main(int argc, char* argv[], char *envp[])` for accessing exported environment strings (`KEY=VALUE`).",
    revisionTip: "Review Module 3 Lesson 1 (`envp[]` & `export`)."
  },
  {
    id: "QB-M3-02",
    moduleId: 3,
    lessonId: "M3-L1",
    conceptIds: ["bash-startup", "env-vars"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "Executing ./env.sh vs. source env.sh",
    lectureRef: "Lecture 3, Slide 6",
    prompt: "You add `export JAVA_HOME=/opt/jdk` to `setup.sh` and run `$ ./setup.sh`. Afterwards, `echo $JAVA_HOME` in your terminal prints nothing! Why?",
    options: [
      "`export` only persists when placed inside `/etc/profile` or `~/.bash_logout` for login shells to parse.",
      "Bash strips variables containing underscores when a non-interactive script exits back to the terminal.",
      "`export` writes to `/etc/environment` on disk, which only takes effect after a full system reboot.",
      "`./setup.sh` runs in a child subshell whose exported variables never propagate up; use `source setup.sh`."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`~/.bash_logout` runs only when exiting a login shell; `/etc/profile` works because login shells source it.",
      "1": "Underscores are completely valid in Bash variable names.",
      "2": "Environment variables are per-process in RAM—no reboot needed, just run in the current shell with `source`/`.`."
    },
    explanation: "Running `./setup.sh` forks a child shell; `export` propagates downward to children, NEVER upward to the parent. `source setup.sh` runs inside the current shell.",
    revisionTip: "Review Module 3 Lesson 1 (`source` / `.` vs. subshell execution)."
  },
  {
    id: "QB-M3-03",
    moduleId: 3,
    lessonId: "M3-L1",
    conceptIds: ["bash-startup"],
    difficulty: "intermediate",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "Login shell startup & logout files",
    lectureRef: "Lecture 3, Slide 6",
    prompt: "Which files belong to a Bash **login** shell's startup or exit lifecycle? (Select ALL that apply.)",
    options: [
      "`/etc/profile` (system-wide startup)",
      "The first existing file among `~/.bash_profile`, `~/.bash_login`, or `~/.profile`",
      "`~/.bash_logout` (executed when exiting the login shell)",
      "`/etc/rc3.d/S01bashrc` (runlevel 3 shell rc script)"
    ],
    correctIndices: [0, 1, 2],
    optionReasons: {
      "0": "Correct: `/etc/profile` runs first for login shells.",
      "1": "Correct: Bash checks `~/.bash_profile`, `~/.bash_login`, then `~/.profile` in that order.",
      "2": "Correct: `~/.bash_logout` runs on login shell exit (e.g. `exit` or `Ctrl-D`).",
      "3": "Incorrect: `/etc/rc3.d/` holds SysV service init symlinks, not Bash user startup files."
    },
    explanation: "Lecture 3 Slide 6 traces `/etc/profile` -> `~/.bash_profile` (or `bash_login`/`profile`) -> `~/.bash_logout`, plus `~/.bash_history`.",
    revisionTip: "Review Module 3 Lesson 1 (Bash Startup & Logout Files)."
  },
  {
    id: "QB-M3-04",
    moduleId: 3,
    lessonId: "M3-L1",
    conceptIds: ["env-vars"],
    difficulty: "advanced",
    type: "fill",
    category: "Fill-in-the-Blank",
    sourceScope: "course",
    concept: "PS1 and PS2 prompts in Bash",
    lectureRef: "Lecture 3, Slide 3",
    prompt: "In Bash, `PS1` defines the primary command prompt, while _____ defines the secondary continuation prompt (such as `> `) shown when a quote or `<< EOF` here-document spans multiple lines.",
    acceptedAnswers: ["ps2", "$ps2"],
    inputPlaceholder: "variable name",
    modelAnswer: "PS2",
    explanation: "Lecture 3 Slide 3 notes **`PS1`** (primary prompt) and **`PS2`** (secondary continuation prompt).",
    revisionTip: "Review Module 3 Lesson 1 & `01_SYLLABUS_AUDIT.md` L3 S3."
  },
  {
    id: "QB-M3-05",
    moduleId: 3,
    lessonId: "M3-L2",
    conceptIds: ["pipeline"],
    difficulty: "intermediate",
    type: "short",
    category: "Output Trace",
    sourceScope: "course",
    concept: "Short-circuit command list (&& and ||)",
    lectureRef: "Lecture 3, Slide 8",
    prompt: "What exact single line does this command list print?\n`false && echo ONE || echo TWO && echo THREE`",
    acceptedAnswers: ["TWO THREE", "TWO\nTHREE"],
    inputPlaceholder: "printed words",
    modelAnswer: "TWO THREE",
    explanation: "Bash evaluates `&&` and `||` with equal precedence strictly left-to-right: `false` (exit 1) skips `echo ONE` (status stays 1) -> `|| echo TWO` runs and exits 0 -> `&& echo THREE` runs! Output: `TWO` then `THREE`.",
    revisionTip: "Test short-circuit lists in the Animated Terminal Simulator (M3-L2)."
  },
  {
    id: "QB-M3-06",
    moduleId: 3,
    lessonId: "M3-L2",
    conceptIds: ["job-control"],
    difficulty: "fundamental",
    type: "mcq",
    category: "CLI Exercise",
    sourceScope: "course",
    concept: "Resuming a stopped job in the background",
    lectureRef: "Lecture 3, Slide 9",
    prompt: "You started `tar -czf big.tar.gz /data` in the foreground, paused it with `Ctrl-Z`, and `jobs` displays `[1]+ Stopped tar -czf big.tar.gz /data`. How do you resume it **running in the background**?",
    options: [
      "`fg %1`",
      "`bg %1`",
      "`kill -9 %1`",
      "`exec %1`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`fg %1` brings the job back into the **foreground**.",
      "2": "`kill -9 %1` destroys the job with `SIGKILL`.",
      "3": "`exec` replaces the shell process and does not take job specs `%1`."
    },
    explanation: "Lecture 3 Slide 9 lists both `bg %n` and `%n &` to resume a stopped job in the background.",
    revisionTip: "Review Module 3 Lesson 2 (Job Control)."
  },
  {
    id: "QB-M3-07",
    moduleId: 3,
    lessonId: "M3-L2",
    conceptIds: ["job-control"],
    difficulty: "intermediate",
    type: "short",
    category: "CLI Exercise",
    sourceScope: "course",
    concept: "echo -e escape sequences (\\v, \\b, \\a)",
    lectureRef: "Lecture 3, Slide 11",
    prompt: "In `echo -e \"A\\bB\"`, what single character remains visible on a standard terminal after `\\b` (backspace) is interpreted?",
    acceptedAnswers: ["B"],
    inputPlaceholder: "character",
    modelAnswer: "B",
    explanation: "Lecture 3 Slide 11 lists `echo -e` backslash escapes (`\\a`, `\\b`, `\\n`, `\\r`, `\\t`, `\\v`): `\\b` moves the cursor back 1 column so `B` overwrites `A`.",
    revisionTip: "Review Module 3 Lesson 2 (External `echo -e` escapes)."
  },
  {
    id: "QB-M3-08",
    moduleId: 3,
    lessonId: "M3-L2",
    conceptIds: ["job-control"],
    difficulty: "advanced",
    type: "mcq",
    category: "CLI Exercise",
    sourceScope: "course",
    concept: "History expansion (!n, !-n, !?string?)",
    lectureRef: "Lecture 3, Slide 10",
    prompt: "Which Bash history expansion re-runs the most recent command containing the substring `gcc` anywhere on the command line (not necessarily at the start)?",
    options: [
      "`!gcc`",
      "`!-1`",
      "`!?gcc?`",
      "`^gcc^clang`"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`!gcc` only matches commands that **start** with `gcc`.",
      "1": "`!-1` always runs the immediately previous command regardless of text.",
      "3": "`^old^new` substitutes `old` -> `new` in the previous command only."
    },
    explanation: "Lecture 3 Slide 10: `!string` matches prefix; `!?string?` matches any command containing `string` anywhere; `^str1^str2` edits the previous command.",
    revisionTip: "Review Module 3 Lesson 2 (History Expansion)."
  },
  {
    id: "QB-M3-09",
    moduleId: 3,
    lessonId: "M3-L3",
    conceptIds: ["glob-vs-regex"],
    difficulty: "fundamental",
    type: "mcq",
    category: "Comparison",
    sourceScope: "course",
    concept: "Glob ? vs. Regex . and ?",
    lectureRef: "Lecture 4, Slide 4",
    prompt: "If you pass `a?.txt` to `ls a?.txt` (shell glob) vs. `grep -E 'a?.txt'` (ERE regex), how does `?` behave in each?",
    options: [
      "In `ls`, `?` matches one char; in `grep -E`, `a?` means 0 or 1 `a` and `.` matches any char.",
      "Both `ls` and `grep -E` treat `?` identically as zero or one occurrences of `a` before `.txt`.",
      "Both `ls` and `grep -E` treat `?` as any single char and `.` as a literal period separator.",
      "In `ls`, `?` matches zero or more chars; in `grep -E`, `?` requires at least one digit before `.txt`."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Shell globs use `?` for '1 char'; regex uses `?` as quantifier '0 or 1 of previous atom'.",
      "2": "Regex uses `.` (not `?`) for 'any single char', and unescaped `.` in `'a?.txt'` isn't even a literal dot.",
      "3": "In `ls`, `*` (not `?`) matches zero or more chars; in `grep -E`, `?` is 0 or 1 of the preceding atom."
    },
    explanation: "Erratum E-05: Shell globs (`?` = 1 char, `*` = any string) and Regex (`.` = 1 char, `?` = 0 or 1 of prev atom, `*` = 0+ of prev atom) use the same symbols with completely different meanings!",
    revisionTip: "Compare both modes side-by-side in the Glob vs. Regex Live Matcher (M3-L3)."
  },
  {
    id: "QB-M3-10",
    moduleId: 3,
    lessonId: "M3-L3",
    conceptIds: ["glob-vs-regex"],
    difficulty: "intermediate",
    type: "fill",
    category: "Fill-in-the-Blank",
    sourceScope: "course",
    concept: "Negated character class in glob vs. regex",
    lectureRef: "Lecture 4, Slide 4",
    prompt: "Inside a Regex bracket expression, `[^0-9]` matches any character that is NOT a digit; inside a POSIX shell pathname glob, negation uses `[_____0-9]` (single character symbol).",
    acceptedAnswers: ["!", "!0-9"],
    inputPlaceholder: "symbol",
    modelAnswer: "!",
    explanation: "POSIX shell globs standardize **`[!...]`** for negated character sets (whereas Regex uses **`[^...]`**).",
    revisionTip: "Review Module 3 Lesson 3 (Glob vs. Regex)."
  },
  {
    id: "QB-M3-11",
    moduleId: 3,
    lessonId: "M3-L3",
    conceptIds: ["glob-vs-regex"],
    difficulty: "advanced",
    type: "tf",
    category: "Edge Case",
    sourceScope: "course",
    concept: "Unquoted regex expanded by shell globbing",
    lectureRef: "Lecture 4, Slide 4",
    prompt: "True or False: If your current directory contains a file named `ab.txt`, running `grep a*.txt notes.log` (without quotes around `a*.txt`) causes Bash to expand `a*.txt` into `ab.txt` *before* `grep` even starts.",
    correctBool: true,
    explanation: "**True!** Unquoted `*`, `?`, and `[...]` are expanded by the shell as filename globs before `grep` executes—which is why regex patterns should always be wrapped in single quotes `'...'`.",
    revisionTip: "Review Module 3 Lesson 3 & `glob-vs-regex` Concept Deep-Dive."
  },
  {
    id: "QB-M3-12",
    moduleId: 3,
    lessonId: "M3-L4",
    conceptIds: ["grep-find"],
    difficulty: "fundamental",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "Essential grep flags (-w, -n, -i, -v)",
    lectureRef: "Lecture 4, Slide 5",
    prompt: "Which statements correctly describe `grep` flags from Lecture 4 Slide 5? (Select ALL that apply.)",
    options: [
      "`-w` matches whole words only (so `port` does not match `import`)",
      "`-n` prefixes each matching output line with its 1-based line number",
      "`-v` prints only lines that do **NOT** match the pattern",
      "`-i` instructs `grep` to modify matching files in place"
    ],
    correctIndices: [0, 1, 2],
    optionReasons: {
      "0": "Correct: `-w` enforces word boundaries around the match.",
      "1": "Correct: `-n` displays line numbers.",
      "2": "Correct: `-v` inverts match selection.",
      "3": "Incorrect: `-i` makes pattern matching **case-insensitive** (`sed -i` edits in place, not `grep -i`)."
    },
    explanation: "Lecture 4 Slide 5 covers `grep` `-r`/`-R`, `-i` (ignore case), `-n` (line numbers), `-w` (whole word), and `-v` (invert match).",
    revisionTip: "Review Module 3 Lesson 4 (`grep` flags)."
  },
  {
    id: "QB-M3-13",
    moduleId: 3,
    lessonId: "M3-L4",
    conceptIds: ["grep-find"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Comparison",
    sourceScope: "course",
    concept: "grep -r vs. grep -R symlink traversal",
    lectureRef: "Lecture 4, Slide 5",
    prompt: "Suppose `proj/link_to_logs` is a symbolic link pointing to `/var/log`. What is the difference between `grep -r ERR proj/` and `grep -R ERR proj/`?",
    options: [
      "`grep -r` searches all subdirectories recursively, whereas `grep -R` inspects only the top-level directory.",
      "`grep -R` searches files in reverse bottom-to-top order, whereas `grep -r` reads lines top-to-bottom.",
      "`grep -r` follows all directory symlinks automatically, whereas `grep -R` stops whenever it encounters a symlink.",
      "`grep -R` follows symbolic links during recursion, while `grep -r` skips symlinks inside subdirectories."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Both `-r` and `-R` are recursive.",
      "1": "Neither searches lines bottom-to-top.",
      "2": "GNU `grep` does the reverse: `-R` dereferences symlinks during recursion while `-r` ignores nested symlinks."
    },
    explanation: "Lecture 4 Slide 5 & Module 3 Lesson 4: `-R` dereferences symbolic links during recursive traversal; `-r` only reads symlinks named directly on the command line.",
    revisionTip: "Review Module 3 Lesson 4 (`grep -r` vs. `-R`)."
  },
  {
    id: "QB-M3-14",
    moduleId: 3,
    lessonId: "M3-L4",
    conceptIds: ["grep-find"],
    difficulty: "advanced",
    type: "short",
    category: "CLI Exercise",
    sourceScope: "course",
    concept: "find -exec command placeholder and terminator",
    lectureRef: "Lecture 4, Slide 6",
    prompt: "In `find /tmp -type f -name '*.tmp' -exec rm {} \\;`, what two characters represent the matched filepath inside the `-exec` command?",
    acceptedAnswers: ["{}"],
    inputPlaceholder: "placeholder",
    modelAnswer: "{}",
    explanation: "`{}` is replaced by each matched pathname found by `find`, and `\\;` marks the end of the `-exec` command without the shell interpreting `;`.",
    revisionTip: "Review Module 3 Lesson 4 (`find -exec`)."
  },

  // ======================== MODULE 4 (14 questions: QB-M4-01 .. QB-M4-14) ========================
  {
    id: "QB-M4-01",
    moduleId: 4,
    lessonId: "M4-L1",
    conceptIds: ["c-memory-map", "elf-segments"],
    difficulty: "fundamental",
    type: "mcq",
    category: "Concept",
    sourceScope: "course",
    concept: "Stack vs. Heap growth directions",
    lectureRef: "Lecture 4, Slide 8",
    prompt: "In the standard C process virtual memory diagram (Lecture 4 Slide 8), how do the **Heap** and **Stack** grow as memory is allocated?",
    options: [
      "Both the **Heap** and **Stack** grow downward from high virtual memory toward `.bss`.",
      "The **Heap** grows upward toward higher addresses while the **Stack** grows downward toward lower addresses.",
      "The **Stack** sits below `.text` and grows downward while the **Heap** grows upward from `envp`.",
      "The **Heap** grows downward into `.bss` while the **Stack** expands upward into kernel space."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Only the Stack grows downward; the Heap grows upward.",
      "2": "`text` sits at the bottom (low addresses); Stack sits near the top below `argc/argv/envp`.",
      "3": "`.bss` sits *below* the Heap, so Heap grows upward away from `.bss`."
    },
    explanation: "Lecture 4 Slide 8: Low->High order is `text`, `initialized data`, `uninitialized data (.bss)`, `heap ↑`, free virtual gap, `stack ↓`, `argc/argv/envp`.",
    revisionTip: "Inspect each line in the C 6-Region Memory Map Lab (M4-L1)."
  },
  {
    id: "QB-M4-02",
    moduleId: 4,
    lessonId: "M4-L1",
    conceptIds: ["c-memory-map", "elf-segments"],
    difficulty: "intermediate",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "Mapping C variables to ELF/memory regions",
    lectureRef: "Lecture 4, Slide 8",
    prompt: "Given the C snippet outside `main()`: `int count = 5; int buf[100]; void f() { int k = 1; char *p = malloc(32); }`, which variable-to-region mappings are accurate? (Select ALL that apply.)",
    options: [
      "`count` lives in **Initialized Data (`.data`)**",
      "`buf` lives in **Uninitialized Data (`.bss`)**",
      "The 32-byte block pointed to by `p` lives in **`.text`**",
      "`k` and the pointer variable `p` live on the **Stack** inside `f()`'s frame"
    ],
    correctIndices: [0, 1, 3],
    optionReasons: {
      "0": "Correct: global variable with explicit initializer `= 5` goes into `.data`.",
      "1": "Correct: uninitialized global array goes into `.bss`.",
      "2": "Incorrect: `malloc(32)` allocates memory on the **Heap**, whereas `.text` holds read-only machine code.",
      "3": "Correct: local variables inside `f()` reside on the Stack."
    },
    explanation: "Globals with/without initializers go to `.data`/`.bss`; function locals (`k`, `p`) live on the Stack; `malloc()` allocations live on the Heap.",
    revisionTip: "Step through the C Memory Map interactive widget (M4-L1)."
  },
  {
    id: "QB-M4-03",
    moduleId: 4,
    lessonId: "M4-L1",
    conceptIds: ["process"],
    difficulty: "intermediate",
    type: "fill",
    category: "Fill-in-the-Blank",
    sourceScope: "course",
    concept: "Zombie vs. Orphan processes",
    lectureRef: "Lecture 4, Slide 7; Lecture 2, Slide 6",
    prompt: "When a child process exits before its parent calls `wait()`, the child remains briefly in the process table in state `Z` (holding its exit status) as a _____ process; if the parent exits first, PID 1 adopts the child as an orphan.",
    acceptedAnswers: ["zombie", "defunct"],
    inputPlaceholder: "process state",
    modelAnswer: "zombie",
    explanation: "A terminated child whose exit code has not yet been reaped via `wait()` is a **zombie** (`Z` / `<defunct>` in `ps`).",
    revisionTip: "Try `exit()` without `wait()` in the Process Lifecycle Animator (M4-L2)."
  },
  {
    id: "QB-M4-04",
    moduleId: 4,
    lessonId: "M4-L1",
    conceptIds: ["c-memory-map"],
    difficulty: "advanced",
    type: "mcq",
    category: "Troubleshooting",
    sourceScope: "supplementary",
    concept: "Dangling pointer to local stack variable",
    lectureRef: "Lecture 4, Slide 8",
    prompt: "A C function `int *bad() { int x = 42; return &x; }` compiles with a warning and returns garbage or crashes later. Why?",
    options: [
      "`x` was allocated on the Heap and garbage-collected automatically when `bad()` exited scope.",
      "`x` was placed in `.bss` and zeroed out by the dynamic linker as soon as `bad()` returned.",
      "`x` lived on `bad()`'s Stack frame, which is popped on return, leaving `&x` as a dangling pointer.",
      "The C ABI forbids returning pointer types from non-`void` functions without a `malloc()` cast."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Local non-`malloc` variables live on the Stack, not the Heap, and C has no automatic garbage collection.",
      "1": "Automatic local variables do not reside in `.bss`.",
      "3": "C functions can validly return pointers to Heap (`malloc`) or static/global memory."
    },
    explanation: "Stack frames vanish when a function returns; returning the address of a local stack variable creates a classic dangling pointer bug.",
    revisionTip: "Review Module 4 Lesson 1 (`c-memory-map` Concept Deep-Dive)."
  },
  {
    id: "QB-M4-05",
    moduleId: 4,
    lessonId: "M4-L2",
    conceptIds: ["ipc-models"],
    difficulty: "fundamental",
    type: "tf",
    category: "Comparison",
    sourceScope: "course",
    concept: "Shared memory speed vs. synchronization responsibility",
    lectureRef: "Lecture 4, Slides 9–10",
    prompt: "True or False: Once the kernel maps a **shared memory** region into two processes, reading and writing inside that region runs at memory speed without a kernel system call on every transfer, though the processes must synchronize access themselves.",
    correctBool: true,
    explanation: "**True.** Lecture 4 Slide 10 contrasts Shared Memory (kernel only needed for initial setup; fast memory-speed access; user-level sync needed) against Message Passing (kernel mediates every `send`/`receive`).",
    revisionTip: "Review Module 4 Lesson 2 (Shared Memory vs. Message Passing)."
  },
  {
    id: "QB-M4-06",
    moduleId: 4,
    lessonId: "M4-L2",
    conceptIds: ["ipc-models"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Comparison",
    sourceScope: "course",
    concept: "Asynchronous (non-blocking) send and receive",
    lectureRef: "Lecture 4, Slide 13",
    prompt: "In **asynchronous** message passing (`non-blocking send` + `non-blocking receive`), what happens when Receiver calls `receive()` on an empty mailbox?",
    options: [
      "`receive()` returns immediately with `null` instead of sleeping until a message arrives.",
      "`receive()` puts the calling process to sleep until a sender writes into the mailbox.",
      "Both Sender and Receiver block together in a synchronous **rendez-vous** until copied.",
      "The kernel raises `SIGPIPE` on the receiver and unlinks the empty mailbox from memory."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Sleeping until data arrives is **blocking (synchronous) receive**.",
      "2": "A **rendez-vous** requires **both** `send` and `receive` to be **blocking**.",
      "3": "Mailboxes persist until explicitly deleted, and empty non-blocking `receive()` simply returns `null`."
    },
    explanation: "Lecture 4 Slide 13: non-blocking `send` resumes immediately after queueing, and non-blocking `receive` returns either a waiting message or `null`.",
    revisionTip: "Review Module 4 Lesson 2 Sanity Checks."
  },
  {
    id: "QB-M4-07",
    moduleId: 4,
    lessonId: "M4-L2",
    conceptIds: ["process", "ipc-models"],
    difficulty: "advanced",
    type: "mcq",
    category: "Scenario",
    sourceScope: "course",
    concept: "Process state transitions on blocking I/O / IPC",
    lectureRef: "Lecture 4, Slides 7–13",
    prompt: "Process P is executing on a CPU core (`RUNNING`) and invokes a **blocking `receive()`** on an empty IPC mailbox. Which state does the OS scheduler move Process P into?",
    options: [
      "`ZOMBIE` (terminated and awaiting `wait()` from its parent process).",
      "`READY` (kept on the run queue while polling the mailbox every tick).",
      "`WAITING` / `BLOCKED` (sleeping until a message arrives, freeing the CPU).",
      "`RUNNING` (spinning in kernel mode at 100% CPU until data arrives)."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`ZOMBIE` only occurs after a process exits.",
      "1": "`READY` means runnable and waiting for a CPU core, not sleeping on IPC.",
      "3": "Blocking primitives put the process to sleep (`WAITING`) so other `READY` processes can use the CPU."
    },
    explanation: "Blocking IPC/I/O transitions a `RUNNING` process to `WAITING` (`Blocked`); when the message or IRQ arrives, the kernel moves it back to `READY`.",
    revisionTip: "Step through the Process State Machine Animator in M4-L2!"
  },
  {
    id: "QB-M4-08",
    moduleId: 4,
    lessonId: "M4-L3",
    conceptIds: ["named-pipe"],
    difficulty: "fundamental",
    type: "mcq",
    category: "Concept",
    sourceScope: "course",
    concept: "Anonymous pipe vs. Named pipe (FIFO) process relationship",
    lectureRef: "Lecture 4, Slide 14",
    prompt: "Two completely **unrelated** programs started by different users in separate terminals need to stream bytes from Program A to Program B using standard file paths. Which pipe mechanism works?",
    options: [
      "An anonymous shell pipe `|`, backed by a hidden file in `/tmp`",
      "A **named pipe (FIFO)** created with `mkfifo /tmp/myfifo`",
      "A POSIX `pipe()` FD pair printed as integers via `printf`",
      "A shared shell variable exported via `export PIPE=/tmp/p`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Anonymous pipes (`|`) exist only in RAM between related parent/child/sibling processes created by the same shell.",
      "2": "File descriptor integers are per-process indices and cannot be opened by unrelated processes.",
      "3": "Environment variables are copied downward to children only and do not stream bytes."
    },
    explanation: "Lecture 4 Slide 14: FIFOs have a directory entry (`p` type) so unrelated processes can open the same kernel RAM FIFO by pathname.",
    revisionTip: "Review Module 4 Lesson 3 and test FIFO mode in the Pipe Animator."
  },
  {
    id: "QB-M4-09",
    moduleId: 4,
    lessonId: "M4-L3",
    conceptIds: ["named-pipe"],
    difficulty: "intermediate",
    type: "mcq",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "FIFO open() blocking deadlock",
    lectureRef: "Lecture 4, Slide 14",
    prompt: "You run `$ mkfifo myfifo` and then type `$ cat < myfifo` (WITHOUT `&`!) in your terminal, expecting to type `echo hi > myfifo` next in the same terminal. Your prompt freezes. Why?",
    options: [
      "`cat` immediately receives `EOF` in a tight loop because `myfifo` currently holds zero bytes.",
      "Non-root users lack `CAP_SYS_ADMIN` to open FIFOs, so `cat` hangs waiting for `sudo` approval.",
      "`myfifo` must be initialized with `mkfs` before `open()` can allocate its ring buffer in RAM.",
      "Opening `myfifo` for reading blocks until a writer opens it, so without `&` the shell waits."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`cat` hasn't even finished `open()` yet; it is blocked waiting for a writer.",
      "1": "Regular users can open FIFOs they own without `sudo` or special capabilities.",
      "2": "FIFOs are kernel RAM queues, never formatted filesystems."
    },
    explanation: "That is exact reason Lecture 4 Slide 14 puts `&` on `$ cat < myfifo &`: reading a FIFO blocks on `open()` until a writer arrives!",
    revisionTip: "Review Module 4 Lesson 3 (Blocking Open Semantics)."
  },
  {
    id: "QB-M4-10",
    moduleId: 4,
    lessonId: "M4-L3",
    conceptIds: ["named-pipe"],
    difficulty: "advanced",
    type: "tf",
    category: "Edge Case",
    sourceScope: "course",
    concept: "FIFO disk usage & EOF behavior",
    lectureRef: "Lecture 4, Slide 14",
    prompt: "True or False: Even when 10 MB of data streams through `myfifo` between `writer` and `reader`, `ls -l myfifo` still reports size `0` because FIFO bytes travel purely in kernel RAM without hitting disk blocks.",
    correctBool: true,
    explanation: "**True!** The directory entry for `myfifo` is only a rendezvous name in the filesystem; all buffered bytes stay inside kernel memory.",
    revisionTip: "Review Module 4 Lesson 3 and the Pipe Ring-Buffer Animator."
  },
  {
    id: "QB-M4-11",
    moduleId: 4,
    lessonId: "M4-L4",
    conceptIds: ["unix-signals"],
    difficulty: "fundamental",
    type: "multiselect",
    category: "Multi-Select",
    sourceScope: "course",
    concept: "Signal numbers & keyboard shortcuts",
    lectureRef: "Lecture 4, Slides 15–18",
    prompt: "Which signal name, number, and trigger pairings are correct? (Select ALL that apply.)",
    options: [
      "`SIGINT` (`2`) — triggered by `Ctrl-C`",
      "`SIGKILL` (`9`) — forced termination, cannot be caught or ignored",
      "`SIGTERM` (`15`) — default signal sent by `kill <pid>`",
      "`SIGTSTP` (`20` on x86) — triggered by `Ctrl-Z`, uncatchable like `SIGSTOP`"
    ],
    correctIndices: [0, 1, 2],
    optionReasons: {
      "0": "Correct: `Ctrl-C` sends `SIGINT` (2).",
      "1": "Correct: `SIGKILL` (9) is uncatchable and unignorable.",
      "2": "Correct: plain `kill <pid>` sends `SIGTERM` (15).",
      "3": "Incorrect: `Ctrl-Z` sends `SIGTSTP`, which **CAN** be caught or ignored—only `SIGKILL` and **`SIGSTOP`** are uncatchable!"
    },
    explanation: "Lecture 4 Slides 16–18: `SIGINT`=2 (`Ctrl-C`), `SIGKILL`=9, `SIGTERM`=15 (default of `kill`), `SIGTSTP`=20 (`Ctrl-Z`, catchable), `SIGSTOP` (uncatchable).",
    revisionTip: "Test each signal in the Signal Delivery Animator (M4-L4)."
  },
  {
    id: "QB-M4-12",
    moduleId: 4,
    lessonId: "M4-L4",
    conceptIds: ["unix-signals", "c-memory-map"],
    difficulty: "intermediate",
    type: "fill",
    category: "Fill-in-the-Blank",
    sourceScope: "course",
    concept: "Kernel arithmetic & invalid-memory signals",
    lectureRef: "Lecture 4, Slide 15",
    prompt: "In Lecture 4 Slide 15, integer division by zero triggers `SIGFPE`, while dereferencing an invalid/unmapped memory pointer triggers _____.",
    acceptedAnswers: ["sigsegv", "segv", "11"],
    inputPlaceholder: "SIG...",
    modelAnswer: "SIGSEGV",
    explanation: "Illegal memory access triggers **`SIGSEGV`** (Segmentation Fault, signal 11); arithmetic exceptions trigger **`SIGFPE`**.",
    revisionTip: "Review Module 4 Lesson 4 (Where Signals Come From)."
  },
  {
    id: "QB-M4-13",
    moduleId: 4,
    lessonId: "M4-L4",
    conceptIds: ["unix-signals"],
    difficulty: "intermediate",
    type: "short",
    category: "CLI Exercise",
    sourceScope: "course",
    concept: "Converting between signal numbers and names",
    lectureRef: "Lecture 4, Slide 18",
    prompt: "Using Lecture 4 Slide 18's syntax (`kill -l ...`), what command prints the short signal name (`TERM`) corresponding to signal number `15`?",
    acceptedAnswers: ["kill -l 15", "/bin/kill -l 15"],
    inputPlaceholder: "command",
    modelAnswer: "kill -l 15",
    explanation: "`kill -l` lists all signals, and `kill -l 15` translates number `15` into `TERM` (and `kill -l TERM` prints `15`).",
    revisionTip: "Review Module 4 Lesson 4 Walkthrough."
  },
  {
    id: "QB-M4-14",
    moduleId: 4,
    lessonId: "M4-L4",
    conceptIds: ["unix-signals", "job-control"],
    difficulty: "advanced",
    type: "mcq",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "Why kill <pid> fails on a hung process that installed a handler",
    lectureRef: "Lecture 4, Slides 16–18",
    prompt: "You run `kill 5120`, wait 5 seconds, and `ps` still shows PID `5120` running (not stopped or zombie). Why did `kill 5120` fail to end it, and which command forces termination immediately?",
    options: [
      "`kill 5120` sends catchable `SIGTERM` (15); escalate to `kill -9 5120` (`SIGKILL`), which cannot be caught.",
      "`kill 5120` sends `SIGINT` (2), which ignores hung processes unless you explicitly pass `kill -15 5120`.",
      "`kill 5120` only queues a soft warning; you must pass `kill -SIGHUP 5120` to force immediate exit.",
      "`kill 5120` cannot stop user jobs; run `kill -SIGSTOP 5120` to terminate and reap its PID entry."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Plain `kill 5120` already sends `SIGTERM` (`-15`), NOT `SIGINT`.",
      "2": "`SIGHUP` (1) is also catchable/ignorable; only `SIGKILL` (9) cannot be caught.",
      "3": "`SIGSTOP` only pauses/suspends the process; it does not terminate it."
    },
    explanation: "Default `kill <pid>` sends catchable `SIGTERM` (`15`). When a process ignores `SIGTERM`, `kill -9 <pid>` (`SIGKILL`) forces immediate kernel termination.",
    revisionTip: "Toggle Custom Signal Handler ON and test `kill` vs `kill -9` in the M4-L4 animator."
  }
];
