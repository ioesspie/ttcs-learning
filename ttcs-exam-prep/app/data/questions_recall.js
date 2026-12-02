window.TTCS_QUESTIONS_RECALL = [
  // ======================== MODULE 1 (4 questions: M1-L1 .. M1-L4) ========================
  {
    id: "AR-M1-01",
    moduleId: 1,
    lessonId: "M1-L1",
    conceptIds: ["dma", "interrupt", "system-bus"],
    difficulty: "intermediate",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "Programmed I/O vs. DMA + interrupts",
    lectureRef: "Course 1, Slides 5–6",
    prompt: "Compare **Programmed I/O (PIO)** and **Direct Memory Access (DMA)** during a large disk-to-RAM transfer. Explain what the CPU is doing during the transfer in each approach and how CPU caches relate to system bus contention.",
    inputPlaceholder: "Compare CPU involvement, interrupts, and bus contention in your own words...",
    hints: [
      "Think about who copies each word/byte between the device controller and RAM.",
      "Compare how many times the CPU is interrupted or stalled in PIO vs DMA.",
      "Why do CPU cores have local cache memory if DMA also uses the shared system bus?"
    ],
    rubricPoints: [
      {
        id: "pio-cpu",
        label: "In Programmed I/O, the CPU actively copies/mediates every data unit",
        weight: 30,
        anyOf: [
          "(pio|programmed i/?o).{0,45}cpu.{0,45}(cop|transfer|mov|mediat|busy|wait|word|byte|loop)",
          "cpu.{0,35}(cop|transfer|mov|mediat).{0,35}(every|each).{0,20}(byte|word|unit)"
        ],
        followUp: "In Programmed I/O, what keeps the CPU busy while the disk data moves into RAM?"
      },
      {
        id: "dma-direct",
        label: "DMA controller transfers blocks directly to/from RAM without per-byte CPU intervention",
        weight: 30,
        anyOf: [
          "dma.{0,50}(direct|without cpu|offload|free|controller).{0,45}(ram|memory|block|other)",
          "(direct memory access|dma).{0,40}cpu.{0,30}(free|other|continu|independent)"
        ],
        followUp: "How does the CPU know when a DMA block transfer has finished?"
      },
      {
        id: "dma-interrupt",
        label: "DMA notifies the CPU once via an interrupt when the transfer completes",
        weight: 20,
        anyOf: [
          "interrupt",
          "irq"
        ],
        followUp: "What hardware mechanism signals the CPU upon DMA completion?"
      },
      {
        id: "cache-bus",
        label: "Local CPU caches reduce trips across the shared system bus",
        weight: 20,
        anyOf: [
          "cache.{0,45}(bus|contention|ram|memory)",
          "(bus|contention).{0,45}cache"
        ],
        followUp: "How do on-chip CPU caches help when DMA is saturating the system bus?"
      }
    ],
    misconceptions: [
      {
        pattern: "dma.{0,35}(interrupt|irq).{0,25}(every|each).{0,15}(byte|word)",
        warning: "DMA generates one interrupt per completed block transfer, not per byte.",
        penalty: 20
      }
    ],
    modelAnswer: "In Programmed I/O, the CPU directly mediates and copies every byte/word between the device controller and RAM, keeping the CPU tied up. With DMA, the device controller transfers entire blocks directly to RAM without CPU involvement, leaving the CPU free to run other work until a single completion interrupt arrives. On-chip CPU caches let cores hit instructions and data locally instead of competing with DMA on the shared system bus.",
    explanation: "Course 1 Slides 5–6 show CPUs and device controllers sharing a common system bus to main memory. PIO occupies the CPU for every word; DMA offloads block movement and raises one interrupt at completion, while CPU caches reduce system bus contention.",
    revisionTip: "Review Module 1 Lesson 1 (Bus Contention, PIO vs. DMA)."
  },
  {
    id: "AR-M1-02",
    moduleId: 1,
    lessonId: "M1-L2",
    conceptIds: ["bios", "mbr", "grub", "lilo"],
    difficulty: "advanced",
    type: "open",
    category: "Applied Reasoning",
    sourceScope: "course",
    concept: "Bootloader kernel loading: hardcoded sector map vs. filesystem driver",
    lectureRef: "Lecture 2, Slides 3–5",
    prompt: "Early during boot, the full OS is not running yet. Explain **why** a bootloader that locates the Linux kernel using a hardcoded list of disk sectors (like legacy LILO) breaks after a kernel update, and how GRUB avoids this problem.",
    inputPlaceholder: "Explain the root cause of the sector-map failure and GRUB's design...",
    hints: [
      "What changes on disk when `/boot/vmlinuz` is replaced or moved?",
      "Does a bootloader normally have full OS filesystem support?",
      "How does GRUB read `/boot/vmlinuz` by path before the kernel starts?"
    ],
    rubricPoints: [
      {
        id: "sector-moves",
        label: "Kernel update/rewrite places the file in different disk sectors, invalidating the static map",
        weight: 40,
        anyOf: [
          "(move|new|different|chang|updat|replac).{0,40}(sector|block|location|offset)",
          "(sector|block|map).{0,40}(invalid|stale|break|outdated|wrong|old)"
        ],
        followUp: "What happens to the old sector addresses on disk when a new kernel image is written?"
      },
      {
        id: "no-full-os",
        label: "Full OS filesystem drivers are not yet running at bootloader time",
        weight: 20,
        anyOf: [
          "(before|no|without).{0,30}(os|kernel|filesystem).{0,25}(running|loaded|driver|mount)",
          "pre-?boot|bootstrap"
        ],
        followUp: "Why couldn't legacy bootloaders just call the OS filesystem driver?"
      },
      {
        id: "grub-fs",
        label: "GRUB embeds minimal filesystem drivers to look up the kernel by file path",
        weight: 40,
        anyOf: [
          "grub.{0,50}(filesystem|fs).{0,30}(driver|read|understand|support)",
          "(path|filename|directory|vmlinuz).{0,40}grub",
          "grub.{0,45}(path|filename|vmlinuz|/boot)"
        ],
        followUp: "What capability does GRUB embed so it can find `/boot/vmlinuz` dynamically?"
      }
    ],
    misconceptions: [
      {
        pattern: "grub.{0,30}(stores?|contains?|embeds?).{0,25}(the )?(linux )?kernel.{0,20}(inside|in) (rom|bios|mbr)",
        warning: "GRUB embeds minimal filesystem drivers, not the Linux kernel itself (which lives in `/boot` on disk).",
        penalty: 20
      }
    ],
    modelAnswer: "Before the kernel boots, full OS filesystem drivers are not running yet. A sector-map loader (like LILO) hardcodes the exact disk sectors of the kernel; when a kernel update or file move allocates different disk sectors, that static map becomes invalid and boot fails. GRUB solves this by embedding minimal read-only filesystem drivers so it can parse the filesystem and load `/boot/vmlinuz` by path.",
    explanation: "Lecture 2 Slide 5 contrasts Solution 1 (sector map — fragile when kernel sectors move) with Solution 2 (GRUB — small embedded FS drivers load the kernel by path).",
    revisionTip: "Review Module 1 Lesson 2 (Bootloader Strategies)."
  },
  {
    id: "AR-M1-03",
    moduleId: 1,
    lessonId: "M1-L3",
    conceptIds: ["bios", "mbr", "grub", "init-pid1"],
    difficulty: "fundamental",
    type: "steps",
    category: "Step-by-Step Sequence",
    sourceScope: "course",
    concept: "Linux boot sequence from power-on to PID 1",
    lectureRef: "Lecture 2, Slides 3–6",
    prompt: "Trace the **Linux boot sequence** in chronological order from power-on / firmware initialization up to the first user-space process (PID 1). Name each stage and what it loads or hands control to.",
    inputPlaceholder: "1. Firmware (BIOS/UEFI)...\n2. ...\n3. ...\n4. ...",
    hints: [
      "Start with firmware (BIOS/UEFI) reading sector 0 (MBR) or the EFI System Partition.",
      "Who loads `/boot/vmlinuz` and `initramfs` into RAM?",
      "What is the exact path and PID of the first user-space process launched by the kernel?"
    ],
    orderedStepIds: ["firmware", "bootloader", "kernel", "pid1"],
    rubricPoints: [
      {
        id: "firmware",
        label: "BIOS/UEFI runs POST and loads MBR/GPT bootloader",
        weight: 25,
        anyOf: ["(bios|uefi|firmware).{0,45}(post|mbr|gpt|sector 0|esp|bootloader|grub)"],
        followUp: "Which component runs first on power-on and where does it look for the bootloader?"
      },
      {
        id: "bootloader",
        label: "Bootloader (GRUB) loads the kernel image (and initrd/initramfs) into RAM",
        weight: 25,
        anyOf: ["(bootloader|grub|lilo).{0,45}(kernel|vmlinuz|ram|memory|initrd|initramfs)"],
        followUp: "What does GRUB load into memory before jumping to it?"
      },
      {
        id: "kernel",
        label: "Linux kernel initializes CPU/memory/drivers and mounts root filesystem",
        weight: 25,
        anyOf: ["kernel.{0,50}(initializ|hardware|driver|mount|root|subsystem)"],
        followUp: "What must the kernel do before starting user space?"
      },
      {
        id: "pid1",
        label: "Kernel executes `/sbin/init` (or `systemd`) as PID 1",
        weight: 25,
        anyOf: ["(/sbin/init|pid\\s*=?\\s*1|first.{0,20}process|systemd)"],
        followUp: "What is the first user-space process executed by the kernel and its PID?"
      }
    ],
    misconceptions: [],
    modelAnswer: "1. BIOS/UEFI runs hardware POST and transfers control to the bootloader (from MBR sector 0 or EFI partition). 2. The bootloader (GRUB) reads the filesystem and loads the Linux kernel (`/boot/vmlinuz` + initramfs) into RAM. 3. The kernel initializes hardware, drivers, and subsystems and mounts the root filesystem. 4. The kernel launches `/sbin/init` (PID 1) to start user-space services.",
    explanation: "Lecture 2 Slides 3–6 trace the relay: Firmware (BIOS/UEFI) -> Bootloader (MBR/GPT + GRUB) -> Kernel (`/boot/vmlinuz`) -> PID 1 (`/sbin/init`).",
    revisionTip: "Review Module 1 Lesson 3 (Kernel Wake-Up & PID 1)."
  },
  {
    id: "AR-M1-04",
    moduleId: 1,
    lessonId: "M1-L4",
    conceptIds: ["getty-login", "runlevels"],
    difficulty: "intermediate",
    type: "troubleshoot",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "Non-GUI login flow & virtual console recovery",
    lectureRef: "Lecture 2, Slides 8–10",
    prompt: "On a Linux workstation in runlevel 5, the GUI freezes, so you press `Ctrl-Alt-F2` to log in on a text console. Trace what happens in user space behind the scenes from `getty` through `/bin/login` to your shell, and explain why exiting that shell brings back the login prompt.",
    inputPlaceholder: "Explain getty -> /bin/login -> /etc/passwd & shadow -> shell -> exit...",
    hints: [
      "Which process is waiting on `/dev/tty2` before you type your username?",
      "Which files does `/bin/login` consult to verify credentials and find your UID/home/shell?",
      "Who is the parent process that respawns `getty` when your login shell exits?"
    ],
    rubricPoints: [
      {
        id: "getty",
        label: "`init` spawns `getty` on the tty, which reads the username and execs `/bin/login`",
        weight: 30,
        anyOf: ["getty.{0,50}(username|login|/bin/login|tty)"],
        followUp: "Which program initially displays the `login:` prompt on a text console?"
      },
      {
        id: "login-auth",
        label: "`/bin/login` checks password against `/etc/passwd` and `/etc/shadow`",
        weight: 30,
        anyOf: ["(passwd|shadow).{0,40}(verif|check|hash|password|authenticat)|(/bin/login|login).{0,45}(passwd|shadow|password)"],
        followUp: "Where does `/bin/login` verify the user's password and read UID/shell info?"
      },
      {
        id: "env-shell",
        label: "Sets `HOME`, `SHELL`, `USER` (and UID/GID) and `exec`s the user's shell",
        weight: 20,
        anyOf: ["(home|shell|user|uid|gid|environment).{0,40}(exec|launch|start|set)|exec.{0,25}shell"],
        followUp: "What does `/bin/login` set up right before launching your shell?"
      },
      {
        id: "respawn",
        label: "When the shell exits, `init` detects child termination and respawns `getty`",
        weight: 20,
        anyOf: ["(init|systemd|parent).{0,45}(respawn|restart|new getty|re-?launch|again)|exit.{0,45}(init|respawn|getty)"],
        followUp: "Why does a fresh `login:` prompt reappear after you log out?"
      }
    ],
    misconceptions: [
      {
        pattern: "ctrl-alt-f[1-6].{0,35}(shut|stop|kill|disabl|switch).{0,25}(gui|runlevel 3|x11|x server)",
        warning: "`Ctrl-Alt-F1..F6` switches virtual consoles without changing runlevel or killing the GUI session.",
        penalty: 15
      }
    ],
    modelAnswer: "`init` keeps a `getty` process running on `/dev/tty2`. After you enter your username, `getty` invokes `/bin/login`, which prompts for your password, verifies it against `/etc/passwd` and `/etc/shadow`, sets UID/GID plus `USER`/`HOME`/`SHELL`, and `exec`s your shell. Because `init` monitors terminal sessions, when you exit the shell `init` automatically respawns `getty` for a fresh login prompt.",
    explanation: "Lecture 2 Slides 8–10 explain virtual consoles (Ctrl-Alt-F1..F6) and the `init -> getty -> /bin/login -> shell` relay.",
    revisionTip: "Review Module 1 Lesson 4 (Non-GUI Login Relay)."
  },

  // ======================== MODULE 2 (4 questions: M2-L1 .. M2-L4) ========================
  {
    id: "AR-M2-01",
    moduleId: 2,
    lessonId: "M2-L1",
    conceptIds: ["setuid", "uid-gid"],
    difficulty: "intermediate",
    type: "open",
    category: "Mechanism Explanation",
    sourceScope: "course",
    concept: "Real, Effective, and Saved UID with Set-UID (`passwd`)",
    lectureRef: "Lecture 2, Slide 14; Lecture 3, Slide 14",
    prompt: "`/etc/shadow` is owned by `root` with permissions `0640`, yet an ordinary user (`UID 1000`) can change their own password using `/usr/bin/passwd`. Explain how **Real UID**, **Effective UID**, and the **Set-UID bit** make this possible without allowing the user to read other users' password hashes.",
    inputPlaceholder: "Explain RUID vs EUID, the Set-UID bit on /usr/bin/passwd, and privilege checks...",
    hints: [
      "Check the permissions on `/usr/bin/passwd` (`-rwsr-xr-x`, owned by root).",
      "Which UID determines file access permissions when `passwd` opens `/etc/shadow`?",
      "Why does `passwd` still need the Real UID?"
    ],
    rubricPoints: [
      {
        id: "suid-euid",
        label: "The SUID bit on `/usr/bin/passwd` sets the process's Effective UID (EUID) to `0` (`root`)",
        weight: 40,
        anyOf: [
          "(suid|set-?uid|setuid).{0,55}(euid|effective.{0,15}uid|0|root)",
          "(euid|effective).{0,40}(0|root|owner)"
        ],
        followUp: "What happens to the Effective UID when a binary with the Set-UID bit owned by root is executed?"
      },
      {
        id: "ruid-identity",
        label: "Real UID remains the caller's UID (`1000`), so `passwd` knows whose password to update",
        weight: 30,
        anyOf: [
          "(real uid|ruid).{0,45}(1000|user|caller|original|unchang|stays|which user)",
          "(saved|real).{0,40}(1000|identity|whose password)"
        ],
        followUp: "If EUID becomes 0, how does `passwd` know which user's entry in `/etc/shadow` to modify?"
      },
      {
        id: "kernel-check",
        label: "The kernel checks EUID for `/etc/shadow` access while the program enforces policy for RUID",
        weight: 30,
        anyOf: [
          "(euid|effective).{0,45}(permission|access|/etc/shadow|kernel|write)",
          "only.{0,30}(their own|ruid|calling user).{0,25}password"
        ],
        followUp: "Why can't the user abuse `passwd` to read or change another user's password?"
      }
    ],
    misconceptions: [
      {
        pattern: "chmod.{0,20}(777|666|world[- ]writable).{0,20}/etc/shadow",
        warning: "`/etc/shadow` is never world-writable; root privilege is gained temporarily via the SUID bit on `/usr/bin/passwd`.",
        penalty: 20
      }
    ],
    modelAnswer: "`/usr/bin/passwd` is owned by `root` and has the Set-UID (`s`) bit set. When user `1000` runs it, the kernel keeps Real UID = `1000` (identifying who invoked it) while setting Effective UID = `0` (`root`). Because the kernel checks EUID for file permissions, `passwd` can read and update `/etc/shadow`, while the program itself uses RUID to restrict changes strictly to user `1000`'s own entry.",
    explanation: "Lecture 2 Slide 14 & Lecture 3 Slide 14 distinguish RUID (who started the process) from EUID (whose privileges the kernel checks). Set-UID elevates EUID to the binary's owner (`root`), while saved set-UID lets a program drop and regain that EUID.",
    revisionTip: "Review Module 2 Lesson 1 (Real, Effective, and Saved UID/GID)."
  },
  {
    id: "AR-M2-02",
    moduleId: 2,
    lessonId: "M2-L3",
    conceptIds: ["umask", "chmod"],
    difficulty: "advanced",
    type: "output",
    category: "Calculation & Trace",
    sourceScope: "course",
    concept: "Bitwise `umask` calculation (including execute-bit trap)",
    lectureRef: "Lecture 3, Slide 16",
    prompt: "Suppose `umask` is set to `0137`. Compute the resulting octal permissions and symbolic `rwx` string for:\n(a) a newly created **regular file**\n(b) a newly created **directory**\nShow briefly why naive decimal subtraction (`666 - 137`) gives the wrong answer for the file.",
    inputPlaceholder: "(a) File: 0... (rw-...)  (b) Dir: 0... (rwx...)  Why subtraction fails: ...",
    hints: [
      "Remember the kernel rule: `mode & ~umask`, where regular files start at `0666` and directories start at `0777`.",
      "Write `0137` in binary (`001 011 111`) and negate it (`~0137 = 110 100 000`).",
      "Notice the `1` in `0137`'s owner digit clears the execute bit, which wasn't set in `0666` anyway!"
    ],
    rubricPoints: [
      {
        id: "file-perm",
        label: "Regular file gets `0640` (`rw-r-----`)",
        weight: 35,
        anyOf: ["0?640", "rw-r-----"],
        followUp: "What is `0666 & ~0137` in octal?"
      },
      {
        id: "dir-perm",
        label: "Directory gets `0640` (`rwxr-----`? Wait: `0777 & ~0137` = `0640`!)",
        weight: 35,
        anyOf: ["(dir|directory).{0,35}0?640", "rw-r-----.*0?640|0?640.*0?640"],
        followUp: "What is `0777 & ~0137` in octal for a directory?"
      },
      {
        id: "bitwise-rule",
        label: "Explains bitwise AND with `~umask` (`mode & ~umask`), so clearing an already-0 execute bit does not borrow from `r`/`w`",
        weight: 30,
        anyOf: [
          "(&|~|bitwise|mask|not)",
          "(borrow|subtract|already 0|already unset|execute bit)"
        ],
        followUp: "Why does `0666 - 0137` (`529`) fail compared to `0666 & ~0137`?"
      }
    ],
    misconceptions: [
      {
        pattern: "(?:^|[^a-z])(0?529|0?530)(?!.{0,30}(wrong|fail|incorrect|invalid|never|not))",
        warning: "Never subtract `umask`! `0666 - 0137` wrongly clears write bits; `umask` uses bitwise `mode & ~umask`.",
        penalty: 25
      }
    ],
    modelAnswer: "Using bitwise `mode & ~umask`, `~0137` (`~001 011 111`) is `110 100 000` (`0640`). (a) Regular file: `0666 & 0640 = 0640` (`rw-r-----`). (b) Directory: `0777 & 0640 = 0640` (`rw-r-----`). Naive subtraction (`666 - 137 = 529`) is wrong because `umask` only clears bits that are 1 in the mask via bitwise AND—clearing an already-0 execute bit in `0666` cannot borrow into the owner's write bit.",
    explanation: "`umask` masks bits via `base_mode & ~umask`. Here `~0137 = 0640`, so BOTH files (`0666 & 0640`) and directories (`0777 & 0640`) end up with `0640` (`rw-r-----`).",
    revisionTip: "Practice odd `umask` values in the M2-L3 Permissions & umask Lab."
  },
  {
    id: "AR-M2-03",
    moduleId: 2,
    lessonId: "M2-L2",
    conceptIds: ["inode", "hard-link", "symlink"],
    difficulty: "intermediate",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "Hard links vs. symbolic links (inodes, paths, deletion & filesystems)",
    lectureRef: "Lecture 2, Slides 16–19; Lecture 3, Slide 18; Lecture 9, Slide 11",
    prompt: "Explain the difference between a **hard link** and a **symbolic (soft) link** in Unix/Linux. Cover how each references the target, what happens when the original filename is deleted, and whether either can cross filesystem boundaries.",
    inputPlaceholder: "Compare inodes vs paths, deletion behavior, and filesystem boundaries...",
    hints: [
      "What does a directory entry store for a hard link vs a symbolic link?",
      "What happens to the data / link count if you `rm` the original filename?",
      "Can a hard link point to a directory or to a file on another mounted partition?"
    ],
    rubricPoints: [
      {
        id: "hard-inode",
        label: "A hard link points directly to the same inode as the original file",
        weight: 35,
        anyOf: [
          "(same|shared|identical|direct|points? to).{0,35}inode",
          "inode.{0,30}(same|shared|identical|directly|link count)"
        ],
        followUp: "How does a hard link reference the underlying file metadata and data blocks?"
      },
      {
        id: "sym-path",
        label: "A symbolic link is a separate file (own inode) storing the target's path",
        weight: 35,
        anyOf: [
          "(sym|soft).{0,105}(path|name|location)",
          "points? to (the )?(file'?s? )?path"
        ],
        followUp: "What does a symbolic link actually store inside itself instead of the target's inode number?"
      },
      {
        id: "delete-behavior",
        label: "Deleting the original leaves a hard link intact (until link count hits 0) while breaking (dangling) a symlink",
        weight: 15,
        anyOf: [
          "(delet|remov|rm).{0,55}(dangling|broken|still work|intact|link count|0|access)",
          "(dangling|broken).{0,35}sym",
          "link count.{0,25}(0|zero|decrement)"
        ],
        followUp: "What happens to a hard link vs a symbolic link if you delete the original filename?"
      },
      {
        id: "fs-boundary",
        label: "Hard links cannot cross filesystems (or link directories); symlinks can",
        weight: 15,
        anyOf: [
          "(cross|different|another).{0,25}(filesystem|partition|mount)",
          "director(y|ies)"
        ],
        followUp: "Why can symbolic links span across mounted filesystems whereas hard links cannot?"
      }
    ],
    misconceptions: [
      {
        pattern: "hard links?(?!.{0,30}(cannot|can't|not|never|unable|fail|impossible)).{0,55}(cross|across|different|another|separate).{0,25}(filesystem|partition|disk)",
        warning: "Hard links cannot span separate filesystems because inode numbers are only unique within a single filesystem.",
        penalty: 20
      }
    ],
    modelAnswer: "A hard link is another directory entry pointing directly to the same inode as the original file, whereas a symbolic link is its own file (with a separate inode) that stores the target file's path. If you delete the original filename, a hard link still accesses the data until the inode's link count reaches 0, whereas a symbolic link becomes broken/dangling. Hard links cannot cross filesystem boundaries or link directories, while symbolic links can do both.",
    explanation: "Lecture 3 Slide 18 & Lecture 9 Slide 11: directories map `(filename -> inode)`. Multiple hard links share one inode; symlinks store a pathname string that is resolved at lookup time.",
    revisionTip: "Experiment with the M2-L4 Inode & Links Animator."
  },
  {
    id: "AR-M2-04",
    moduleId: 2,
    lessonId: "M2-L4",
    conceptIds: ["symlink", "hard-link"],
    difficulty: "advanced",
    type: "open",
    category: "Scenario Reasoning",
    sourceScope: "course",
    concept: "Relative symbolic link resolution after moving directories",
    lectureRef: "Lecture 3, Slide 18",
    prompt: "Inside `/home/ana/docs`, you run `ln -s ../data/report.csv link.csv`, where `/home/ana/data/report.csv` exists. Next, you move the entire `/home/ana/docs` directory to `/tmp/docs` (`mv /home/ana/docs /tmp/docs`). What happens when you try to read `/tmp/docs/link.csv`? **Explain why.**",
    inputPlaceholder: "Predict whether accessing /tmp/docs/link.csv works or fails, and trace how the relative path resolves...",
    hints: [
      "What string is actually stored inside `/tmp/docs/link.csv`?",
      "Relative symlinks are resolved relative to which directory?",
      "Expand `../data/report.csv` starting from `/tmp/docs/`."
    ],
    rubricPoints: [
      {
        id: "fails-dangling",
        label: "Accessing `/tmp/docs/link.csv` fails (No such file or directory / broken or dangling symlink)",
        weight: 30,
        anyOf: [
          "(fail|break|broken|dangling|error|no such file|cannot|doesn't exist|not found)"
        ],
        followUp: "Does opening `/tmp/docs/link.csv` succeed or fail?"
      },
      {
        id: "relative-to-link-dir",
        label: "The relative path `../data/report.csv` is resolved relative to the symlink's current parent directory (`/tmp/docs`)",
        weight: 40,
        anyOf: [
          "(relative to|from).{0,40}(symlink|link'?s?|parent|new|containing|current).{0,25}dir",
          "resolv.{0,45}/tmp/docs"
        ],
        followUp: "From which directory does the kernel resolve the relative path stored inside a symlink?"
      },
      {
        id: "resolved-target",
        label: "It resolves to `/tmp/data/report.csv` (which does not exist) instead of `/home/ana/data/report.csv`",
        weight: 30,
        anyOf: [
          "/tmp/data/report\\.csv",
          "/tmp/data"
        ],
        followUp: "What exact path does `../data/report.csv` evaluate to once the link lives in `/tmp/docs`?"
      }
    ],
    misconceptions: [
      {
        pattern: "mv.{0,35}(updates?|rewrites?|adjusts?).{0,25}(symlink|link|target)",
        warning: "`mv` does not rewrite the text stored inside a symlink; the symlink still literally contains `../data/report.csv`.",
        penalty: 20
      }
    ],
    modelAnswer: "Accessing `/tmp/docs/link.csv` fails with 'No such file or directory' (it becomes a broken/dangling symlink). A symbolic link stores the literal path string `../data/report.csv`, and relative symlink targets are resolved relative to the symlink's own directory—not the original directory or cwd. Once moved to `/tmp/docs`, `../data/report.csv` resolves to `/tmp/data/report.csv`, which does not exist.",
    explanation: "Relative symlinks are evaluated relative to the directory containing the link. Moving `/home/ana/docs` to `/tmp/docs` leaves the link string `../data/report.csv` unchanged, so it now points to `/tmp/data/report.csv`.",
    revisionTip: "Review Module 2 Lesson 4 (Relative vs. Absolute Symlinks)."
  },

  // ======================== MODULE 3 (4 questions: M3-L1 .. M3-L4) ========================
  {
    id: "AR-M3-01",
    moduleId: 3,
    lessonId: "M3-L1",
    conceptIds: ["env-vars", "bash-startup"],
    difficulty: "intermediate",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "Local shell variables vs. `export`ed environment variables",
    lectureRef: "Lecture 3, Slides 3–5",
    prompt: "You run `MODE=debug` in Bash, and then launch a child script `./check.sh` without `export`. Explain what `./check.sh` sees for `$MODE`, why `export MODE` changes the outcome, and how running `source ./check.sh` differs.",
    inputPlaceholder: "Explain child process inheritance (`envp[]`), `export`, and `source`...",
    hints: [
      "Where do unexported variables live vs exported variables?",
      "What happens when the shell forks/execs a child process like `./check.sh`?",
      "Does `source` spawn a new child process?"
    ],
    rubricPoints: [
      {
        id: "unexported-local",
        label: "Without `export`, `MODE` is a local shell variable and is NOT inherited by `./check.sh` (appears empty)",
        weight: 35,
        anyOf: [
          "(local|unexported|not exported).{0,45}(not inherit|empty|unset|not see|invisible|child)",
          "(child|check\\.sh).{0,40}(empty|unset|not see|doesn't see|won't see|cannot see)"
        ],
        followUp: "What value does `./check.sh` see for `$MODE` before `export`?"
      },
      {
        id: "export-env",
        label: "`export MODE` places it in the environment (`envp[]`) copied to child processes",
        weight: 35,
        anyOf: [
          "export.{0,50}(environment|env|envp|child|inherit)",
          "(environment|envp).{0,35}(copied|inherited|passed)"
        ],
        followUp: "How does `export` make a variable visible to `./check.sh`?"
      },
      {
        id: "source-same-shell",
        label: "`source` (`.`) executes `./check.sh` inside the current shell without spawning a child, so it sees local variables too",
        weight: 30,
        anyOf: [
          "source.{0,55}(current|same|no child|without.{0,15}subshell|sees? local|shares?)"
        ],
        followUp: "Why does `source ./check.sh` see `MODE` even without `export`?"
      }
    ],
    misconceptions: [],
    modelAnswer: "Without `export`, `MODE=debug` is a local shell variable visible only inside the current Bash process, so child process `./check.sh` sees `$MODE` as empty/unset. Running `export MODE` moves it into the exported environment (`envp[]`) inherited by child processes. By contrast, `source ./check.sh` executes the commands directly inside the current shell without creating a child process, so it accesses both local and exported variables (and its changes persist).",
    explanation: "Lecture 3 Slides 3–5 contrast local shell variables with exported environment variables (`export` -> `envp[]`) and explain `source` / `.` executing in the current shell.",
    revisionTip: "Review Module 3 Lesson 1 (Local vs. Environment Variables & source)."
  },
  {
    id: "AR-M3-02",
    moduleId: 3,
    lessonId: "M3-L2",
    conceptIds: ["pipeline", "file-descriptors"],
    difficulty: "advanced",
    type: "compare",
    category: "Command Nuance",
    sourceScope: "course",
    concept: "Redirection ordering: `> out.txt 2>&1` vs. `2>&1 > out.txt`",
    lectureRef: "Lecture 2, Slide 21; Lecture 3, Slide 7; Lecture 8, Slide 15",
    prompt: "Compare `cmd > out.txt 2>&1` and `cmd 2>&1 > out.txt` when `cmd` writes to both `stdout` (FD 1) and `stderr` (FD 2). Where does each stream end up in both commands, and **why**?",
    inputPlaceholder: "Compare where stdout and stderr go in each command and explain evaluation order...",
    hints: [
      "Bash processes redirections strictly from left to right.",
      "Initially, both FD 1 and FD 2 point to your terminal.",
      "What does `2>&1` actually mean in terms of file descriptor targets at that moment?"
    ],
    rubricPoints: [
      {
        id: "left-to-right",
        label: "Redirections are evaluated strictly left-to-right",
        weight: 25,
        anyOf: ["left[- ]to[- ]right", "order.{0,25}(matters|evaluat|process)"],
        followUp: "In what order does the shell process multiple redirections on one command line?"
      },
      {
        id: "first-cmd",
        label: "`> out.txt 2>&1` sends BOTH stdout and stderr to `out.txt`",
        weight: 35,
        anyOf: ["(>\\s*out\\.txt\\s*2>&1|first).{0,115}both.{0,40}out\\.txt"],
        followUp: "Where do stdout and stderr go in `cmd > out.txt 2>&1`?"
      },
      {
        id: "second-cmd",
        label: "`2>&1 > out.txt` copies FD 2 to the original terminal stdout FIRST, then redirects FD 1 to `out.txt` (so stderr still appears on the terminal)",
        weight: 40,
        anyOf: [
          "(2>&1\\s*>\\s*out\\.txt|second).{0,65}(stderr|fd\\s*2|2).{0,45}(terminal|screen|console|tty|original)",
          "(stderr|fd\\s*2).{0,45}(terminal|screen|console|tty|original).{0,45}(stdout|fd\\s*1).{0,30}out\\.txt"
        ],
        followUp: "In `2>&1 > out.txt`, where does `stderr` go and why?"
      }
    ],
    misconceptions: [
      {
        pattern: "both.{0,25}(commands?|forms?).{0,25}(identical|same|redirect both)",
        warning: "They are NOT identical because `2>&1` duplicates FD 1's *current* target at the moment it is parsed.",
        penalty: 25
      }
    ],
    modelAnswer: "Redirections are evaluated left-to-right. In `cmd > out.txt 2>&1`, FD 1 (`stdout`) is first redirected to `out.txt`, and then `2>&1` points FD 2 (`stderr`) to FD 1's current target—so BOTH go to `out.txt`. In `cmd 2>&1 > out.txt`, `2>&1` runs first while FD 1 still points to the terminal, so `stderr` stays on the terminal while `stdout` is subsequently redirected to `out.txt`.",
    explanation: "`2>&1` copies the current target of FD 1 into FD 2 at the exact point it appears left-to-right.",
    revisionTip: "Review Module 2 Lesson 4 & Module 3 Lesson 2 (FD Redirection Order)."
  },
  {
    id: "AR-M3-03",
    moduleId: 3,
    lessonId: "M3-L3",
    conceptIds: ["glob-vs-regex"],
    difficulty: "intermediate",
    type: "open",
    category: "Common Trap",
    sourceScope: "course",
    concept: "Shell globbing vs. Regular Expressions (BRE/ERE)",
    lectureRef: "Lecture 4, Slide 4; Lecture 5, Slide 32",
    prompt: "Why does `ls *.c` list all C source files, whereas `grep '*.c' list.txt` fails to match lines like `main.c`? Write the proper **regex** pattern to match lines ending in `.c` with `grep`, and explain what `*` and `.` mean in each context.",
    inputPlaceholder: "Contrast glob `*` vs regex `*`, explain `.` in regex, and give the fixed grep pattern...",
    hints: [
      "In a shell glob, `*` stands on its own; in regex, `*` is a quantifier on what precedes it.",
      "What does an unescaped `.` match in regex?",
      "Anchor the end of the line with `$` and escape the literal dot as `\\.`."
    ],
    rubricPoints: [
      {
        id: "glob-star",
        label: "In shell globbing, `*` matches any sequence of zero or more characters directly",
        weight: 30,
        anyOf: ["glob.{0,65}\\*.{0,55}(any|zero or more)"],
        followUp: "What does `*` mean on its own in shell pathname expansion (`ls *.c`)?"
      },
      {
        id: "regex-star-dot",
        label: "In regex, `*` repeats the preceding atom (0+ times) and `.` matches any single character",
        weight: 40,
        anyOf: [
          "regex.{0,60}\\*.{0,45}(preced|previous|quantifier|repeat)",
          "\\..{0,35}(any.{0,15}(single )?char|wildcard)"
        ],
        followUp: "In regex, why is leading `*` invalid or literal, and what does an unescaped `.` match?"
      },
      {
        id: "fixed-pattern",
        label: "Provides `.*\\.c$` or `\\.c$` for `grep`",
        weight: 30,
        anyOf: ["(\\.\\*)?\\\\\\.c\\$"],
        followUp: "What regex pattern passed to `grep` matches lines ending with literal `.c`?"
      }
    ],
    misconceptions: [],
    modelAnswer: "In shell globbing, `*` standalone means any string of characters and `.` is literal, so `*.c` matches filenames ending in `.c`. In regex (`grep`), `*` is a quantifier repeating the *preceding* atom (so a leading `*` has nothing to repeat) and `.` matches any single character. To match lines ending in literal `.c` with `grep`, escape the dot and anchor the end: `grep '\\.c$' list.txt` (or `'.*\\.c$'`).",
    explanation: "Lecture 4 Slide 4 mixes globbing and regex terminology (flagged in Erratum E-05). Keeping glob `*` vs. regex `.*` and literal `.` vs. escaped `\\.` clear prevents classic exam mistakes.",
    revisionTip: "Review Module 3 Lesson 3 & Erratum E-05."
  },
  {
    id: "AR-M3-04",
    moduleId: 3,
    lessonId: "M3-L4",
    conceptIds: ["grep-find"],
    difficulty: "intermediate",
    type: "command",
    category: "Command Writing",
    sourceScope: "course",
    concept: "Combining `find` with `-type`, `-iname`, `-maxdepth`, and `-exec`",
    lectureRef: "Lecture 4, Slide 6",
    prompt: "Write a single `find` command that searches inside `/var/log` **at most 2 directory levels deep** for **regular files** whose names end with `.log` (case-insensitive, e.g., `.LOG` too) and searches inside each matched file for the string `ERROR` using `grep -n`.",
    inputPlaceholder: "find /var/log ...",
    hints: [
      "Limit recursion depth with `-maxdepth 2`.",
      "Filter regular files with `-type f` and case-insensitive name matching with `-iname '*.log'`.",
      "Invoke `grep -n` on each found file using `-exec grep -n ERROR {} +` (or `\\;`)."
    ],
    acceptedCommands: [
      "find /var/log -maxdepth 2 -type f -iname '*.log' -exec grep -n ERROR {} +",
      "find /var/log -maxdepth 2 -type f -iname '*.log' -exec grep -n ERROR {} \\;",
      "find /var/log -maxdepth 2 -type f -iname \"*.log\" -exec grep -n \"ERROR\" {} +"
    ],
    rubricPoints: [
      {
        id: "find-path-depth",
        label: "`find /var/log` with `-maxdepth 2`",
        weight: 25,
        allOf: [["find\\s+/var/log"], ["-maxdepth\\s+2"]],
        followUp: "Which `find` option caps traversal to 2 directory levels?"
      },
      {
        id: "type-iname",
        label: "`-type f` and `-iname '*.log'` (case-insensitive)",
        weight: 35,
        allOf: [["-type\\s+f"], ["-iname\\s+['\"]?\\*\\.log['\"]?"]],
        followUp: "How do you restrict `find` to regular files and match `.log`/`.LOG` case-insensitively?"
      },
      {
        id: "exec-grep",
        label: "`-exec grep -n` with `{}` placeholder and `\\;` or `+` terminator",
        weight: 40,
        allOf: [["-exec\\s+grep"], ["-n"], ["\\{\\}"], ["(\\\\\\;|\\+)"]],
        followUp: "How does `find -exec` pass the matched filenames and terminate the command?"
      }
    ],
    misconceptions: [
      {
        pattern: "-name\\s+['\"]?\\*\\.log['\"]?(?!.*-iname)",
        warning: "`-name` is case-sensitive and will miss `.LOG`; use `-iname`.",
        penalty: 15
      }
    ],
    modelAnswer: "find /var/log -maxdepth 2 -type f -iname '*.log' -exec grep -n ERROR {} +",
    explanation: "`-maxdepth 2` caps directory depth, `-type f` selects regular files, `-iname '*.log'` ignores case, and `-exec grep -n ERROR {} +` runs `grep -n` with `{}` replaced by matched paths.",
    revisionTip: "Review Module 3 Lesson 4 (`find` predicates and `-exec`)."
  },

  // ======================== MODULE 4 (4 questions: M4-L1 .. M4-L4) ========================
  {
    id: "AR-M4-01",
    moduleId: 4,
    lessonId: "M4-L1",
    conceptIds: ["c-memory-map", "elf-segments"],
    difficulty: "intermediate",
    type: "output",
    category: "Memory Classification",
    sourceScope: "course",
    concept: "6-region C process memory layout",
    lectureRef: "Lecture 4, Slide 8",
    prompt: "Map each item in this C program to its exact region in the 6-region process memory layout (`text`, `initialized data`, `BSS`, `heap`, `stack`, or `command-line args & env`):\n```c\nint counter = 5;\nchar buf[256];\nint main(int argc, char *argv[]) {\n  int local_x = 1;\n  void *p = malloc(64);\n}\n```\nClassify: (1) `counter`, (2) `buf`, (3) `local_x`, (4) the 64-byte block `*p`, and (5) `main`'s machine instructions.",
    inputPlaceholder: "1) counter -> ... 2) buf -> ... 3) local_x -> ... 4) *p -> ... 5) main -> ...",
    hints: [
      "Distinguish initialized globals from uninitialized (zero-initialized) globals.",
      "Compare function-local variables against dynamically allocated `malloc` memory.",
      "Where does executable machine code live?"
    ],
    rubricPoints: [
      {
        id: "counter-data",
        label: "`counter` -> initialized data",
        weight: 20,
        anyOf: ["counter.{0,35}init(ialized)?\\s*data|init(ialized)?\\s*data.{0,25}counter"],
        followUp: "Where does a global variable with an explicit non-zero initializer (`int counter = 5;`) reside?"
      },
      {
        id: "buf-bss",
        label: "`buf` -> BSS (uninitialized data)",
        weight: 20,
        anyOf: ["buf.{0,35}(bss|uninit)|bss.{0,25}buf"],
        followUp: "Which segment holds uninitialized global arrays (`char buf[256];`)?"
      },
      {
        id: "local-stack",
        label: "`local_x` -> stack",
        weight: 20,
        anyOf: ["local_x.{0,35}stack|stack.{0,25}local_x"],
        followUp: "Where are local variables inside `main` allocated?"
      },
      {
        id: "malloc-heap",
        label: "64-byte `malloc` block -> heap",
        weight: 20,
        anyOf: ["(malloc|\\*p|64[- ]byte|p\\b).{0,35}heap|heap.{0,25}(malloc|\\*p|64)"],
        followUp: "Which region grows dynamically via `malloc`?"
      },
      {
        id: "main-text",
        label: "`main` instructions -> text (code) segment",
        weight: 20,
        anyOf: ["(main|instruction|code).{0,35}text|text.{0,25}(main|instruction|code)"],
        followUp: "Where are the compiled machine instructions of `main` stored?"
      }
    ],
    misconceptions: [],
    modelAnswer: "(1) `counter` -> initialized data; (2) `buf` -> BSS (uninitialized data, zeroed by kernel); (3) `local_x` -> stack; (4) the 64-byte `malloc` block -> heap (while pointer variable `p` itself is on the stack); (5) `main` machine instructions -> text segment.",
    explanation: "Lecture 4 Slide 8 maps C process memory into text, initialized data, BSS, heap (upward), stack (downward), and argc/argv/env.",
    revisionTip: "Explore the M4-L1 C Memory Map interactive diagram."
  },
  {
    id: "AR-M4-02",
    moduleId: 4,
    lessonId: "M4-L2",
    conceptIds: ["ipc-models"],
    difficulty: "intermediate",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "Shared memory vs. message passing & rendez-vous synchronization",
    lectureRef: "Lecture 4, Slides 9–13",
    prompt: "Compare **shared memory** and **message passing** IPC models in terms of kernel involvement per transfer and synchronization responsibility. Also define a **rendez-vous** in message passing.",
    inputPlaceholder: "Compare kernel involvement, synchronization, and define rendez-vous...",
    hints: [
      "After shared memory is set up, does every read/write require a system call?",
      "Who handles synchronization in shared memory vs blocking message passing?",
      "What happens in a rendez-vous when both `send()` and `receive()` are blocking?"
    ],
    rubricPoints: [
      {
        id: "shm-model",
        label: "Shared memory: kernel sets up the shared region, then processes read/write directly at memory speed and synchronize themselves",
        weight: 40,
        anyOf: [
          "shared memory.{0,105}(only|map|without kernel|direct|user.?space|synchroniz|ram speed|memory speed)"
        ],
        followUp: "After shared memory is mapped, who manages synchronization and does every write go through the kernel?"
      },
      {
        id: "msg-model",
        label: "Message passing: every send/receive goes through kernel system calls, convenient for smaller data or distributed nodes",
        weight: 30,
        anyOf: [
          "message passing.{0,65}(kernel|system call|syscall|send|receive|copy|network|distribut)"
        ],
        followUp: "How does message passing move data between processes?"
      },
      {
        id: "rendezvous",
        label: "Rendez-vous: both `send` and `receive` are blocking (zero-capacity buffer), so sender and receiver synchronize directly",
        weight: 30,
        anyOf: [
          "rendez-?vous.{0,65}(both.{0,25}block|synchronous|zero.{0,15}buffer|wait.{0,25}(until|for))"
        ],
        followUp: "What makes message passing a 'rendez-vous'?"
      }
    ],
    misconceptions: [],
    modelAnswer: "In shared memory, the kernel only maps the shared region into both address spaces; processes then communicate directly at RAM speed without kernel calls per transfer, but must explicitly synchronize (e.g., mutexes/semaphores). In message passing, every `send()`/`receive()` is mediated by kernel system calls, simplifying synchronization and working across networks. A rendez-vous occurs when both `send` and `receive` are blocking (zero-buffer capacity), forcing sender and receiver to synchronize at the exchange.",
    explanation: "Lecture 4 Slides 9–13 contrast shared memory (fast, user-managed sync) with message passing (kernel-mediated, direct/mailbox, blocking vs non-blocking, rendez-vous).",
    revisionTip: "Review Module 4 Lesson 2 (IPC Models)."
  },
  {
    id: "AR-M4-03",
    moduleId: 4,
    lessonId: "M4-L3",
    conceptIds: ["named-pipe", "pipeline"],
    difficulty: "fundamental",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "Anonymous pipes (`|`) vs. named pipes (FIFOs)",
    lectureRef: "Lecture 3, Slide 12; Lecture 4, Slide 14",
    prompt: "Contrast **anonymous pipes (`|`)** and **named pipes (FIFOs)** created with `mkfifo`: how processes locate them, which processes can use them, and why a single FIFO should not be used for two-way communication.",
    inputPlaceholder: "Compare filesystem path vs inheritance, related vs unrelated processes, and directionality...",
    hints: [
      "Can two unrelated processes launched from separate terminals share `|`?",
      "Where does a FIFO created with `mkfifo` appear?",
      "What happens if one process opens a single FIFO for both read and write? (Erratum E-04)"
    ],
    rubricPoints: [
      {
        id: "anon-related",
        label: "Anonymous pipes have no filesystem name and only connect related processes (common ancestor/pipeline)",
        weight: 35,
        anyOf: [
          "(anonymous|unnamed|\\|).{0,85}(related|parent|child|ancestor|no.{0,20}(name|path|disk)|kernel memory)"
        ],
        followUp: "Why can't two completely unrelated processes attach to an anonymous pipe `|`?"
      },
      {
        id: "fifo-unrelated",
        label: "Named pipes (FIFOs) have a directory path (`p` file type) so unrelated processes can open them",
        weight: 35,
        anyOf: [
          "(fifo|named pipe).{0,55}(unrelated|any process|path|filesystem|mkfifo)"
        ],
        followUp: "How do unrelated processes find and connect to a FIFO?"
      },
      {
        id: "unidirectional",
        label: "Both are unidirectional byte streams (a process reading/writing the same FIFO would read its own writes; use two FIFOs for 2-way)",
        weight: 30,
        anyOf: [
          "(unidirectional|one[- ]way|half|two fifo|own writes|read.{0,20}own)"
        ],
        followUp: "Why do you need two FIFOs (or a socket) for bidirectional communication?"
      }
    ],
    misconceptions: [
      {
        pattern: "fifo.{0,30}(is|are)\\s+bidirectional(?!.{0,25}(not|false|errat|two|unidirectional))",
        warning: "Remember Erratum E-04: standard POSIX FIFO usage is unidirectional (use two FIFOs for bidirectional IPC).",
        penalty: 20
      }
    ],
    modelAnswer: "Anonymous pipes (`|`) exist only in kernel memory via inherited descriptors, so they connect related processes sharing a common ancestor. Named pipes (FIFOs, created with `mkfifo`) appear as special `p` entries in the filesystem, allowing unrelated processes to open them by path. Both are unidirectional byte streams: if a process reads and writes the same FIFO, it risks reading its own data, so two-way IPC requires two FIFOs or sockets.",
    explanation: "Lecture 4 Slide 14 & Erratum E-04 clarify that FIFOs connect unrelated processes via filesystem paths and operate unidirectionally.",
    revisionTip: "Review Module 4 Lesson 3 and Erratum E-04."
  },
  {
    id: "AR-M4-04",
    moduleId: 4,
    lessonId: "M4-L4",
    conceptIds: ["unix-signals"],
    difficulty: "advanced",
    type: "troubleshoot",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "Signal dispositions, `SIGTERM` vs. `SIGKILL`, and uncatchable signals",
    lectureRef: "Lecture 4, Slides 15–18",
    prompt: "A runaway process installs a custom signal handler using `signal()` to catch and ignore `SIGTERM` (15) and `SIGINT` (2). Explain why `kill -15 <pid>` fails to stop it, which signal you should send instead (and why the process cannot catch/ignore it), and what `kill -0 <pid>` can tell you.",
    inputPlaceholder: "Explain custom handler disposition, SIGKILL (9), and signal 0...",
    hints: [
      "What are the 3 possible signal dispositions?",
      "Which two signals can never be caught, blocked, or ignored?",
      "Does `kill -0 <pid>` actually terminate a process?"
    ],
    rubricPoints: [
      {
        id: "sigterm-caught",
        label: "`SIGTERM` and `SIGINT` can be caught/ignored via a user handler, so `kill -15` triggers the handler instead of terminating",
        weight: 30,
        anyOf: [
          "(sigterm|15|sigint).{0,50}(catch|caught|handl|ignor)"
        ],
        followUp: "Why doesn't `kill -15` always terminate a process?"
      },
      {
        id: "sigkill-uncatchable",
        label: "Send `SIGKILL` (`kill -9` / `kill -KILL`); the kernel terminates immediately because `SIGKILL` (and `SIGSTOP`) cannot be caught or ignored",
        weight: 45,
        allOf: [
          ["(sigkill|-9|kill\\s+-9)"],
          ["(cannot|can't|never|uncatchable).{0,35}(catch|caught|ignor|block|handl)"]
        ],
        followUp: "Which signal guarantees termination and why can't the process override it?"
      },
      {
        id: "sig0-check",
        label: "`kill -0 <pid>` sends no real signal; it checks whether the process exists and you have permission to signal it",
        weight: 25,
        anyOf: [
          "(kill -0|signal 0|-0).{0,55}(exist|alive|running|permission|check)"
        ],
        followUp: "What does `kill -0 <pid>` check?"
      }
    ],
    misconceptions: [],
    modelAnswer: "Because `SIGTERM` (15) and `SIGINT` (2) allow a process to install a custom handler or ignore them, `kill -15` simply runs the process's handler instead of exiting. Send `SIGKILL` (`kill -9 <pid>`): the kernel always enforces `SIGKILL` (and `SIGSTOP`) directly—they cannot be caught, blocked, or ignored. Afterwards, `kill -0 <pid>` performs an error/permission check without sending a signal to verify whether the PID still exists.",
    explanation: "Lecture 4 Slides 15–18 cover signal dispositions (default, ignore, catch), uncatchable `SIGKILL` (9) / `SIGSTOP`, and `kill -0` existence checks.",
    revisionTip: "Review Module 4 Lesson 4 (Unix Signals & Dispositions)."
  },

  // ======================== MODULE 5 (4 questions: M5-L1 .. M5-L4) ========================
  {
    id: "AR-M5-01",
    moduleId: 5,
    lessonId: "M5-L1",
    conceptIds: ["shell-quoting", "shebang"],
    difficulty: "intermediate",
    type: "output",
    category: "Code Trace",
    sourceScope: "course",
    concept: "Single quotes, double quotes, command substitution, and `$(( ))`",
    lectureRef: "Lecture 5, Slides 8–15",
    prompt: "Predict the exact 3 lines printed by this script and briefly explain each quoting/expansion rule:\n```sh\n#!/bin/sh\nx=4\necho '$x + 1 = $((x + 1))'\necho \"$x + 1 = $((x += 2))\"\necho \"now x=$x\"\n```",
    inputPlaceholder: "Line 1: ...\nLine 2: ...\nLine 3: ...\nWhy: ...",
    hints: [
      "What does single quoting `'...'` do to `$`?",
      "What does `$((x += 2))` evaluate to, AND what side effect does it have on `x`?",
      "Watch the value of `x` on line 3!"
    ],
    rubricPoints: [
      {
        id: "line1-literal",
        label: "Line 1 prints literally `$x + 1 = $((x + 1))` because single quotes suppress all expansion",
        weight: 35,
        anyOf: ["\\$x \\+ 1 = \\$\\(\\(x \\+ 1\\)\\)"],
        followUp: "What does single-quoted `echo '$x + 1 = $((x + 1))'` output?"
      },
      {
        id: "line2-arith",
        label: "Line 2 prints `4 + 1 = 6` because `$x` expands to 4 and `$((x += 2))` evaluates to 6",
        weight: 35,
        anyOf: ["4 \\+ 1 = 6"],
        followUp: "In line 2, what do `$x` and `$((x += 2))` evaluate to?"
      },
      {
        id: "line3-sideeffect",
        label: "Line 3 prints `now x=6` due to the in-place `+=` side effect in `$(( ))`",
        weight: 30,
        anyOf: ["now x=6"],
        followUp: "What is `x` equal to on line 3 after `$((x += 2))`?"
      }
    ],
    misconceptions: [],
    modelAnswer: "Line 1: `$x + 1 = $((x + 1))` (single quotes suppress all variable and arithmetic expansion). Line 2: `4 + 1 = 6` (double quotes allow `$x` and `$(( ))` expansion; `$((x += 2))` adds 2 to `x` and returns 6). Line 3: `now x=6` (arithmetic `+=` mutated `x`).",
    explanation: "Lecture 5 Slides 9–15: single quotes preserve every character literally, while double quotes allow `$var`, `$(cmd)`, and `$((expr))` (where `+=` or `++` mutates variables).",
    revisionTip: "Review Module 5 Lesson 1 (Quoting & Arithmetic Expansion)."
  },
  {
    id: "AR-M5-02",
    moduleId: 5,
    lessonId: "M5-L2",
    conceptIds: ["special-params", "shell-test"],
    difficulty: "advanced",
    type: "compare",
    category: "Code Subtlety",
    sourceScope: "course",
    concept: "`\"$*\"` vs. `\"$@\"` and `shift` on positional arguments",
    lectureRef: "Lecture 5, Slides 16–20",
    prompt: "Suppose a script is invoked as `./run.sh \"my file.txt\" second`. Explain the difference between iterating `for f in \"$*\"` versus `for f in \"$@\"` (how many iterations occur and what `f` holds), and what `shift` changes for `$1` and `$#`.",
    inputPlaceholder: "Compare iterations for \"$*\" vs \"$@\", and explain shift...",
    hints: [
      "Inside double quotes, `\"$*\"` joins all arguments using the first char of `IFS`.",
      "`\"$@\"` preserves each positional parameter as its own separate word.",
      "What happens to `$1`, `$2`, and `$#` after `shift`?"
    ],
    rubricPoints: [
      {
        id: "star-single",
        label: "`\"$*\"` expands to ONE single string (`\"my file.txt second\"`), so the loop runs 1 time",
        weight: 35,
        anyOf: ["(1|one|single).{0,35}(iteration|string|word|argument)|\"\\$\\*\".{0,45}(one|single|join|concat)"],
        followUp: "How many iterations does `for f in \"$*\"` execute?"
      },
      {
        id: "at-preserve",
        label: "`\"$@\"` expands each parameter separately (`\"my file.txt\"` then `\"second\"`), running 2 times and preserving spaces",
        weight: 35,
        anyOf: ["(2|two|each|separat).{0,45}(iteration|word|argument|preserv)|\"\\$@\".{0,45}(each|separat|preserv|2|two)"],
        followUp: "How does `\"$@\"` handle `\"my file.txt\"`?"
      },
      {
        id: "shift-effect",
        label: "`shift` discards `$1`, shifts `$2 -> $1`, and decrements `$#` by 1",
        weight: 30,
        anyOf: ["shift.{0,55}(\\$2|\\$#|decrement|remov|discard|left)"],
        followUp: "What does `shift` do to `$1`, `$2`, and `$#`?"
      }
    ],
    misconceptions: [],
    modelAnswer: "`\"$*\"` expands to a single string joining all arguments (`\"my file.txt second\"`), so the loop runs only once. `\"$@\"` preserves each positional parameter as a distinct word (`\"my file.txt\"` and `\"second\"`), so the loop runs twice without splitting on the space inside the filename. Calling `shift` discards `$1`, moves `$2` into `$1`, and decrements `$#` by 1.",
    explanation: "Lecture 5 Slides 16–20 emphasize always using `\"$@\"` to forward or loop over arguments containing spaces, and using `shift` to consume options/parameters.",
    revisionTip: "Review Module 5 Lesson 2 (Special Parameters & shift)."
  },
  {
    id: "AR-M5-03",
    moduleId: 5,
    lessonId: "M5-L3",
    conceptIds: ["shell-loops-case", "glob-vs-regex"],
    difficulty: "intermediate",
    type: "command",
    category: "Script Writing",
    sourceScope: "course",
    concept: "Writing a `case ... esac` dispatcher using shell patterns",
    lectureRef: "Lecture 5, Slides 31–32",
    prompt: "Write a POSIX `sh` `case \"$1\" in ... esac` snippet that prints `Archive` for `.tar.gz` or `.zip` filenames, `Image` for `.png`/`.jpg`, and `Unknown` for anything else (default branch).",
    inputPlaceholder: "case \"$1\" in\n  ...)\n    echo ...\n    ;;\nesac",
    hints: [
      "`case` patterns use shell globbing (`*.zip`, `*.tar.gz`), NOT regex (`.*\\.zip$`).",
      "Separate multiple patterns in one branch with `|` and end each branch with `;;`.",
      "Use `*)` for the default fallback and close with `esac`."
    ],
    rubricPoints: [
      {
        id: "case-esac",
        label: "Uses valid `case \"$1\" in ... esac` structure with `;;` terminators",
        weight: 35,
        allOf: [["case\\s+[\"']?\\$1[\"']?\\s+in"], [";;"], ["esac"]],
        followUp: "How are branches terminated and how is a `case` block closed?"
      },
      {
        id: "glob-patterns",
        label: "Uses shell glob patterns (`*.tar.gz|*.zip` and `*.png|*.jpg`)",
        weight: 40,
        allOf: [["\\*\\.tar\\.gz"], ["\\*\\.zip"], ["\\*\\.png"], ["\\*\\.jpg"]],
        followUp: "Write the glob patterns (with `|`) matching `.tar.gz`/`.zip` and `.png`/`.jpg`."
      },
      {
        id: "default-star",
        label: "Includes default `* )` fallback branch printing `Unknown`",
        weight: 25,
        allOf: [["\\*\\s*\\)"], ["Unknown"]],
        followUp: "What pattern acts as the default branch in `case`?"
      }
    ],
    misconceptions: [
      {
        pattern: "\\.\\*\\\\\\.(zip|png|jpg)",
        warning: "`case` uses shell globs (`*.zip`), not regular expressions (`.*\\.zip`) — see Erratum E-05.",
        penalty: 20
      }
    ],
    modelAnswer: "case \"$1\" in\n  *.tar.gz|*.zip)\n    echo \"Archive\"\n    ;;\n  *.png|*.jpg)\n    echo \"Image\"\n    ;;\n  *)\n    echo \"Unknown\"\n    ;;\nesac",
    explanation: "Lecture 5 Slides 31–32 show `case` matching shell glob patterns separated by `|`, ending each arm with `;;`, defaulting with `*)`, and closing with `esac`.",
    revisionTip: "Review Module 5 Lesson 3 (`case ... esac` and glob patterns)."
  },
  {
    id: "AR-M5-04",
    moduleId: 5,
    lessonId: "M5-L4",
    conceptIds: ["shell-functions"],
    difficulty: "advanced",
    type: "troubleshoot",
    category: "Bug Diagnosis",
    sourceScope: "course",
    concept: "Default global variable scope in POSIX `sh` functions & recursion",
    lectureRef: "Lecture 5, Slides 34–38",
    prompt: "A student writes a recursive POSIX `sh` function `fact()` that uses a variable `tmp` without `local` (since POSIX `sh` lacks `local` or the student omitted it) and calls `exit 1` on invalid input instead of `return 1`:\n```sh\nfact() {\n  if [ \"$1\" -lt 0 ]; then exit 1; fi\n  ...\n  tmp=$(( $1 - 1 ))\n  fact \"$tmp\"\n  res=$(( $1 * res ))\n}\n```\nIdentify **two distinct bugs/risks** here: (1) `exit` vs `return` inside a function, and (2) global variable clobbering across recursive calls (especially in `res=$(( $1 * res ))`).",
    inputPlaceholder: "1) exit vs return: ...\n2) global variable scope during recursion: ...",
    hints: [
      "Does `exit 1` only leave the function `fact`?",
      "If `tmp` or `res` is global in `sh`, what happens when a recursive call modifies it before `$1 * res` executes?"
    ],
    rubricPoints: [
      {
        id: "exit-vs-return",
        label: "`exit 1` terminates the entire script/shell, whereas `return 1` exits only the function with status 1",
        weight: 45,
        anyOf: [
          "exit.{0,45}(entire|whole|script|process|terminat|kill)",
          "return.{0,45}(only|just).{0,25}function"
        ],
        followUp: "What is the difference between `exit 1` and `return 1` inside a shell function?"
      },
      {
        id: "global-scope",
        label: "Variables in `sh` functions are global by default, so recursive calls overwrite shared variables (`tmp` / `res`)",
        weight: 55,
        anyOf: [
          "(global|shared).{0,45}(overwrit|clobber|shared|default|recurs)",
          "(recurs|inner call).{0,45}(overwrit|modif|clobber|same variable)"
        ],
        followUp: "Why is omitting `local` (or modifying `tmp` before using it after recursion) dangerous in recursive shell functions?"
      }
    ],
    misconceptions: [],
    modelAnswer: "(1) Calling `exit 1` terminates the entire script (or interactive shell if sourced) instead of just returning an error status from the function—use `return 1` instead. (2) Shell variables are global by default in POSIX `sh`: every recursive frame shares the same `tmp` and `res`, so inner calls overwrite `tmp` (if you used `tmp` after the call) and must carefully manage `res` (or use `local` in Bash/Ksh).",
    explanation: "Lecture 5 Slides 34–38 warn that shell variables default to global scope across functions and distinguish `return` (leaves function, sets `$?`) from `exit` (terminates the shell script).",
    revisionTip: "Review Module 5 Lesson 4 (Functions, Scope & return vs exit)."
  },

  // ======================== MODULE 6 (4 questions: M6-L1 .. M6-L4) ========================
  {
    id: "AR-M6-01",
    moduleId: 6,
    lessonId: "M6-L1",
    conceptIds: ["text-filters"],
    difficulty: "intermediate",
    type: "compare",
    category: "Command Nuance",
    sourceScope: "course",
    concept: "`cut` vs. `awk` field splitting on whitespace",
    lectureRef: "Lecture 6, Slides 5, 27",
    prompt: "Suppose `ps` outputs columns separated by **multiple spaces** (variable-width padding), e.g., `  1240 pts/0   00:00:01 bash`. Why does `cut -d' ' -f2` fail to reliably extract `pts/0`, while `awk '{print $2}'` succeeds?",
    inputPlaceholder: "Explain how cut treats consecutive delimiters vs how awk's default FS works...",
    hints: [
      "What does `cut -d' '` treat two consecutive spaces as?",
      "What is `awk`'s default field separator `FS`?"
    ],
    rubricPoints: [
      {
        id: "cut-single-delim",
        label: "`cut -d' '` treats every single space as a field separator, producing empty fields for padding",
        weight: 50,
        anyOf: [
          "cut.{0,55}(every|each|single|consecutive|empty).{0,35}(space|field|delim)"
        ],
        followUp: "How does `cut -d' '` handle multiple consecutive spaces?"
      },
      {
        id: "awk-whitespace",
        label: "`awk` by default (`FS=\" \"`) splits on runs of any whitespace (spaces/tabs) and strips leading whitespace",
        weight: 50,
        anyOf: [
          "awk.{0,55}(run|multiple|any|consecut|whitespace|leading|tab|collapse)"
        ],
        followUp: "How does `awk`'s default `FS` treat runs of spaces and leading whitespace?"
      }
    ],
    misconceptions: [],
    modelAnswer: "`cut -d' '` splits on every single space character without collapsing repeats or ignoring leading spaces, so variable padding creates empty fields and shifts column numbers. By contrast, `awk`'s default `FS=\" \"` treats any run of spaces/tabs as a single separator and ignores leading whitespace, so `$2` reliably returns `pts/0`.",
    explanation: "Lecture 6 Slide 5 (`cut` single-char delimiter) vs. Slide 27 (`awk` default whitespace splitting).",
    revisionTip: "Review Module 6 Lesson 1 & Lesson 4 (`cut` vs `awk`)."
  },
  {
    id: "AR-M6-02",
    moduleId: 6,
    lessonId: "M6-L2",
    conceptIds: ["bc-tr"],
    difficulty: "fundamental",
    type: "command",
    category: "Command Writing",
    sourceScope: "course",
    concept: "Character deletion and squeezing with `tr`",
    lectureRef: "Lecture 6, Slides 16–19",
    prompt: "Write a pipeline using `tr` that reads stdin, **deletes** all digits (`0-9`), and **squeezes** consecutive repeated spaces into a single space.",
    inputPlaceholder: "tr ... | tr ...",
    hints: [
      "Use `tr -d` to delete a character set (`0-9` or `[:digit:]`).",
      "Use `tr -s` to squeeze repeated occurrences of a character (`' '`)."
    ],
    acceptedCommands: [
      "tr -d '0-9' | tr -s ' '",
      "tr -d 0-9 | tr -s ' '",
      "tr -d '[:digit:]' | tr -s ' '",
      "tr -ds '0-9' ' '",
      "tr -sd ' ' '0-9'"
    ],
    rubricPoints: [
      {
        id: "tr-delete",
        label: "Uses `tr -d` with `'0-9'` or `'[:digit:]'`",
        weight: 50,
        anyOf: ["tr\\s+-[a-z]*d[a-z]*\\s+['\"]?(0-9|\\[:digit:\\])['\"]?"],
        followUp: "Which `tr` flag deletes characters like `0-9`?"
      },
      {
        id: "tr-squeeze",
        label: "Uses `tr -s ' '` to squeeze repeated spaces",
        weight: 50,
        anyOf: ["tr\\s+-[a-z]*s[a-z]*.*['\"] ['\"]|tr\\s+-ds\\s+['\"]?(0-9|\\[:digit:\\])['\"]?\\s+['\"] ['\"]"],
        followUp: "Which `tr` flag squeezes consecutive spaces into one?"
      }
    ],
    misconceptions: [],
    modelAnswer: "tr -d '0-9' | tr -s ' '",
    explanation: "`tr -d '0-9'` deletes all digits, and `tr -s ' '` collapses consecutive spaces into one (note: `tr -ds '0-9' ' '` also deletes set 1 and squeezes set 2 in one invocation).",
    revisionTip: "Review Module 6 Lesson 2 (`tr` flags `-c`, `-d`, `-s`)."
  },
  {
    id: "AR-M6-03",
    moduleId: 6,
    lessonId: "M6-L3",
    conceptIds: ["sed-bre", "regex-capture"],
    difficulty: "advanced",
    type: "command",
    category: "Command Writing",
    sourceScope: "course",
    concept: "`sed` BRE capture groups and backreferences",
    lectureRef: "Lecture 6, Slides 21–24",
    prompt: "Write a `sed` command (standard BRE mode, without `-E`) that transforms lines formatted as `FirstName LastName` into `LastName, FirstName` (swapping the first two whitespace-free words).",
    inputPlaceholder: "sed 's/\\(...\\)/.../'",
    hints: [
      "In default `sed` (BRE), capture groups must be escaped as `\\( ... \\)`.",
      "Match a word with `[^ ]\\+` or `[a-zA-Z]*` (remember `+` in BRE is `\\+`, or use `[^ ][^ ]*` for strict POSIX BRE).",
      "Reference captured groups in the replacement as `\\2, \\1`."
    ],
    acceptedCommands: [
      "sed 's/\\([^ ]*\\) \\([^ ]*\\)/\\2, \\1/'",
      "sed 's/\\([^ ]\\+\\) \\([^ ]\\+\\)/\\2, \\1/'",
      "sed 's/\\([a-zA-Z]*\\) \\([a-zA-Z]*\\)/\\2, \\1/'",
      "sed 's/\\(\\S\\+\\)\\s\\+\\(\\S\\+\\)/\\2, \\1/'"
    ],
    rubricPoints: [
      {
        id: "sed-bre-parens",
        label: "Uses BRE escaped parentheses `\\( ... \\)` for two capture groups",
        weight: 45,
        allOf: [["sed\\s+['\"]?s/"], ["\\\\\\("], ["\\\\\\)"]],
        followUp: "How are capture groups written in default `sed` (BRE)?"
      },
      {
        id: "sed-backrefs",
        label: "Swaps groups in replacement with `\\2, \\1`",
        weight: 55,
        anyOf: ["/\\\\2,\\s*\\\\1/"],
        followUp: "How do you refer to the second and first captured groups in the `s///` replacement?"
      }
    ],
    misconceptions: [
      {
        pattern: "sed\\s+['\"]s/\\([^\\\\]",
        warning: "In default `sed` (BRE), unescaped `(` and `)` match literal parentheses—escape them as `\\(` and `\\)`.",
        penalty: 20
      }
    ],
    modelAnswer: "sed 's/\\([^ ]*\\) \\([^ ]*\\)/\\2, \\1/'",
    explanation: "Lecture 6 Slide 23–24: in BRE `sed`, `\\(...\\)` defines capture groups and `\\1`, `\\2` expand them in the replacement.",
    revisionTip: "Test `sed` capture groups in the M6-L3 interactive sed Lab."
  },
  {
    id: "AR-M6-04",
    moduleId: 6,
    lessonId: "M6-L4",
    conceptIds: ["awk-lang"],
    difficulty: "intermediate",
    type: "output",
    category: "Code Trace",
    sourceScope: "course",
    concept: "`awk` `BEGIN`, pattern-action, and `END` execution lifecycle",
    lectureRef: "Lecture 6, Slides 26–30",
    prompt: "Trace the exact output of this `awk` command given an input file `grades.txt` containing:\n```\nana:9\nion:4\nmaria:10\n```\nCommand:\n```sh\nawk -F: 'BEGIN { s=0; c=0 } $2 >= 5 { s+=$2; c++ } END { print c, s/c }' grades.txt\n```",
    inputPlaceholder: "Exact output and brief explanation...",
    hints: [
      "Which rows satisfy `$2 >= 5`?",
      "Remember `BEGIN` runs once before any line, and `END` runs once after all lines."
    ],
    acceptedOutputs: ["2 9.5"],
    rubricPoints: [
      {
        id: "count-2",
        label: "Counts 2 passing students (`ana` 9 and `maria` 10; skips `ion` 4)",
        weight: 50,
        anyOf: ["\\b2\\b"],
        followUp: "How many lines match `$2 >= 5`?"
      },
      {
        id: "avg-95",
        label: "Computes average `(9 + 10) / 2 = 9.5` and prints `2 9.5`",
        weight: 50,
        anyOf: ["9\\.5"],
        followUp: "What is `s / c` printed in the `END` block?"
      }
    ],
    misconceptions: [],
    modelAnswer: "`2 9.5`. `BEGIN` initializes `s=0, c=0`. Only `ana:9` and `maria:10` satisfy `$2 >= 5`, giving `c=2` and `s=19`. In `END`, `print c, s/c` outputs `2 9.5`.",
    explanation: "Lecture 6 Slides 26–30: `-F:` sets `FS=\":\"`; `BEGIN` executes before input, pattern `{action}` runs per matching record, and `END` prints the summary.",
    revisionTip: "Practice `BEGIN`/`END` scripts in the M6-L4 interactive awk Lab."
  },

  // ======================== MODULE 7 (4 questions: M7-L1 .. M7-L4) ========================
  {
    id: "AR-M7-01",
    moduleId: 7,
    lessonId: "M7-L1",
    conceptIds: ["sysvinit", "upstart", "systemd"],
    difficulty: "intermediate",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "Evolution of Linux init: SysVinit vs. Upstart vs. systemd",
    lectureRef: "Lecture 7, Slides 3–15",
    prompt: "Compare **System V init**, **Upstart**, and **systemd** in how they start services at boot (ordering, parallelism, and activation trigger).",
    inputPlaceholder: "Contrast SysV sequential rc*.d scripts, Upstart event-driven jobs, and systemd dependency/socket-based parallel startup...",
    hints: [
      "How does SysV decide the order of `S10...` / `S20...` scripts in `/etc/rc*.d/`?",
      "What paradigm did Upstart introduce?",
      "How does `systemd` achieve fast parallel boot with dependencies and socket activation?"
    ],
    rubricPoints: [
      {
        id: "sysv-seq",
        label: "SysVinit runs `rc*.d` shell scripts sequentially using numeric `S`/`K` prefixes",
        weight: 33,
        anyOf: ["(sysv|system v).{0,55}(sequential|serial|order|rc\\d|s\\d|number|shell script)"],
        followUp: "How does SysVinit order and execute startup scripts?"
      },
      {
        id: "upstart-event",
        label: "Upstart is event-driven, starting/stopping jobs in reaction to emitted events",
        weight: 33,
        anyOf: ["upstart.{0,50}(event|emit|asynchronous)"],
        followUp: "What core mechanism triggers services in Upstart?"
      },
      {
        id: "systemd-parallel",
        label: "systemd uses declarative unit dependencies, socket/D-Bus activation, and aggressive parallelism",
        weight: 34,
        anyOf: ["systemd.{0,65}(parallel|depend|socket|unit|target|cgroups)"],
        followUp: "How does `systemd` speed up boot compared to SysVinit?"
      }
    ],
    misconceptions: [],
    modelAnswer: "System V init executes `/etc/init.d/` shell scripts sequentially in numeric `S`/`K` prefix order inside `/etc/rcN.d/`, which is slow and brittle. Upstart introduced an event-driven model where jobs start/stop asynchronously as system events are emitted. systemd models declarative unit dependencies (`Requires`/`After`), supports socket/D-Bus on-demand activation, and starts independent services in parallel.",
    explanation: "Lecture 7 Slides 3–15 trace the progression from sequential SysVinit to event-driven Upstart to dependency/socket-parallel systemd.",
    revisionTip: "Review Module 7 Lesson 1 (Init Evolution)."
  },
  {
    id: "AR-M7-02",
    moduleId: 7,
    lessonId: "M7-L2",
    conceptIds: ["daemon", "systemd"],
    difficulty: "advanced",
    type: "steps",
    category: "Step-by-Step Mechanism",
    sourceScope: "course",
    concept: "5 steps to daemonize a Unix process",
    lectureRef: "Lecture 8, Slides 3–4",
    prompt: "List and briefly explain the **5 standard steps** a C program performs to properly daemonize itself in Unix/Linux (why `fork` + parent exit, `setsid`, `chdir(\"/\")`, `umask(0)`, and closing/redirecting FDs 0/1/2 matter).",
    inputPlaceholder: "1. fork() and parent exit...\n2. setsid()...\n3. ...\n4. ...\n5. ...",
    hints: [
      "Step 1 detaches from the shell's foreground wait; Step 2 creates a new session with no controlling terminal.",
      "Why `chdir(\"/\")`? Think about unmounting filesystems later.",
      "What happens if the daemon later tries to `printf` or read `stdin` after closing FDs 0/1/2?"
    ],
    orderedStepIds: ["fork-exit", "setsid", "chdir-root", "umask-reset", "fds-null"],
    rubricPoints: [
      {
        id: "fork-exit",
        label: "`fork()` and parent exits so the child runs in background and is not a process-group leader",
        weight: 20,
        anyOf: ["fork.{0,45}(parent.{0,20}exit|background|orphan|init|process group)"],
        followUp: "Why must a daemon `fork()` and have the parent exit first?"
      },
      {
        id: "setsid",
        label: "`setsid()` creates a new session and detaches from the controlling terminal",
        weight: 20,
        anyOf: ["setsid|new session|controlling terminal|detach.{0,25}tty"],
        followUp: "Which call detaches the daemon from its controlling terminal?"
      },
      {
        id: "chdir-root",
        label: "`chdir(\"/\")` avoids keeping any mounted directory busy/in-use",
        weight: 20,
        anyOf: ["chdir|working directory.{0,30}/|unmount|busy"],
        followUp: "Why does a daemon change its working directory to `/`?"
      },
      {
        id: "umask-reset",
        label: "`umask(0)` (or safe known umask) resets inherited file creation mask",
        weight: 20,
        anyOf: ["umask"],
        followUp: "Why should a daemon reset `umask`?"
      },
      {
        id: "fds-null",
        label: "Close inherited FDs (`0, 1, 2`) and reopen/redirect them to `/dev/null`",
        weight: 20,
        anyOf: ["(/dev/null|close.{0,30}(fd|descriptor|stdin|stdout|stderr|0|1|2))"],
        followUp: "What should happen to standard descriptors 0, 1, and 2?"
      }
    ],
    misconceptions: [],
    modelAnswer: "1. `fork()` and have the parent exit so the shell prompt returns and the child is not a process group leader. 2. Call `setsid()` to start a new session and detach from any controlling terminal. 3. Call `chdir(\"/\")` so the daemon does not hold a working directory open and block `umount`. 4. Call `umask(0)` to reset inherited permission masks. 5. Close inherited descriptors and redirect `stdin`/`stdout`/`stderr` (0, 1, 2) to `/dev/null`.",
    explanation: "Lecture 8 Slides 3–4 detail the classic 5-step Unix daemonization sequence.",
    revisionTip: "Review Module 7 Lesson 2 (Daemonization Steps)."
  },
  {
    id: "AR-M7-03",
    moduleId: 7,
    lessonId: "M7-L3",
    conceptIds: ["syslog"],
    difficulty: "fundamental",
    type: "open",
    category: "System Mechanism",
    sourceScope: "course",
    concept: "`syslogd` priorities, remote logging, and log rotation (`SIGHUP`)",
    lectureRef: "Lecture 8, Slides 5–8",
    prompt: "Explain how `syslogd`/`rsyslogd` classifies messages using **facility** and **severity level** (give the meaning of `mail.err` vs `*.emerg`), how remote logging works (protocol & port), and why log-rotation scripts send `SIGHUP` to `syslogd`.",
    inputPlaceholder: "Explain facility.level, UDP 514, and SIGHUP on log rotation...",
    hints: [
      "What are the two parts of a selector like `mail.err`?",
      "Recall `syslog`'s standard port and transport protocol from Lecture 8.",
      "When `logrotate` renames `/var/log/syslog` to `syslog.1`, why does `syslogd` keep writing to the old file until signaled?"
    ],
    rubricPoints: [
      {
        id: "facility-level",
        label: "Explains `facility.level` (`mail` = subsystem, `err` = severity 3 or higher; `*.emerg` = emergency level 0 across all facilities)",
        weight: 40,
        anyOf: [
          "facility.{0,40}(severity|level|priority|subsystem)",
          "(err|emerg|0|3).{0,45}(severity|level|priority|all facilities)"
        ],
        followUp: "What do the two halves of a syslog rule like `mail.err` represent?"
      },
      {
        id: "udp-514",
        label: "Remote syslog uses UDP port 514",
        weight: 25,
        anyOf: ["udp.{0,20}514|514.{0,20}udp|\\b514\\b"],
        followUp: "Which transport protocol and port does traditional syslog remote logging use?"
      },
      {
        id: "sighup-rotate",
        label: "`SIGHUP` tells `syslogd` to reload config and reopen log files (otherwise it keeps writing to the renamed inode)",
        weight: 35,
        anyOf: ["sighup.{0,55}(reopen|reload|config|rotat|new file|inode)"],
        followUp: "Why must `syslogd` receive `SIGHUP` after log files are rotated/renamed?"
      }
    ],
    misconceptions: [],
    modelAnswer: "Syslog selectors have the form `facility.severity`: `mail.err` matches mail subsystem messages of severity `err` (3) or more severe, while `*.emerg` matches severity `emerg` (0, highest) from every facility. Traditional remote logging sends syslog packets over UDP port 514. When logs are rotated/renamed, `syslogd` still holds an open FD to the old inode, so sending `SIGHUP` makes it reload `/etc/syslog.conf` and reopen the fresh log file paths.",
    explanation: "Lecture 8 Slides 5–8 cover syslog facilities, 8 severity levels (0 `emerg` to 7 `debug`), UDP 514, and `SIGHUP` reload/reopen.",
    revisionTip: "Review Module 7 Lesson 3 (Syslog Architecture)."
  },
  {
    id: "AR-M7-04",
    moduleId: 7,
    lessonId: "M7-L4",
    conceptIds: ["cron-anacron-at"],
    difficulty: "advanced",
    type: "troubleshoot",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "`crontab` DOM-OR-DOW trap, `%` stdin behavior, and `anacron`",
    lectureRef: "Lecture 8, Slides 9–17",
    prompt: "An admin adds this line to a user's `crontab`:\n`0 3 15 * 5 /usr/local/bin/backup.sh --tag $(date +%F)`\nIdentify **two distinct bugs/surprises** in this entry: (1) how often it actually runs (`15` in DOM and `5` in DOW), and (2) why the `$(date +%F)` argument breaks unless escaped. Also explain what happens if the server is powered off at 03:00 (`cron` vs `anacron`).",
    inputPlaceholder: "1) DOM vs DOW OR rule: ...\n2) Unescaped % in cron: ...\n3) Powered off at 03:00 (cron vs anacron): ...",
    hints: [
      "When BOTH day-of-month (`15`) and day-of-week (`5`) are non-`*`, does `cron` use AND or OR?",
      "What special meaning does `%` have in a `crontab` command field?",
      "Does standard `cron` catch up on missed jobs after a power outage?"
    ],
    rubricPoints: [
      {
        id: "dom-or-dow",
        label: "When both day-of-month (15) and day-of-week (5/Fri) are set, `cron` triggers on OR (every Friday AND every 15th), not only Friday the 15th",
        weight: 35,
        anyOf: [
          "(or|union|every friday.{0,25}15|both|either).{0,40}(dom|dow|day|friday|15)"
        ],
        followUp: "Does `15 * 5` run only on Friday the 15th, or every Friday plus every 15th?"
      },
      {
        id: "percent-newline",
        label: "Unescaped `%` in `crontab` is turned into a newline and feeds subsequent text as `stdin` (must escape `\\%`)",
        weight: 35,
        anyOf: [
          "%.{0,50}(newline|stdin|standard input|escape|\\\\\\%)"
        ],
        followUp: "Why does `+%F` fail inside a `crontab` command unless escaped?"
      },
      {
        id: "cron-vs-anacron",
        label: "`cron` skips jobs missed while powered off, whereas `anacron` runs missed periodic jobs after boot",
        weight: 30,
        anyOf: [
          "(cron.{0,45}(miss|skip|not run|assumes).{0,35}anacron|anacron.{0,45}(miss|catch|boot|offline|power))"
        ],
        followUp: "How does `anacron` handle a scheduled job if the machine was off at 03:00?"
      }
    ],
    misconceptions: [],
    modelAnswer: "(1) When both day-of-month (`15`) and day-of-week (`5`, Friday) are restricted, `cron` uses logical OR—so the job runs on EVERY 15th AND EVERY Friday, not only Friday the 15th. (2) Unescaped `%` in a `crontab` command is converted to a newline and anything after it is sent to the command's `stdin`; you must write `+\\%F`. (3) Standard `cron` skips jobs if the machine is off at 03:00, whereas `anacron` detects missed daily/weekly/monthly jobs and executes them after boot.",
    explanation: "Lecture 8 Slides 10–17 highlight the DOM-OR-DOW rule, `%` -> newline/stdin escaping, and `anacron` catching up on missed periodic tasks.",
    revisionTip: "Test schedules in the M7-L4 interactive Cron Lab."
  },

  // ======================== MODULE 8 (4 questions: M8-L1 .. M8-L4) ========================
  {
    id: "AR-M8-01",
    moduleId: 8,
    lessonId: "M8-L1",
    conceptIds: ["block-char-devices"],
    difficulty: "fundamental",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "Block devices (`b`) vs. character devices (`c`) and major/minor numbers",
    lectureRef: "Lecture 9, Slides 8–9",
    prompt: "Compare **block devices** (`b`) and **character devices** (`c`) in `/dev` (buffering/random access vs unbuffered streams, with examples), and explain what the **major** and **minor** device numbers identify to the kernel.",
    inputPlaceholder: "Compare block vs char devices and explain major vs minor numbers...",
    hints: [
      "Think of `/dev/sda` vs `/dev/tty` or `/dev/null`.",
      "Which number selects the kernel device driver, and which selects the specific device instance/partition?"
    ],
    rubricPoints: [
      {
        id: "block-dev",
        label: "Block devices (`b`, e.g., `/dev/sda`) transfer fixed-size blocks with buffering and random access",
        weight: 30,
        anyOf: ["block.{0,50}(fixed|sector|buffer|random|disk|sda|nvme)"],
        followUp: "How do block devices transfer data and what is an example?"
      },
      {
        id: "char-dev",
        label: "Character devices (`c`, e.g., `/dev/tty`, `/dev/null`) transfer unbuffered byte/character streams sequentially",
        weight: 30,
        anyOf: ["char(acter)?.{0,50}(stream|byte|serial|unbuffered|tty|null|keyboard|mouse)"],
        followUp: "How do character devices differ in data access?"
      },
      {
        id: "major-minor",
        label: "Major number identifies the kernel driver; minor number identifies the specific device instance/partition",
        weight: 40,
        allOf: [
          ["major.{0,55}driver"],
          ["minor.{0,60}(instance|unit|partition|specific|which)"]
        ],
        followUp: "What do the major and minor numbers represent in `ls -l /dev`?"
      }
    ],
    misconceptions: [],
    modelAnswer: "Block devices (`b`, e.g., `/dev/sda`) transfer fixed-size blocks via kernel buffers and support random access. Character devices (`c`, e.g., `/dev/tty`, `/dev/null`) expose unbuffered sequential streams of bytes. In `/dev` device nodes, the **major** number identifies which kernel device driver handles the node, while the **minor** number distinguishes specific device instances or partitions managed by that driver.",
    explanation: "Lecture 9 Slides 8–9 cover block vs. character device files and `mknod` major/minor addressing.",
    revisionTip: "Review Module 8 Lesson 1 (Device Files & Major/Minor Numbers)."
  },
  {
    id: "AR-M8-02",
    moduleId: 8,
    lessonId: "M8-L2",
    conceptIds: ["vfs", "fstab-mount"],
    difficulty: "intermediate",
    type: "open",
    category: "Applied Scenario",
    sourceScope: "course",
    concept: "Mounting onto a non-empty directory & `/etc/fstab` fields",
    lectureRef: "Lecture 9, Slides 11–14",
    prompt: "Suppose `/mnt/backup` already contains two files (`old1.txt`, `old2.txt`) on the root filesystem. You then run `mount /dev/sdb1 /mnt/backup`. What happens to `old1.txt` and `old2.txt` while `/dev/sdb1` is mounted, and how do you bring them back? Also state what the **6th field** (`fs_passno`) in `/etc/fstab` controls (`0`, `1`, `2`).",
    inputPlaceholder: "Explain what happens to existing files under a mount point and the 6th fstab field...",
    hints: [
      "Does `mount` overwrite or delete the files already inside `/mnt/backup`?",
      "What does `fsck` do with `fs_passno` values `0`, `1`, and `2` at boot?"
    ],
    rubricPoints: [
      {
        id: "hidden-not-deleted",
        label: "`old1.txt` and `old2.txt` are temporarily hidden (not deleted) while mounted and reappear after `umount`",
        weight: 50,
        anyOf: [
          "(hid(e|den)|inaccessible|obscur|shadow|mask).{0,55}(not delet|umount|unmount|reappear|intact|safe)"
        ],
        followUp: "Are `old1.txt` and `old2.txt` erased when you mount over `/mnt/backup`?"
      },
      {
        id: "fstab-passno",
        label: "`fs_passno` controls `fsck` boot check order: `0` = skip, `1` = check first (root `/`), `2` = check afterwards",
        weight: 50,
        allOf: [
          ["fsck"],
          ["(0|skip|disable).{0,55}(1|root).{0,55}2"]
        ],
        followUp: "What do `0`, `1`, and `2` mean in the 6th column (`fs_passno`) of `/etc/fstab`?"
      }
    ],
    misconceptions: [
      {
        pattern: "mount.{0,30}(delet|eras|overwrit|wip).{0,25}(old1|existing|files)",
        warning: "`mount` never deletes files in the mount-point directory; it merely hides them behind the mounted filesystem until `umount`.",
        penalty: 25
      }
    ],
    modelAnswer: "`old1.txt` and `old2.txt` are NOT deleted—they are simply hidden while `/dev/sdb1` overlays `/mnt/backup`. Running `umount /mnt/backup` makes them visible again. In `/etc/fstab`, the 6th field (`fs_passno`) sets the `fsck` order at boot: `0` skips checking, `1` checks first (used for root `/`), and `2` checks after root.",
    explanation: "Lecture 9 Slides 11–14 explain VFS mount-point hiding and all 6 `/etc/fstab` columns.",
    revisionTip: "Practice `/etc/fstab` fields in the M8-L2 Storage & fstab Lab."
  },
  {
    id: "AR-M8-03",
    moduleId: 8,
    lessonId: "M8-L3",
    conceptIds: ["journaling", "loop-device", "tmpfs"],
    difficulty: "advanced",
    type: "troubleshoot",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "`df` vs. `du` discrepancy (unlinked open files) & journaling recovery",
    lectureRef: "Lecture 9, Slides 10, 17–18",
    prompt: "Monitoring alerts that `/` is 98% full (`df -h`), yet `du -sh /*` only accounts for 45% of the disk. You suspect a daemon is still holding an unlinked (deleted) 10 GB log file open. Explain **why** `df` and `du` disagree here (using inodes/link counts) and how to reclaim the space without rebooting. Also briefly explain why a **journaling filesystem** recovers faster after power loss than running full `fsck`.",
    inputPlaceholder: "Explain link count vs open FD, how to reclaim space, and how journaling speeds recovery...",
    hints: [
      "When is an inode's data blocks actually freed by the kernel?",
      "Why can `du` no longer see a deleted file while `df` still counts its blocks?",
      "What does a filesystem journal record before updating on-disk metadata?"
    ],
    rubricPoints: [
      {
        id: "open-fd-inode",
        label: "`rm` drops the directory entry (`du` cannot walk it), but the kernel keeps the inode and data blocks allocated until the open file descriptor is closed (`df` still counts them)",
        weight: 45,
        anyOf: [
          "(open|fd|file descriptor|process|handle).{0,55}(allocat|freed|kept|still|hold|until.{0,15}clos)",
          "(du.{0,35}(directory|tree|name|walk)|unlink).{0,55}(df.{0,35}(block|bitmap|statfs|superblock)|open)"
        ],
        followUp: "Why are the deleted file's blocks still occupied on disk?"
      },
      {
        id: "reclaim-space",
        label: "Identify the holding process (e.g., `lsof`) and restart/signal it (or truncate `/proc/<pid>/fd/<n>`) to close the FD",
        weight: 25,
        anyOf: ["(restart|reload|kill|sighup|truncat|lsof|/proc/.{0,10}fd|close)"],
        followUp: "How do you release those blocks without rebooting?"
      },
      {
        id: "journal-recovery",
        label: "A journaling FS writes metadata/transactions to a log (journal) first, so after a crash it replays/rolls back recent journal entries instead of scanning the entire disk",
        weight: 30,
        anyOf: [
          "journal.{0,65}(log|replay|transaction|intent|metadata|entire|full scan|fsck)"
        ],
        followUp: "Why does a journaling filesystem avoid a full-disk `fsck` after an unclean shutdown?"
      }
    ],
    misconceptions: [],
    modelAnswer: "Deleting a file (`rm`) removes its directory link, so `du` (which walks directory trees) no longer sees it; however, the kernel does not free the inode's data blocks until BOTH the link count reaches 0 AND all open file descriptors are closed, so `df` (reading filesystem block counts) still reports the space as used. Use `lsof` to find the daemon holding `(deleted)` and restart/signal it (or truncate `/proc/<pid>/fd/<n>`) to reclaim the space. A journaling filesystem writes pending metadata updates to a write-ahead journal first, so on crash recovery it only replays/aborts recent journal transactions rather than scanning every inode on disk with `fsck`.",
    explanation: "Lecture 9 Slides 10 & 17–18 cover `df` vs `du`, open-unlinked inode semantics, and journaling recovery.",
    revisionTip: "Review Module 8 Lesson 3 (Crash Consistency & Journaling)."
  },
  {
    id: "AR-M8-04",
    moduleId: 8,
    lessonId: "M8-L4",
    conceptIds: ["nfs-proc-sys"],
    difficulty: "fundamental",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "Pseudo-filesystems `/proc` (`procfs`) vs. `/sys` (`sysfs`) vs. `NFS`",
    lectureRef: "Lecture 9, Slides 23–26",
    prompt: "Compare **`/proc` (procfs)**, **`/sys` (sysfs)**, and **NFS**: which two are in-memory pseudo-filesystems (and how do their roles differ?), and what protocols/layers does **NFS** rely on to share files over a network?",
    inputPlaceholder: "Compare /proc vs /sys roles, and describe NFS (RPC, XDR/ASN.1)...",
    hints: [
      "`/proc/<pid>/` exposes per-process and kernel runtime info; `/sys` organizes hardware devices, buses, and drivers.",
      "How does NFS serialize data across different CPU architectures over the network?"
    ],
    rubricPoints: [
      {
        id: "procfs-role",
        label: "`/proc` is a virtual/pseudo-FS exposing running process (`/proc/[pid]`) and kernel runtime info (`cpuinfo`, `meminfo`)",
        weight: 35,
        anyOf: ["/proc.{0,55}(process|pid|kernel|runtime|virtual|pseudo|cpuinfo|meminfo)"],
        followUp: "What kind of information does `/proc` expose?"
      },
      {
        id: "sysfs-role",
        label: "`/sys` is a virtual/pseudo-FS exposing a structured kernel device, bus, and driver hierarchy",
        weight: 30,
        anyOf: ["/sys.{0,55}(device|driver|bus|hardware|kobject|structured|hierarchy)"],
        followUp: "How does `/sys` differ in purpose from `/proc`?"
      },
      {
        id: "nfs-rpc-xdr",
        label: "NFS is a distributed network filesystem built over RPC and XDR/ASN.1 serialization",
        weight: 35,
        allOf: [
          ["nfs.{0,50}(network|remote|distribut)"],
          ["(rpc|xdr|asn\\.1)"]
        ],
        followUp: "Which network/serialization mechanisms underpin NFS (Lecture 9 Slide 24)?"
      }
    ],
    misconceptions: [],
    modelAnswer: "`/proc` and `/sys` are both kernel-generated pseudo-filesystems stored in memory rather than on disk: `/proc` exposes per-process state (`/proc/<pid>/`) and kernel runtime stats (`/proc/meminfo`, `/proc/cpuinfo`), whereas `/sys` exposes a structured hierarchy of kernel devices, buses, and drivers. By contrast, NFS is a distributed network filesystem allowing clients to mount remote directories transparently using RPC and XDR (or ASN.1) for machine-independent serialization.",
    explanation: "Lecture 9 Slides 23–26 cover NFS (RPC, XDR/ASN.1), `procfs`, and `sysfs`.",
    revisionTip: "Review Module 8 Lesson 4 (NFS, `/proc`, and `/sys`)."
  },

  // ======================== MODULE 9 (4 questions: M9-L1 .. M9-L4) ========================
  {
    id: "AR-M9-01",
    moduleId: 9,
    lessonId: "M9-L1",
    conceptIds: ["compile-link"],
    difficulty: "fundamental",
    type: "steps",
    category: "Step-by-Step Pipeline",
    sourceScope: "course",
    concept: "C compilation pipeline & load-time vs. run-time dynamic linking",
    lectureRef: "Lecture 10, Slides 3–8 & 14",
    prompt: "Trace the **4 stages** `gcc` runs to turn `main.c` into an executable (`cpp`, `cc1`, `as`, `ld`), naming each stage's input/output. Also contrast **load-time** vs. **run-time** dynamic linking (`dlopen`).",
    inputPlaceholder: "1. Preprocessor...\n2. Compiler...\n3. ...\n4. ...\nLoad-time vs Run-time: ...",
    hints: [
      "Stage 1 expands `#include`/`#define`; Stage 2 produces assembly (`.s`); Stage 3 produces object code (`.o`); Stage 4 links symbols.",
      "When does `ld-linux.so` resolve `.so` libraries automatically vs when does code call `dlopen()`?"
    ],
    orderedStepIds: ["preprocess", "compile", "assemble", "link"],
    rubricPoints: [
      {
        id: "preprocess",
        label: "Preprocessor (`cpp` / `gcc -E`) expands `#include`/`#define` macros",
        weight: 20,
        anyOf: ["preprocess|cpp|-e|macro|#include"],
        followUp: "What does the C preprocessor do first?"
      },
      {
        id: "compile",
        label: "Compiler (`cc1` / `gcc -S`) translates C into assembly (`.s`)",
        weight: 20,
        anyOf: ["compil.{0,35}(assembly|\\.s\\b|cc1|-s)"],
        followUp: "What does the compiler stage output before the assembler?"
      },
      {
        id: "assemble",
        label: "Assembler (`as` / `gcc -c`) produces relocatable object code (`.o`)",
        weight: 20,
        anyOf: ["assembl.{0,40}(object|\\.o\\b|machine|-c)"],
        followUp: "What does the assembler produce?"
      },
      {
        id: "link",
        label: "Linker (`ld`) resolves external symbols and combines `.o` + libraries into an executable",
        weight: 20,
        anyOf: ["link.{0,40}(ld|symbol|executab|librar)"],
        followUp: "What is the linker's role in the final stage?"
      },
      {
        id: "load-vs-run",
        label: "Load-time dynamic linking loads `.so` dependencies before `main()` starts; run-time linking loads plugins dynamically on demand via `dlopen()`",
        weight: 20,
        anyOf: ["(load[- ]time|ld-linux).{0,50}(run[- ]time|dlopen|on demand|plugin)"],
        followUp: "How does load-time dynamic linking differ from run-time linking (`dlopen`)?"
      }
    ],
    misconceptions: [],
    modelAnswer: "1. Preprocessor (`cpp`, `-E`) expands `#include` and `#define` into `.i`. 2. Compiler (`cc1`, `-S`) compiles C into assembly (`.s`). 3. Assembler (`as`, `-c`) translates assembly into object code (`.o`). 4. Linker (`ld`) resolves symbols across `.o` files and libraries to emit the executable. Load-time linking resolves `.so` dependencies via the dynamic linker before execution begins, whereas run-time linking loads shared libraries programmatically during execution with `dlopen()`/`dlsym()`.",
    explanation: "Lecture 10 Slides 3–8 & 14 cover the 4-stage build pipeline and static vs. load-time vs. run-time linking.",
    revisionTip: "Explore the M9-L1 Compilation Pipeline Animator."
  },
  {
    id: "AR-M9-02",
    moduleId: 9,
    lessonId: "M9-L2",
    conceptIds: ["fpic-shared-lib", "static-vs-dynamic"],
    difficulty: "advanced",
    type: "troubleshoot",
    category: "Troubleshooting",
    sourceScope: "course",
    concept: "Building `-fPIC -shared` libraries and fixing `cannot open shared object file`",
    lectureRef: "Lecture 10, Slides 11–13",
    prompt: "You compile a shared library with `gcc -shared -o libmathx.so mathx.o` (forgetting `-fPIC` when creating `mathx.o`) and later run `./app` which fails with:\n`error while loading shared libraries: libmathx.so: cannot open shared object file: No such file or directory`\nExplain: (1) why `-fPIC` is required when compiling `mathx.o`, and (2) **two ways** to make the dynamic linker find `libmathx.so` in `/opt/mylibs` at runtime.",
    inputPlaceholder: "1) Why -fPIC is needed: ...\n2) Two ways to resolve runtime .so lookup: ...",
    hints: [
      "What does PIC stand for and why can't a `.so` assume a fixed virtual address in every process?",
      "Check environment variable `LD_LIBRARY_PATH` or system cache `ldconfig` / `/etc/ld.so.conf*` (or `-Wl,-rpath`)."
    ],
    rubricPoints: [
      {
        id: "fpic-reason",
        label: "`-fPIC` generates Position-Independent Code so the `.so` can be mapped at any virtual address and shared across processes",
        weight: 45,
        anyOf: [
          "position[- ]independent.{0,45}(address|relocat|share|any|memory)",
          "mapped.{0,35}(different|any).{0,25}address"
        ],
        followUp: "Why does a shared library object file need `-fPIC`?"
      },
      {
        id: "ld-library-path",
        label: "Way 1: Set `LD_LIBRARY_PATH=/opt/mylibs`",
        weight: 28,
        anyOf: ["LD_LIBRARY_PATH"],
        followUp: "Which environment variable tells `ld-linux.so` extra directories to search?"
      },
      {
        id: "ldconfig-rpath",
        label: "Way 2: Add `/opt/mylibs` to `/etc/ld.so.conf` (or `.d/`) and run `ldconfig` (or embed `-Wl,-rpath`)",
        weight: 27,
        anyOf: ["ldconfig|ld\\.so\\.conf|-rpath"],
        followUp: "How can you register `/opt/mylibs` system-wide so `LD_LIBRARY_PATH` isn't needed?"
      }
    ],
    misconceptions: [
      {
        pattern: "(-L/opt/mylibs|recompile.{0,20}-L).{0,35}(fix|solve).{0,25}(runtime|loading shared)",
        warning: "`-L` only guides the *compile-time* linker `ld`; the *runtime* dynamic linker (`ld-linux.so`) ignores `-L` and uses `LD_LIBRARY_PATH` or `ldconfig`.",
        penalty: 20
      }
    ],
    modelAnswer: "(1) `-fPIC` emits Position-Independent Code so the `.so` uses relative/GOT addressing and can be loaded at any virtual memory address and shared across processes without text relocations. (2) To fix the runtime error, either export `LD_LIBRARY_PATH=/opt/mylibs:$LD_LIBRARY_PATH` before running `./app`, or add `/opt/mylibs` to `/etc/ld.so.conf.d/` and run `sudo ldconfig` (or link with `-Wl,-rpath,/opt/mylibs`).",
    explanation: "Lecture 10 Slides 11–13 emphasize `-fPIC -shared`, `ldd`, `LD_LIBRARY_PATH`, and `ldconfig`.",
    revisionTip: "Review Module 9 Lesson 2 (Shared Libraries & Dynamic Loader)."
  },
  {
    id: "AR-M9-03",
    moduleId: 9,
    lessonId: "M9-L3",
    conceptIds: ["gdb-debugger"],
    difficulty: "fundamental",
    type: "compare",
    category: "Debugger Concepts",
    sourceScope: "course",
    concept: "`gdb` breakpoints vs. watchpoints, and `next` vs. `step`",
    lectureRef: "Lecture 10, Slides 15–17",
    prompt: "In `gdb`, explain the difference between: (a) compiling with `-g` vs without `-g`, (b) a **breakpoint** vs. a **watchpoint**, and (c) `next` vs. `step` at a function call.",
    inputPlaceholder: "Compare -g symbols, breakpoint vs watchpoint, and next vs step...",
    hints: [
      "What metadata does `-g` embed for `gdb`?",
      "Does a watchpoint pause on a code line or on a memory/variable change?",
      "Which command steps *over* a function call vs *into* it?"
    ],
    rubricPoints: [
      {
        id: "debug-g",
        label: "`-g` embeds DWARF debug symbols (source lines, variable/function names) so `gdb` can map addresses to C code",
        weight: 30,
        anyOf: ["-g.{0,45}(symbol|source|line|variable|debug)"],
        followUp: "What does compiling with `-g` provide to `gdb`?"
      },
      {
        id: "bp-vs-wp",
        label: "Breakpoint pauses when execution reaches a location/function; watchpoint pauses when a variable/expression's value changes",
        weight: 40,
        allOf: [
          ["breakpoint.{0,45}(line|function|address|reach|code)"],
          ["watchpoint.{0,45}(variable|value|memory|chang|modif|read|write)"]
        ],
        followUp: "When does a `watchpoint` trigger compared to a `breakpoint`?"
      },
      {
        id: "next-vs-step",
        label: "`next` steps over function calls; `step` enters into the called function",
        weight: 30,
        anyOf: [
          "next.{0,65}over.{0,65}step.{0,55}(into|enter)",
          "step.{0,55}(into|enter).{0,65}next.{0,65}over"
        ],
        followUp: "Which `gdb` command steps *over* a function call and which steps *into* it?"
      }
    ],
    misconceptions: [],
    modelAnswer: "(a) `-g` embeds source line numbers and symbol/type info into the binary so `gdb` shows C source lines and variable names instead of raw hex addresses. (b) A breakpoint stops execution when the program reaches a code line/function, whereas a watchpoint stops whenever a watched variable or memory expression is modified/read. (c) `next` (`n`) executes a function call as one line (steps over), while `step` (`s`) enters the called function.",
    explanation: "Lecture 10 Slides 15–17 cover `-g`, `break`, `watch`, `backtrace`, `next`, `step`, `continue`, and `print`.",
    revisionTip: "Review Module 9 Lesson 3 (`gdb` Debugging)."
  },
  {
    id: "AR-M9-04",
    moduleId: 9,
    lessonId: "M9-L4",
    conceptIds: ["makefile-dag"],
    difficulty: "intermediate",
    type: "output",
    category: "Build Trace & Bug Spotting",
    sourceScope: "course",
    concept: "Makefile timestamps, automatic variables (`$@`, `$^`, `$<`), and TAB rule",
    lectureRef: "Lecture 10, Slides 18–22",
    prompt: "Examine this `Makefile`:\n```makefile\nCC = gcc\napp: main.o util.o\n\t$(CC) -o $@ $^\nmain.o: main.c defs.h\n\t$(CC) -c $<\nutil.o: util.c defs.h\n\t$(CC) -c $<\n```\n(1) Explain what `$@`, `$^`, and `$<` expand to in the `app` and `main.o` rules.\n(2) If everything is already built and you only `touch util.c`, which exact target(s) does `make` rebuild?\n(3) Why must the command lines start with a literal **TAB** instead of spaces?",
    inputPlaceholder: "1) $@, $^, $<: ...\n2) Rebuilt targets on touch util.c: ...\n3) TAB rule: ...",
    hints: [
      "What is the difference between `$^` (all prerequisites) and `$<` (first prerequisite only)?",
      "Trace which targets depend directly or transitively on `util.c`.",
      "`make` treats leading spaces differently from a real TAB character in recipe lines."
    ],
    rubricPoints: [
      {
        id: "auto-vars",
        label: "`$@` = target name (`app`), `$^` = all prerequisites (`main.o util.o`), `$<` = first prerequisite (`main.c` / `util.c`)",
        weight: 40,
        allOf: [
          ["\\$@.{0,25}target"],
          ["\\$\\^.{0,35}(all|both|main\\.o util\\.o)"],
          ["\\$<.{0,35}(first|main\\.c)"]
        ],
        followUp: "Distinguish `$@`, `$^`, and `$<`."
      },
      {
        id: "dag-rebuild",
        label: "Only `util.o` and `app` are rebuilt (`main.o` is skipped because `main.c` and `defs.h` are older)",
        weight: 35,
        allOf: [
          ["util\\.o"],
          ["\\bapp\\b"],
          ["(skip|not rebuild|unchang|not.{0,15}main\\.o|only)"]
        ],
        followUp: "When `util.c` is modified, which targets are rebuilt and which is skipped?"
      },
      {
        id: "tab-rule",
        label: "`make` requires a literal TAB for recipe lines (spaces trigger `missing separator`)",
        weight: 25,
        anyOf: ["tab.{0,45}(separat|syntax|error|requir|recipe|command|space)"],
        followUp: "What happens if you indent a Makefile recipe with 4 spaces instead of a TAB?"
      }
    ],
    misconceptions: [],
    modelAnswer: "(1) `$@` is the target (`app`), `$^` is all prerequisites (`main.o util.o`), and `$<` is the first prerequisite (`main.c` in `main.o`, avoiding passing `defs.h` to `gcc -c`). (2) `touch util.c` makes `util.c` newer than `util.o`, so `make` rebuilds `util.o` and then `app`, skipping `main.o`. (3) Makefile syntax requires a literal TAB character before recipe commands; spaces cause a `missing separator` error.",
    explanation: "Lecture 10 Slides 18–22 cover Makefile dependency DAGs, timestamp checks, automatic variables (`$@`, `$^`, `$<`), and the TAB rule.",
    revisionTip: "Inspect the M9-L4 Makefile DAG Lab."
  },

  // ======================== MODULE 10 (4 questions: M10-L1 .. M10-L4) ========================
  {
    id: "AR-M10-01",
    moduleId: 10,
    lessonId: "M10-L1",
    conceptIds: ["osi-vs-dod"],
    difficulty: "fundamental",
    type: "compare",
    category: "Architecture Mapping",
    sourceScope: "course",
    concept: "Mapping the 7 OSI layers to the 4 DoD (TCP/IP) layers",
    lectureRef: "Lecture 11, Slides 5–7",
    prompt: "Map the **7 OSI layers** onto the **4 DoD (Internet/TCP-IP) layers**, and name one concrete protocol or unit at the Transport and Internet/Network layers.",
    inputPlaceholder: "DoD Application <- OSI ...\nDoD Transport <- ...\nDoD Internet <- ...\nDoD Network Access <- ...",
    hints: [
      "Top 3 OSI layers (Application, Presentation, Session) collapse into 1 DoD layer.",
      "Bottom 2 OSI layers (Data Link, Physical) collapse into 1 DoD layer.",
      "Middle two layers map 1-to-1: Transport (TCP/UDP) and Network/Internet (IP)."
    ],
    rubricPoints: [
      {
        id: "dod-app",
        label: "DoD Application = OSI Application + Presentation + Session (L5–L7)",
        weight: 30,
        anyOf: ["(application|5.{0,8}7|session.{0,20}presentation)"],
        followUp: "Which OSI layers combine into the DoD Application layer?"
      },
      {
        id: "dod-trans-net",
        label: "DoD Transport = OSI Transport (TCP/UDP); DoD Internet = OSI Network (IP/ICMP)",
        weight: 40,
        allOf: [
          ["transport.{0,35}(tcp|udp)"],
          ["(internet|network).{0,35}\\bip\\b"]
        ],
        followUp: "Which protocols sit at the Transport and Internet/Network layers?"
      },
      {
        id: "dod-link",
        label: "DoD Network Interface/Access = OSI Data Link + Physical (L1–L2, e.g., Ethernet)",
        weight: 30,
        anyOf: ["(data\\s*link|physical|network (access|interface)|1.{0,8}2|ethernet)"],
        followUp: "Which OSI layers map to the DoD Network Interface / Link layer?"
      }
    ],
    misconceptions: [],
    modelAnswer: "DoD Application (HTTP, SMTP, DNS) combines OSI Layers 5–7 (Session, Presentation, Application). DoD Transport (TCP, UDP) maps to OSI Transport (L4). DoD Internet (IP, ICMP) maps to OSI Network (L3). DoD Network Access/Interface (Ethernet, Wi-Fi) combines OSI Layers 1–2 (Physical, Data Link).",
    explanation: "Lecture 11 Slides 5–7 contrast the 7-layer OSI reference model with the 4-layer DoD/TCP-IP stack.",
    revisionTip: "Review Module 10 Lesson 1 (OSI vs. DoD Models)."
  },
  {
    id: "AR-M10-02",
    moduleId: 10,
    lessonId: "M10-L2",
    conceptIds: ["ip-routing", "dns"],
    difficulty: "intermediate",
    type: "open",
    category: "Concept Integration",
    sourceScope: "course",
    concept: "Roles of IP vs. TCP, private IP ranges, and DNS resolution",
    lectureRef: "Lecture 11, Slides 8–10",
    prompt: "Explain why **both IP and TCP** are needed to reliably deliver web traffic between two applications (what each protocol handles), and explain what happens first when a browser navigates to `http://example.com` using **DNS**.",
    inputPlaceholder: "Explain IP (host-to-host best-effort) vs TCP (reliable ports/streams) and DNS resolution...",
    hints: [
      "Does IP guarantee packet ordering or retransmission? Does IP know which process/port on the destination host should receive data?",
      "What does DNS translate before TCP/IP packets can be addressed?"
    ],
    rubricPoints: [
      {
        id: "ip-role",
        label: "IP handles logical host-to-host addressing and routing across networks (connectionless, best-effort, unreliable)",
        weight: 35,
        anyOf: ["\\bip\\b.{0,55}(host|rout|address|best[- ]effort|unreliab|packet|connectionless)"],
        followUp: "What does IP provide—and what does it NOT guarantee?"
      },
      {
        id: "tcp-role",
        label: "TCP adds port multiplexing (process-to-process), reliability, ordering, retransmissions, and flow/congestion control",
        weight: 35,
        anyOf: ["tcp.{0,60}(reliab|order|retransmi|port|ack|handshake|stream|congestion)"],
        followUp: "What guarantees and addressing does TCP add on top of IP?"
      },
      {
        id: "dns-role",
        label: "DNS resolves the human-readable domain name (`example.com`) into an IP address before connecting",
        weight: 30,
        anyOf: ["dns.{0,55}(ip|resolv|translat|domain|hostname)"],
        followUp: "Why must DNS run before the browser opens a TCP socket to `example.com`?"
      }
    ],
    misconceptions: [],
    modelAnswer: "First, DNS resolves the hostname `example.com` into its IP address. Then **IP** handles best-effort host-to-host packet routing across intermediate routers, without guaranteeing delivery or order. On top of IP, **TCP** uses port numbers to multiplex between specific processes and provides reliable, in-order byte-stream delivery via sequence numbers, ACKs, and retransmissions.",
    explanation: "Lecture 11 Slides 8–10 distinguish IP (host-level routing, unreliable) from TCP (reliable process-level streams) and explain DNS name resolution.",
    revisionTip: "Explore the M10-L2 DNS Resolution Animator."
  },
  {
    id: "AR-M10-03",
    moduleId: 10,
    lessonId: "M10-L3",
    conceptIds: ["sockets", "tcp-vs-udp"],
    difficulty: "advanced",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "course",
    concept: "TCP byte-stream sockets vs. UDP datagram sockets & 5-tuple",
    lectureRef: "Lecture 11, Slides 11–15",
    prompt: "Compare **TCP (`SOCK_STREAM`)** and **UDP (`SOCK_DGRAM`)** sockets in terms of message boundaries (what happens if a sender calls `write()` twice with 50 bytes each?), reliability/overhead, and give one application well-suited to each. Also list the fields of a TCP/IP connection **5-tuple**.",
    inputPlaceholder: "Compare message boundaries, reliability, examples, and the 5-tuple...",
    hints: [
      "In TCP, if a sender writes 50 bytes + 50 bytes, can the receiver get all 100 bytes in one `read()`?",
      "What happens with two `sendto()` calls in UDP?",
      "Think of the 5 values that uniquely identify a TCP socket pair."
    ],
    rubricPoints: [
      {
        id: "tcp-stream",
        label: "TCP is a reliable, connection-oriented byte stream without message boundaries (two 50B writes may merge or split on `read()`)",
        weight: 35,
        anyOf: [
          "tcp.{0,85}(byte[- ]stream|no.{0,25}boundar|merg|100|coalesc|split)"
        ],
        followUp: "Does TCP preserve the boundaries of individual `write()` calls?"
      },
      {
        id: "udp-dgram",
        label: "UDP is connectionless, unreliable, low-overhead, and preserves datagram message boundaries (good for DNS/streaming/gaming); TCP suits HTTP/SSH/SMTP",
        weight: 35,
        anyOf: [
          "udp.{0,60}(datagram|boundar|preserv|connectionless|unreliab|dns|stream|voip|gaming)"
        ],
        followUp: "How does UDP handle message boundaries and when is it preferred?"
      },
      {
        id: "five-tuple",
        label: "5-tuple: `(protocol, src IP, src port, dst IP, dst port)`",
        weight: 30,
        allOf: [
          ["(protocol|tcp|udp)"],
          ["(src|source).{0,20}(ip|addr)"],
          ["(dst|dest|destination).{0,20}(ip|addr)"],
          ["port"]
        ],
        followUp: "What 5 components make up a socket connection's 5-tuple?"
      }
    ],
    misconceptions: [],
    modelAnswer: "TCP (`SOCK_STREAM`) is connection-oriented and reliable, exposing a continuous byte stream with NO message boundaries—two 50-byte `write()`s may be read as 100 bytes at once (ideal for HTTP, SSH, SMTP). UDP (`SOCK_DGRAM`) is connectionless and best-effort, preserving exact datagram boundaries with lower latency/overhead (ideal for DNS, VoIP, live video). A connection's 5-tuple is `(protocol, source IP, source port, destination IP, destination port)`.",
    explanation: "Lecture 11 Slides 11–15 contrast `SOCK_STREAM` (byte stream, no boundaries) vs `SOCK_DGRAM` (preserved datagrams) and define the 5-tuple.",
    revisionTip: "Experiment with the M10-L3 TCP vs. UDP Socket Lab."
  },
  {
    id: "AR-M10-04",
    moduleId: 10,
    lessonId: "M10-L4",
    conceptIds: ["http-email"],
    difficulty: "intermediate",
    type: "compare",
    category: "Protocol Design",
    sourceScope: "course",
    concept: "Email protocols: `SMTP` vs. `POP3` vs. `IMAP` + anti-spam (`SPF`/`DKIM`/`DMARC`)",
    lectureRef: "Lecture 11, Slides 17–19",
    prompt: "Explain the separate roles of **SMTP**, **POP3**, and **IMAP** in an email workflow, and briefly state what **SPF** and **DKIM** verify to combat email spoofing.",
    inputPlaceholder: "Compare SMTP (sending/relaying), POP3 vs IMAP (retrieval), and SPF vs DKIM...",
    hints: [
      "Which protocol pushes mail from client to server and between mail servers? Which two pull mail to a user's client?",
      "How do POP3 and IMAP differ on server-side storage and multi-device sync?",
      "Compare DNS-authorized sending IPs (SPF) vs cryptographic signatures (DKIM)."
    ],
    rubricPoints: [
      {
        id: "smtp-push",
        label: "SMTP sends/relays outgoing mail between clients and mail servers",
        weight: 25,
        anyOf: ["smtp.{0,45}(send|relay|transfer|push|outgoing)"],
        followUp: "What is SMTP responsible for?"
      },
      {
        id: "pop-vs-imap",
        label: "POP3 typically downloads and deletes mail locally (`mbox`); IMAP keeps folders/state synced on the server (`maildir`) across devices",
        weight: 45,
        allOf: [
          ["pop3?.{0,50}(download|local|delet|single|offline)"],
          ["imap.{0,50}(server|sync|folder|multi|remote)"]
        ],
        followUp: "Why is IMAP better than POP3 when checking email from multiple devices?"
      },
      {
        id: "spf-dkim",
        label: "SPF lists authorized sending server IPs in DNS; DKIM signs messages cryptographically with the domain's private key",
        weight: 30,
        allOf: [
          ["spf.{0,45}(ip|dns|authoriz|sender)"],
          ["dkim.{0,45}(sign|crypt|key|tamper|integrit)"]
        ],
        followUp: "What do SPF and DKIM each verify?"
      }
    ],
    misconceptions: [],
    modelAnswer: "SMTP is the push protocol used to submit and relay outgoing mail between mail servers. POP3 and IMAP are retrieval protocols: POP3 downloads messages to a local client (historically deleting them from the server), whereas IMAP keeps messages and folder/read state synchronized on the server across multiple devices. To prevent spoofing, SPF publishes authorized sending IP addresses in DNS, and DKIM attaches a cryptographic signature verified via a DNS public key (with DMARC defining policy/alignment).",
    explanation: "Lecture 11 Slides 17–19 cover SMTP, POP3 vs IMAP, and SPF/DKIM/DMARC.",
    revisionTip: "Review Module 10 Lesson 4 (HTTP & Email Architecture)."
  },

  // ======================== MODULE 11 (4 questions: M11-L1 .. M11-L4) ========================
  {
    id: "AR-M11-01",
    moduleId: 11,
    lessonId: "M11-L1",
    conceptIds: ["git-areas"],
    difficulty: "fundamental",
    type: "open",
    category: "Mental Model",
    sourceScope: "supplementary",
    concept: "Git's 3 areas (working tree, staging index, repository)",
    lectureRef: "Bonus Module 11, Lesson 1",
    prompt: "You edit `main.c`, run `git add main.c`, and then edit `main.c` a **second time** without running `git add` again. Finally you run `git commit -m \"feat\"`. Which version of `main.c` is saved inside the commit, and what does `git status` show right after committing? Explain using Git's **3 areas**.",
    inputPlaceholder: "Explain Working Directory vs Staging Index vs Repository...",
    hints: [
      "What does `git commit` snapshot: the Working Directory or the Staging Area (Index)?",
      "After committing, does the second edit still differ from the committed snapshot?"
    ],
    rubricPoints: [
      {
        id: "first-version-committed",
        label: "The commit saves the FIRST version that was staged via `git add` (because `git commit` snapshots the Staging Area/Index, not the Working Directory)",
        weight: 60,
        allOf: [
          ["(first|staged|earlier|prior).{0,35}(version|edit|snapshot|commit)"],
          ["(staging|index).{0,70}(commit|snapshot)"]
        ],
        followUp: "Which of the two edits goes into the commit, and which Git area does `git commit` read from?"
      },
      {
        id: "status-modified",
        label: "The second edit stays in the Working Directory and `git status` reports `main.c` as modified (unstaged)",
        weight: 40,
        anyOf: ["(working|unstaged|not staged|modified).{0,45}(remain|still|status|second)"],
        followUp: "Where is the second edit after `git commit` and what does `git status` report?"
      }
    ],
    misconceptions: [],
    modelAnswer: "The commit records the FIRST version of `main.c`—the one copied into the **Staging Area (Index)** when `git add` ran—because `git commit` snapshots the Index into the **Repository (`.git`)**, not the Working Directory. The second edit remains only in the Working Directory, so `git status` shows `main.c` as modified (changes not staged for commit).",
    explanation: "Git separates the Working Directory, Staging Index, and Repository object store; `git add` updates the Index, and `git commit` freezes the Index.",
    revisionTip: "Review Module 11 Lesson 1 (Git's 3 Areas)."
  },
  {
    id: "AR-M11-02",
    moduleId: 11,
    lessonId: "M11-L2",
    conceptIds: ["git-areas"],
    difficulty: "intermediate",
    type: "troubleshoot",
    category: "Troubleshooting",
    sourceScope: "supplementary",
    concept: "`.gitignore` vs. already-tracked files (`git rm --cached`)",
    lectureRef: "Bonus Module 11, Lesson 2",
    prompt: "A teammate accidentally committed `.env` (containing local secrets) to Git. Later they add `.env` to `.gitignore`, yet `git status` keeps reporting changes whenever `.env` is edited. Explain **why** `.gitignore` appears to fail and write the exact command to stop tracking `.env` in Git **without deleting it from disk**.",
    inputPlaceholder: "Why .gitignore didn't stop tracking + exact git command...",
    hints: [
      "Does `.gitignore` apply to files that are already tracked in the Git Index?",
      "Check `git rm` with `--cached`."
    ],
    acceptedCommands: [
      "git rm --cached .env"
    ],
    rubricPoints: [
      {
        id: "already-tracked",
        label: "`.gitignore` only ignores *untracked* files; once `.env` is in the Index/repository, Git keeps tracking it",
        weight: 50,
        anyOf: ["(already tracked|untracked|in the index|already committed)"],
        followUp: "Why doesn't `.gitignore` stop Git from tracking a previously committed file?"
      },
      {
        id: "git-rm-cached",
        label: "Run `git rm --cached .env` (and commit) to remove it from the Index while keeping the local file",
        weight: 50,
        anyOf: ["git\\s+rm\\s+--cached\\s+\\.env"],
        followUp: "Which `git rm` flag removes `.env` from the staging index without deleting it from the working tree?"
      }
    ],
    misconceptions: [
      {
        pattern: "git\\s+rm\\s+\\.env(?!.*--cached)",
        warning: "`git rm .env` without `--cached` deletes `.env` from your local disk too!",
        penalty: 25
      }
    ],
    modelAnswer: "`.gitignore` only prevents *untracked* files from being added—it does not untrack files already recorded in Git's Index. Run `git rm --cached .env` and commit: `--cached` removes `.env` from the staging index (and the next commit) while preserving `.env` on disk.",
    explanation: "Tracked files bypass `.gitignore`. `git rm --cached <file>` unstages/untracks the file while keeping the working-tree copy intact.",
    revisionTip: "Review Module 11 Lesson 2 (`.gitignore` & Tracking)."
  },
  {
    id: "AR-M11-03",
    moduleId: 11,
    lessonId: "M11-L3",
    conceptIds: ["git-branch-merge"],
    difficulty: "intermediate",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "supplementary",
    concept: "Fast-forward merge vs. 3-way merge & conflict markers",
    lectureRef: "Bonus Module 11, Lesson 3",
    prompt: "Contrast when Git performs a **fast-forward merge** versus a **3-way merge**, and explain what the `<<<<<<<`, `=======`, and `>>>>>>>` conflict markers show when both branches edited the same lines.",
    inputPlaceholder: "Compare fast-forward vs 3-way merge and conflict marker sections...",
    hints: [
      "When can Git simply move the target branch pointer forward without creating a merge commit?",
      "When histories have diverged, what three commits does Git compare in a 3-way merge?",
      "Between `<<<<<<< HEAD` and `=======` vs `=======` and `>>>>>>> branch`: which side is which?"
    ],
    rubricPoints: [
      {
        id: "fast-forward",
        label: "Fast-forward occurs when the target branch has no new commits since branching (linear history), simply advancing the pointer with no merge commit",
        weight: 35,
        anyOf: ["fast[- ]forward.{0,60}(no new|linear|diverg|move|advanc|pointer|no merge commit)"],
        followUp: "Under what branch topology does a fast-forward merge happen?"
      },
      {
        id: "three-way",
        label: "3-way merge occurs when branches have diverged, combining two branch tips using their common ancestor and creating a merge commit",
        weight: 35,
        anyOf: ["(3-way|three[- ]way).{0,60}(diverg|ancestor|base|merge commit|two parent)"],
        followUp: "When does Git perform a 3-way merge and what commit does it create?"
      },
      {
        id: "conflict-markers",
        label: "`<<<<<<<`..`=======` is current (`HEAD`) branch's version; `=======`..`>>>>>>>` is the incoming merged branch's version",
        weight: 30,
        anyOf: ["(<<<<<<<|head).{0,45}(=======|current).{0,45}(>>>>>>>|incoming|other)"],
        followUp: "What do the sections separated by `<<<<<<<`, `=======`, and `>>>>>>>` represent?"
      }
    ],
    misconceptions: [],
    modelAnswer: "A **fast-forward merge** occurs when the current branch has not diverged (no new commits on it since the feature branch split); Git simply moves the branch pointer forward without a merge commit. A **3-way merge** occurs when both branches have new commits (diverged); Git compares both tips against their common ancestor and creates a new merge commit with two parents. On conflict, `<<<<<<< HEAD` to `=======` shows your current branch's lines, and `=======` to `>>>>>>> branch` shows the incoming branch's lines.",
    explanation: "Explore fast-forward vs. 3-way merges in Module 11 Lesson 3's interactive Git Branch/Merge visualizer.",
    revisionTip: "Review Module 11 Lesson 3 (Branching & Merge Conflicts)."
  },
  {
    id: "AR-M11-04",
    moduleId: 11,
    lessonId: "M11-L4",
    conceptIds: ["git-remotes"],
    difficulty: "fundamental",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "supplementary",
    concept: "`git fetch` vs. `git pull`",
    lectureRef: "Bonus Module 11, Lesson 4",
    prompt: "Compare `git fetch` and `git pull`. Which one modifies your local working branch and working tree, and why is `git fetch` often preferred before integrating teammates' changes?",
    inputPlaceholder: "Compare remote-tracking updates vs automatic merge/rebase...",
    hints: [
      "`git fetch` updates `origin/<branch>` refs only.",
      "`git pull` is effectively two commands combined."
    ],
    rubricPoints: [
      {
        id: "fetch-safe",
        label: "`git fetch` downloads remote commits/refs into remote-tracking branches (`origin/*`) WITHOUT altering your local branch or working files",
        weight: 50,
        anyOf: ["fetch.{0,65}(remote-tracking|origin/|without.{0,25}(merg|chang|touch|modify)|read-only|safe)"],
        followUp: "What does `git fetch` update and does it touch your current branch or working directory?"
      },
      {
        id: "pull-merge",
        label: "`git pull` performs `git fetch` followed immediately by `git merge` (or `rebase`) into your current branch",
        weight: 50,
        anyOf: ["pull.{0,55}(fetch.{0,25}(merge|rebase)|automat|integrat|modif)"],
        followUp: "What two operations does `git pull` run under the hood?"
      }
    ],
    misconceptions: [],
    modelAnswer: "`git fetch` downloads new objects and updates remote-tracking branches (like `origin/main`) WITHOUT modifying your local branch or working directory, letting you inspect changes (`git diff main origin/main`) safely first. `git pull` runs `git fetch` plus an immediate `git merge` (or `rebase`) into your checked-out branch, modifying your branch history and working files right away.",
    explanation: "`git fetch` updates remote-tracking refs safely; `git pull` = `git fetch` + `git merge` (or `--rebase`).",
    revisionTip: "Review Module 11 Lesson 4 (`fetch`, `pull`, and `push`)."
  },

  // ======================== MODULE 12 (4 questions: M12-L1 .. M12-L4) ========================
  {
    id: "AR-M12-01",
    moduleId: 12,
    lessonId: "M12-L1",
    conceptIds: ["ssh-keys"],
    difficulty: "intermediate",
    type: "open",
    category: "Security Mechanism",
    sourceScope: "supplementary",
    concept: "SSH key-pair authentication (`authorized_keys` & private vs. public key)",
    lectureRef: "Bonus Module 12, Lesson 1",
    prompt: "You generate an SSH key pair (`id_ed25519` and `id_ed25519.pub`) with `ssh-keygen` to enable passwordless login to `server1`. State **which** file stays on your local machine vs. **which** file is appended on `server1` (and the exact remote file path), and explain why `chmod 600` / `chmod 700` permissions matter for SSH.",
    inputPlaceholder: "Local private key vs remote ~/.ssh/authorized_keys + strict permissions...",
    hints: [
      "Never copy your private key to remote servers!",
      "Where does `ssh-copy-id` append your `.pub` key on `server1`?",
      "Why does `sshd` reject `~/.ssh/authorized_keys` if it is group/world-writable?"
    ],
    rubricPoints: [
      {
        id: "private-local",
        label: "Private key (`id_ed25519`) stays strictly secret on the local client",
        weight: 30,
        anyOf: ["private.{0,45}(local|client|never|secret|stay|keep)"],
        followUp: "Which key stays on your local machine and is never shared?"
      },
      {
        id: "public-authorized",
        label: "Public key (`id_ed25519.pub`) goes into `~/.ssh/authorized_keys` on `server1`",
        weight: 40,
        allOf: [
          ["(public|\\.pub)"],
          ["authorized_keys"]
        ],
        followUp: "Which file on the remote server stores trusted public keys?"
      },
      {
        id: "ssh-perms",
        label: "Strict permissions (`700` on `~/.ssh`, `600` on private key & `authorized_keys`) prevent other users from reading the private key or injecting keys",
        weight: 30,
        anyOf: ["(600|700|permission|writable|reject|refuse)"],
        followUp: "Why does SSH require restrictive permissions on `~/.ssh` and key files?"
      }
    ],
    misconceptions: [
      {
        pattern: "(copy|upload|put|append).{0,25}private key.{0,25}(server|authorized_keys|remote)",
        warning: "Never upload your private key! Only the `.pub` public key goes into `~/.ssh/authorized_keys`.",
        penalty: 30
      }
    ],
    modelAnswer: "Your **private key** (`~/.ssh/id_ed25519`) stays secret on your local client (used to prove identity by signing a server challenge), while your **public key** (`id_ed25519.pub`) is appended to `~/.ssh/authorized_keys` on `server1`. SSH enforces strict permissions (`700` on `~/.ssh`, `600` on private keys and `authorized_keys`) so local users cannot steal your private key or inject unauthorized public keys into `authorized_keys`.",
    explanation: "Module 12 Lesson 1 covers SSH key-pair authentication, `authorized_keys`, and `sshd` StrictModes permission checks.",
    revisionTip: "Explore the M12-L1 SSH Handshake Animator."
  },
  {
    id: "AR-M12-02",
    moduleId: 12,
    lessonId: "M12-L2",
    conceptIds: ["tar-gzip"],
    difficulty: "fundamental",
    type: "command",
    category: "Command Writing",
    sourceScope: "supplementary",
    concept: "Creating and inspecting compressed `.tar.gz` archives",
    lectureRef: "Bonus Module 12, Lesson 2",
    prompt: "Write a `tar` command to create a gzip-compressed archive named `site_backup.tar.gz` from the directory `www/`, and write a second `tar` command to **list** its contents without extracting anything.",
    inputPlaceholder: "Create: tar ...\nList: tar ...",
    hints: [
      "Flags: `-c` create, `-t` list, `-z` gzip, `-v` verbose (optional), `-f` archive filename.",
      "Make sure `-f` is immediately followed by `site_backup.tar.gz`."
    ],
    acceptedCommands: [
      "tar -czvf site_backup.tar.gz www/ && tar -tzvf site_backup.tar.gz",
      "tar -czf site_backup.tar.gz www/ && tar -tf site_backup.tar.gz"
    ],
    rubricPoints: [
      {
        id: "tar-create",
        label: "Create command uses `tar -czf` (or `-czvf`) with `site_backup.tar.gz` and `www`",
        weight: 55,
        allOf: [
          ["tar\\s+-[a-z]*c[a-z]*z[a-z]*f|tar\\s+-[a-z]*z[a-z]*c[a-z]*f"],
          ["site_backup\\.tar\\.gz"],
          ["\\bwww/?"]
        ],
        followUp: "What flags create a gzip-compressed tarball named `site_backup.tar.gz`?"
      },
      {
        id: "tar-list",
        label: "List command uses `tar -tf` (or `-tzf`/`-tzvf`) `site_backup.tar.gz`",
        weight: 45,
        anyOf: ["tar\\s+-[a-z]*t[a-z]*f\\s+site_backup\\.tar\\.gz"],
        followUp: "Which `tar` flag lists archive contents without extracting?"
      }
    ],
    misconceptions: [],
    modelAnswer: "Create: `tar -czvf site_backup.tar.gz www/`\nList: `tar -tzvf site_backup.tar.gz` (or `tar -tf site_backup.tar.gz`).",
    explanation: "`tar` bundles files into one stream (`-c` create, `-t` list, `-x` extract) and `-z` filters through `gzip` compression.",
    revisionTip: "Review Module 12 Lesson 2 (`tar` & `gzip`)."
  },
  {
    id: "AR-M12-03",
    moduleId: 12,
    lessonId: "M12-L3",
    conceptIds: ["apt-dpkg", "vim-tmux"],
    difficulty: "intermediate",
    type: "compare",
    category: "Compare & Contrast",
    sourceScope: "supplementary",
    concept: "`apt update` vs. `apt upgrade`, `apt` vs. `dpkg`, and `tmux` persistence",
    lectureRef: "Bonus Module 12, Lesson 3",
    prompt: "Explain the difference between `apt update` and `apt upgrade`, why `dpkg -i pkg.deb` can fail where `apt install ./pkg.deb` succeeds (dependency resolution), and why admins run long tasks inside `tmux` over SSH.",
    inputPlaceholder: "Compare apt update vs upgrade, apt vs dpkg dependencies, and tmux session persistence...",
    hints: [
      "Does `apt update` actually install newer versions of packages?",
      "What does `dpkg` NOT do automatically when installing a local `.deb` file?",
      "What happens to a normal SSH foreground job if your Wi-Fi drops vs inside `tmux`?"
    ],
    rubricPoints: [
      {
        id: "apt-update-upgrade",
        label: "`apt update` refreshes local package index lists; `apt upgrade` downloads and installs newer package versions",
        weight: 35,
        allOf: [
          ["update.{0,45}(index|list|cache|metadata|refresh)"],
          ["upgrade.{0,45}(install|newer|actual|package)"]
        ],
        followUp: "What does `apt update` do compared to `apt upgrade`?"
      },
      {
        id: "apt-vs-dpkg",
        label: "`dpkg` installs local `.deb` files without resolving/fetching missing dependencies; `apt` resolves and fetches dependencies from repositories",
        weight: 35,
        anyOf: ["dpkg.{0,55}(dependenc|repo|fetch|resolv).{0,45}apt|apt.{0,55}dependenc"],
        followUp: "Why might `dpkg -i` fail with unmet dependencies while `apt` handles them?"
      },
      {
        id: "tmux-detach",
        label: "`tmux` runs sessions server-side so processes survive SSH disconnects and can be reattached later",
        weight: 30,
        anyOf: ["tmux.{0,95}(detach|reattach|attach|disconnect|drop|persist|survive|ssh)"],
        followUp: "How does `tmux` protect a long-running job if your SSH connection drops?"
      }
    ],
    misconceptions: [],
    modelAnswer: "`apt update` only refreshes the local package metadata index from configured repositories without upgrading anything; `apt upgrade` actually installs newer versions of installed packages. `dpkg -i` is the low-level package installer and fails if dependencies are missing, whereas `apt` automatically resolves and downloads dependencies. Running tasks inside `tmux` keeps the shell session alive on the remote host even if SSH disconnects, allowing you to `tmux attach` later.",
    explanation: "Module 12 Lesson 3 covers `apt` vs `dpkg` and `vim`/`tmux` productivity workflows.",
    revisionTip: "Review Module 12 Lesson 3 (`apt`/`dpkg` & `tmux`)."
  },
  {
    id: "AR-M12-04",
    moduleId: 12,
    lessonId: "M12-L4",
    conceptIds: ["latex"],
    difficulty: "fundamental",
    type: "open",
    category: "Practical Debugging",
    sourceScope: "supplementary",
    concept: "LaTeX preamble vs. document body, math modes, and BibTeX workflow",
    lectureRef: "Bonus Module 12, Lesson 4",
    prompt: "Explain the role of the LaTeX **preamble** (`\\documentclass`, `\\usepackage`) vs. the `\\begin{document} ... \\end{document}` body, contrast inline math (`$...$`) with display math (`\\[...\\]`), and explain why compiling a paper with BibTeX citations requires running `pdflatex -> bibtex -> pdflatex -> pdflatex`.",
    inputPlaceholder: "Explain preamble vs body, inline vs display math, and why multiple pdflatex/bibtex passes are needed...",
    hints: [
      "Where do packages like `amsmath` and `graphicx` get loaded?",
      "In the first `pdflatex` pass, what gets written to the `.aux` file for `bibtex`?"
    ],
    rubricPoints: [
      {
        id: "preamble-body",
        label: "Preamble (`\\documentclass`, `\\usepackage`) configures layout/packages before `\\begin{document}`; document content goes inside `\\begin{document}...\\end{document}`",
        weight: 35,
        anyOf: ["preamble.{0,55}(documentclass|usepackage|config|before).{0,45}begin\\{document\\}"],
        followUp: "What belongs in the LaTeX preamble versus inside `\\begin{document}`?"
      },
      {
        id: "math-modes",
        label: "`$...$` renders inline math inside prose; `\\[...\\]` (or `$$...$$`) renders centered display equations on their own line",
        weight: 30,
        anyOf: ["inline.{0,65}display|display.{0,65}inline"],
        followUp: "How do `$...$` and `\\[...\\]` differ visually?"
      },
      {
        id: "bibtex-passes",
        label: "Multiple passes resolve `.aux` citations -> `.bbl` bibliography -> final cross-references/numbering",
        weight: 35,
        anyOf: ["(aux|bbl|cross[- ]referenc|citation|pass|twice)"],
        followUp: "Why isn't a single `pdflatex` run enough when using BibTeX?"
      }
    ],
    misconceptions: [],
    modelAnswer: "The **preamble** (between `\\documentclass` and `\\begin{document}`) loads packages (`\\usepackage`) and global styling, while visible document text sits inside `\\begin{document} ... \\end{document}`. Inline math (`$...$`) flows inside a paragraph, whereas display math (`\\[...\\]`) centers equations on their own line. BibTeX requires multiple passes: the first `pdflatex` writes cited keys to `.aux`, `bibtex` generates `.bbl` from `.bib`, the second `pdflatex` inserts the bibliography and resolves labels, and the final `pdflatex` stabilizes all citation numbers and cross-references.",
    explanation: "Module 12 Lesson 4 covers LaTeX document structure, math modes, figures, and multi-pass BibTeX compilation.",
    revisionTip: "Review Module 12 Lesson 4 (LaTeX Essentials)."
  }
];

