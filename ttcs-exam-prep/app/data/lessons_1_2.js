window.TTCS_LESSONS_1_2 = [
  // ======================== MODULE 1 ========================
  {
    id: "M1-L1",
    moduleId: 1,
    lessonNumber: 1,
    title: "Inside a Computer: CPU, Bus Contention, Interrupts & DMA",
    readMinutes: 6,
    lectureRefs: "Course 1, Slides 3–13",
    interactiveWidget: "cpu-bus-dma-anim",
    intuition: "Imagine a busy restaurant kitchen where the head chef (the CPU) only cooks from ingredients sitting right on the prep counter (RAM), while bulk supplies live in a walk-in freezer downstairs (the disk). If the chef personally walked downstairs to carry every single potato up one by one, cooking would grind to a halt. Instead, the chef sends an assistant (a device controller with DMA) to haul a whole crate directly onto the counter and simply ring a bell (an interrupt) when the delivery arrives.",
    sections: [
      {
        heading: "The 4 Layers & Why They Share One Highway",
        body: "Every computer system splits cleanly into four layers: **Hardware** (CPU, memory, I/O devices), the **Operating System** (the referee and resource allocator), **Application Programs** (compilers, browsers, games), and **Users** (people or other machines).\n\nUnder the hood, the CPU and every device controller (disk controller, USB controller, graphics adapter) plug into one shared **system bus** leading to main memory (RAM). Because they share that single highway, processors and devices execute concurrently and compete for memory access cycles.\n\n```text\n[ CPU ]   [ Disk Ctrl ]   [ USB Ctrl ]   [ Graphics ]\n   |            |              |              |\n===+============+==============+==============+=== System Bus\n                       |\n                  [ Memory (RAM) ]\n```"
      },
      {
        heading: "Programmed I/O vs. DMA & Interrupts",
        body: "How does data actually move from a slow disk into fast RAM? Without help (**Programmed I/O**), the CPU has to copy data word-by-word through its own registers—wasting millions of clock cycles waiting on hardware.\n\nModern machines solve this with **Direct Memory Access (DMA)** plus **interrupts**:\n\n1. The OS tells the disk controller: *'Read block 42 into RAM address X.'*\n2. The CPU immediately goes back to running another program.\n3. A specialized DMA chip transfers the entire block directly between the device and RAM without CPU mediation.\n4. When finished, the device triggers a hardware **interrupt** line so the CPU briefly pauses, handles the completion, and marks the data ready."
      },
      {
        heading: "What the Operating System Actually Is",
        body: "There is no single rigid definition, so Course 1 frames the OS in three ways: it is a **government/control program** preventing programs from breaking hardware, a **resource allocator** sharing CPU time and memory fairly, and an **abstraction builder** (turning raw disk sectors into friendly *files*, and electrical signals into *network sockets*).\n\nThe **kernel** is the one program running continuously on the machine. Everything else is either a **system program** (shipped with the OS, like shells or `ls`, outside the kernel), **middleware** (developer frameworks like databases/graphics), or a user **application**.",
        table: {
          headers: ["OS Service / Viewpoint", "Concrete Responsibilities"],
          rows: [
            ["User Assistance", "User interface (CLI/GUI/touchscreen/Batch), program execution, I/O ops, file manipulation, IPC, error detection & debugging"],
            ["System Efficiency & Safety", "Resource allocation (CPU/RAM/files/I/O), execution logging (accounting), protection (internal isolation) & security (auth/external defense)"],
            ["Device Viewpoints (C1 S8)", "Desktop users (ease/perf), supercomputers (shared utilization), workstations (dedicated + server resources), mobile (touchscreen, speech, battery), embedded (automobiles/industrial, little or no UI)"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Tracing an I/O Read Cycle (Course 1, Slide 6)",
      code: "CPU thread -> syscall read() -> OS Kernel -> Device Controller\n                                                |-- DMA writes directly to RAM\nCPU resumes other work <---- Hardware Interrupt <┘ (when block transfer finishes)",
      steps: [
        "1. A user program calls `read()`, asking the OS kernel for file bytes from disk.",
        "2. The kernel's device driver programs the disk controller with the disk sector and target RAM buffer.",
        "3. While the disk spins/reads, the CPU executes its normal instruction cycle (with its cache) for other ready threads.",
        "4. The DMA engine moves the entire data block straight into memory over the system bus, competing briefly for memory cycles.",
        "5. The controller asserts the `interrupt` wire to the CPU, letting the kernel wake up the waiting program."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (Silberschatz OS Concepts, Ch. 1)",
        body: "Course 1 Slide 12 distinguishes **protection** from **security**—a classic exam question! In Silberschatz, *protection* is internal traffic control (making sure process A cannot overwrite process B's memory or files), whereas *security* defends the system against external attacks (passwords/authentication, invalid I/O attempts)."
      }
    ],
    sanityChecks: [
      {
        question: "Why does DMA massively speed up disk transfers compared to Programmed I/O?",
        answer: "DMA offloads moving bytes between the device and RAM to dedicated hardware, freeing the CPU to run instructions instead of babysitting every byte."
      },
      {
        question: "If a shell like `/bin/bash` is essential to using Linux, is it part of the kernel?",
        answer: "No. The kernel is strictly the continuously running core program; shells are *system programs* running in user space."
      }
    ],
    goDeeper: [
      {
        label: "Silberschatz OS Concepts Companion (codex.cs.yale.edu)",
        url: "https://codex.cs.yale.edu/avi/os-book/",
        note: "Chapter 1 slides & C source code directly matching Course 1 diagrams"
      },
      {
        label: "OSTEP — Operating Systems: Three Easy Pieces",
        url: "https://www.ostep.org/",
        note: "Introduction & Limited Direct Execution chapters"
      }
    ]
  },
  {
    id: "M1-L2",
    moduleId: 1,
    lessonNumber: 2,
    title: "The Boot Relay Race: From Power Button to GRUB",
    readMinutes: 7,
    lectureRefs: "Lecture 2, Slides 3–5",
    interactiveWidget: "boot-relay-lab",
    intuition: "When you press the power button, RAM is completely blank—it contains zero instructions! So how can the OS load itself when the OS isn't in memory yet? The solution is a relay race ('bootstrapping', from pulling yourself up by your own bootstraps): a tiny, permanent program burned into motherboard ROM wakes up first, hands the baton to a slightly smarter disk bootloader, which finally loads the full OS kernel.",
    sections: [
      {
        heading: "Stage 1: Firmware (BIOS vs. UEFI)",
        body: "At power-on, the CPU's instruction pointer automatically jumps to a fixed hardware address inside read-only memory (**ROM** or **EEPROM**). That firmware is traditionally **BIOS**, or on modern hardware **UEFI** (Unified Extensible Firmware Interface).\n\nBecause ROM space is tiny, firmware doesn't contain a whole OS. Often it runs a **two-step boot**: BIOS loads a small boot block from a fixed disk sector, which in turn loads the full bootstrap loader (like **GRUB**)."
      },
      {
        heading: "Stage 2: Partition Tables (MBR vs. GPT)",
        body: "On traditional PC disks, **sector 0** is the **Master Boot Record (MBR)**, holding two crucial pieces: the **bootstrap code** and the **disk partition table**. Modern systems replace MBR with **GPT** (GUID Partition Table).\n\nWhy do you sometimes see `extended` and `logical` partitions in `parted` output? Legacy MBR (`msdos`) partition tables only have **4 slots** for primary partitions. To create a 5th or 6th partition (like `/dev/sda5` swap and `/dev/sda6` ext4 in Lecture 2 Slide 4), partition 4 is marked `extended` and acts as a container holding `logical` partitions inside it.\n\n**How MBR Actually Fits Inside 512 Bytes — and Why Modern Systems Switched to GPT:** Inside sector 0 (`512 B`), MBR allocates **446 bytes** to bootstrap machine code, **64 bytes** (`4 × 16 B`) to the primary partition table, and **2 bytes** to the `0x55AA` boot signature. Because sector addresses are 32-bit, MBR caps disks at **2 TiB**, has **no backup copy**, and lacks **checksums**. **GPT** pairs with **UEFI** to provide **64-bit LBA** (~9.4 ZB), **128 flat partition entries** (no extended/logical workaround), unique **128-bit GUIDs**, **CRC32 checksums + a backup header** at the end of the disk, a **Protective MBR** in LBA 0 so legacy tools don't overwrite it, and a dedicated FAT32 **EFI System Partition (ESP)** for `.efi` bootloaders.",
        table: {
          headers: ["Feature", "MBR (`msdos`)", "GPT (GUID Partition Table)"],
          rows: [
            ["Paired firmware", "Legacy **BIOS**", "Modern **UEFI**"],
            ["Max disk / partition size", "**2 TiB** (32-bit LBA × 512 B)", "**~9.4 ZB** (64-bit LBA)"],
            ["Partition count limit", "**4 primary** (slot 4 `extended` -> `logical` 5+)", "**128 partitions** by default (no extended/logical)"],
            ["Where boot code lives", "446 B raw code in Sector 0 + active VBR", "FAT32 **EFI System Partition (ESP)** `.efi` files"],
            ["Integrity & redundancy", "Single copy in sector 0; no checksums", "**Primary + Backup GPT** tables with **CRC32** checksums + Protective MBR in LBA 0"]
          ]
        }
      },
      {
        heading: "Stage 3: The Boot Loader's Chicken-and-Egg Problem",
        body: "Once the bootloader runs, it must find the kernel file (e.g., `/boot/vmlinuz`) and load it into RAM. Here's the catch: at this early stage, **the OS isn't running yet, so there are no OS filesystem drivers!**\n\nLecture 2 Slide 5 highlights the two historical ways bootloaders solve this:\n\n1. **Hardcoded sector map (e.g., old LILO):** Store a raw list of disk sector numbers where the kernel sits. *Flaw:* If you update the kernel or defragment the disk, those sectors move and the machine fails to boot until you regenerate the map.\n2. **FS-aware bootloader (e.g., GRUB):** Build lightweight read-only filesystem drivers directly into the bootloader so GRUB understands `ext4`/`ntfs` and can look up `/boot/vmlinuz` by file path, even letting you choose between multiple disks, kernels, or **single-user mode**."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Reading a `parted` Partition Table (Lecture 2, Slide 4)",
      code: "Disk /dev/sda: 500GB\nSector size (logical/physical): 512B/4096B\nPartition Table: msdos\nNumber  Start   End     Size    Type      File system     Flags\n 1      1049kB  1574MB  1573MB  primary   ntfs            boot\n 2      1574MB  211GB   209GB   primary   ntfs\n 4      211GB   481GB   270GB   extended\n 6      211GB   465GB   254GB   logical   ext4\n 5      465GB   481GB   16.4GB  logical   linux-swap(v1)\n 3      481GB   500GB   18.9GB  primary   ntfs",
      steps: [
        "`Partition Table: msdos` tells us this disk uses an **MBR** layout (max 4 primary entries).",
        "Partition `1` has the `boot` flag set, marking it as the active bootable partition.",
        "Partitions `1`, `2`, and `3` are `primary` partitions; slot `4` is `extended` (211GB–481GB) so Linux can split it into `logical` partitions `6` (`ext4` root) and `5` (`linux-swap`).",
        "Notice `logical/physical` sector size (`512B/4096B`): the drive exposes 512-byte logical blocks for legacy compatibility while storing 4 KiB physical sectors."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: LILO vs. GRUB",
        body: "Professors love asking *why* GRUB replaced sector-map loaders like LILO. Always state the root reason: **at boot time there is no file abstraction yet—only raw disk sectors**. Sector maps break whenever the kernel file's disk blocks shift; GRUB embeds FS drivers to read paths dynamically."
      }
    ],
    sanityChecks: [
      {
        question: "Why can an `msdos` (MBR) disk contain partitions numbered 5 and 6 even though MBR only supports 4 primary partitions?",
        answer: "One of the 4 primary slots is designated as an `extended` partition, which acts as a wrapper containing `logical` partitions numbered 5 and higher."
      }
    ],
    goDeeper: [
      {
        label: "GNU GRUB Manual (Overview)",
        url: "https://www.gnu.org/software/grub/manual/grub/grub.html",
        note: "How GRUB stages read filesystems before Linux boots"
      }
    ]
  },
  {
    id: "M1-L3",
    moduleId: 1,
    lessonNumber: 3,
    title: "Kernel Wake-Up, PID 1 & Traditional Runlevels",
    readMinutes: 5,
    lectureRefs: "Lecture 2, Slides 6–8",
    interactiveWidget: "os-arch-layers-anim",
    intuition: "Once GRUB drops the kernel (`/boot/vmlinuz`) into RAM and jumps into it, the kernel acts like a building manager arriving before any tenants move in: it tests the electricity and plumbing (hardware), sets up security doors and accounting logs, and then hires exactly one head coordinator—process #1 (`/sbin/init`)—to open the rest of the services.",
    sections: [
      {
        heading: "What the Kernel Does Before User Space Exists",
        body: "After taking control of the hardware, the Linux kernel runs its internal initialization sequence:\n\n- Probes and initializes **hardware components** (CPU cores, buses, device controllers).\n- Instantiates core OS subsystems: **process control**, **memory management**, **file management**, **accounting**, **system time**, and **protection/security**.\n- Remains resident in RAM as an **interrupt-driven program**.\n- At the end of init, spawns the very first user-space process (**PID = 1**): `/sbin/init`."
      },
      {
        heading: "Runlevels (0–6): Defining the Machine's Operating Mode",
        body: "Historically, Unix System V `/sbin/init` reads `/etc/inittab` to find the default **runlevel** (0 through 6), then executes startup scripts in `/etc/rc<N>.d/` to enter that state. Modern Linux uses `systemd` **targets** instead of numeric runlevels, but exam questions frequently test the classic `0`–`6` table:",
        table: {
          headers: ["Runlevel", "Meaning", "Login Services Started"],
          rows: [
            ["0", "Power-off (halt)", "None (shuts down)"],
            ["1", "Single-user mode", "Root maintenance shell (recovery)"],
            ["2", "Multi-user without networking", "Local text terminals (`getty`)"],
            ["3", "Multi-user with networking, NO GUI", "`getty` on preset virtual consoles"],
            ["4", "Undefined / reserved", "Custom admin use"],
            ["5", "Multi-user with networking AND GUI", "`getty` + display manager (`xdm`/`gdm`)"],
            ["6", "Reboot", "None (restarts machine)"]
          ]
        }
      },
      {
        heading: "Building an OS / Linux Kernel from Scratch (Course 1, Slides 14–15)",
        body: "When building an OS from scratch, the workflow is: write OS code -> configure for the target hardware -> compile -> install -> boot under the new OS.\n\nFor Linux (`kernel.org`): configure with **`make menuconfig`**, compile the kernel image (`vmlinuz`) with **`make`**, compile loadable modules with **`make modules`**, install modules (`make modules_install`), and install the kernel with **`make install`**."
      },
      {
        heading: "Switching Modes vs. Switching Terminals",
        body: "You can inspect the current runlevel with `$ runlevel` (similar to `who -r`) and switch runlevels live with `$ telinit <runlevel>` (for instance, `$ telinit 6` reboots, `$ telinit 3` shuts down the GUI, and `$ telinit 5` brings it back).\n\nBy contrast, pressing `Ctrl-Alt-F1` through `Ctrl-Alt-F6` while in runlevel 5 simply flips your monitor to a text virtual terminal—and `Ctrl-Alt-F7` flips back to the GUI **without disabling the GUI**."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Runlevel Inspection & Safe Reboot",
      code: "$ runlevel\nN 5\n$ telinit 3   # stops GUI display manager, enters CLI+network mode\n$ telinit 6   # switches to runlevel 6 (reboot)",
      steps: [
        "`runlevel` prints `N 5`: `N` means no previous runlevel change since boot, and `5` is the current runlevel (multi-user + net + GUI).",
        "`telinit 3` tells PID 1 (`init`) to transition to runlevel 3, stopping the graphical display manager (`gdm`/`xdm`) while keeping text terminals.",
        "`telinit 6` transitions to runlevel 6, triggering a clean OS reboot."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Note (Lecture 2, Slide 8)",
        body: "Slide 8 contains a small untranslated Romanian phrase (`init porneste getty`)—meaning `init starts getty`. Also remember that on modern Linux distributions (`systemd`), `/sbin/init` is a symlink to `systemd`, and runlevels 3/5 map to `multi-user.target` and `graphical.target` (covered in Module 7)."
      }
    ],
    sanityChecks: [
      {
        question: "Which runlevels should NEVER be set as `initdefault` in `/etc/inittab`?",
        answer: "Runlevels `0` (power-off) and `6` (reboot)—if set as default, the system would immediately shut down or reboot in an endless loop!"
      },
      {
        question: "What is the difference between `telinit 3` and pressing `Ctrl-Alt-F1` in runlevel 5?",
        answer: "`telinit 3` actually switches runlevels and stops the GUI; `Ctrl-Alt-F1` only switches the active virtual console while leaving the GUI running on `F7`."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: runlevel(8) & telinit(8)",
        url: "https://man7.org/linux/man-pages/man8/telinit.8.html",
        note: "Official manual for System V compatibility runlevel switching"
      }
    ]
  },
  {
    id: "M1-L4",
    moduleId: 1,
    lessonNumber: 4,
    title: "How Text Login Actually Works (getty → login → Shell)",
    readMinutes: 5,
    lectureRefs: "Lecture 2, Slides 9–13",
    interactiveWidget: "login-cycle-anim",
    intuition: "Have you ever wondered why typing `exit` in a text console brings back a fresh `login:` prompt instead of leaving the screen dead forever? Because `init` acts like a supervisor watching a ticket booth: `getty` opens the booth, `/bin/login` checks your ID badge, your shell lets you work, and the instant you walk out (`exit`), `init` opens a brand-new `getty` booth on that terminal.",
    sections: [
      {
        heading: "The 5-Step Text Login Relay",
        body: "On a non-GUI system (runlevel 3, or virtual consoles `F1–F6` in runlevel 5), login happens through a strict handoff between four components:\n\n1. **`init`** spawns `/sbin/getty` on each configured terminal.\n2. **`getty`** displays the `login:` prompt and waits for you to type your username.\n3. **`getty`** invokes `/bin/login`, which prompts for your password.\n4. **`/bin/login`** looks up your username in `/etc/passwd` and verifies the password against the encrypted hash stored separately in `/etc/shadow`.\n5. On success, `/bin/login` initializes key environment variables (`USER`, `SHELL`, `HOME` from `/etc/passwd`) and launches your configured **shell** (listed in `/etc/shells`). When you eventually exit the shell, **`init`** detects termination and restarts `getty`."
      },
      {
        heading: "Why `/etc/passwd` and `/etc/shadow` Are Separate Files",
        body: "Every program (`ls -l`, `id`, mail clients) needs to map numeric UIDs to usernames, so `/etc/passwd` must be world-readable. Storing encrypted passwords inside `/etc/passwd` used to let any local user copy the hashes and crack them offline.\n\nMoving password hashes into `/etc/shadow` (readable only by `root`!) keeps account metadata public while locking password hashes away."
      },
      {
        heading: "CLI vs. GUI Environments",
        body: "A **Command Line Interface (CLI)**—the Unix shell such as `/bin/sh`, `/bin/bash`, `/bin/csh`, or `/bin/ksh`—runs commands both **interactively** and in **batch mode** (scripts), executing internal built-ins and external disk programs. Administrative power is reserved for **`root`** (`UID = 0`, the first entry in `/etc/passwd`).\n\nA **GUI** (pioneered at Xerox PARC with mouse, keyboard, monitor, and icons) sits optionally on top of Unix/Linux (`KDE`, `GNOME`, `CDE`) or tightly integrated on Windows and macOS X."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Tracing Files Touched During Login",
      code: "/etc/passwd  -> student:x:1000:1000:Student:/home/student:/bin/bash\n/etc/shadow  -> student:$6$saltedhash...:...  (root-only read)\n/etc/shells  -> /bin/sh, /bin/bash, /bin/ksh, ...",
      steps: [
        "Notice the `x` in field 2 of `/etc/passwd`: it is a dummy marker meaning 'the encrypted password hash lives in `/etc/shadow`'.",
        "Fields 3 & 4 (`1000:1000`) give your `UID` and primary `GID`.",
        "Fields 6 & 7 (`/home/student` and `/bin/bash`) initialize `$HOME` and `$SHELL` when `/bin/login` spawns your session."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (`passwd(5)` & `shadow(5)` on man7.org)",
        body: "Why does `/etc/shells` exist? Tools like `chsh` (change login shell) and certain FTP/mail daemons check `/etc/shells` to verify a user's shell is a legitimate login interpreter rather than `/sbin/nologin`."
      }
    ],
    sanityChecks: [
      {
        question: "In the text login sequence, which program reads `/etc/shadow` and sets `USER`, `SHELL`, and `HOME` before starting the shell?",
        answer: "`/bin/login` (invoked by `getty` after you enter your username)."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: passwd(5)",
        url: "https://man7.org/linux/man-pages/man5/passwd.5.html",
        note: "Exact 7-field format of /etc/passwd"
      },
      {
        label: "Linux man-pages: login(1)",
        url: "https://man7.org/linux/man-pages/man1/login.1.html",
        note: "How login authenticates users and sets up the environment"
      }
    ]
  },

  // ======================== MODULE 2 ========================
  {
    id: "M2-L1",
    moduleId: 2,
    lessonNumber: 1,
    title: "Identity Badges in Unix: UID, GID & Set-UID Superpowers",
    readMinutes: 6,
    lectureRefs: "Lecture 2 (S14–S15), Lecture 3 (S14)",
    interactiveWidget: "permissions-ownership-anim",
    intuition: "When you swipe into a university building, the security guard doesn't care about your first name—the turnstile checks the numeric ID encoded on your card. Inside the Linux kernel, usernames like `alex` don't exist for permission checks; the kernel checks integer badges called **UID** (User ID) and **GID** (Group ID). And occasionally, like borrowing a janitor's keycard just to empty one locked bin, `set-UID` lets a program temporarily wear its owner's badge.",
    sections: [
      {
        heading: "UID, GID, and Supplementary Groups",
        body: "At login, your process receives a unique non-negative **UID** and a primary **GID** from `/etc/passwd` (both editable only by `root`, `UID = 0`). Group names and **supplementary GIDs**—letting one user belong to multiple groups simultaneously—live in `/etc/group`.\n\nWhy never use `root` for everyday tasks? Because `UID = 0` bypasses normal kernel permission checks, so one typo (`rm -rf / ...`) or buggy program running as `root` can destroy the entire OS."
      },
      {
        heading: "Real vs. Effective vs. Saved UID/GID",
        body: "Every running process actually carries **three** sets of IDs (Lecture 3, Slide 14):\n\n- **Real UID/GID:** Who *actually* started the process (your identity from `/etc/passwd`).\n- **Effective UID/GID:** The badge the kernel checks whenever the process opens, reads, writes, or deletes a file. Normally `effective == real`.\n- **Saved set-UID/set-GID:** A copy of the effective ID saved at `exec` time so a privileged program can temporarily drop and regain privileges."
      },
      {
        heading: "How `set-UID` Solves the Password Paradox",
        body: "Here is a classic puzzle: `/etc/shadow` is writable **only by `root`**, yet any normal student must be able to change their own password! If we made `/etc/shadow` world-writable, anyone could overwrite `root`'s password.\n\nUnix solves this with the **`set-UID` bit** on `/usr/bin/passwd` (owned by `root`): while `/usr/bin/passwd` executes, the process's **effective UID** temporarily becomes **`root` (`0`)**, letting the vetted `passwd` code verify your old password and update ONLY your line in `/etc/shadow`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Inspecting IDs and `passwd`'s Set-UID Bit",
      code: "$ id\nuid=1000(alex) gid=1000(alex) groups=1000(alex),27(sudo)\n$ ls -l /usr/bin/passwd /etc/shadow\n-rwsr-xr-x 1 root root   68208 Mar 14  2024 /usr/bin/passwd\n-rw-r----- 1 root shadow  1240 Nov  1 09:00 /etc/shadow",
      steps: [
        "`id` prints your real/effective UID (`1000`), primary GID (`1000`), and supplementary groups (`27(sudo)`).",
        "Look at `/usr/bin/passwd`: `-rwsr-xr-x` has an **`s`** instead of `x` in the user triad—that's the `set-UID` flag (`4755` in octal).",
        "When `alex` (UID 1000) runs `/usr/bin/passwd`, Real UID stays `1000`, while Effective UID becomes `0` (`root`), granting write access to `/etc/shadow`."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (`credentials(7)` & APUE Ch. 4/8)",
        body: "Note a famous Linux security rule: the kernel **ignores `set-UID` on interpreted shell scripts** (`#!/bin/sh`) to prevent race conditions and `$PATH`/`IFS` hijacking. `set-UID` works on compiled ELF binaries like `/usr/bin/passwd`."
      }
    ],
    sanityChecks: [
      {
        question: "During execution of a `set-UID` program owned by `root`, which UID does the kernel check for file permissions: Real UID or Effective UID?",
        answer: "The **Effective UID** (which temporarily equals `root`'s UID `0`)."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: credentials(7)",
        url: "https://man7.org/linux/man-pages/man7/credentials.7.html",
        note: "Authoritative breakdown of real, effective, and saved UID/GID"
      },
      {
        label: "APUE — Advanced Programming in the UNIX Environment",
        url: "http://www.apuebook.com/",
        note: "Chapter 4 (File Access Permissions & Set-User-ID)"
      }
    ]
  },
  {
    id: "M2-L2",
    moduleId: 2,
    lessonNumber: 2,
    title: "Files, Inodes & The 7 Unix File Types",
    readMinutes: 6,
    lectureRefs: "Lecture 2 (S16–S17), Lecture 3 (S12–S13), Lecture 9 (S11)",
    interactiveWidget: "fs-tree-explorer-anim",
    intuition: "Think of a library book versus its catalog card. The **inode** is the book's master record (who owns it, how big it is, who may read it, and which physical shelf blocks hold its pages). A **directory** is simply a two-column lookup table mapping a human-friendly name (`essay.txt`) to an inode number (`#4812`).",
    sections: [
      {
        heading: "What a File and a Directory Really Are",
        body: "To a Unix user, a regular file is just an unstructured **byte stream**—no forced record types—whose name can hold any character except `/` (the path separator) and null. Inside the kernel, the file's actual metadata (owner, permissions, access/modification times, size, disk block pointers) lives inside its **inode**.\n\nA **directory** is a special file containing `(filename, inode)` entries. Because corrupting directory structure would break the filesystem, **ONLY the kernel can write directly to directories**—users mutate them indirectly via system calls (`mkdir`, `touch`, `rm`, `mv`). Every directory gets two automatic entries: `.` (itself) and `..` (parent). Only in `/`, `./` and `../` point to the exact same root directory."
      },
      {
        heading: "The 7 Unix File Types in `ls -l`",
        body: "The very first character of `ls -l` tells you which of the 7 Unix types an entry is:",
        table: {
          headers: ["Char", "File Type", "Purpose"],
          rows: [
            ["`-`", "Regular (ordinary) file", "Text or binary data; inspect contents with `file <name>`"],
            ["`d`", "Directory", "Container mapping names to inodes (kernel-written only)"],
            ["`c`", "Character special file", "Unbuffered byte-by-byte devices (`tty`, serial port) via driver"],
            ["`b`", "Block special file", "Block-addressed storage devices (disks `/dev/sda1`) via driver"],
            ["`p`", "FIFO (named pipe)", "Special disk entry for IPC between unrelated processes"],
            ["`s`", "Socket", "IPC endpoint (local Unix domain socket or network TCP/IP)"],
            ["`l`", "Symbolic link", "Small file storing the path string of another file"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Identifying File Types with `ls -l` and `file`",
      code: "$ ls -ld /etc/passwd /etc /dev/null /dev/sda /run/systemd/initctl /bin/sh\n-rw-r--r-- 1 root root    2814 Nov 10 10:00 /etc/passwd\ndrwxr-xr-x 1 root root   12288 Nov 10 10:00 /etc\ncrw-rw-rw- 1 root root    1, 3 Nov 10 09:00 /dev/null\nbrw-rw---- 1 root disk    8, 0 Nov 10 09:00 /dev/sda\nprw------- 1 root root       0 Nov 10 09:00 /run/systemd/initctl\nlrwxrwxrwx 1 root root       4 May  1  2024 /bin/sh -> dash",
      steps: [
        "`-` on `/etc/passwd` -> regular file; `d` on `/etc` -> directory.",
        "`c` on `/dev/null` -> character device (notice `1, 3` major/minor numbers instead of byte size!).",
        "`b` on `/dev/sda` -> block device (`8, 0` major/minor).",
        "`p` on `initctl` -> named pipe (FIFO); `l` on `/bin/sh` -> symbolic link pointing to `dash`."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 2 Slide 15 vs. Lecture 9 Slide 11)",
        body: "Lecture 2 Slide 15 loosely writes that *'directory entries for each file contain the pair (UID, GID) of the owner'*. **Lecture 9 Slide 11 corrects this:** owner, permissions, timestamps, and disk block addresses all live inside the **inode**, NOT in the directory entry! That's why two hard links to the same file always share one owner."
      }
    ],
    sanityChecks: [
      {
        question: "Why does `ls -l /dev/sda` display `8, 0` where the file size usually appears?",
        answer: "Device special files (`b` and `c`) don't store data bytes on the filesystem; instead, their inode stores the **major** (driver ID) and **minor** (unit ID) numbers."
      }
    ],
    goDeeper: [
      {
        label: "OSTEP — Files and Directories",
        url: "https://www.ostep.org/",
        note: "Explains inodes, directory entries, and paths clearly"
      },
      {
        label: "Linux man-pages: ls(1) & file(1)",
        url: "https://man7.org/linux/man-pages/man1/file.1.html",
        note: "How `file` inspects magic bytes inside regular files"
      }
    ]
  },
  {
    id: "M2-L3",
    moduleId: 2,
    lessonNumber: 3,
    title: "Permissions Demystified: chmod & Bitwise umask Math",
    readMinutes: 7,
    lectureRefs: "Lecture 3, Slides 15–16",
    interactiveWidget: "chmod-umask-lab",
    intuition: "Why does a newly created text file get `rw-r--r--` (`644`) instead of `rwxrwxrwx` (`777`)? Think of `umask` as a stencil (mask) painted over a permission template: anywhere the stencil has a `1`, that permission bit gets **blocked out** (`0`). It is NOT ordinary arithmetic subtraction—it is a bitwise mask!",
    sections: [
      {
        heading: "Octal `chmod`: 3 Bits per Category & POSIX C Macros",
        body: "Permissions are grouped into three triads—**User (`u`)**, **Group (`g`)**, **Others (`o`)**—plus an optional leading 4th triad for **Special bits**:\n\n- Within each triad: **`r` = 4**, **`w` = 2**, **`x` = 1** (binary `100`, `010`, `001`).\n- POSIX C constant names (Lecture 3 Slide 15): user (`S_IRUSR`, `S_IWUSR`, `S_IXUSR`), group (`S_IRGRP`, `S_IWGRP`, `S_IXGRP`), others (`S_IROTH`, `S_IWOTH`, `S_IXOTH`).\n- Special leading digit: **SUID = 4**, **SGID = 2**, **Sticky bit = 1** (sticky on `/tmp` ensures only a file's owner or root can delete their own files).\n- Thus `chmod 755 file` sets `u=7(rwx)`, `g=5(r-x)`, `o=5(r-x)`, and `chmod 644 file` sets `rw-r--r--`. Symbolically: `chmod u+rw file`, `chmod g-x file`, `chmod o-rwx file`."
      },
      {
        heading: "The Exact `umask` Bitwise Formula (Never Subtract!)",
        body: "When a program creates a new regular file, the kernel asks for base permissions `0666` (`rw-rw-rw-` — regular files aren't born executable!). When `mkdir` creates a directory, it asks for `0777` (`rwxrwxrwx` — because `x` is needed to enter/search a directory).\n\nThen the process's **`umask`** strips off any bit that is `1` in the mask:\n\n```text\neffective_file_mode = 0666 & (~umask)\neffective_dir_mode  = 0777 & (~umask)\n```\n\nWhy does naive octal subtraction fail? Suppose `umask = 0111` (blocking execute bits). Subtracting `0666 - 0111 = 0555` (`r-xr-xr-x`) would *insanely remove write permissions and add execute permissions*! Bitwise `0666 & ~0111` gives `(110 110 110) & (110 110 110) = 0666` (`rw-rw-rw-`)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Computing Permissions for `umask 027`",
      code: "umask = 027  -> binary 000 010 111  (--- -w- rwx)\n~umask       -> binary 111 101 000  (rwx r-x ---)\n\nFile (base 0666 = 110 110 110):\n  110 110 110  (0666)\n& 111 101 000  (~027)\n= 110 100 000  = 0640 (rw-r-----)\n\nDir  (base 0777 = 111 111 111):\n  111 111 111  (0777)\n& 111 101 000  (~027)\n= 111 101 000  = 0750 (rwxr-x---)",
      steps: [
        "Write `umask` in 3-bit octal groups: `0 = 000`, `2 = 010`, `7 = 111`.",
        "Flip every bit (`~umask`) to get the *allowed* mask: `111 101 000`.",
        "Bitwise-AND with `0666` for regular files -> `0640` (`rw-r-----`).",
        "Bitwise-AND with `0777` for directories -> `0750` (`rwxr-x---`)."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: `umask 0111` or `0033`",
        body: "Exam questions intentionally pick odd `umask` digits like `1`, `3`, or `7` (e.g., `umask 0111` or `037`) specifically to catch students who use subtraction instead of bitwise `base & ~umask`. Always convert to 9-bit binary!"
      },
      {
        kind: "docs",
        title: "Extra Context from Docs (`umask(2)` & `chmod(1)` on man7.org)",
        body: "Inside `umask(2)`, the kernel literally performs `mode & ~umask`. Also remember that on a **directory**, `r` lets you list filenames (`ls`), `w` lets you create/delete/rename entries (together with `x`), and `x` lets you traverse (`cd` into it or access known filenames inside)."
      }
    ],
    sanityChecks: [
      {
        question: "With `umask 022` (the default on Lecture 3 Slide 16), what permissions do a new file and a new directory receive?",
        answer: "File: `0666 & ~022 = 0644` (`rw-r--r--`). Directory: `0777 & ~022 = 0755` (`rwxr-xr-x`)."
      },
      {
        question: "With `umask 037`, what permissions does a newly created regular file receive?",
        answer: "`037` = `000 011 111`, so `~037` = `111 100 000`. `0666 & ~037 = 110 100 000 = 0640` (`rw-r-----`)."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: umask(2)",
        url: "https://man7.org/linux/man-pages/man2/umask.2.html",
        note: "Kernel specification of `mode & ~umask`"
      },
      {
        label: "Explainshell: chmod & umask",
        url: "https://explainshell.com/",
        note: "Paste any `chmod` command to see flag breakdowns"
      }
    ]
  },
  {
    id: "M2-L4",
    moduleId: 2,
    lessonNumber: 4,
    title: "Hard Links, Symlinks, rm Rules & I/O Redirection",
    readMinutes: 7,
    lectureRefs: "Lecture 2 (S20–S22), Lecture 3 (S17–S19), Lecture 4 (S3)",
    interactiveWidget: "inode-links-anim",
    intuition: "A **hard link** is like adding a second front door into the exact same house: knock down one door (`rm`), and the house still stands until you demolish the *last* door. A **symbolic link** is just a sticky note on an empty doorframe saying 'Go look at `/etc/profile` instead': delete the sticky note, and `/etc/profile` isn't touched—but delete `/etc/profile`, and the sticky note points nowhere (a dangling link).",
    sections: [
      {
        heading: "Hard Links (`ln`) vs. Symbolic Links (`ln -s`)",
        body: "- **Hard link (`$ ln src dst`):** Creates another directory entry pointing to the **same inode**. Both names are 100% equal peers. Limitations: (1) both must reside on the **same filesystem** (since inode numbers are only unique per partition), and (2) only `root` can hard-link directories (prevents infinite tree cycles).\n- **Symbolic link (`$ ln -s target linkname`):** A separate file storing `target`'s path string. Works across filesystems and for directories. Most commands (`cat link`) dereference the target, while `rm link`, `ls -l link`, `lstat()`, and `unlink()` act on the link itself."
      },
      {
        heading: "Essential File & Directory Commands (L3 S19 & L4 S3)",
        body: "- **`rm file`:** Unlinks a directory entry. Because unlinking edits the **parent directory**, `rm` requires **write (`w`) + search (`x`)** permission on the **parent directory**—even if `file` itself is `0444` (read-only)! Data blocks are freed only when link count reaches `0` **and** no process holds an open FD (`rm -r` removes directories recursively).\n- **`mv` vs. `cp`:** `mv` inside the same filesystem merely renames/re-links the directory entry (zero bytes copied!). `mv` across different disks must physically copy and unlink. `cp` duplicates bytes (`cp <file-1> ... <file-n> <directory>`, `-r` for directories).\n- **Directory & special-file tools:** `mkdir -p` (creates parent dirs on the fly), **`rmdir`** (deletes **EMPTY** directories only!), **`touch`** (creates an empty file if absent), **`cd`** (equivalent to `cd $HOME`), **`cd -`** (switches to previous directory), `pwd`, and **`mknod /dev/sda3 b 8 3`** (creates character `c`, block `b`, or FIFO `p` special files)."
      },
      {
        heading: "File Descriptors & Redirection Order",
        body: "Every command starts with 3 open file descriptors: **`0` (`stdin`)**, **`1` (`stdout`)**, **`2` (`stderr`)**, normally attached to your login/X terminal (display the terminal path with **`/usr/bin/tty`**).\n\n- `[n]< file` redirects input on FD `n` (default `0`).\n- `<< marker` feeds a **here-document** into `stdin` until a line matching `marker`.\n- `[n]> file` overwrites (truncates) FD `n` (default `1`); `[n]>> file` appends.\n- `2>&1` duplicates FD 1 into FD 2 **at that exact left-to-right position**."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Why Redirection Order (`> out 2>&1` vs `2>&1 > out`) Matters",
      code: "$ ls /ok /missing > out.txt 2>&1   # BOTH stdout and stderr go into out.txt\n$ ls /ok /missing 2>&1 > out.txt   # stdout goes to out.txt, stderr STILL prints to screen!",
      steps: [
        "In `> out.txt 2>&1` (left-to-right): first FD 1 (`stdout`) is pointed at `out.txt`; next `2>&1` copies FD 1's target (`out.txt`) into FD 2 (`stderr`). Both streams land in `out.txt`.",
        "In `2>&1 > out.txt`: first `2>&1` points FD 2 to whatever FD 1 currently points to (the terminal!); THEN `> out.txt` moves ONLY FD 1 to `out.txt`, leaving FD 2 pointing at the terminal."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: Deleting Read-Only Files",
        body: "If `secret.txt` has mode `0444` (read-only for everyone) inside a directory `box/` where you have `rwx`, can you delete `box/secret.txt`? **Yes!** `rm` modifies `box/`, not `secret.txt`, so it only needs `w` and `x` on `box/`."
      }
    ],
    sanityChecks: [
      {
        question: "Given `ln -s /etc/profile ~/prof_link`, what happens when you run `rm ~/prof_link`?",
        answer: "Only the symbolic link `~/prof_link` is deleted; `/etc/profile` remains completely untouched."
      },
      {
        question: "Why is `mv bigfile.iso /other/dir` instant on the same disk, yet slow when moving to a USB drive?",
        answer: "On the same filesystem, `mv` just updates the directory entry without copying file blocks; across different filesystems, it must copy every byte and delete the original."
      }
    ],
    goDeeper: [
      {
        label: "MIT Missing Semester — Course Overview & Shell",
        url: "https://missing.csail.mit.edu/",
        note: "Stream redirection (`>`, `<`, `2>&1`) and file permissions"
      },
      {
        label: "Explainshell",
        url: "https://explainshell.com/",
        note: "Test `ln -s`, `mkdir -p`, and `2>&1` redirection chains"
      }
    ]
  }
];
