window.TTCS_QUESTIONS_1_5 = [
  // ======================== MODULE 1 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M1-F-01",
    moduleId: 1,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Kernel definition",
    lectureRef: "Course 1, Slide 9",
    prompt: "According to the course materials, which software component is defined as 'the program that runs continuously on the computer'?",
    options: [
      "The operating system kernel",
      "The firmware bootstrap loader",
      "User-space middleware services",
      "The command-line shell interpreter"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "The bootstrap loader (BIOS/UEFI/GRUB) runs only during startup to load the kernel and then hands over control.",
      "2": "Middleware consists of frameworks (databases, graphics, multimedia) layered on top of the OS for application developers.",
      "3": "The shell is a user-space command interpreter started after login, not the continuously resident core."
    },
    explanation: "Course 1, Slide 9 explicitly defines the OS kernel as 'the program that runs continuously on the computer', remaining resident in memory as an interrupt-driven program.",
    revisionTip: "Review Module 1 (OS Definition) and Course 1, Slide 9."
  },
  {
    id: "M1-F-02",
    moduleId: 1,
    difficulty: "fundamental",
    type: "tf",
    concept: "DMA vs programmed I/O",
    lectureRef: "Course 1, Slide 6; Lecture 9, Slide 7",
    prompt: "True or False: Direct Memory Access (DMA) transfers data between RAM and a device controller without CPU mediation for each unit transferred.",
    correctBool: true,
    explanation: "True. DMA uses specialized hardware support so block devices transfer data directly into main memory (RAM) and raise an interrupt upon completion, unlike programmed I/O where the CPU mediates every transfer.",
    revisionTip: "Review Module 1 (Modern Computer Operation) and Lecture 9, Slide 7."
  },
  {
    id: "M1-F-03",
    moduleId: 1,
    difficulty: "fundamental",
    type: "short",
    concept: "First process PID 1",
    lectureRef: "Lecture 2, Slide 6",
    prompt: "At the end of the Linux/Unix kernel initialization sequence, what is the full path of the first user-space process (PID = 1) executed by the kernel?",
    acceptedAnswers: ["/sbin/init"],
    inputPlaceholder: "e.g., /path/to/program",
    modelAnswer: "/sbin/init",
    explanation: "Lecture 2, Slide 6 states that after hardware and kernel subsystem initialization, the kernel executes the first process (ID = 1): `/sbin/init`.",
    revisionTip: "Review Module 1 (Kernel to init) and Lecture 2, Slide 6."
  },
  {
    id: "M1-F-04",
    moduleId: 1,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Runlevel definitions",
    lectureRef: "Lecture 2, Slide 7",
    prompt: "Which traditional System V runlevel corresponds to multi-user mode with networking, but WITHOUT a graphical interface?",
    options: [
      "Runlevel 1",
      "Runlevel 2",
      "Runlevel 3",
      "Runlevel 5"
    ],
    preserveOptionOrder: true,
    correctIndex: 2,
    wrongReasons: {
      "0": "Runlevel 1 is single-user (maintenance/rescue) mode.",
      "1": "Runlevel 2 is multi-user mode WITHOUT networking.",
      "3": "Runlevel 5 is multi-user mode WITH networking AND a graphical interface (GUI)."
    },
    explanation: "In Lecture 2, Slide 7: 0 = power-off, 1 = single-user, 2 = multi-user without network, 3 = multi-user with network & no GUI, 4 = undefined/reserved, 5 = multi-user with network & GUI, 6 = reboot.",
    revisionTip: "Review Module 1 (Runlevels 0–6) and Lecture 2, Slide 7."
  },
  {
    id: "M1-I-01",
    moduleId: 1,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Bootloader kernel loading strategies",
    lectureRef: "Lecture 2, Slide 5",
    prompt: "Why is a bootloader that relies on a hardcoded map of disk sectors for the kernel image fragile compared to GRUB?",
    options: [
      "Hardcoded sector maps are supported only by UEFI firmware and fail on legacy BIOS systems",
      "Sector-map bootloaders cannot fit their configuration table inside a 512-byte MBR sector",
      "GRUB embeds the entire compressed Linux kernel image directly inside motherboard EEPROM",
      "Moving or updating the kernel image on disk invalidates the hardcoded sector addresses"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Legacy sector-map loaders like LILO were designed for BIOS/MBR systems, not UEFI.",
      "1": "LILO stored its sector map in a separate file on disk; the fragility comes from block-address invalidation when the kernel moves.",
      "2": "GRUB reads the kernel from a disk partition using minimal filesystem drivers rather than storing it in EEPROM."
    },
    explanation: "At the bootloader stage, full OS filesystem drivers are not yet running. Solution 1 (hardcoded sector map, e.g., LILO) breaks whenever the kernel image changes location on disk. Solution 2 (GRUB) embeds minimal filesystem drivers so it can locate `/boot/vmlinuz` by file path.",
    revisionTip: "Review Module 1 (Boot Loader Strategies) and Lecture 2, Slide 5."
  },
  {
    id: "M1-I-02",
    moduleId: 1,
    difficulty: "intermediate",
    type: "short",
    concept: "Non-GUI login sequence",
    lectureRef: "Lecture 2, Slide 9",
    prompt: "In a non-GUI Unix login sequence, `init` starts `getty`, which prompts for the username and then invokes which program to verify the password and launch the user's shell? (Give the full path.)",
    acceptedAnswers: ["/bin/login", "login"],
    inputPlaceholder: "e.g., /bin/...",
    modelAnswer: "/bin/login",
    explanation: "Lecture 2, Slide 9: `getty` displays the login prompt, reads the username, and calls `/bin/login`, which prompts for the password, checks `/etc/passwd` and `/etc/shadow`, initializes `USER`, `SHELL`, and `HOME`, and executes the user's shell.",
    revisionTip: "Review Module 1 (Non-GUI Login Flow) and Lecture 2, Slide 9."
  },
  {
    id: "M1-I-03",
    moduleId: 1,
    difficulty: "intermediate",
    type: "tf",
    concept: "Virtual consoles vs runlevel switch",
    lectureRef: "Lecture 2, Slide 8",
    prompt: "True or False: Pressing `Ctrl-Alt-F1` while running in runlevel 5 switches to a text terminal and disables the graphical interface (equivalent to `telinit 3`).",
    correctBool: false,
    explanation: "False. Lecture 2, Slide 8 explicitly notes that `Ctrl-Alt-F1` switches between virtual text terminals and the GUI (typically on `Ctrl-Alt-F7`), while the GUI remains active in the background. Only `telinit 3` actually shuts down the GUI and enters runlevel 3.",
    revisionTip: "Review Module 1 (GUI vs Text Consoles) and Lecture 2, Slide 8."
  },
  {
    id: "M1-I-04",
    moduleId: 1,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Protection vs security",
    lectureRef: "Course 1, Slide 12",
    prompt: "In Course 1's classification of Operating System Services, what distinguishes 'protection' from 'security'?",
    options: [
      "Protection encrypts data blocks on disk, whereas security manages CPU scheduling queues",
      "Protection is enforced solely by MMU hardware, whereas security is handled by antivirus software",
      "Protection controls internal resource access; security defends against external invalid access",
      "Protection and security are synonymous terms describing password hashing inside `/etc/shadow` and PAM"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "CPU scheduling belongs to resource allocation, and disk encryption is not how Course 1 defines protection.",
      "1": "Both protection and security are OS services enforced by the kernel and system authentication subsystems.",
      "3": "Course 1, Slide 12 defines protection and security as two distinct operating system services."
    },
    explanation: "Course 1, Slide 12 specifies: 'protection involves ensuring that all access to system resources is controlled' (concurrent processes do not interfere), while 'system security against external users requires user authentication and extends to protecting external I/O devices from invalid access attempts'.",
    revisionTip: "Review Module 1 (OS Services) and Course 1, Slide 12."
  },
  {
    id: "M1-A-01",
    moduleId: 1,
    difficulty: "advanced",
    type: "mcq",
    concept: "Partition table inspection",
    lectureRef: "Lecture 2, Slide 4",
    prompt: "Inspecting the `parted` output on Lecture 2 Slide 4 (`msdos` partition table on `/dev/sda`), partition 4 is `extended` (211GB–481GB) and contains partitions 6 (`ext4`) and 5 (`linux-swap`). Why are partitions 5 and 6 labeled `logical` rather than `primary`?",
    options: [
      "Linux `ext4` and `linux-swap` filesystems are restricted from residing on primary partitions",
      "MBR tables allow at most four primary entries, so an extended partition holds logical ones",
      "GPT partition tables classify every Linux data or swap partition beyond 128 GB as logical",
      "Logical partitions bypass the disk controller DMA engine and use programmed I/O transfers"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`ext4` and `swap` work normally on primary partitions; the four-entry limit comes from the MBR table format.",
      "2": "The `parted` output explicitly shows `Partition Table: msdos` (MBR), not GPT.",
      "3": "Partition types define logical disk subdivisions and are unrelated to DMA versus programmed I/O."
    },
    explanation: "Legacy MBR (`msdos`) tables in sector 0 have room for only 4 primary partition records (numbered 1–4). To create more than 4 partitions (like `sda5` and `sda6`), one primary slot (here #4) is designated `extended` and subdivided into `logical` partitions.",
    revisionTip: "Review Module 1 (MBR vs GPT) and Lecture 2, Slide 4."
  },
  {
    id: "M1-A-02",
    moduleId: 1,
    difficulty: "advanced",
    type: "tf",
    concept: "System bus contention",
    lectureRef: "Course 1, Slide 5",
    prompt: "True or False: Because modern device controllers communicate over a common system bus alongside one or more CPUs, processors and devices concurrently compete for memory access cycles.",
    correctBool: true,
    explanation: "True. Course 1, Slide 5 explicitly notes that processors and device controllers (disk, USB, graphics) share a common system bus to memory, producing concurrent execution and competition for memory access cycles.",
    revisionTip: "Review Module 1 (Computer System Organization) and Course 1, Slide 5."
  },
  {
    id: "M1-A-03",
    moduleId: 1,
    difficulty: "advanced",
    type: "short",
    concept: "Login shell respawn cycle",
    lectureRef: "Lecture 2, Slide 9",
    prompt: "When a logged-in user exits their text-mode login shell (e.g., via `exit` or `Ctrl-d`), which process detects the session termination and immediately restarts a fresh `getty` instance on that terminal?",
    acceptedAnswers: ["init", "/sbin/init", "systemd"],
    inputPlaceholder: "Process name",
    modelAnswer: "init (/sbin/init)",
    explanation: "Lecture 2, Slide 9: `init` monitors the user's work session, and when the shell exits, `init` restarts an instance of `getty` on that terminal so the next user can log in.",
    revisionTip: "Review Module 1 (Text Login Cycle) and Lecture 2, Slide 9."
  },
  {
    id: "M1-A-04",
    moduleId: 1,
    difficulty: "advanced",
    type: "mcq",
    concept: "Two-step bootstrap vs UEFI",
    lectureRef: "Lecture 2, Slide 3",
    prompt: "Which statement accurately describes the two-step boot process on ROM/BIOS systems?",
    options: [
      "The Linux kernel loads BIOS firmware from `/boot/vmlinuz`, which then initializes GRUB",
      "`/sbin/init` reads the MBR partition table from disk before the CPU hardware reset finishes",
      "The `getty` daemon verifies `/etc/shadow` credentials before the kernel probes disk hardware",
      "ROM firmware loads a disk boot block, which loads a larger bootloader that starts the kernel"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "BIOS resides in ROM/EEPROM firmware and executes before the kernel is loaded into memory.",
      "1": "`/sbin/init` is started by the kernel in user space after booting completes, not before CPU reset.",
      "2": "`getty` runs in user space only after the kernel and `init` have initialized the system."
    },
    explanation: "Lecture 2, Slide 3 explains that execution starts at a fixed ROM address; in a two-step boot, ROM firmware loads a disk boot block / bootstrap loader (like GRUB), which locates, loads, and starts the OS kernel.",
    revisionTip: "Review Module 1 (Booting the System) and Lecture 2, Slide 3."
  },

  // ======================== MODULE 2 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M2-F-01",
    moduleId: 2,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Seven Unix file types",
    lectureRef: "Lecture 3, Slide 12–13",
    prompt: "In `ls -l` output, what are the first-character type markers for a named pipe (FIFO) and a symbolic link, respectively?",
    options: [
      "`p` and `l`",
      "`f` and `s`",
      "`d` and `c`",
      "`b` and `p`"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`f` is not an `ls -l` type (regular files use `-`); `s` stands for socket.",
      "2": "`d` is directory and `c` is character device.",
      "3": "`b` is block device and `p` is FIFO."
    },
    explanation: "Lecture 3, Slide 13 lists the 7 `ls -l` first-character markers: `-` (regular), `d` (directory), `c` (character), `b` (block), `p` (FIFO/named pipe), `s` (socket), `l` (symbolic link).",
    revisionTip: "Review Module 2 (7 Unix File Types) and Lecture 3, Slides 12–13."
  },
  {
    id: "M2-F-02",
    moduleId: 2,
    difficulty: "fundamental",
    type: "tf",
    concept: "Directory write restriction",
    lectureRef: "Lecture 3, Slide 12",
    prompt: "True or False: Even when a regular user has write (`w`) permission on a directory, only the OS kernel directly writes/modifies the raw directory data structure.",
    correctBool: true,
    explanation: "True. Lecture 3, Slide 12 emphasizes: 'ONLY the kernel can write to them!' User processes mutate directories indirectly via system calls (`open(O_CREAT)`, `unlink`, `mkdir`, `rename`) triggered by commands like `touch`, `rm`, `mkdir`.",
    revisionTip: "Review Module 2 (Directories) and Lecture 3, Slide 12."
  },
  {
    id: "M2-F-03",
    moduleId: 2,
    difficulty: "fundamental",
    type: "short",
    concept: "Octal chmod calculation",
    lectureRef: "Lecture 3, Slide 15",
    prompt: "Convert the permission string `-rwxr-x--x` into its 3-digit octal `chmod` number.",
    acceptedAnswers: ["751", "0751"],
    inputPlaceholder: "3 octal digits",
    modelAnswer: "751",
    explanation: "Using $4r + 2w + 1x$: user `rwx` = $4+2+1 = 7$; group `r-x` = $4+0+1 = 5$; others `--x` = $0+0+1 = 1$. Result: `751`.",
    revisionTip: "Review Module 2 (Octal Permissions) and Lecture 3, Slide 15."
  },
  {
    id: "M2-F-04",
    moduleId: 2,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Standard file descriptors",
    lectureRef: "Lecture 2, Slide 20–21",
    prompt: "Which shell redirection operator appends `stderr` (file descriptor 2) to the end of `errors.log` without overwriting existing contents?",
    options: [
      "`2> errors.log`",
      "`2>> errors.log`",
      "`1>> errors.log`",
      "`<< errors.log`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`2> errors.log` truncates (overwrites) `errors.log`.",
      "2": "`1>> errors.log` (or `>> errors.log`) appends `stdout` (FD 1), not `stderr` (FD 2).",
      "3": "`<< marker` is a here-document redirecting `stdin` until `marker`."
    },
    explanation: "From Lecture 2, Slide 21: `[n]>> filename` appends writes on descriptor `n` to `filename`. Since `stderr` is FD `2`, `2>> errors.log` appends standard error.",
    revisionTip: "Review Module 2 (I/O Redirection) and Lecture 2, Slides 20–21."
  },
  {
    id: "M2-I-01",
    moduleId: 2,
    difficulty: "intermediate",
    type: "short",
    concept: "umask bitwise calculation",
    lectureRef: "Lecture 3, Slide 16",
    prompt: "If `umask` is set to `027`, what octal permissions does a newly created **regular file** receive? (Assume standard base `0666`.)",
    acceptedAnswers: ["0640", "640"],
    inputPlaceholder: "e.g., 0644",
    modelAnswer: "0640 (rw-r-----)",
    explanation: "Base mode for a new regular file is `0666` (`110 110 110`). `umask = 027` (`000 010 111`), so `~027 = 111 101 000`. Bitwise AND: `(110 110 110) & (111 101 000) = 110 100 000` = `0640` (`rw-r-----`).",
    revisionTip: "Review Module 2 (umask Bitwise Derivation) and Lecture 3, Slide 16."
  },
  {
    id: "M2-I-02",
    moduleId: 2,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Set-UID mechanism",
    lectureRef: "Lecture 3, Slide 14",
    prompt: "Why is `/usr/bin/passwd` configured with the `set-UID` flag and owned by `root`?",
    options: [
      "So `root` can inspect users' plaintext password entries inside `/etc/passwd`",
      "So the `passwd` binary ignores the caller's `umask` when rewriting files",
      "So regular users gain temporary effective UID 0 to update `/etc/shadow`",
      "So `passwd` can create a hard link to `/etc/shadow` inside the user's `$HOME`"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Passwords are stored hashed in `/etc/shadow`, and `root` already has full privileges without `set-UID`.",
      "1": "`set-UID` changes the process's effective user ID, not its `umask`.",
      "3": "Regular users cannot hard-link `/etc/shadow` into home directories, and `passwd` edits `/etc/shadow` directly."
    },
    explanation: "Lecture 3, Slide 14 explains that while a `set-UID` executable runs, the process's effective UID becomes the file owner's UID (`root`). Thus `/usr/bin/passwd` can safely update `/etc/shadow` on behalf of a regular user.",
    revisionTip: "Review Module 2 (Set-UID / Set-GID) and Lecture 3, Slide 14."
  },
  {
    id: "M2-I-03",
    moduleId: 2,
    difficulty: "intermediate",
    type: "tf",
    concept: "Hard links and deletion",
    lectureRef: "Lecture 3, Slide 17–18",
    prompt: "True or False: If `b` is a hard link to `a` (`ln a b`), running `rm a` immediately erases the file's data blocks from disk and turns `b` into a broken link.",
    correctBool: false,
    explanation: "False. A hard link creates a second directory entry pointing to the same `inode`. Running `rm a` only removes the directory entry `a` and decrements the inode link count from 2 to 1; `b` remains valid and the file is only deleted when the *last* link is removed (and no process has it open).",
    revisionTip: "Review Module 2 (Hard Links vs Symlinks) and Lecture 3, Slide 17."
  },
  {
    id: "M2-I-04",
    moduleId: 2,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Root directory dot-dot",
    lectureRef: "Lecture 2, Slide 17",
    prompt: "In the root directory `/`, what do `./` and `../` refer to?",
    options: [
      "Both `./` and `../` refer to `/`.",
      "`./` is `/` and `../` raises an error.",
      "`./` is `/root` and `../` refers to `/`.",
      "`./` is `$HOME` and `../` refers to `/etc`."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`..` in `/` does not raise an error; it resolves to `/` itself.",
      "2": "`/root` is the superuser's home directory, distinct from the root directory `/`.",
      "3": "Relative `.` and `..` depend on the working directory, which here is `/`."
    },
    explanation: "Lecture 2, Slide 17 explicitly notes: 'in the case of the root directory `./` and `../` represent the same directory, namely `/`.'",
    revisionTip: "Review Module 2 (Directory Hierarchy) and Lecture 2, Slide 17."
  },
  {
    id: "M2-A-01",
    moduleId: 2,
    difficulty: "advanced",
    type: "short",
    concept: "Bitwise umask trap",
    lectureRef: "Lecture 3, Slide 16",
    prompt: "Suppose `umask` is `0111`. Using the exact kernel bitwise rule (NOT naive decimal subtraction), what octal permissions does a newly created **regular file** get?",
    acceptedAnswers: ["0666", "666"],
    inputPlaceholder: "e.g., 0666",
    modelAnswer: "0666",
    explanation: "A regular file's base creation mode is `0666` (`110 110 110`). `umask = 0111` (`001 001 001`), so `~0111 = 110 110 110`. Bitwise `0666 & ~0111 = 0666`! Naive subtraction (`0666 - 0111 = 0555`) is wrong because `umask` can only clear bits, never add execute bits or remove write bits that weren't masked.",
    revisionTip: "Review Module 2 (Why Bitwise umask Matters) and Lecture 3, Slide 16."
  },
  {
    id: "M2-A-02",
    moduleId: 2,
    difficulty: "advanced",
    type: "mcq",
    concept: "Permissions required for rm",
    lectureRef: "Lecture 3, Slide 17",
    prompt: "User `ana` owns neither `box/secret.txt` (mode `0444`, owned by `root`) nor `box/` (mode `0777` or `rwx` for `ana`). Which permissions are strictly required for `ana` to delete `box/secret.txt` with `rm box/secret.txt`?",
    options: [
      "Write (`w`) permission on `secret.txt` and read (`r`) on `box/`",
      "Write (`w`) and execute (`x`) permissions on the directory `box/`",
      "Read (`r`) and write (`w`) permissions on the file `secret.txt`",
      "Execute (`x`) permission on `secret.txt` and `set-UID` on `rm`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Removing a directory entry modifies `box/`, not `secret.txt`; read permission on `box/` is not required to unlink a known filename.",
      "2": "Even when `secret.txt` is `0444` (read-only), `rm` can unlink it if the parent directory grants `w` and `x`.",
      "3": "File execute permission and `set-UID` on `rm` have nothing to do with unlinking a directory entry."
    },
    explanation: "Lecture 3, Slide 17 explicitly states: 'deletion requires two permissions: permission to write in the directory, permission to search the directory (execute bit `x` set on the directory from which the file is deleted)'.",
    revisionTip: "Review Module 2 (Deleting Files) and Lecture 3, Slide 17."
  },
  {
    id: "M2-A-03",
    moduleId: 2,
    difficulty: "advanced",
    type: "mcq",
    concept: "Inode metadata location (Erratum E-02)",
    lectureRef: "Lecture 2, Slide 15 vs Lecture 9, Slide 11",
    prompt: "Two hard links `/dir1/a` and `/dir2/b` refer to the same file. If `chown` changes the owner of `/dir1/a`, why does `/dir2/b`'s owner change simultaneously?",
    options: [
      "Because `chown` recursively scans all mounted filesystems to update every matching entry",
      "Because `/dir2/b` is automatically converted by the kernel into a symbolic link to `/dir1/a`",
      "Because `chown` updates the owner mapping table stored inside `/etc/passwd` and `/etc/group`",
      "Because ownership `(UID, GID)` is stored inside the shared inode, not in directory entries"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Directory entries only map filenames to inode numbers; `chown` does not scan other directories.",
      "1": "Hard links remain independent directory entries pointing to the same inode; they are not converted into symlinks.",
      "2": "`/etc/passwd` and `/etc/group` define system accounts, not per-file ownership metadata."
    },
    explanation: "Although Lecture 2 Slide 15 loosely says directory entries contain `(UID, GID)`, Lecture 9 Slide 11 clarifies the true kernel architecture: metadata (owner, permissions, size, timestamps, block pointers) resides in the **inode** shared by all hard links.",
    revisionTip: "Review Module 2 (Inodes & Erratum E-02) and Lecture 9, Slide 11."
  },
  {
    id: "M2-A-04",
    moduleId: 2,
    difficulty: "advanced",
    type: "tf",
    concept: "Symbolic link operations",
    lectureRef: "Lecture 3, Slide 18",
    prompt: "True or False: Given `ln -s /etc/profile ~/.system-wide-profile`, running `rm ~/.system-wide-profile` deletes `/etc/profile` because shell commands always dereference symbolic links.",
    correctBool: false,
    explanation: "False. Lecture 3, Slide 18 explicitly contrasts `cat ~/.system-wide-profile` (which dereferences and prints `/etc/profile`) with `rm` / `unlink` / `ls -l` / `lstat` (which operate on the symbolic link itself). `rm` removes only the symlink `~/.system-wide-profile`.",
    revisionTip: "Review Module 2 (Symbolic Links) and Lecture 3, Slide 18."
  },

  // ======================== MODULE 3 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M3-F-01",
    moduleId: 3,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Local vs environment variable inheritance",
    lectureRef: "Lecture 3, Slide 4–5; Lecture 5, Slide 6–7",
    prompt: "If you run `MYVAR=42` in Bash without `export` and then launch a child `bash` subshell, what does `echo $MYVAR` print inside the child shell?",
    options: [
      "An empty line",
      "The value `42`",
      "The text `MYVAR`",
      "A syntax error"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Only exported environment variables (`export MYVAR`) are inherited by child processes.",
      "2": "`$MYVAR` expands the variable's value rather than printing its literal name.",
      "3": "Expanding an unset variable in Bash silently produces an empty string."
    },
    explanation: "Lecture 5, Slide 7 demonstrates this exact test: a local variable `V=2` is invisible inside a child `bash` process unless promoted with `export V`.",
    revisionTip: "Review Module 3 (Local vs Environment Variables) and Lecture 5, Slide 7."
  },
  {
    id: "M3-F-02",
    moduleId: 3,
    difficulty: "fundamental",
    type: "short",
    concept: "Pipe stderr shorthand",
    lectureRef: "Lecture 3, Slide 7; Lecture 5, Slide 11",
    prompt: "In Bash, the pipeline operator `|&` (`cmd1 |& cmd2`) is equivalent to writing which redirection + pipe construct?",
    acceptedAnswers: ["2>&1 |", "2>&1|"],
    inputPlaceholder: "e.g., 2>&1 |",
    modelAnswer: "2>&1 |",
    explanation: "Lecture 3, Slide 7 (and Lecture 5, Slide 11) explicitly states: `|&` is equivalent to `2>&1 |`, forwarding both `stdout` and `stderr` of `cmd1` into `cmd2`'s `stdin`.",
    revisionTip: "Review Module 3 (Pipelines) and Lecture 3, Slide 7."
  },
  {
    id: "M3-F-03",
    moduleId: 3,
    difficulty: "fundamental",
    type: "tf",
    concept: "Exit status variable",
    lectureRef: "Lecture 3, Slide 7",
    prompt: "True or False: The Bash special variable `?` (accessed as `$?`) is an environment variable inherited by every child process.",
    correctBool: false,
    explanation: "False. Lecture 3, Slide 7 explicitly warns: 'Note: `?` is not an environment variable!' It is a shell-maintained special parameter holding the exit status (`0` = success) of the last executed command.",
    revisionTip: "Review Module 3 (Exit Status) and Lecture 3, Slide 7."
  },
  {
    id: "M3-F-04",
    moduleId: 3,
    difficulty: "fundamental",
    type: "mcq",
    concept: "grep flags",
    lectureRef: "Lecture 4, Slide 5",
    prompt: "Which `grep` option inverts matching so that only lines NOT containing the pattern are displayed?",
    options: [
      "`-i`",
      "`-n`",
      "`-w`",
      "`-v`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`-i` enables case-insensitive matching.",
      "1": "`-n` prefixes each matched line with its line number.",
      "2": "`-w` matches whole words only."
    },
    explanation: "Lecture 4, Slide 5 lists `-v`: inverts the sense of matching (displays non-matching lines).",
    revisionTip: "Review Module 3 (grep Options) and Lecture 4, Slide 5."
  },
  {
    id: "M3-I-01",
    moduleId: 3,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Bash startup files",
    lectureRef: "Lecture 3, Slide 6",
    prompt: "Which Bash configuration file is executed every time a new interactive non-login terminal is opened, and can be re-applied on demand with `. ~/.bashrc`?",
    options: [
      "`/etc/profile`",
      "`~/.bashrc`",
      "`~/.bash_login`",
      "`~/.bash_logout`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`/etc/profile` is the system-wide startup file read only at login.",
      "2": "`~/.bash_login` (like `~/.profile` and `~/.bash_profile`) is read only at login.",
      "3": "`~/.bash_logout` runs when exiting a login shell."
    },
    explanation: "Lecture 3, Slide 6 distinguishes login files (`/etc/profile`, `~/.profile`, `~/.bash_profile`, `~/.bash_login`) from the per-terminal rc file `~/.bashrc`, reloaded via `source ~/.bashrc` or `. ~/.bashrc`.",
    revisionTip: "Review Module 3 (Bash Configuration Files) and Lecture 3, Slide 6."
  },
  {
    id: "M3-I-02",
    moduleId: 3,
    difficulty: "intermediate",
    type: "short",
    concept: "History substitution",
    lectureRef: "Lecture 3, Slide 9",
    prompt: "You just ran `cat /etc/paswd` (typo) as your previous command. Using the Bash history quick-substitution syntax from Lecture 3 Slide 9, write the short command that re-runs the previous command with `paswd` replaced by `passwd`.",
    acceptedAnswers: ["^paswd^passwd", "^paswd^passwd^"],
    inputPlaceholder: "e.g., ^old^new",
    modelAnswer: "^paswd^passwd",
    explanation: "Lecture 3, Slide 9: `^str1^str2` repeats the previous command, replacing the first occurrence of `str1` with `str2`.",
    revisionTip: "Review Module 3 (Command History Control) and Lecture 3, Slide 9."
  },
  {
    id: "M3-I-03",
    moduleId: 3,
    difficulty: "intermediate",
    type: "mcq",
    concept: "exec built-in semantics",
    lectureRef: "Lecture 3, Slide 10",
    prompt: "What happens when you execute `$ exec firefox` inside an interactive Bash shell?",
    options: [
      "Bash forks a background child process for Firefox and immediately shows the `$` prompt",
      "Bash records `firefox` in `~/.bash_history` as an alias without launching it",
      "Bash replaces its own process image with `firefox`, so no prompt returns afterward",
      "Bash elevates `firefox` to effective `UID=0` while keeping the parent shell open"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Forking a command into the background uses `firefox &`, not `exec firefox`.",
      "1": "`exec` executes the specified program in place rather than defining an alias.",
      "3": "`exec` replaces the current process image without changing user privileges."
    },
    explanation: "Lecture 3, Slide 10 explicitly states: `exec <cmd>` 'replaces the bash image with the image of the new process'.",
    revisionTip: "Review Module 3 (Internal Commands) and Lecture 3, Slide 10."
  },
  {
    id: "M3-I-04",
    moduleId: 3,
    difficulty: "intermediate",
    type: "tf",
    concept: "Job control fg/bg",
    lectureRef: "Lecture 3, Slide 8",
    prompt: "True or False: After suspending a foreground job with `Ctrl-Z` (`SIGTSTP`), typing `bg %1` resumes job 1 in the background, whereas `kill %1` terminates job 1.",
    correctBool: true,
    explanation: "True. Lecture 3, Slide 8 lists `jobs` (shows job number `n`), `fg %n` (resume in foreground), `bg %n` or `%n &` (resume in background), and `kill %n` (terminate job `n`).",
    revisionTip: "Review Module 3 (Job Control) and Lecture 3, Slide 8."
  },
  {
    id: "M3-A-01",
    moduleId: 3,
    difficulty: "advanced",
    type: "mcq",
    concept: "Globbing vs Regex (Erratum E-05)",
    lectureRef: "Lecture 4, Slide 4–5",
    prompt: "Suppose your current directory contains `main.c` and `notes.txt`. Why is `grep *.c notes.txt` wrong if you want to search `notes.txt` for lines ending in `.c`?",
    options: [
      "`grep` expects only file paths as arguments and reads search patterns from standard input",
      "Unquoted `*` in `grep` matches any substring of characters just like shell globbing does",
      "`grep` rejects any pattern containing `*` unless recursive search `-r` is also supplied",
      "The shell expands `*.c` to `main.c` first, so `grep` searches for regex `main.c`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`grep` takes a regular expression pattern as its first non-option argument.",
      "1": "In regex, `*` repeats the preceding atom zero or more times, and `.` matches any single character—unlike shell globbing.",
      "2": "`-r` enables recursive directory traversal and has nothing to do with `*` in patterns."
    },
    explanation: "Two bugs collide here (Erratum E-05): (1) unquoted `*.c` is glob-expanded by the shell to `main.c`; (2) in regex, `*` repeats the preceding atom and `.` matches any char. To match lines ending in `.c`, quote a regex: `grep '\\.c$' notes.txt`.",
    revisionTip: "Review Module 3 (Globbing vs Regex) and Lecture 4, Slides 4–5."
  },
  {
    id: "M3-A-02",
    moduleId: 3,
    difficulty: "advanced",
    type: "short",
    concept: "find -exec escaping",
    lectureRef: "Lecture 4, Slide 6",
    prompt: "In `find . -iname \\*.o -exec rm {} \\;`, why MUST both `*` and `;` be escaped with `\\` (or quoted)?",
    acceptedAnswers: [
      "To prevent the shell from interpreting * as a glob and ; as a command separator",
      "prevent shell expansion",
      "shell globbing and command separator"
    ],
    inputPlaceholder: "Explain what the shell would do without escaping",
    modelAnswer: "To stop the shell from expanding `*.o` as a glob before `find` runs and from treating `;` as a shell command separator instead of `-exec`'s terminator.",
    explanation: "Without `\\`, the shell expands `*.o` against files in `.` and splits the command at `;`, leaving `find` with a syntax error (`missing argument to -exec`).",
    revisionTip: "Review Module 3 (find) and Lecture 4, Slide 6."
  },
  {
    id: "M3-A-03",
    moduleId: 3,
    difficulty: "advanced",
    type: "mcq",
    concept: "Short-circuit command list",
    lectureRef: "Lecture 3, Slide 7; Lecture 5, Slide 11–12",
    prompt: "Assuming left-to-right shell evaluation of `cmd1 && cmd2 || cmd3`, what happens if `cmd1` succeeds (`$? = 0`) and `cmd2` fails (`$? = 1`)?",
    options: [
      "`cmd1`, `cmd2`, and `cmd3` all execute.",
      "Only `cmd1` and `cmd2` execute; `cmd3` is skipped.",
      "`cmd1` executes, `cmd2` is skipped, and `cmd3` executes.",
      "The shell aborts after `cmd2` without setting `$?`."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Because `&&` and `||` have equal precedence and associate left-to-right, `(cmd1 && cmd2)` evaluates to failure (`1`), so `|| cmd3` DOES run.",
      "2": "`cmd1` succeeded, so `cmd2` is NOT skipped.",
      "3": "The shell updates `$?` to `1` and continues evaluating `|| cmd3`."
    },
    explanation: "In Bash, `&&` and `||` have equal precedence and are left-associative: `(cmd1 && cmd2) || cmd3`. Since `cmd1` returns `0`, `cmd2` runs and returns `1`. The left-hand side of `||` is now non-zero (`1`), so `cmd3` executes!",
    revisionTip: "Review Module 3 (Command Lists) and Lecture 5, Slides 11–12."
  },
  {
    id: "M3-A-04",
    moduleId: 3,
    difficulty: "advanced",
    type: "tf",
    concept: "grep -r vs -R",
    lectureRef: "Lecture 4, Slide 5",
    prompt: "True or False: `grep -R` performs a recursive search while following (dereferencing) symbolic links, whereas `grep -r` searches recursively without following symlinks (except those on the command line).",
    correctBool: true,
    explanation: "True. Lecture 4, Slide 5 explicitly notes: `-R / -r`: recursive search (with/without dereferencing symbolic links).",
    revisionTip: "Review Module 3 (grep Options) and Lecture 4, Slide 5."
  },

  // ======================== MODULE 4 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M4-F-01",
    moduleId: 4,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Process definition",
    lectureRef: "Lecture 4, Slide 7",
    prompt: "If two users run the exact same `/usr/bin/vim` executable at the same time, how does the OS represent them?",
    options: [
      "As a single shared process with one PID",
      "As two kernel threads sharing the same stack",
      "As two distinct processes with separate PIDs",
      "As one process running parallel instruction streams"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Each running instance of a program is an independent process with its own PID.",
      "1": "Separate program executions have separate virtual address spaces and stacks.",
      "3": "Lecture 4, Slide 7 emphasizes that execution within a single process is sequential."
    },
    explanation: "Lecture 4, Slide 7 explicitly notes: 'several running instances of the same program are different processes, with different PIDs'.",
    revisionTip: "Review Module 4 (Processes) and Lecture 4, Slide 7."
  },
  {
    id: "M4-F-02",
    moduleId: 4,
    difficulty: "fundamental",
    type: "short",
    concept: "Uncatchable termination signal",
    lectureRef: "Lecture 4, Slide 16",
    prompt: "Which signal number (used with `kill -N <pid>`) corresponds to `SIGKILL` and CANNOT be caught or ignored by a process?",
    acceptedAnswers: ["9", "-9"],
    inputPlaceholder: "Signal number",
    modelAnswer: "9",
    explanation: "Lecture 4, Slide 16: `SIGKILL` (`kill -KILL <pid>` / `kill -9 <pid>`) and `SIGSTOP` cannot be caught or ignored; `SIGKILL` invariably terminates the process.",
    revisionTip: "Review Module 4 (Signals) and Lecture 4, Slide 16."
  },
  {
    id: "M4-F-03",
    moduleId: 4,
    difficulty: "fundamental",
    type: "tf",
    concept: "IPC models",
    lectureRef: "Lecture 4, Slide 9–10",
    prompt: "True or False: In the message-passing IPC model, processes exchange data via kernel-managed `send` and `receive` operations without sharing variables in memory.",
    correctBool: true,
    explanation: "True. Lecture 4, Slides 10–11 contrast shared memory (shared region mapped between process A and B) with message passing (processes communicate via `send`/`receive` and kernel message queues without shared variables).",
    revisionTip: "Review Module 4 (IPC Models) and Lecture 4, Slides 9–11."
  },
  {
    id: "M4-F-04",
    moduleId: 4,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Rendez-vous synchronization",
    lectureRef: "Lecture 4, Slide 13",
    prompt: "In IPC message passing, what is a **rendez-vous**?",
    options: [
      "Both `send` and `receive` are non-blocking (asynchronous).",
      "`send` is non-blocking and `receive` returns `null` if empty.",
      "Two processes synchronize via kernel-delivered `SIGINT` signals.",
      "Both `send` and `receive` are blocking (synchronous)."
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Non-blocking mode is asynchronous, not a rendez-vous.",
      "1": "That describes pure non-blocking asynchronous communication.",
      "2": "`SIGINT` is a process signal, not message-passing rendez-vous."
    },
    explanation: "Lecture 4, Slide 13 explicitly defines: 'if `send` and `receive` are both blocking, we have a **rendez-vous**.'",
    revisionTip: "Review Module 4 (IPC Synchronization) and Lecture 4, Slide 13."
  },
  {
    id: "M4-I-01",
    moduleId: 4,
    difficulty: "intermediate",
    type: "mcq",
    concept: "C memory layout",
    lectureRef: "Lecture 4, Slide 8",
    prompt: "In the C memory layout diagram (Lecture 4, Slide 8), where are global `int x;` (uninitialized), global `int y = 15;` (initialized), and `malloc(sizeof(int)*5)` stored, respectively?",
    options: [
      "uninitialized data, initialized data, heap",
      "initialized data, uninitialized data, stack",
      "stack, initialized data, uninitialized data",
      "heap, uninitialized data, initialized data"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`x` has no initializer (uninitialized data/BSS) and `y = 15` is initialized; `malloc` allocates on the heap.",
      "2": "Global variables do not reside on the stack, and `malloc` allocates on the heap rather than BSS.",
      "3": "Dynamic `malloc` memory lives on the heap, while globals live in the data/BSS segments."
    },
    explanation: "Lecture 4, Slide 8 arrows map: `int x;` (global, uninitialized) -> `uninitialized data` (BSS); `int y = 15;` (global, initialized) -> `initialized data`; `malloc(...)` -> `heap` (which grows upward toward the program break).",
    revisionTip: "Review Module 4 (C Memory Layout) and Lecture 4, Slide 8."
  },
  {
    id: "M4-I-02",
    moduleId: 4,
    difficulty: "intermediate",
    type: "short",
    concept: "Kernel-generated signals",
    lectureRef: "Lecture 4, Slide 15",
    prompt: "Name the three kernel-generated signals listed in Lecture 4 Slide 15 for: (a) child process termination, (b) division by zero, and (c) illegal memory access. (Separate with commas.)",
    acceptedAnswers: [
      "SIGCHLD, SIGFPE, SIGSEGV",
      "SIGCHLD,SIGFPE,SIGSEGV"
    ],
    inputPlaceholder: "SIG..., SIG..., SIG...",
    modelAnswer: "SIGCHLD, SIGFPE, SIGSEGV",
    explanation: "Lecture 4, Slide 15: parent notified of child termination via `SIGCHLD`; division by zero generates `SIGFPE`; illegal memory access (e.g., unallocated memory) generates `SIGSEGV`.",
    revisionTip: "Review Module 4 (Signals) and Lecture 4, Slide 15."
  },
  {
    id: "M4-I-03",
    moduleId: 4,
    difficulty: "intermediate",
    type: "tf",
    concept: "Anonymous vs named pipes",
    lectureRef: "Lecture 4, Slide 14",
    prompt: "True or False: Anonymous pipes (`|`) link processes that are related (sharing a common ancestor), whereas named pipes (FIFOs created via `mkfifo` or `mknod p`) allow unrelated processes to communicate via a special file on disk.",
    correctBool: true,
    explanation: "True. Lecture 4, Slide 14 contrasts anonymous pipes (implicit process relationship via shell/fork) with named pipes/FIFOs (special files on disk enabling indirect communication between unrelated processes).",
    revisionTip: "Review Module 4 (Pipes & FIFOs) and Lecture 4, Slide 14."
  },
  {
    id: "M4-I-04",
    moduleId: 4,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Default kill signal",
    lectureRef: "Lecture 4, Slide 17",
    prompt: "Running `$ kill 4899` without specifying a signal flag sends which signal to PID 4899?",
    options: [
      "`SIGKILL` (`-9`)",
      "`SIGTERM` (`-15`)",
      "`SIGINT` (`-2`)",
      "`SIGTSTP` (`-20`)"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`SIGKILL` (`-9`) must be explicitly specified; it is NOT the default.",
      "2": "`SIGINT` (`-2`) is sent by `Ctrl-C`, not plain `kill <pid>`.",
      "3": "`SIGTSTP` (`-20`) is sent by `Ctrl-Z`."
    },
    explanation: "Lecture 4, Slide 17 shows: `$ kill -TERM 4899 # <=> kill 4899 or kill -15 4899`. The default signal of `kill` is `SIGTERM` (15).",
    revisionTip: "Review Module 4 (kill Command) and Lecture 4, Slide 17."
  },
  {
    id: "M4-A-01",
    moduleId: 4,
    difficulty: "advanced",
    type: "mcq",
    concept: "C pointer vs malloc target location",
    lectureRef: "Lecture 4, Slide 8",
    prompt: "In `int main() { int *values = malloc(sizeof(int)*5); }`, where does the pointer variable `values` itself reside, and where do the 5 allocated integers reside?",
    options: [
      "Both `values` and the 5 integers reside on the dynamic heap.",
      "`values` resides in `initialized data`, and the integers on the stack.",
      "`values` is on the **stack**, and the 5 integers on the **heap**.",
      "Both `values` and the 5 integers reside in the `text` segment."
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`values` is a local automatic variable inside `main`, so it lives in `main`'s stack frame.",
      "1": "Only global or `static` variables reside in the initialized/uninitialized data segments.",
      "3": "`text` holds read-only machine instructions, not runtime variables or dynamically allocated arrays."
    },
    explanation: "Look carefully at the arrows on Lecture 4, Slide 8: `int *values;` inside `main` points to the **stack**, whereas the `malloc(...)` allocation points to the **heap**.",
    revisionTip: "Review Module 4 (C Memory Layout) and Lecture 4, Slide 8."
  },
  {
    id: "M4-A-02",
    moduleId: 4,
    difficulty: "advanced",
    type: "short",
    concept: "FIFO blocking semantics",
    lectureRef: "Lecture 4, Slide 14",
    prompt: "When running `$ cat < myfifo &` followed by `$ echo \"msg\" > myfifo`, why does `cat < myfifo &` wait instead of returning EOF immediately?",
    acceptedAnswers: [
      "A FIFO read blocks until a writer opens the FIFO",
      "blocks until a writer opens it",
      "first there must be a writer/receiver waiting"
    ],
    inputPlaceholder: "Explain FIFO open blocking behavior",
    modelAnswer: "Opening a FIFO for reading blocks until another process opens the same FIFO for writing (and vice versa).",
    explanation: "In Unix/POSIX (and noted in Lecture 4 Slide 14), a reader opening a FIFO blocks until a writer opens it (and a writer blocks until a reader is waiting), synchronizing the two processes.",
    revisionTip: "Review Module 4 (FIFO Communication) and Lecture 4, Slide 14."
  },
  {
    id: "M4-A-03",
    moduleId: 4,
    difficulty: "advanced",
    type: "mcq",
    concept: "FIFO directionality (Erratum E-04)",
    lectureRef: "Lecture 3, Slide 12 vs Lecture 4, Slide 14",
    prompt: "How should two unrelated processes safely exchange messages in BOTH directions using named pipes (FIFOs)?",
    options: [
      "Open one FIFO read-write and let both processes read and write simultaneously.",
      "Create two separate FIFOs (`fifo_ab` and `fifo_ba`), one for each direction.",
      "Connect the two independent terminals using an anonymous shell pipeline `|`.",
      "Redirect both processes' `stderr` streams through `/dev/null` in the shell."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Opening a single FIFO read-write risks having a process read back its own writes (Erratum E-04).",
      "2": "Anonymous pipes `|` only connect related processes sharing a common ancestor.",
      "3": "`/dev/null` discards all written data rather than passing messages between processes."
    },
    explanation: "While Lecture 3 Slide 12 loosely calls FIFOs bidirectional, standard FIFO IPC (Lecture 4 Slide 14) is unidirectional. Reliable two-way IPC between unrelated processes uses **two FIFOs** (one per direction) or a Unix/TCP socket.",
    revisionTip: "Review Module 4 (Erratum E-04) and Lecture 4, Slide 14."
  },
  {
    id: "M4-A-04",
    moduleId: 4,
    difficulty: "advanced",
    type: "tf",
    concept: "Signal handler behavior on Ctrl-C",
    lectureRef: "Lecture 4, Slide 18",
    prompt: "True or False: If a process registers a custom signal handler to catch `SIGINT`, pressing `Ctrl-C` executes that handler instead of automatically terminating the process.",
    correctBool: true,
    explanation: "True. Lecture 4, Slide 18 explicitly notes: 'if the process catches `SIGINT`, pressing `Ctrl-c` executes the signal handler associated by the process with `SIGINT` (i.e., the process does not die automatically).'",
    revisionTip: "Review Module 4 (Signal Handling) and Lecture 4, Slide 18."
  },

  // ======================== MODULE 5 (12 questions: 4F, 4I, 4A) ========================
  {
    id: "M5-F-01",
    moduleId: 5,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Portable shebang directive",
    lectureRef: "Lecture 5, Slide 14",
    prompt: "Which first-line interpreter directive is recommended in Lecture 5 Slide 14 for finding `python` or `ruby` portably via `$PATH` across different Unix systems?",
    options: [
      "`# /usr/bin/env ruby`",
      "`#!/usr/bin/env ruby`",
      "`$ /usr/bin/env ruby`",
      "`source /usr/bin/ruby`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Missing `!` makes `#` a plain comment, not an interpreter shebang directive.",
      "2": "`$` is a prompt or variable prefix, not a kernel shebang directive.",
      "3": "`source` executes shell commands inside the current shell rather than invoking Ruby."
    },
    explanation: "Lecture 5, Slide 14 teaches `#!/usr/bin/env ruby` and `#!/usr/bin/env perl` to locate interpreters installed in non-fixed `$PATH` directories.",
    revisionTip: "Review Module 5 (Interpreter Directives) and Lecture 5, Slide 14."
  },
  {
    id: "M5-F-02",
    moduleId: 5,
    difficulty: "fundamental",
    type: "tf",
    concept: "Execute permission vs sh script.sh",
    lectureRef: "Lecture 5, Slide 15",
    prompt: "True or False: Running `$ sh hello.sh` requires `hello.sh` to have execute (`+x`) permission, just like running `$ ./hello.sh`.",
    correctBool: false,
    explanation: "False. Lecture 5, Slide 15 explicitly notes: `$ sh hello.sh # does not require execute permission` (only read permission is needed because `sh` opens and interprets the file).",
    revisionTip: "Review Module 5 (Running Scripts) and Lecture 5, Slide 15."
  },
  {
    id: "M5-F-03",
    moduleId: 5,
    difficulty: "fundamental",
    type: "short",
    concept: "Special positional parameter count",
    lectureRef: "Lecture 5, Slide 16",
    prompt: "In a shell script, which special variable expands to the **number of arguments** received by the script (or current function)?",
    acceptedAnswers: ["$#", "#"],
    inputPlaceholder: "e.g., $...",
    modelAnswer: "$#",
    explanation: "Lecture 5, Slide 16: `$#` holds the number of positional arguments received; `$0` is the script name, `$*`/`$@` are all arguments.",
    revisionTip: "Review Module 5 (Special Variables) and Lecture 5, Slide 16."
  },
  {
    id: "M5-F-04",
    moduleId: 5,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Single vs double quotes",
    lectureRef: "Lecture 5, Slide 9",
    prompt: "With `x=5`, what does `echo '$x' \"$x\"` print?",
    options: [
      "`5 5`",
      "`5 $x`",
      "`$x 5`",
      "`$x $x`"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Single quotes suppress variable expansion.",
      "1": "Double quotes DO expand `$x` to `5`, while single quotes keep `$x` literal.",
      "3": "Double quotes expand `$x`."
    },
    explanation: "Lecture 5, Slide 9: single quotes `'...'` preserve literal values (no expansion), whereas double quotes `\"...\"` interpret `$`, `` ` ``, and `\\`.",
    revisionTip: "Review Module 5 (Quoting) and Lecture 5, Slide 9."
  },
  {
    id: "M5-I-01",
    moduleId: 5,
    difficulty: "intermediate",
    type: "short",
    concept: "Arithmetic expansion side effects",
    lectureRef: "Lecture 5, Slide 8",
    prompt: "Starting with `x=1`, what three numbers (separated by spaces) are printed by:\n```sh\necho $((x++)) $((x++)) $((++x))\n```",
    acceptedAnswers: ["1 2 4"],
    inputPlaceholder: "Three numbers separated by spaces",
    modelAnswer: "1 2 4",
    explanation: "Step-by-step (Lecture 5, Slide 8): initially `x=1`. First `$((x++))` returns `1` (post-increment sets `x=2`). Second `$((x++))` returns `2` (post-increment sets `x=3`). Third `$((++x))` pre-increments `x` to `4` and returns `4`. Output: `1 2 4`.",
    revisionTip: "Review Module 5 (Arithmetic Expansion) and Lecture 5, Slide 8."
  },
  {
    id: "M5-I-02",
    moduleId: 5,
    difficulty: "intermediate",
    type: "mcq",
    concept: "test integer vs string operators",
    lectureRef: "Lecture 5, Slide 23–25",
    prompt: "In POSIX `[ ... ]` (`test`), which expression checks whether path `$p` is a regular file AND integer `$n` is strictly less than 10?",
    options: [
      "`[ -e \"$p\" -o \"$n\" < 10 ]`",
      "`[ -f \"$p\" -a \"$n\" -lt 10 ]`",
      "`[ -d \"$p\" -a \"$n\" -le 10 ]`",
      "`[-f \"$p\" -a \"$n\" -lt 10]`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`-e` checks any existence (including directories), `-o` is OR, and `<` redirects stdin instead of comparing integers.",
      "2": "`-d` checks for a directory, and `-le` tests `<=` instead of strict `<`.",
      "3": "Missing spaces after `[` and before `]` causes a syntax error (`[-f` command not found)."
    },
    explanation: "Lecture 5, Slides 22–25: `[` requires spaces around brackets, `-f` checks regular file, `-a` is logical AND, and `-lt` is integer `<`.",
    revisionTip: "Review Module 5 (test / [ ]) and Lecture 5, Slides 22–25."
  },
  {
    id: "M5-I-03",
    moduleId: 5,
    difficulty: "intermediate",
    type: "tf",
    concept: "until vs while loops",
    lectureRef: "Lecture 5, Slide 26–28",
    prompt: "True or False: A `while cmd` loop executes as long as `cmd` exits with status `0` (success), whereas an `until cmd` loop executes as long as `cmd` exits with a non-zero status (unsuccessfully).",
    correctBool: true,
    explanation: "True. Lecture 5, Slides 26 & 28 define `while` (repeats while `cmd` succeeds, `$? == 0`) and `until` (repeats while `cmd` fails, `$? != 0`).",
    revisionTip: "Review Module 5 (while & until) and Lecture 5, Slides 26–28."
  },
  {
    id: "M5-I-04",
    moduleId: 5,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Function libraries and shebang",
    lectureRef: "Lecture 5, Slide 38",
    prompt: "How is a shell function library file (`renamelib.sh`) structured and loaded by another script according to Lecture 5 Slide 38?",
    options: [
      "It begins with `#!/bin/sh` and is executed directly as `./renamelib.sh`",
      "It must be compiled into a `.so` shared library using `gcc -shared`",
      "It is placed in `/etc/init.d` and invoked with the `exec` built-in",
      "It omits `#!` and is loaded into the caller via `. ./renamelib.sh`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Running `./renamelib.sh` spawns a subshell whose functions and variables vanish when it exits.",
      "1": "Shell scripts are interpreted source files, not compiled into `.so` shared libraries.",
      "2": "`/etc/init.d` holds System V service scripts, and `exec` replaces the calling shell."
    },
    explanation: "Lecture 5, Slide 38 highlights: a function library is a collection of functions in a file that DOES NOT begin with `#!`, loaded into the caller's shell context using `source` (or `.`).",
    revisionTip: "Review Module 5 (Function Libraries) and Lecture 5, Slide 38."
  },
  {
    id: "M5-A-01",
    moduleId: 5,
    difficulty: "advanced",
    type: "short",
    concept: "Global scope in shell functions",
    lectureRef: "Lecture 5, Slide 36",
    prompt: "What does the following script print on its **final** line when invoked as `./scope.sh 1 2 3`?\n```sh\n#!/bin/sh\nsomefn() {\n  echo \"Args: $@\"\n  a=10\n}\na=11\nsomefn first next\necho \"a is $a\"\n```",
    acceptedAnswers: ["a is 10"],
    inputPlaceholder: "Exact final output line",
    modelAnswer: "a is 10",
    explanation: "Lecture 5, Slide 36 demonstrates that in POSIX `sh`, **except for positional parameters (`$1..$n`, `$@`), variables have global scope**! Calling `somefn` overwrites the global `a` from `11` to `10`.",
    revisionTip: "Review Module 5 (Variable Scope) and Lecture 5, Slide 36."
  },
  {
    id: "M5-A-02",
    moduleId: 5,
    difficulty: "advanced",
    type: "mcq",
    concept: "Positional parameter braces & $! (Erratum E-07)",
    lectureRef: "Lecture 5, Slide 16",
    prompt: "Inside a shell script called with 12 arguments (`arg1`..`arg12`), what does `echo $10` print, and what does `$!` hold?",
    options: [
      "`$10` prints `arg1` then `0`; `$!` holds the last background (`&`) PID",
      "`$10` prints `arg10`; `$!` holds the last suspended (`Ctrl-Z`) job PID",
      "`$10` raises a syntax error; `$!` holds the previous command's exit code",
      "`$10` prints `arg10`; `$!` holds the current shell process's own PID"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Without braces, `$10` is parsed as `${1}0`; also `$!` is the last background PID, not suspended (Erratum E-07).",
      "2": "`$10` does not error; `$?` holds the previous exit code.",
      "3": "`$$` holds the current shell's PID, not `$!`."
    },
    explanation: "Despite the slide typo ('more than two digits' / 'last suspended'), shell syntax parses `$10` as `$1` + `'0'`, so braces `${10}` are needed for **2+ digits**, and `$!` is the PID of the last background command (`&`).",
    revisionTip: "Review Module 5 (Erratum E-07) and Lecture 5, Slide 16."
  },
  {
    id: "M5-A-03",
    moduleId: 5,
    difficulty: "advanced",
    type: "mcq",
    concept: "shift and $@ behavior",
    lectureRef: "Lecture 5, Slide 17 & 35",
    prompt: "In `add_host()` (Lecture 5, Slide 35):\n```sh\nIP_ADDR=$1\nHOSTNAME=$2\nshift; shift\nALIASES=$@\n```\nIf called as `add_host 10.0.0.1 srv.ro srv s1`, what is `ALIASES`?",
    options: [
      "`10.0.0.1 srv.ro srv s1`",
      "`srv.ro srv s1`",
      "`srv s1`",
      "`s1`"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "Two `shift` calls remove `$1` and `$2` from the positional list.",
      "1": "Only one `shift` would leave `srv.ro srv s1`.",
      "3": "Three `shift` calls would leave `s1`."
    },
    explanation: "Each `shift` discards `$1` and shifts remaining positional arguments left by 1. After two `shift`s, `$1` is `srv` and `$2` is `s1`, so `$@` expands to `srv s1`.",
    revisionTip: "Review Module 5 (shift & Functions) and Lecture 5, Slide 35."
  },
  {
    id: "M5-A-04",
    moduleId: 5,
    difficulty: "advanced",
    type: "tf",
    concept: "C-style for loop portability",
    lectureRef: "Lecture 5, Slide 31",
    prompt: "True or False: The C-like loop syntax `for (( i=1; i<=10; i++ ))` is strictly POSIX-portable across `/bin/sh` implementations.",
    correctBool: false,
    explanation: "False. Lecture 5, Slide 31 explicitly warns in bold: 'a form found only in some shells, **not portable**.' Use `for var in ...` or a `while` loop for POSIX `/bin/sh` scripts.",
    revisionTip: "Review Module 5 (Loops & Portability) and Lecture 5, Slide 31."
  }
];
