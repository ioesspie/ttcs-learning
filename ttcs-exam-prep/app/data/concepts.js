window.TTCS_CONCEPTS = [
  // ======================== MODULE 1 ========================
  {
    id: "system-bus",
    term: "System Bus & Memory Contention",
    aliases: ["system bus", "common system bus", "memory contention"],
    moduleId: 1,
    lessonId: "M1-L1",
    shortSummary: "Shared electrical highway connecting CPU, RAM, and device controllers that causes concurrent competition for memory cycles.",
    intuition: "Think of a single-lane bridge into a warehouse (RAM): the CPU and every device controller (disk, USB, graphics) all have to drive across that same bridge to read or store goods, so a memory controller must arbitrate who gets the next cycle.",
    deepDive: "In modern computer organization (Course 1, Slide 5), the **CPU** and multiple **device controllers** (disk controller, USB controller, graphics adapter) all attach to one shared **system bus** that provides access to shared **main memory (RAM)**.\n\nBecause the CPU and I/O controllers execute concurrently, they compete for memory cycles—a phenomenon called **bus/memory contention**. To reduce bus traffic, modern CPUs include high-speed on-chip **caches**, while a memory controller arbitrates bus cycles so DMA transfers and CPU instruction/data fetches do not corrupt each other.",
    table: {
      headers: ["Bus Contender", "Why It Needs RAM Access", "Mitigation"],
      rows: [
        ["CPU cores", "Instruction fetch + data load/store", "L1/L2/L3 CPU caches keep hot data off the bus"],
        ["Disk / NVMe controller", "DMA block reads/writes", "Burst DMA transfers + bus arbitration"],
        ["Graphics / USB controllers", "Framebuffers & peripheral packets", "Dedicated DMA channels & memory controller scheduling"]
      ]
    },
    underTheHood: "[ CPU + Cache ]   [ Disk Ctrl ]   [ USB Ctrl ]   [ GPU ]\n       |                |              |           |\n=======+================+==============+===========+=== Common System Bus\n                             |\n                    [ Memory Controller ]\n                             |\n                      [ Main RAM ]",
    examTips: "Course 1 Slide 5 explicitly asks how concurrent execution affects memory: CPU and device controllers execute concurrently and **compete for memory cycles** on the common system bus.",
    relatedIds: ["dma", "interrupt", "memory-hierarchy"],
    externalLinks: [
      { label: "Silberschatz OS Concepts Ch. 1", url: "https://codex.cs.yale.edu/avi/os-book/" }
    ]
  },
  {
    id: "dma",
    term: "Direct Memory Access (DMA)",
    aliases: ["Direct Memory Access", "DMA"],
    caseSensitiveAliases: ["DMA"],
    moduleId: 1,
    lessonId: "M1-L1",
    shortSummary: "Hardware mechanism allowing a device controller to transfer blocks directly between device buffer and RAM without CPU intervention per byte.",
    intuition: "Instead of the chef (CPU) walking downstairs to carry one potato at a time (Programmed I/O), the chef tells a delivery crew (DMA controller) to haul the entire crate straight onto the kitchen counter (RAM) and ring a bell when done.",
    deepDive: "Under **Programmed I/O (PIO)**, the CPU must read each word/byte from a device controller register and write it into RAM itself, wasting millions of CPU cycles waiting on slow I/O hardware.\n\nWith **Direct Memory Access (DMA)**, the OS device driver programs the DMA controller with a **source/destination disk sector**, a **target physical RAM address**, and a **byte count**. The DMA engine then moves an entire block (e.g., 4 KiB or more) directly between the device's local buffer and RAM across the system bus while the CPU continues executing other threads. Only **one interrupt** is raised when the entire block transfer completes.",
    table: {
      headers: ["Property", "Programmed I/O (PIO)", "Direct Memory Access (DMA)"],
      rows: [
        ["Who copies bytes?", "CPU executes load/store per word", "DMA hardware controller copies entire block"],
        ["CPU availability during I/O", "Busy-waiting / stalled", "Free to run other processes"],
        ["Interrupt frequency", "High (or polling loop)", "Once per completed block transfer"]
      ]
    },
    examTips: "Always contrast **Programmed I/O** (CPU copies byte-by-byte) vs. **DMA** (controller transfers an entire block straight to/from RAM and fires a single interrupt on completion).",
    relatedIds: ["interrupt", "system-bus", "block-char-devices"],
    externalLinks: [
      { label: "OSDev Wiki — DMA", url: "https://wiki.osdev.org/DMA" }
    ]
  },
  {
    id: "interrupt",
    term: "Hardware & Software Interrupts",
    aliases: ["interrupts", "interrupt", "IRQ"],
    caseSensitiveAliases: ["IRQ"],
    moduleId: 1,
    lessonId: "M1-L1",
    shortSummary: "Asynchronous hardware or software signals that alert the CPU to pause its current instruction stream and run a kernel handler.",
    intuition: "An interrupt is like a doorbell: instead of staring out the window every second checking if a package arrived (polling), you read your book until the bell rings, handle the delivery, and resume right where you left off.",
    deepDive: "Modern operating systems are **interrupt-driven** (Lecture 2, Slide 6). When an external device finishes a DMA transfer, a key is pressed, or a hardware timer ticks, the device asserts an **interrupt request (IRQ)** line to the CPU.\n\nThe CPU finishes its current machine instruction, saves its program counter and registers, looks up the handler address in the **Interrupt Vector Table (IVT)** / **IDT**, and jumps into the OS **Interrupt Service Routine (ISR)**. Software can also trigger synchronous **traps/exceptions** (like system calls or division by zero) using special CPU instructions.",
    underTheHood: "1. Device asserts IRQ line -> 2. CPU saves PC + flags on kernel stack\n3. CPU indexes Interrupt Vector Table -> 4. Kernel ISR runs -> 5. iret restores previous thread",
    examTips: "Distinguish **hardware interrupts** (asynchronous, from devices/timers), **traps/syscalls** (synchronous software requests into the kernel), and **Unix signals** (software interrupts sent to user-space processes).",
    relatedIds: ["dma", "kernel", "unix-signals"],
    externalLinks: [
      { label: "OSTEP — Mechanisms & Interrupts", url: "https://www.ostep.org/" }
    ]
  },
  {
    id: "kernel",
    term: "OS Kernel",
    aliases: ["OS kernel", "kernel"],
    moduleId: 1,
    lessonId: "M1-L1",
    shortSummary: "The single core program that remains continuously resident in memory from boot until shutdown, managing hardware and processes.",
    intuition: "If an operating system is a city, the kernel is the 24/7 emergency dispatch & power grid control room—always running in privileged hardware mode while user apps come and go.",
    deepDive: "Course 1, Slide 9 gives the classic Silberschatz definition: *'The one program running at all times on the computer is the **kernel**.'* Everything else shipped with an OS—such as `/bin/bash`, `ls`, compilers, and GUI desktop environments—is a **system program**, **middleware**, or **user application** running in unprivileged user space.\n\nOnce loaded by the bootloader (e.g., `/boot/vmlinuz`), the Linux kernel initializes hardware, sets up process, memory, file, accounting, time, and protection subsystems, remains resident as an **interrupt-driven program**, and spawns PID 1 (`/sbin/init`).",
    examTips: "Classic T/F trap: shells (`bash`) and system utilities (`ls`, `mount`) are **system programs**, NOT part of the kernel. Also note Linux kernel modules built with `make modules_install` go to `/lib/modules/<ver>/`, not inside `vmlinuz`.",
    relatedIds: ["interrupt", "init-pid1", "grub"],
    externalLinks: [
      { label: "The Linux Kernel Documentation", url: "https://docs.kernel.org/" }
    ]
  },
  {
    id: "bios",
    term: "BIOS (Basic Input/Output System)",
    aliases: ["BIOS"],
    caseSensitiveAliases: ["BIOS"],
    moduleId: 1,
    lessonId: "M1-L2",
    shortSummary: "Legacy motherboard firmware stored in ROM/EEPROM that runs POST and loads the first 512-byte MBR sector from disk.",
    intuition: "BIOS is the tiny hardwired alarm clock burned onto the motherboard: when electricity hits the CPU, RAM is completely blank, so the CPU automatically jumps to BIOS in ROM to wake up the keyboard, screen, and boot disk.",
    deepDive: "At power-on reset, an x86 CPU sets its instruction pointer to a fixed hardware reset vector inside read-only memory (**ROM** or **EEPROM**). In traditional PCs, that firmware is **BIOS**.\n\nBecause BIOS runs in legacy 16-bit Real Mode and has minimal storage space, it performs **POST** (Power-On Self-Test), discovers a bootable drive, reads **only sector 0 (512 bytes — the MBR)** into RAM at address `0x7C00`, verifies the `0x55AA` boot signature, and jumps to the MBR's bootstrap code. BIOS has no understanding of filesystems (`ext4`, `ntfs`) and typically requires a **two-step boot** to load a full bootloader like GRUB.",
    examTips: "Remember: BIOS understands **raw sectors (MBR sector 0)**, not filesystems, which is why legacy booting needed a two-stage jump into GRUB.",
    relatedIds: ["uefi", "mbr", "grub"],
    externalLinks: [
      { label: "OSDev Wiki — BIOS", url: "https://wiki.osdev.org/BIOS" }
    ]
  },
  {
    id: "uefi",
    term: "UEFI (Unified Extensible Firmware Interface)",
    aliases: ["Unified Extensible Firmware Interface", "UEFI"],
    caseSensitiveAliases: ["UEFI"],
    moduleId: 1,
    lessonId: "M1-L2",
    shortSummary: "Modern 32/64-bit motherboard firmware replacing BIOS; understands GPT disks and loads .efi bootloaders directly from a FAT32 EFI System Partition.",
    intuition: "If BIOS is a tiny flip-phone alarm that can only dial one hardcoded extension (sector 0), UEFI is a full mini-OS inside motherboard flash that can read FAT32 folders directly and launch `.efi` bootloader apps.",
    deepDive: "**UEFI** replaces legacy 16-bit BIOS on modern computers. Unlike BIOS, UEFI operates in 32-bit or 64-bit protected/long mode with standardized drivers, networking support, **Secure Boot** signature verification, and native **GPT** partition table parsing.\n\nInstead of blindly executing 446 bytes of raw bootstrap code from sector 0, UEFI natively understands the **FAT32** filesystem. It mounts the disk's **EFI System Partition (ESP)** (typically mounted at `/boot/efi` in Linux) and directly executes a regular `.efi` binary such as `\\EFI\\ubuntu\\grubx64.efi`—eliminating the fragile sector-0 bootstrap squeeze.",
    table: {
      headers: ["Aspect", "Legacy BIOS", "Modern UEFI"],
      rows: [
        ["CPU execution mode", "16-bit Real Mode (1 MiB address limit)", "32-bit or 64-bit mode"],
        ["Partition table paired with", "MBR (`msdos`)", "GPT (GUID Partition Table)"],
        ["How bootloader starts", "Executes 446 B raw code in LBA 0 (MBR)", "Reads FAT32 ESP and launches `.efi` executable"],
        ["Security & boot speed", "No cryptographic boot verification", "Supports Secure Boot & faster parallel init"]
      ]
    },
    examTips: "Pair **BIOS + MBR** and **UEFI + GPT**. UEFI reads `.efi` files from a FAT32 **EFI System Partition (ESP)** rather than relying on MBR sector-0 code.",
    relatedIds: ["bios", "gpt", "mbr", "grub"],
    externalLinks: [
      { label: "UEFI Specification Overview", url: "https://uefi.org/specifications" }
    ]
  },
  {
    id: "mbr",
    term: "Master Boot Record (MBR)",
    aliases: ["Master Boot Record", "MBR", "msdos partition table"],
    caseSensitiveAliases: ["MBR"],
    moduleId: 1,
    lessonId: "M1-L2",
    shortSummary: "Sector 0 (512 bytes) of a traditional PC disk holding 446 B bootstrap code, a 64 B 4-entry partition table, and the 0x55AA signature.",
    intuition: "MBR is a cramped 512-byte postcard taped to the very front of the hard drive: 446 bytes for tiny boot instructions and just 64 bytes for 4 partition slots—which is why a 5th partition forces slot 4 to become an 'extended' folder.",
    deepDive: "On traditional PC disks (labeled `Partition Table: msdos` in `parted`), **sector 0 (LBA 0)**—the very first 512-byte block—is the **Master Boot Record (MBR)**. Every byte inside that single 512-byte sector is strictly budgeted:\n\n1. **Bytes 0–445 (446 bytes):** **Bootstrap code**—tiny machine instructions loaded by BIOS to locate the active partition (`boot` flag) and chain-load stage 2 of the bootloader.\n2. **Bytes 446–509 (64 bytes):** **Primary Partition Table**—exactly **4 entries × 16 bytes**. Each 16-byte record holds the bootable flag, 1-byte partition type ID, starting LBA, and sector count.\n3. **Bytes 510–511 (2 bytes):** **Boot Signature (`0x55AA`)** proving sector 0 is bootable.\n\n**Why `extended` and `logical` partitions exist (Lecture 2, Slide 4):** Because 64 bytes only fit **4 primary partitions**, creating 5 or more partitions requires sacrificing one primary slot (e.g., partition 4) as an **extended partition** container that links a chain of **logical partitions** (`sda5`, `sda6`, ...).\n\n**Key Limitations:** Partition addresses are **32-bit sector numbers** ($2^{32} \\times 512\\text{ B} = 2\\text{ TiB}$ max disk/partition size), there is **no backup copy** of the table, and **no CRC checksum** to detect corruption.",
    table: {
      headers: ["Byte Offset", "Size", "MBR Sector 0 Component", "Role"],
      rows: [
        ["0x000–0x1BD", "446 B", "Bootstrap Code", "Tiny machine code that locates active partition & starts bootloader"],
        ["0x1BE–0x1FD", "64 B", "Partition Table (4 × 16 B)", "Describes up to 4 primary partitions (or 3 primary + 1 extended)"],
        ["0x1FE–0x1FF", "2 B", "Boot Signature (`0x55AA`)", "Magic number checked by BIOS before executing sector 0"]
      ]
    },
    underTheHood: "Sector 0 (LBA 0, 512 bytes total):\n+----------------------------------+----+----+----+----+------+\n| Bootstrap Code (446 bytes)       | P1 | P2 | P3 | P4 | 55AA |\n+----------------------------------+----+----+----+----+------+\n                                                   |\n                                                   +--> Extended container -> [Logical 5] -> [Logical 6]",
    examTips: "Exam favorite from Lecture 2 Slide 4: when `parted` shows `Partition Table: msdos` with `extended` (slot 4) containing `logical` partitions 5 and 6, explain that MBR only fits **4 primary 16-byte entries** in sector 0.",
    relatedIds: ["gpt", "bios", "grub", "block-char-devices"],
    externalLinks: [
      { label: "OSDev Wiki — MBR (x86)", url: "https://wiki.osdev.org/MBR_(x86)" },
      { label: "GNU Parted Manual", url: "https://www.gnu.org/software/parted/manual/parted.html" }
    ]
  },
  {
    id: "gpt",
    term: "GUID Partition Table (GPT)",
    aliases: ["GUID Partition Table", "GPT"],
    caseSensitiveAliases: ["GPT"],
    moduleId: 1,
    lessonId: "M1-L2",
    shortSummary: "Modern UEFI partition layout using 64-bit LBA addressing (~9.4 ZB limit), 128+ flat partitions, unique GUIDs, CRC32 checksums, and a backup table.",
    intuition: "GPT upgrades from MBR's cramped 512-byte postcard to a 34-sector laminated binder with a spare copy at the back of the disk, checksums to catch typos, and 128 equal partition slots—no extended/logical hacks needed.",
    deepDive: "Modern UEFI systems replace MBR with **GPT (GUID Partition Table)**, eliminating every legacy bottleneck of sector 0:\n\n- **64-bit LBA Addressing:** Supports disks and partitions up to **$2^{64}$ sectors (~9.4 zettabytes)** instead of MBR's 32-bit **2 TiB** ceiling.\n- **128 Partitions Without Extended/Logical Hacks:** Reserves LBAs 2–33 for **128 partition entries** (128 bytes each) by default, all equal first-class partitions.\n- **Unique 128-bit GUIDs:** Every disk and every partition gets a globally unique identifier (used safely in `/etc/fstab` as `PARTUUID=...`), avoiding brittle 1-byte type codes.\n- **Redundancy & CRC32 Integrity:** Stores a **Primary GPT Header + Table** at the start of the disk (LBAs 1–33) AND a **Backup GPT Table + Header** at the very end of the disk, both protected by **CRC32 checksums**.\n- **Protective MBR (LBA 0):** GPT keeps a dummy MBR in sector 0 claiming the whole disk is one `0xEE` partition so legacy BIOS-era tools don't mistake a GPT disk for unpartitioned space.\n- **Clean Separation from Boot Code:** Bootloader code lives as `.efi` files inside a FAT32 **EFI System Partition (ESP)** rather than stuffed into sector 0.",
    table: {
      headers: ["Feature", "MBR (`msdos`)", "GPT (GUID Partition Table)"],
      rows: [
        ["Firmware pairing", "Legacy BIOS", "Modern UEFI"],
        ["Max disk / partition size", "2 TiB (32-bit LBA)", "~9.4 ZB (64-bit LBA)"],
        ["Partition slots", "4 primary max (slot 4 extended -> logical 5+)", "128 standard partitions (flat, no logical workaround)"],
        ["Bootloader location", "446 B raw code in Sector 0 + VBR", "FAT32 EFI System Partition (ESP) `.efi` files"],
        ["Error detection & backup", "None (single sector 0, no checksum)", "CRC32 checksums + Backup GPT at end of disk"],
        ["Compatibility guard", "Native", "Protective MBR at LBA 0 (`0xEE` type)"]
      ]
    },
    underTheHood: "GPT Disk Layout:\n[LBA 0: Protective MBR] [LBA 1: Primary GPT Header (CRC32)] [LBA 2..33: 128 Entries]\n  --> [ESP (FAT32 .efi)] [Linux / (ext4)] [Swap] ... [Backup 128 Entries] [Last LBA: Backup Header]",
    examTips: "Know the 5 concrete upgrades of GPT over MBR: (1) **>2 TiB** disks (64-bit LBA), (2) **128 flat partitions** (no extended/logical), (3) **CRC32 + backup header** at disk end, (4) **128-bit GUIDs**, (5) **Protective MBR** in LBA 0 + **ESP** for UEFI boot.",
    relatedIds: ["mbr", "uefi", "fstab-mount", "grub"],
    externalLinks: [
      { label: "ArchWiki — GUID Partition Table", url: "https://wiki.archlinux.org/title/Partitioning#GUID_Partition_Table" },
      { label: "OSDev Wiki — GPT", url: "https://wiki.osdev.org/GPT" }
    ]
  },
  {
    id: "grub",
    term: "GRUB (Grand Unified Bootloader)",
    aliases: ["GRUB2", "GRUB"],
    caseSensitiveAliases: ["GRUB"],
    moduleId: 1,
    lessonId: "M1-L2",
    shortSummary: "Filesystem-aware Linux bootloader that resolves paths like /boot/vmlinuz dynamically and offers multi-OS/kernel and single-user boot menus.",
    intuition: "Because the OS isn't running yet at boot time, there are no OS file drivers—GRUB solves this chicken-and-egg puzzle by packing miniature read-only `ext4`/`ntfs` drivers inside itself.",
    deepDive: "A bootloader's core job is loading the kernel (`/boot/vmlinuz`) and initial RAM disk (`initrd`/`initramfs`) into memory before any OS is running.\n\n**GRUB** solves the *chicken-and-egg filesystem problem* (Lecture 2, Slide 5) by embedding lightweight **read-only filesystem drivers** (`ext4`, `xfs`, `btrfs`, `fat32`, `ntfs`) directly into Stage 2 / core image. Because it understands directory paths, you can update your kernel without rewriting raw sector lists, pick among multiple disks or kernels at an interactive menu, or pass kernel parameters such as `single` / `1` for **single-user recovery mode**.",
    examTips: "Always contrast **GRUB** (embeds FS drivers, resolves `/boot/vmlinuz` by path) against **LILO** (hardcoded sector map that breaks if kernel blocks move).",
    relatedIds: ["lilo", "mbr", "gpt", "kernel"],
    externalLinks: [
      { label: "GNU GRUB Manual", url: "https://www.gnu.org/software/grub/manual/grub/grub.html" }
    ]
  },
  {
    id: "lilo",
    term: "LILO (Linux Loader — Sector Map)",
    aliases: ["LILO", "sector map"],
    caseSensitiveAliases: ["LILO"],
    moduleId: 1,
    lessonId: "M1-L2",
    shortSummary: "Legacy bootloader storing a hardcoded list of raw disk sector numbers for the kernel, breaking whenever kernel blocks move.",
    intuition: "LILO navigates like old paper directions ('turn at tree #4, stop at rock #19'): if anyone repaves the road or moves the kernel file during an upgrade or defrag, the hardcoded sector map crashes the boot.",
    deepDive: "**LILO** took the minimalist approach to booting without OS filesystem drivers (Lecture 2, Slide 5): at configuration time (`lilo`), it queried the live OS for the exact **list of physical disk sectors** occupied by `/boot/vmlinuz` and wrote that raw **sector map** into the boot block.\n\nAt boot time, LILO simply read those sector numbers straight into RAM. **Fatal flaw:** if you replaced the kernel, ran a filesystem defragmenter, or moved `/boot/vmlinuz` to different disk blocks without re-running `lilo`, the bootloader read stale garbage sectors and the system failed to boot.",
    examTips: "Classic exam question: *Why did GRUB replace LILO?* Because LILO relied on a fragile **hardcoded sector map** that breaks when kernel blocks move, whereas GRUB embeds **FS-aware drivers**.",
    relatedIds: ["grub", "mbr", "bios"],
    externalLinks: [
      { label: "LILO Wikipedia / Historical Reference", url: "https://en.wikipedia.org/wiki/LILO_(bootloader)" }
    ]
  },
  {
    id: "init-pid1",
    term: "Init Process (PID 1)",
    aliases: ["/sbin/init", "PID 1"],
    moduleId: 1,
    lessonId: "M1-L3",
    shortSummary: "The very first user-space process spawned by the kernel (/sbin/init), ancestor of all user processes and reaper of orphans.",
    intuition: "PID 1 is the founding parent in Unix's process family tree: the kernel spawns it once after hardware setup, and every daemon, terminal, and shell descends from it.",
    deepDive: "Once `/boot/vmlinuz` initializes hardware, memory, scheduling, and filesystems, the kernel executes `/sbin/init` as **PID 1** (in modern Linux, `/sbin/init` is usually a symlink to `/lib/systemd/systemd`).\n\nPID 1 has two special responsibilities: (1) reading boot targets/runlevels to mount filesystems, launch background **daemons**, and spawn `getty` login terminals; and (2) **adopting and reaping orphan processes** (if a parent dies before its child, PID 1 inherits the child and calls `wait()` so zombie entries do not leak). If PID 1 ever crashes, the Linux kernel immediately **panics**.",
    examTips: "Remember: PID 1 is `/sbin/init` (not `/bin/bash`, not `getty`, not the kernel itself—the kernel has no user-space PID or conceptually sits at PID 0 scheduler).",
    relatedIds: ["kernel", "runlevels", "systemd", "getty-login"],
    externalLinks: [
      { label: "systemd(1) Manual Page", url: "https://man7.org/linux/man-pages/man1/systemd.1.html" }
    ]
  },
  {
    id: "runlevels",
    term: "Traditional SysV Runlevels (0–6)",
    aliases: ["runlevels", "runlevel", "telinit"],
    moduleId: 1,
    lessonId: "M1-L3",
    shortSummary: "Seven numbered operating states (0=halt, 1=single-user, 2–5=multi-user variants, 6=reboot) defining which services run.",
    intuition: "Runlevels are like gears on a car: gear 0 turns the engine off, gear 1 is limp-home repair mode, gear 3 is full highway speed in text mode, gear 5 adds the dashboard GUI, and gear 6 restarts the engine.",
    deepDive: "Traditional System V `init` (Lecture 2 Slide 7 & Lecture 7) defines seven runlevels `0`–`6`, configured in `/etc/inittab` (`id:N:initdefault:`):\n\n- **0:** Halt / Power off\n- **1 (or `S`):** Single-user administrative recovery mode (root shell, minimal mounts, no network)\n- **2:** Multi-user mode without networking (varies slightly on Debian/Ubuntu)\n- **3:** Full multi-user with networking, **text CLI only** (`getty`)\n- **4:** Undefined / user-customizable\n- **5:** Multi-user with networking **and GUI display manager** (`xdm`/`gdm`/`lightdm`)\n- **6:** Reboot\n\nInspect the current and previous runlevels with `runlevel` or `who -r`, and switch immediately with `telinit <N>`. Modern `systemd` maps these to targets (`poweroff.target`, `rescue.target`, `multi-user.target`, `graphical.target`, `reboot.target`).",
    table: {
      headers: ["Runlevel", "Meaning", "systemd Target Equivalent"],
      rows: [
        ["0", "Power off / halt", "`poweroff.target`"],
        ["1 / S", "Single-user mode", "`rescue.target`"],
        ["3", "Multi-user + network (CLI)", "`multi-user.target`"],
        ["5", "Multi-user + network + GUI", "`graphical.target`"],
        ["6", "Reboot", "`reboot.target`"]
      ]
    },
    examTips: "Don't confuse `telinit 3` (stops the GUI display manager and switches to CLI runlevel 3) with `Ctrl-Alt-F1` (merely flips to virtual text console 1 while GUI stays alive on `F7`!).",
    relatedIds: ["init-pid1", "sysvinit", "systemd"],
    externalLinks: [
      { label: "runlevel(8) Manual Page", url: "https://man7.org/linux/man-pages/man8/runlevel.8.html" }
    ]
  },
  {
    id: "getty-login",
    term: "Text Login Flow (init → getty → login → shell)",
    aliases: ["getty", "/bin/login", "Ctrl-Alt-F1"],
    moduleId: 1,
    lessonId: "M1-L4",
    shortSummary: "The exact chain of programs authenticating a user on a text tty and respawning when the user logs out.",
    intuition: "It's a relay between bouncers: `init` posts a greeter (`getty`) at each door (`tty1`..`tty6`); when you type your name, `getty` hands you to the ID checker (`/bin/login`), who verifies your password hash and drops you into your shell—and `init` replaces the greeter as soon as you exit.",
    deepDive: "On a text console (Lecture 2, Slide 9), authentication follows a strict four-step chain:\n\n1. **`init` (PID 1)** spawns one `getty` (e.g., `agetty`) per virtual console (`/dev/tty1`..`/dev/tty6`).\n2. **`getty`** initializes terminal line settings, prints `/etc/issue` and `login:`, reads your username, and **`exec`s `/bin/login <username>`**.\n3. **`/bin/login`** prompts for your password, looks up your account metadata in `/etc/passwd` (world-readable) and verifies the salted password hash in `/etc/shadow` (root-only `0640`/`0600`).\n4. On success, `login` drops privileges via `setuid(uid)`/`setgid(gid)`, sets `USER`, `SHELL`, `HOME`, and **`exec`s your login shell** (from field 7 of `/etc/passwd`). When you later type `exit` (`Ctrl-D`), `init` detects the dead child (`SIGCHLD`) and **respawns a fresh `getty`**.",
    examTips: "Remember why `/etc/passwd` is `644` (programs need UID-to-username mapping) while `/etc/shadow` holds the encrypted password hashes and restricts read access to `root` (and group `shadow`).",
    relatedIds: ["init-pid1", "uid-gid", "setuid", "bash-startup"],
    externalLinks: [
      { label: "login(1) Manual Page", url: "https://man7.org/linux/man-pages/man1/login.1.html" }
    ]
  },

  // ======================== MODULE 2 ========================
  {
    id: "uid-gid",
    term: "UID, GID & Identity Databases (/etc/passwd, /etc/group)",
    aliases: ["/etc/passwd", "/etc/shadow", "/etc/group", "UID=0", "UID", "GID"],
    caseSensitiveAliases: ["UID", "GID"],
    moduleId: 2,
    lessonId: "M2-L1",
    shortSummary: "Numeric user and group identifiers enforced by the Linux kernel, mapped from human names via /etc/passwd and /etc/group.",
    intuition: "Inside the kernel, usernames don't exist—only numeric ID badges (`UID` and `GID`). `UID=0` is the master skeleton key (`root`) that bypasses file permission checks.",
    deepDive: "Every running process and every file inode stores numeric **UID** (User ID) and **GID** (Group ID) integers. User `root` always has **`UID=0`**.\n\n- **`/etc/passwd`:** 7 colon-separated fields: `name:x:UID:primary_GID:GECOS:home:login_shell`. Notice `x` indicates the actual password hash lives in `/etc/shadow`.\n- **`/etc/group`:** Lists groups (`group_name:x:GID:member1,member2`) defining **supplementary GIDs** beyond the user's primary GID.\n- **`/usr/bin/id` & `whoami`:** Inspect your current real/effective UID, primary GID, and all supplementary groups.",
    examTips: "Only `root` (`UID=0`) can write `/etc/passwd` and `/etc/shadow`. The kernel always checks numeric UIDs/GIDs, never string usernames.",
    relatedIds: ["setuid", "getty-login", "inode"],
    externalLinks: [
      { label: "passwd(5) Manual Page", url: "https://man7.org/linux/man-pages/man5/passwd.5.html" }
    ]
  },
  {
    id: "setuid",
    term: "Set-UID / Set-GID & Real vs. Effective IDs",
    aliases: ["Set-UID", "Set-GID", "set-UID", "set-GID", "effective UID", "saved set-UID", "SUID", "SGID"],
    caseSensitiveAliases: ["SUID", "SGID"],
    moduleId: 2,
    lessonId: "M2-L1",
    shortSummary: "Special permission bits (4000 / 2000) that temporarily grant a running process the executable owner's or group's privileges.",
    intuition: "Normally a visitor badge only opens visitor doors. Executing a Set-UID binary like `/usr/bin/passwd` is like stepping up to a locked teller window that temporarily uses the bank manager's (`root`'s) key strictly for changing your own password.",
    deepDive: "Every Unix process actually carries **three** user IDs (Lecture 3, Slide 13):\n1. **Real UID (RUID):** Who actually started the process.\n2. **Effective UID (EUID):** Which privileges the kernel checks right now for file access.\n3. **Saved Set-UID (SUID):** Remembers the privileged EUID so the program can drop privileges temporarily and reclaim them later.\n\nWhen the **Set-UID bit (`04000`, shown as `s` in owner execute slot `-rwsr-xr-x`)** is set on `/usr/bin/passwd` (owned by `root`), running it elevates **EUID to `0`** so it can update `/etc/shadow`, while **RUID remains your normal UID** so `passwd` knows *whose* password you're allowed to change. **Set-GID (`02000`)** on a directory causes newly created files inside to inherit the directory's group.",
    examTips: "In octal `chmod`: **SUID = 4**, **SGID = 2**, **Sticky bit (`1777` on `/tmp`) = 1**. Uppercase `S` or `T` means the underlying `x` execute bit is OFF!",
    relatedIds: ["uid-gid", "umask", "getty-login"],
    externalLinks: [
      { label: "credentials(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/credentials.7.html" }
    ]
  },
  {
    id: "inode",
    term: "Inode (Index Node)",
    aliases: ["inode", "inodes"],
    moduleId: 2,
    lessonId: "M2-L2",
    shortSummary: "On-disk metadata record storing a file's permissions, UID/GID, size, timestamps, link count, and data block pointers—but NOT its filename.",
    intuition: "An inode is a library book's catalog record (author, page count, shelf location, checkout rules) identified by a number, while directories are just sticky notes mapping human filenames to inode numbers.",
    deepDive: "In Unix filesystems (`ext3`, `ext4`), a file's **name does NOT live inside the file or its inode** (Erratum E-02!). Instead:\n\n- A **directory** is simply a table of `(filename, inode_number)` pairs.\n- The **inode** holds all metadata: file type, `rwx` + SUID/SGID/sticky bits, owner `UID`, group `GID`, byte size, timestamps (`atime`/`mtime`/`ctime`), **hard link count**, and pointers to the actual disk data blocks.\n\nYou can inspect inode numbers with `ls -i` and full metadata with `stat <file>`. A filesystem can even run out of free inodes (`df -i`) while still having gigabytes of free disk blocks if millions of tiny files exist!",
    examTips: "Erratum E-02 trap: **filenames are stored in directories, NOT in the inode**. That is why one inode can have multiple filenames (hard links)!",
    relatedIds: ["hard-link", "symlink", "unix-file-types", "vfs"],
    externalLinks: [
      { label: "inode(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/inode.7.html" }
    ]
  },
  {
    id: "unix-file-types",
    term: "The 7 Unix File Types",
    aliases: ["7 file types", "Unix file types", "7 Unix File Types", "magic bytes"],
    moduleId: 2,
    lessonId: "M2-L2",
    shortSummary: "The seven kernel file kinds shown by the first character of ls -l: regular (-), directory (d), char (c), block (b), FIFO (p), socket (s), symlink (l).",
    intuition: "'Everything is a file' in Unix means keyboards, disks, pipes, and network endpoints all wear the same `read`/`write` coat—the first character of `ls -l` tells you what kind of object is underneath.",
    deepDive: "Lecture 3, Slide 12 lists all **7 Unix file types** indicated by the first character of `ls -l`:\n\n- **`-` Regular file:** Unstructured byte stream (Linux assigns no mandatory extensions; `file(1)` inspects **magic bytes** inside the header to identify ELF/PNG/ASCII).\n- **`d` Directory:** Special file mapping names to inodes (only the **kernel** writes directory contents directly).\n- **`c` Character device:** Unbuffered byte-by-byte I/O (e.g., `/dev/tty`, `/dev/null`, `/dev/zero`).\n- **`b` Block device:** Fixed-size buffered blocks, random access (e.g., `/dev/sda`, `/dev/loop0`).\n- **`p` Named pipe (FIFO):** Unidirectional IPC queue in the filesystem (`mkfifo`).\n- **`s` Socket:** Bidirectional IPC/network endpoint (`AF_UNIX` local socket).\n- **`l` Symbolic link:** Pointer storing a pathname string to another file.",
    examTips: "Don't confuse `d` (directory), `p` (pipe/FIFO), and `s` (socket) in `ls -l`. And remember `file(1)` inspects **magic bytes**, not filename extensions.",
    relatedIds: ["inode", "block-char-devices", "named-pipe", "symlink"],
    externalLinks: [
      { label: "file(1) Manual Page", url: "https://man7.org/linux/man-pages/man1/file.1.html" }
    ]
  },
  {
    id: "umask",
    term: "chmod & Bitwise umask Formula",
    aliases: ["umask", "chmod", "sticky bit"],
    moduleId: 2,
    lessonId: "M2-L3",
    shortSummary: "Creation bitmask applied via bitwise AND-NOT: new files get (0666 & ~umask) and new directories get (0777 & ~umask).",
    intuition: "`umask` is a stencil placed over newly created permissions: any bit turned ON in `umask` blocks that permission bit from being granted—never using arithmetic subtraction.",
    deepDive: "When a program creates a regular file, it normally requests mode `0666` (`rw-rw-rw-`); when creating a directory (`mkdir`), it requests `0777` (`rwxrwxrwx`). The kernel immediately strips masked bits using **bitwise AND with bitwise NOT (`~`)**:\n\n- **New file:** `0666 & (~umask)`\n- **New directory:** `0777 & (~umask)`\n\n**Why subtraction fails (classic exam trap!):** Suppose `umask = 037` (`000 011 111`). Naive subtraction `666 - 037 = 629` (invalid octal!) or `0666 - 0037 = 0627` is **WRONG**. Bitwise `0666 & ~037 = (110 110 110) & (111 100 000) = 110 100 000 = 0640` (`rw-r-----`). Meanwhile, `0777 & ~037 = 0740` (`rwxr-----`).",
    examTips: "Always convert `0666`, `0777`, and `umask` into 9-bit binary triples before masking with `& ~umask`. Never subtract octal digits!",
    relatedIds: ["setuid", "uid-gid", "hard-link"],
    externalLinks: [
      { label: "umask(2) Linux Manual", url: "https://man7.org/linux/man-pages/man2/umask.2.html" }
    ]
  },
  {
    id: "hard-link",
    term: "Hard Links & File Deletion Semantics",
    aliases: ["hard link", "hard links"],
    moduleId: 2,
    lessonId: "M2-L4",
    shortSummary: "An extra directory entry pointing directly to the exact same inode number; data is only freed when link_count reaches 0 and no process holds the file open.",
    intuition: "A hard link is like giving one person two valid mailing addresses to the exact same house: demolishing one mailbox (`rm`) doesn't touch the house as long as the other address still points there.",
    deepDive: "Running `ln target linkname` creates a second directory entry referencing the **exact same inode number** (`ls -i` shows identical numbers, and `ls -l` shows the link count increment from `1` to `2`).\n\n- Both names are completely equal peers; neither is the 'original'.\n- Deleting one with `rm` only unlinks that directory entry and decrements `link_count`. File data blocks are freed **only when BOTH `link_count == 0` AND zero running processes still hold an open file descriptor** to that inode!\n- **Two strict limits:** (1) Hard links **cannot cross filesystem boundaries** (inode numbers are only unique per filesystem); (2) non-root users cannot hard-link directories (prevents reference-count loops).\n- **Permission trap for `rm`:** Deleting a file requires `w` + `x` permissions on the **parent directory**, NOT write permission on the file itself!",
    examTips: "Know both hard-link restrictions (same filesystem only, no user directory hard links) AND that `rm` modifies the **parent directory** (requires `wx` on parent).",
    relatedIds: ["symlink", "inode", "umask", "vfs"],
    externalLinks: [
      { label: "ln(1) Manual Page", url: "https://man7.org/linux/man-pages/man1/ln.1.html" }
    ]
  },
  {
    id: "symlink",
    term: "Symbolic Links (Symlinks / Soft Links)",
    aliases: ["symbolic link", "symbolic links", "symlink", "symlinks", "lstat"],
    moduleId: 2,
    lessonId: "M2-L4",
    shortSummary: "Special file (type l) containing a text path string to a target; can cross filesystems and link directories, but turns dangling if target vanishes.",
    intuition: "A symlink is a desktop shortcut holding a sticky-note path like `../shared/config`: it can point across drives or to folders, but if you delete the target file, the shortcut points nowhere (`dangling`).",
    deepDive: "Created with `ln -s target linkname`, a **symbolic link** gets its **own distinct inode** (file type `l` in `ls -l`) whose payload is literally the target pathname string.\n\n- **Advantages over hard links:** Can cross different filesystems/mounts and can safely point to directories.\n- **Dangling symlinks:** If you delete or move `target`, the symlink remains behind as a broken/dangling pointer (`ENOENT` on `cat`).\n- **Dereferencing rules:** Tools like `cat`, `open()`, and `stat()` follow the symlink to its target; tools like `rm`, `ls -l`, and `lstat()` operate on the **symlink object itself** (`rm mylink` removes only the link, leaving the target untouched!).",
    examTips: "Test yourself: what happens on `rm sym`? It removes the symlink, NOT the target. What about `cat sym` after `rm target`? Fails with 'No such file or directory' (dangling link).",
    relatedIds: ["hard-link", "inode", "unix-file-types"],
    externalLinks: [
      { label: "symlink(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/symlink.7.html" }
    ]
  },
  {
    id: "file-descriptors",
    term: "File Descriptors (0, 1, 2) & I/O Redirection",
    aliases: ["file descriptor", "file descriptors", "2>&1", "here-doc", "stdin", "stdout", "stderr"],
    moduleId: 2,
    lessonId: "M2-L4",
    shortSummary: "Small integer table indices (0=stdin, 1=stdout, 2=stderr) per process that the shell rewires left-to-right before executing a command.",
    intuition: "Every Unix process starts with 3 numbered garden hoses plugged into your terminal: hose `0` feeds input in (`stdin`), hose `1` sprays normal output (`stdout`), and hose `2` sprays errors (`stderr`). Redirection swaps where those hoses plug in.",
    deepDive: "Every process inherits a per-process **File Descriptor (FD) table**:\n- **`0` (`stdin`):** Standard input (keyboard/tty by default, inspect via `/usr/bin/tty`)\n- **`1` (`stdout`):** Standard output\n- **`2` (`stderr`):** Standard error (unbuffered diagnostic stream)\n\nShell operators rewire FDs **strictly left-to-right** before `exec`:\n- `< file`: points FD 0 to `file`\n- `<< EOF` (**here-document**): feeds inline lines up to `EOF` into FD 0\n- `> file` / `>> file`: points FD 1 to `file` (truncate vs. append)\n- `2> err.log`: points FD 2 to `err.log`\n- **`> out.txt 2>&1`** vs **`2>&1 > out.txt`:** In `> out.txt 2>&1`, FD 1 first points to `out.txt`, then FD 2 duplicates FD 1 -> BOTH go to `out.txt`. Reversing them (`2>&1 > out.txt`) copies FD 1 (still the terminal!) into FD 2 *before* FD 1 moves to `out.txt`!",
    examTips: "Redirection order is evaluated **left-to-right**! Always double-check `> file 2>&1` vs `2>&1 > file` on exam command traces.",
    relatedIds: ["pipeline", "unix-file-types", "daemon"],
    externalLinks: [
      { label: "Bash Manual — Redirections", url: "https://www.gnu.org/software/bash/manual/html_node/Redirections.html" }
    ]
  },

  // ======================== MODULE 3 ========================
  {
    id: "env-vars",
    term: "Local vs. Environment Variables (export & envp)",
    aliases: ["environment variables", "environment variable", "LD_LIBRARY_PATH", "export"],
    moduleId: 3,
    lessonId: "M3-L1",
    shortSummary: "Local shell variables stay inside the current shell, whereas exported variables are copied into child processes' envp[] arrays.",
    intuition: "A local variable (`x=5`) is a sticky note on your own desk; `export x` photocopies that sticky note into the backpack of every child process you launch.",
    deepDive: "In Bash/POSIX `sh`, `VAR=value` (with **no spaces around `=`**) creates a **local shell variable** visible only inside that shell instance.\n\nRunning `export VAR` promotes `VAR` to the **environment**, meaning `fork()`/`exec()` copies it into every child process's `char *envp[]` array (observable via `/usr/bin/env` or `printenv`). Changes made inside a child process never flow backward to the parent!\n\nKey TTCS environment variables (Lecture 3, Slide 5):\n- `PATH`: Executable search directories\n- `CPATH`: C/C++ header search path (`-I`)\n- `LIBRARY_PATH`: Link-time static/shared library path (`-L`)\n- `LD_LIBRARY_PATH`: Run-time dynamic loader (`ld.so`) search path",
    examTips: "Know the difference between `LIBRARY_PATH` (used by `gcc`/`ld` at **compile/link time**) and `LD_LIBRARY_PATH` (used by `ld.so` at **run time**).",
    relatedIds: ["bash-startup", "compile-link", "c-memory-map"],
    externalLinks: [
      { label: "environ(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/environ.7.html" }
    ]
  },
  {
    id: "bash-startup",
    term: "Bash Startup & Logout Files (source / .)",
    aliases: ["startup files", "~/.bashrc", "~/.bash_profile", "/etc/profile", "~/.bash_logout"],
    moduleId: 3,
    lessonId: "M3-L1",
    shortSummary: "Different rc/profile scripts run for login vs. interactive non-login shells; source (.) runs a script in the current shell without spawning a child.",
    intuition: "Logging into Linux runs the full morning checklist (`/etc/profile` + `~/.bash_profile`), whereas opening an extra terminal tab runs only `~/.bashrc`. Using `source` applies edits right now in your current room instead of in a throwaway subshell.",
    deepDive: "Bash reads different initialization files depending on how it starts (Lecture 3, Slide 6):\n\n- **Login shell** (SSH / tty login): reads `/etc/profile`, then the *first* found of `~/.bash_profile`, `~/.bash_login`, or `~/.profile`. On exit, runs `~/.bash_logout`.\n- **Interactive non-login shell** (new terminal tab): reads `~/.bashrc` (which is why `~/.bash_profile` usually sources `~/.bashrc`).\n\n**Why `source file` (or `. file`) matters:** Running `./env.sh` launches a child subshell whose variable assignments vanish when the script finishes. `source env.sh` executes the commands inside the **current shell**, preserving `export`s, `cd`, and aliases.",
    examTips: "Remember: `~/.bash_profile` runs for **login** shells, `~/.bashrc` runs for **interactive non-login** shells, and `source`/`.` mutates the **current** shell environment.",
    relatedIds: ["env-vars", "getty-login", "shell-functions"],
    externalLinks: [
      { label: "Bash Startup Files", url: "https://www.gnu.org/software/bash/manual/html_node/Bash-Startup-Files.html" }
    ]
  },
  {
    id: "pipeline",
    term: "Pipelines (|, |&) & Short-Circuit Lists (&&, ||)",
    aliases: ["pipelines", "short-circuit", "|&", "$?"],
    moduleId: 3,
    lessonId: "M3-L2",
    shortSummary: "Pipelines stream stdout concurrently between processes via kernel buffers, while && and || conditionally chain commands using exit code $?. ",
    intuition: "A pipeline (`cmd1 | cmd2`) is a bucket brigade running at the exact same time; `cmd1 && cmd2` is an 'only if step 1 succeeded (`$? == 0`)' gatekeeper.",
    deepDive: "Shell composition operators behave very differently:\n\n- **`cmd1 | cmd2`:** Connects `cmd1`'s `stdout` (FD 1) to `cmd2`'s `stdin` (FD 0) through an anonymous kernel pipe. Both commands run **concurrently in separate subshells**! (Exam trap: setting a variable inside a `| while read` subshell does NOT change the parent shell's variable!)\n- **`cmd1 |& cmd2`:** Bash shorthand for `cmd1 2>&1 | cmd2` (pipes both `stdout` and `stderr`).\n- **Exit status `$?`:** In Unix, **`0` means success (true)**, and **non-zero (`1..255`) means failure (false)**.\n- **`a ; b`:** Run `a`, wait, then unconditionally run `b`.\n- **`a && b`:** Run `b` *only if* `a` returned `0`.\n- **`a || b`:** Run `b` *only if* `a` returned non-zero.",
    examTips: "In Unix shell, `0` = true/success! And remember commands in a pipeline execute in **subshells**, so variable edits inside a pipeline stage don't survive in the parent shell.",
    relatedIds: ["file-descriptors", "named-pipe", "shell-test"],
    externalLinks: [
      { label: "Bash Manual — Pipelines & Lists", url: "https://www.gnu.org/software/bash/manual/html_node/Lists.html" }
    ]
  },
  {
    id: "job-control",
    term: "Job Control, Internal Commands & exec",
    aliases: ["job control", "SIGTSTP", "exec", "fg", "bg"],
    moduleId: 3,
    lessonId: "M3-L2",
    shortSummary: "Managing foreground/background shell jobs (&, Ctrl-Z, jobs, fg, bg, kill %n) and why cd/exec must be shell builtins.",
    intuition: "`Ctrl-Z` freezes a job in place (`SIGTSTP`) so you can inspect other things or resume it in the background (`bg %1`), while `exec` replaces the shell process itself without forking.",
    deepDive: "A shell tracks child process groups called **jobs** (Lecture 3, Slide 9):\n- `cmd &`: starts `cmd` asynchronously in the background.\n- `Ctrl-Z`: sends `SIGTSTP` (stop/suspend, job state becomes *Stopped*).\n- `jobs`: lists active/stopped jobs (`%1`, `%2`, ...).\n- `bg %1` / `fg %1`: resumes a stopped job in background or foreground (sends `SIGCONT`).\n- `kill %1`: terminates job 1.\n\n**Internal vs. External commands:** Builtins like `cd`, `alias`, `fg`, `bg`, `exit`, and `exec` run inside the shell process itself because a forked child could never change the parent shell's current directory (`cd`). `exec cmd` **replaces** the shell's process image with `cmd` (same PID, no return unless `exec` fails).",
    examTips: "Contrast `Ctrl-C` (`SIGINT`, terminates by default) vs. `Ctrl-Z` (`SIGTSTP`, suspends so it can be resumed with `fg`/`bg`).",
    relatedIds: ["unix-signals", "process", "pipeline"],
    externalLinks: [
      { label: "Bash Manual — Job Control", url: "https://www.gnu.org/software/bash/manual/html_node/Job-Control.html" }
    ]
  },
  {
    id: "glob-vs-regex",
    term: "Shell Globbing vs. Regular Expressions (BRE/ERE)",
    aliases: ["globbing", "glob", "BRE", "ERE", "Regular Expressions", "Regular Expression"],
    caseSensitiveAliases: ["BRE", "ERE"],
    moduleId: 3,
    lessonId: "M3-L3",
    shortSummary: "Pathname globs (* = any chars, ? = 1 char) are expanded by the shell for filenames, whereas Regex (* = 0+ of preceding atom) matches text patterns inside grep/sed/awk.",
    intuition: "The #1 student trap: in a filename glob (`ls *.txt`), `*` is a wildcard by itself; in a Regular Expression (`grep 'a*'`), `*` is a multiplier glued to the character before it (`.*` is needed for 'any characters').",
    deepDive: "Lecture 4 Slide 4 mixes wildcard examples in a way that creates **Erratum E-05**: never confuse **shell globbing** with **Regular Expressions**!\n\n- **Shell Globs (expanded by Bash on filenames before a command runs):**\n  - `*` = zero or more of *any* character\n  - `?` = exactly **one** character\n  - `[abc]` / `[!0-9]` = single-character set / negated set\n- **Regular Expressions (interpreted by `grep`, `sed`, `awk`):**\n  - `.` = any single character\n  - `*` = zero or more of the **preceding atom** (`a*` matches `\"\"`, `\"a\"`, `\"aaa\"`)\n  - `^` / `$` = start / end of line\n  - **BRE (`grep`, `sed`)** requires escaping `\\+`, `\\?`, `\\( \\)`, `\\{n,m\\}`, whereas **ERE (`grep -E`, `awk`)** uses unescaped `+`, `?`, `( )`, `|`.",
    table: {
      headers: ["Meaning", "Shell Glob (`ls`)", "BRE (`grep`, `sed`)", "ERE (`grep -E`, `awk`)"],
      rows: [
        ["Any single char", "`?`", "`.`", "`.`"],
        ["Zero or more of ANY char", "`*`", "`.*`", "`.*`"],
        ["One or more of previous atom", "*(none)*", "`\\+`", "`+`"],
        ["Grouping / capture", "*(none)*", "`\\( ... \\)`", "`( ... )`"]
      ]
    },
    examTips: "Always quote regex patterns in shell commands (`grep '^a.*' file.txt`) so the shell doesn't try to glob-expand `*` or `?` against files in the current directory!",
    relatedIds: ["grep-find", "sed-bre", "regex-capture"],
    externalLinks: [
      { label: "regex(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/regex.7.html" }
    ]
  },
  {
    id: "grep-find",
    term: "Searching with grep & find",
    aliases: ["grep", "find -exec", "-maxdepth", "grep -R"],
    moduleId: 3,
    lessonId: "M3-L4",
    shortSummary: "grep searches inside file contents by regex, whereas find walks directory trees matching metadata (name, type, depth) and runs -exec actions.",
    intuition: "`find` is a librarian walking every aisle looking at book covers and shelf depth; `grep` opens the pages of books to search inside the text.",
    deepDive: "Know these two essential Unix search tools and their exam-favorite flags (Lecture 4, Slides 5–6):\n\n- **`grep [flags] PATTERN [files...]`:**\n  - `-i`: case-insensitive\n  - `-n`: print line numbers\n  - `-w`: whole-word match only\n  - `-v`: invert match (print lines that do NOT match)\n  - `-r` vs `-R`: recursive directory search (`-R` follows all symlinks; `-r` skips symlinks not given on the CLI)\n- **`find PATH [tests] [actions]`:**\n  - `-name` / `-iname` (case-insensitive) — takes a **shell glob**, so quote it (`-name '*.c'`)\n  - `-type f|d|l`: match regular files, directories, or symlinks\n  - `-maxdepth N`: limit recursion depth (must precede tests for warning-free execution)\n  - `-exec cmd {} \\;`: runs `cmd` on each matched path (`{}` = current path, `\\;` escapes `;` from the shell).",
    examTips: "In `find . -name '*.log' -exec rm {} \\;`, remember to quote `'*.log'` (prevent shell globbing) and escape `\\;` (prevent shell from ending the `find` command early).",
    relatedIds: ["glob-vs-regex", "symlink", "text-filters"],
    externalLinks: [
      { label: "find(1) Linux Manual", url: "https://man7.org/linux/man-pages/man1/find.1.html" }
    ]
  },

  // ======================== MODULE 4 ========================
  {
    id: "process",
    term: "Process Abstraction & PID",
    aliases: ["processes", "process", "PID", "zombie", "orphan"],
    caseSensitiveAliases: ["PID"],
    moduleId: 4,
    lessonId: "M4-L1",
    shortSummary: "An active instance of a program in execution—combining code, memory regions, CPU registers, open file descriptors, and a unique PID.",
    intuition: "A program on disk (`/bin/ls`) is a recipe in a cookbook; a process is a chef actively cooking that recipe with their own counter space, timers, and PID badge.",
    deepDive: "Lecture 4, Slide 7 defines a **process** as a *program in execution*—unlike a passive executable file on disk, a process is dynamic and contains: (1) program code (`text`), (2) current execution state (Program Counter & CPU registers), (3) stack, (4) initialized/uninitialized data, (5) heap, and (6) kernel resources (PID, UID/GID, open FDs).\n\nNew processes are created via `fork()` (clone parent) + `execve()` (load new program) and cleaned up when the parent calls `wait()`. If a child exits before the parent calls `wait()`, it briefly remains a **zombie (`Z`)** holding its exit status; if the parent exits first, the child becomes an **orphan** adopted by `PID 1`.",
    examTips: "Be ready to explain the difference between a **program** (passive file on disk) and a **process** (active execution state + PID + memory space), and inspect running processes with `ps` / `ps aux`.",
    relatedIds: ["c-memory-map", "elf-segments", "init-pid1", "unix-signals"],
    externalLinks: [
      { label: "OSTEP — The Abstraction: The Process", url: "https://www.ostep.org/" }
    ]
  },
  {
    id: "c-memory-map",
    term: "C Process 6-Region Memory Layout",
    aliases: ["memory layout", "stack", "heap", "initialized data", "uninitialized data"],
    moduleId: 4,
    lessonId: "M4-L1",
    shortSummary: "Virtual address space of a C process from low to high addresses: text, initialized data, BSS, heap (grows up), stack (grows down), and argc/argv/envp.",
    intuition: "Picture a skyscraper: fixed code sits in the basement (`text`), global variables on floors 1–2 (`data`/`BSS`), the `heap` builds upward from floor 3, and the `stack` hangs down from the penthouse (`argc`/`argv`/`envp` on the roof) so the two grow toward the empty middle.",
    deepDive: "From lowest to highest virtual memory addresses (Lecture 4, Slide 8):\n1. **`text` (+ `.rodata`):** Executable machine code and string literals; read-only & shareable.\n2. **`Initialized Data (.data)`:** Global/static variables with explicit initial values (e.g., `int g = 5;`).\n3. **`Uninitialized Data (.bss)`:** Global/static variables with no explicit initializer (e.g., `int arr[10000];`). Takes **0 bytes on disk**; zero-filled by kernel at load time.\n4. **`Heap`:** Dynamic memory (`malloc`/`calloc`/`free`), growing **upward** via `brk`/`sbrk`/`mmap`.\n5. **`Stack`:** Function call frames (return address, parameters, local variables), growing **downward**.\n6. **High-address args/env:** `argc`, `argv[]`, and `envp[]`.\n\n**Classic pointer nuance:** If a function writes `int *p = malloc(64);`, the pointer variable **`p`** lives on the **Stack**, while the 64-byte allocated block `*p` lives on the **Heap**!",
    examTips: "Top exam question: *Where does `p` live vs. `*p` for `int *p = malloc(64)` inside a function?* `p` is a local variable on the **stack**; the 64 bytes live on the **heap**.",
    relatedIds: ["elf-segments", "process", "env-vars"],
    externalLinks: [
      { label: "GeeksforGeeks — Memory Layout of C Programs", url: "https://www.geeksforgeeks.org/memory-layout-of-c-program/" }
    ]
  },
  {
    id: "elf-segments",
    term: "ELF Binary Sections (.text, .data, .bss)",
    aliases: [".bss", ".data", ".text", "BSS", "ELF"],
    caseSensitiveAliases: ["BSS", "ELF"],
    moduleId: 4,
    lessonId: "M4-L1",
    shortSummary: "Compiled Linux executable format storing code (.text) and initialized globals (.data) on disk, while recording only the size of .bss.",
    intuition: "Why store ten million zeroes on disk for `int buf[2500000];`? `.bss` just writes a tiny note saying 'reserve 10 MB of zeroes when loaded into RAM', saving megabytes of disk space.",
    deepDive: "On Linux, compiled programs and shared libraries use the **ELF (Executable and Linkable Format)** standard, inspected with `nm`, `objdump`, or `size`.\n\n- **`.text`:** Machine instructions (marked read + execute).\n- **`.data`:** Initialized globals/statics stored verbatim inside the ELF file.\n- **`.bss` (Block Started by Symbol):** Uninitialized (implicitly zeroed) globals/statics. Only the **total byte size** is stored in the ELF header—it consumes **zero bytes on disk**, and the OS kernel zero-initializes the virtual pages before user code executes (preventing information leaks between processes).",
    examTips: "If a global array `int big[1000000];` has no initializer, adding it barely changes the executable's disk size (`ls -l`) because it goes into **`.bss`**!",
    relatedIds: ["c-memory-map", "compile-link", "static-vs-dynamic"],
    externalLinks: [
      { label: "elf(5) Linux Manual", url: "https://man7.org/linux/man-pages/man5/elf.5.html" }
    ]
  },
  {
    id: "ipc-models",
    term: "IPC Models: Shared Memory vs. Message Passing",
    aliases: ["IPC", "shared memory", "message passing", "rendez-vous", "mailbox"],
    caseSensitiveAliases: ["IPC"],
    moduleId: 4,
    lessonId: "M4-L2",
    shortSummary: "Two fundamental ways cooperating processes communicate: shared RAM regions (fast, needs user sync) vs. kernel-mediated send/receive messages (including rendez-vous).",
    intuition: "**Shared memory** is two coworkers writing on the same whiteboard (super fast, no courier, but you need locks so they don't overwrite each other); **message passing** is mailing letters through the post office (the kernel handles copying and synchronization).",
    deepDive: "Cooperating processes communicate for information sharing, computation speedup, modularity, and convenience (Lecture 4, Slides 9–12):\n\n1. **Shared Memory:** Kernel maps one physical RAM region into two processes' virtual address spaces. After setup, communication runs at memory speed with **zero kernel syscalls per read/write**, but processes must synchronize manually.\n2. **Message Passing (`send`/`receive`):** Kernel buffers and copies messages.\n   - **Direct naming:** `send(P, msg)` / `receive(Q, msg)` names the exact peer process.\n   - **Indirect naming (Mailboxes / Ports):** `send(A, msg)` / `receive(A, msg)` uses a shared mailbox object.\n   - **Synchronization:** Blocking = **synchronous**; Non-blocking = **asynchronous**. When **BOTH `send()` and `receive()` are blocking**, the pair performs a **rendez-vous** (neither continues until the message handoff completes).",
    examTips: "Remember the exact definition of **rendez-vous**: **both `send` and `receive` are blocking (synchronous)**.",
    relatedIds: ["named-pipe", "process", "sockets"],
    externalLinks: [
      { label: "Silberschatz OS Concepts — IPC", url: "https://codex.cs.yale.edu/avi/os-book/" }
    ]
  },
  {
    id: "named-pipe",
    term: "Anonymous Pipes (|) vs. Named Pipes (FIFOs)",
    aliases: ["named pipe", "named pipes", "FIFO", "mkfifo", "mknod", "SIGPIPE"],
    caseSensitiveAliases: ["FIFO", "SIGPIPE"],
    moduleId: 4,
    lessonId: "M4-L3",
    shortSummary: "Unidirectional kernel byte queues: anonymous pipes connect parent/child processes via |, while named pipes (FIFOs) appear in the filesystem for unrelated processes.",
    intuition: "An anonymous pipe (`|`) is a private intercom only relatives born from the same shell can share; a FIFO (`mkfifo`) is a public drop-tube with a filesystem path so any two unrelated programs can pass bytes.",
    deepDive: "Lecture 4, Slides 13–14 contrast Unix's two pipe forms:\n\n- **Anonymous Pipe (`pipe()`, shell `|`):** Exists purely in kernel RAM with no directory entry. Only related processes (sharing inherited FDs across `fork()`) can use it.\n- **Named Pipe / FIFO (`mkfifo myfifo` or `mknod myfifo p`):** Creates a special file of type `p` in the filesystem so **unrelated** processes can open it by path. Data still flows purely in kernel RAM (0 data bytes touch disk!).\n\n**Blocking & Signal Rules (Erratum E-04):**\n- Opening a FIFO for read-only blocks until another process opens it for write (and vice versa).\n- Reading an empty pipe blocks until data arrives or all write-ends close (**EOF**).\n- Writing to a full pipe blocks; writing when **all read-ends are closed** raises **`SIGPIPE`**.\n- Standard pipes/FIFOs are **unidirectional** (Erratum E-04: use two FIFOs or a socket for duplex dialogue).",
    examTips: "Erratum E-04: standard FIFOs are **half-duplex/unidirectional** in practice, and `open()` on one end blocks until the opposite end opens too!",
    relatedIds: ["ipc-models", "pipeline", "unix-file-types", "unix-signals"],
    externalLinks: [
      { label: "fifo(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/fifo.7.html" }
    ]
  },
  {
    id: "unix-signals",
    term: "Unix Signals & Signal Dispositions",
    aliases: ["signals", "signal", "SIGKILL", "SIGSTOP", "SIGTERM", "SIGINT", "SIGSEGV", "SIGCHLD"],
    caseSensitiveAliases: ["SIGKILL", "SIGSTOP", "SIGTERM", "SIGINT", "SIGSEGV", "SIGCHLD"],
    moduleId: 4,
    lessonId: "M4-L4",
    shortSummary: "Asynchronous software notifications sent to processes by kernel or kill(1); can be caught, ignored, or default-handled—except uncatchable SIGKILL (9) and SIGSTOP (19/20).",
    intuition: "A signal is a tap on a process's shoulder from the kernel: most taps let the process politely save its work and respond (`SIGTERM`), except `SIGKILL` (`-9`), where the kernel immediately pulls the plug without asking.",
    deepDive: "Signals are the software equivalent of hardware interrupts (Lecture 4, Slides 15–18). They arrive from: `kill(pid, sig)` / `kill` CLI, keyboard shortcuts (`Ctrl-C` -> `SIGINT`, `Ctrl-Z` -> `SIGTSTP`), or kernel faults (`SIGSEGV` bad memory, `SIGFPE` div-by-zero, `SIGCHLD` child exited).\n\nA process chooses one of **3 dispositions**: (1) Default action (usually terminate or core dump), (2) Ignore (`SIG_IGN`), or (3) Catch with a custom signal handler function.\n\n**Two Uncatchable / Unignorable Signals:** **`SIGKILL` (`-9`)** and **`SIGSTOP`** can *never* be caught, blocked, or ignored.\n**Default `kill <pid>`:** Sends **`SIGTERM` (`-15`)**, NOT `SIGKILL` (`-9`)! List signals with `kill -l`.",
    table: {
      headers: ["Signal", "Number", "Trigger / Meaning", "Catchable?"],
      rows: [
        ["`SIGINT`", "2", "`Ctrl-C` interrupt from terminal", "Yes"],
        ["`SIGKILL`", "9", "Immediate forced termination", "**NO** (uncatchable)"],
        ["`SIGSEGV`", "11", "Invalid memory access (segfault)", "Yes (usually crashes)"],
        ["`SIGTERM`", "15", "Polite termination (default of `kill`)", "Yes"],
        ["`SIGTSTP`", "20 (x86)", "`Ctrl-Z` terminal suspend", "Yes (unlike `SIGSTOP`)"]
      ]
    },
    examTips: "Never confuse `SIGTSTP` (`Ctrl-Z`, catchable!) with `SIGSTOP` (uncatchable!), and always remember `kill PID` sends **`SIGTERM` (15)**, while **`SIGKILL` (9)** and **`SIGSTOP`** cannot be caught or ignored.",
    relatedIds: ["interrupt", "job-control", "process", "syslog"],
    externalLinks: [
      { label: "signal(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/signal.7.html" }
    ]
  },

  // ======================== MODULE 5 ========================
  {
    id: "shebang",
    term: "Shebang (#!) & Script Interpreters",
    aliases: ["shebang", "#!/bin/sh", "#!/usr/bin/env"],
    moduleId: 5,
    lessonId: "M5-L1",
    shortSummary: "Two-byte magic header (#!) on line 1 telling the kernel which interpreter binary should execute a script file.",
    intuition: "When you type `./myscript.sh`, the kernel checks the first two bytes: if they aren't an ELF binary header, `#!` tells the kernel 'open `/bin/sh` and hand it this file as an argument'.",
    deepDive: "Introduced around 1979 (Dennis Ritchie / BSD), `#!` (`#!/bin/sh`, `#!/bin/bash`, or portable `#!/usr/bin/env python3`) on line 1 col 1 tells `execve()` which interpreter executes the script when invoked directly via `./script.sh` (which requires `+x` execute permission AND read permission!).\n\nContrast: running `sh script.sh` ignores the `#!` line (treating it as a comment) and forces `sh` to interpret it, so `script.sh` only needs read (`+r`) permission, not `+x`!",
    examTips: "Use `#!/bin/sh` for POSIX portability and `#!/usr/bin/env <tool>` when the interpreter's path varies across Unix systems. Remember `./script` needs `+rx`, while `sh script` only needs `+r`.",
    relatedIds: ["shell-quoting", "env-vars", "unix-file-types"],
    externalLinks: [
      { label: "execve(2) Interpreter Scripts", url: "https://man7.org/linux/man-pages/man2/execve.2.html" }
    ]
  },
  {
    id: "shell-quoting",
    term: "Shell Quoting & Expansion ($(), $(( )), ', \")",
    aliases: ["double quotes", "single quotes", "command substitution", "arithmetic expansion"],
    moduleId: 5,
    lessonId: "M5-L1",
    shortSummary: "Single quotes freeze every character literally, double quotes allow $var / $(cmd) / backticks while preventing word splitting, and $(( )) evaluates integer math.",
    intuition: "Single quotes `'...'` are a sealed vault (nothing inside expands); double quotes `\"...\"` are a greenhouse window (variables `$x` and commands `$(cmd)` expand inside, while spaces stay glued together).",
    deepDive: "Lecture 5 Slides 9–10 cover quoting and expansions:\n- **Single quotes `'...'`:** Everything inside is strictly literal (not even `\\` escapes work inside `'...'`).\n- **Double quotes `\"...\"`:** Expands `$var`, `$(cmd)`, `` `cmd` ``, and `\\$`/`\\\"`, while preserving spaces as one argument.\n- **Command substitution `$(cmd)` vs `` `cmd` ``:** Both capture `cmd`'s `stdout`, but `$(cmd)` nests cleanly (`$(echo $(date))`) without ugly backslash gymnastics.\n- **Arithmetic expansion `$((expr))`:** Integer math (`$((x + 1))`). Note side-effect trap: `$((x++))` returns old `x` then increments `x`!",
    examTips: "Always quote `\"$var\"` in `test` and scripts so empty or space-containing values don't break into multiple words or vanish!",
    relatedIds: ["shebang", "special-params", "shell-test"],
    externalLinks: [
      { label: "Bash Manual — Quoting", url: "https://www.gnu.org/software/bash/manual/html_node/Quoting.html" }
    ]
  },
  {
    id: "special-params",
    term: "Shell Special Parameters ($#, $*, $@, $?, $$, $!, shift)",
    aliases: ["special parameters", "positional parameters", "shift"],
    moduleId: 5,
    lessonId: "M5-L2",
    shortSummary: "Built-in script variables holding argument counts ($#), argument lists ($* vs $@), exit status ($?), current PID ($$), and last background PID ($!).",
    intuition: "Think of `$0, $1, $2` as numbered seats at a meeting: `$#` counts how many guests showed up, `shift` slides everyone one seat to the left so `$2` becomes `$1`, and `\"$@\"` keeps each guest's full name intact.",
    deepDive: "Essential shell special variables (Lecture 5, Slides 16–18):\n- `$0`: Script/command name; `$1`..`$9`, **`${10}`** (Erratum E-07: braces mandatory for `>= 10`, otherwise `$10` means `${1}0`!).\n- `$#`: Number of positional arguments.\n- **`\"$*\"` vs `\"$@\"`:** `\"$*\"` glues all args into **one** string (`\"$1 $2 $3\"`), while `\"$@\"` expands to **separate** quoted strings (`\"$1\" \"$2\" \"$3\"`), preserving spaces inside arguments!\n- `$?`: Exit code of the last foreground command (`0` = success).\n- `$$`: PID of current shell.\n- `$!`: PID of most recently launched background job (`cmd &`).\n- `shift [n]`: Discards the first `n` (default 1) positional args and decrements `$#`.",
    examTips: "Erratum E-07: always write `${10}` (not `$10`), remember `$!` is the **last background PID** (whereas `$$` is the shell's own PID), and prefer `\"$@\"` over `\"$*\"` when forwarding arguments.",
    relatedIds: ["shell-quoting", "shell-functions", "pipeline"],
    externalLinks: [
      { label: "Bash Manual — Special Parameters", url: "https://www.gnu.org/software/bash/manual/html_node/Special-Parameters.html" }
    ]
  },
  {
    id: "shell-test",
    term: "Conditionals: if, test & [ ] Syntax",
    aliases: ["test / [ ]", "-eq", "-ne", "-lt", "-gt"],
    moduleId: 5,
    lessonId: "M5-L2",
    shortSummary: "Command-status branching where `if` checks whether a command exits 0, and `[ expr ]` requires spaces around brackets and distinct integer vs. string operators.",
    intuition: "`[` isn't punctuation—it's actually a real command (like `ls`) whose last argument must be `]`, which is why forgetting spaces (`[$x=1]`) breaks immediately!",
    deepDive: "`if cmd; then ... elif ... else ... fi` runs `cmd` and takes the `then` branch if **`$? == 0`**.\n\nInside `test` / `[ ... ]` (Lecture 5, Slides 19–25):\n- **Spaces mandatory:** `[ \"$a\" -eq 5 ]` (`[` is the command name, `]` is the closing token).\n- **Integer comparisons:** `-eq`, `-ne`, `-gt`, `-ge`, `-lt`, `-le`.\n- **String comparisons:** `=` (POSIX) / `==` (Bash), `!=`, `-z str` (empty), `-n str` (non-empty).\n- **File tests:** `-e` (exists), `-f` (regular file), `-d` (directory), `-r`/`-w`/`-x` (readable/writable/executable).\n- **Boolean connectors:** `!` (NOT), `-a` (AND inside single `[ ]`), `-o` (OR inside single `[ ]`).",
    examTips: "Never use `<` or `>` inside single `[ ... ]` for integers—that becomes **shell I/O redirection**! Use `-lt` / `-gt` for numbers.",
    relatedIds: ["shell-quoting", "pipeline", "shell-loops-case"],
    externalLinks: [
      { label: "test(1) Linux Manual", url: "https://man7.org/linux/man-pages/man1/test.1.html" }
    ]
  },
  {
    id: "shell-loops-case",
    term: "Shell Loops (while, until, for, case)",
    aliases: ["until", "case ... esac", "C-style for"],
    moduleId: 5,
    lessonId: "M5-L3",
    shortSummary: "Iterative constructs (while runs on exit 0, until runs on exit != 0, for iterates word lists) plus multi-branch glob matching via case ... esac.",
    intuition: "`while` repeats *as long as* a test succeeds (`$? == 0`); `until` is the exact opposite—it repeats *until* a test succeeds (`$? != 0`).",
    deepDive: "Shell flow control (Lecture 5, Slides 26–33):\n- **`while cond; do ... done`:** Loops while `cond` exits `0`.\n- **`until cond; do ... done`:** Loops while `cond` exits **non-zero** (stops once `cond` returns `0`).\n- **`for v in list; do ... done`:** Portable POSIX loop over words/globs (`for f in *.c`).\n- **`for ((i=1; i<=10; i++))`:** Bash/ksh extension (**non-portable** in strict POSIX `/bin/sh`!).\n- **`case \"$x\" in pat1|pat2) ... ;; *) ... ;; esac`:** Matches `$x` against **shell globs** (not regex!), ending each arm with `;;`.",
    examTips: "Watch portability questions: `for ((i=0; i<n; i++))` works in `bash`, NOT in strict POSIX `/bin/sh` (`dash`). And `case` patterns use **globs** (`*.txt`), not regex!",
    relatedIds: ["shell-test", "glob-vs-regex", "shell-functions"],
    externalLinks: [
      { label: "Bash Manual — Looping Constructs", url: "https://www.gnu.org/software/bash/manual/html_node/Looping-Constructs.html" }
    ]
  },
  {
    id: "shell-functions",
    term: "Shell Functions, Global Scope & Debugging (sh -x)",
    aliases: ["global scope", "sh -x", "function libraries", "$REPLY"],
    moduleId: 5,
    lessonId: "M5-L4",
    shortSummary: "Functions share the parent shell's global variables by default, return 0–255 via return (or text via stdout), and can be traced with sh -x.",
    intuition: "Unlike C functions where variables are private by default, a POSIX shell function works right in the main kitchen—any variable you edit without `local` changes the global variable outside too!",
    deepDive: "Lecture 5, Slides 34–41 highlight 5 crucial function & I/O behaviors:\n1. **Global scope by default:** Modifying `x=10` inside a function mutates the script's global `x` (POSIX `sh` lacks `local`; Bash adds `local`).\n2. **`return N` vs. `exit N`:** `return` exits only the function (setting `$?` to `0..255`); `exit` terminates the entire script.\n3. **Returning strings/data:** Functions can't mutate positional arguments (`$1` is local to the function call); return computed values by writing to `stdout` and capturing with `res=$(myfunc)`.\n4. **Function libraries:** Files of reusable functions usually omit `#!` and are loaded into the current shell via `source lib.sh` or `. lib.sh`.\n5. **`read` & `sh -x`:** `read var` reads a line (`$REPLY` if no variable given); `sh -x script.sh` prints `+ expanded_cmd` trace lines to `stderr`.",
    examTips: "Classic trap: `return 300` wraps modulo 256 (`44`), and calling `exit` inside a sourced library kills your interactive terminal!",
    relatedIds: ["special-params", "bash-startup", "shell-test"],
    externalLinks: [
      { label: "Bash Manual — Shell Functions", url: "https://www.gnu.org/software/bash/manual/html_node/Shell-Functions.html" }
    ]
  },

  // ======================== MODULE 6 ========================
  {
    id: "text-filters",
    term: "Unix Text Filters (cut, paste, split, join)",
    aliases: ["cut", "paste", "split", "join"],
    moduleId: 6,
    lessonId: "M6-L1",
    shortSummary: "Composable CLI pipeline tools for slicing columns (cut), stitching columns (paste), chunking files (split), and relational sorted-key joins (join).",
    intuition: "Think of text lines as spreadsheet tables: `cut` extracts columns, `paste` glues columns side-by-side, `split` chops long sheets into equal stacks, and `join` does a SQL `INNER`/`OUTER JOIN` on sorted rows.",
    deepDive: "Lecture 6 Slides 3–13 cover the 4 core line/column tools:\n- **`cut`:** Extracts bytes (`-b`), characters (`-c`), or delimited fields (`-f`, **default delimiter is `TAB`**, change with `-d:`). Use **`-s`** to suppress lines containing no delimiter.\n- **`paste`:** Merges files horizontally line-by-line. `-d '\\t\\t\\n'` cycles through multiple delimiters; `-s` serializes one file onto a single line; `-` reads `stdin` (e.g., `paste - -` pairs consecutive lines!).\n- **`split`:** Breaks a file into pieces (`xaa`, `xab`, ...), **1000 lines by default** (`-l N`, `-b bytes`, `-a suffix_len`).\n- **`join`:** Matches lines sharing a common field (`-1 col`, `-2 col`, `-a filenum` for outer join). **Crucial prerequisite (Erratum E-09):** both input files MUST already be **sorted** on the join field!",
    examTips: "Two quick exam checks: `cut`'s default delimiter is **`TAB`** (not space!), and **`join` requires sorted inputs** on the join column (Erratum E-09).",
    relatedIds: ["bc-tr", "sed-bre", "awk-lang"],
    externalLinks: [
      { label: "GNU Coreutils — Operating on fields", url: "https://www.gnu.org/software/coreutils/manual/html_node/Operating-on-fields.html" }
    ]
  },
  {
    id: "bc-tr",
    term: "Precision Math (bc -l) & Character Translation (tr)",
    aliases: ["bc -l", "tr -s", "[:print:]"],
    moduleId: 6,
    lessonId: "M6-L2",
    shortSummary: "bc evaluates arbitrary-precision math (integer by default; floating-point with -l or scale=n), while tr translates, deletes (-d), or squeezes (-s) single characters.",
    intuition: "`bc` is a programmable desktop calculator hidden behind a Unix pipe; `tr` is a character-by-character rubber stamp (`a`->`A`) that cannot match multi-character words.",
    deepDive: "**`bc(1)` (Basic Calculator):**\n- By default `scale=0`, so `5/2` prints **`2`** (integer division!).\n- Passing **`bc -l`** loads the math library (`s()`, `c()`, `e()`, `l()`, `a()`, `sqrt()`) and sets **`scale=20`** (`4*a(1)` computes $\\pi$!).\n\n**`tr(1)` (Translate Characters):** Reads `stdin` only (no file argument!) and processes one character at a time:\n- `tr 'a-z' 'A-Z'`: map lowercase to uppercase\n- `tr -d '0-9'`: delete digits\n- `tr -s ' '`: **squeeze** consecutive repeated spaces into one\n- `tr -cd '[:print:]\\n'`: complement (`-c`) + delete (`-d`) removes all non-printable bytes.",
    examTips: "`5/2 | bc` gives `2`, while `5/2 | bc -l` gives `2.50000000000000000000`. And remember `tr` only accepts **stdin** (`tr ... < file`), never a filename operand!",
    relatedIds: ["text-filters", "sed-bre", "awk-lang"],
    externalLinks: [
      { label: "tr(1) Linux Manual", url: "https://man7.org/linux/man-pages/man1/tr.1.html" }
    ]
  },
  {
    id: "sed-bre",
    term: "Stream Editor (sed) & Flags",
    aliases: ["sed", "Sed Arkanoid"],
    moduleId: 6,
    lessonId: "M6-L3",
    shortSummary: "Non-interactive line-by-line stream editor applying substitution (s/pat/repl/g), line deletion (/pat/d), range edits (1,3s/...), and file writes (w).",
    intuition: "`sed` reads one line at a time onto a workbench ('pattern space'), applies your editing rules in order, prints the finished line, and clears the bench for the next line.",
    deepDive: "Core `sed` syntax from Lecture 6, Slides 20–24:\n- **Substitution:** `s/old/new/` replaces only the **first** match per line; add `g` for all matches, `2` for only the 2nd match, or `w out.txt` to write changed lines to `out.txt`. Any delimiter works (`s,old,new,g`, great for paths!).\n- **Line deletion:** `/pattern/d` deletes every **entire line** matching `pattern` (unlike `s/pattern//g`, which only blanks the substring!).\n- **Addressing:** `1,3s/a/b/` acts on lines 1–3; `10,$d` deletes line 10 through EOF.\n- **In-place edit:** `sed -i` modifies files directly.",
    examTips: "Classic distinction: `sed '/foo/d'` deletes the **whole line** containing `foo`; `sed 's/foo//g'` keeps the line and removes only `foo`.",
    relatedIds: ["regex-capture", "glob-vs-regex", "awk-lang"],
    externalLinks: [
      { label: "GNU sed Manual", url: "https://www.gnu.org/software/sed/manual/sed.html" }
    ]
  },
  {
    id: "regex-capture",
    term: "BRE Capture Groups & Backreferences (\\( \\) \\1)",
    aliases: ["capture groups", "backreference", "backreferences"],
    moduleId: 6,
    lessonId: "M6-L3",
    shortSummary: "In sed/BRE, \\(pattern\\) saves matched text into numbered slots \\1, \\2, ... for rearrangement in the replacement string.",
    intuition: "Think of `\\( ... \\)` as numbered Tupperware boxes: whatever the regex catches inside box 1 can be pasted back out as `\\1` in the replacement.",
    deepDive: "Lecture 6 Slide 24 uses `sed 's,\\(^[^ ]*\\) \\([^ ]*\\),\\2 \\1,'` to swap the first two space-separated words on every line.\n\n**Erratum E-10 (Escaped vs. Unescaped Parentheses):** In **Basic Regular Expressions (BRE)** used by default `sed` and `grep`, parentheses MUST be backslash-escaped `\\( ... \\)` to capture, while literal `(` matches a literal parenthesis! (In **ERE** with `sed -E` or `grep -E`, unescaped `( ... )` captures.) Also remember `^` anchors to the start of the line and `[^ ]*` matches zero or more non-space chars.",
    examTips: "Erratum E-10: remember `sed` defaults to **BRE**, so capture groups are `\\( ... \\)` and backreferences are `\\1`, `\\2` (use `sed -E` if you want unescaped `(...)`).",
    relatedIds: ["sed-bre", "glob-vs-regex", "awk-lang"],
    externalLinks: [
      { label: "GNU sed — Backreferences", url: "https://www.gnu.org/software/sed/manual/html_node/Back_002dreferences-and-Subexpressions.html" }
    ]
  },
  {
    id: "awk-lang",
    term: "awk Programmable Pattern-Action Engine",
    aliases: ["awk", "BEGIN", "NR", "NF", "getline"],
    caseSensitiveAliases: ["BEGIN", "NR", "NF"],
    moduleId: 6,
    lessonId: "M6-L4",
    shortSummary: "Turing-complete text processor (Aho, Weinberger, Kernighan) executing pattern { action } rules per line with built-in FS, NF, NR, and BEGIN/END hooks.",
    intuition: "`awk` automatically wraps your code in a `while (read line)` loop and splits every line into `$1`, `$2`, ..., `$NF` columns—you just write `BEGIN` setup, per-line rules, and `END` totals.",
    deepDive: "`awk` programs consist of `pattern { action }` blocks executed in order (Lecture 6, Slides 25–30):\n- **`BEGIN { ... }`**: Runs **once before** reading line 1 (set `FS=\":\"`, initialize counters).\n- **`END { ... }`**: Runs **once after** EOF (print averages/totals).\n- **Built-in variables:** `$0` (entire line), `$1..$NF` (fields), **`FS`** (input field separator, or `-F`), **`NF`** (number of fields on current line), **`NR`** (cumulative record/line number), **`FILENAME`**.\n- **Functions & shell calls:** `toupper()`, `tolower()`, `length()`, `int()`, `sqrt()`, plus `\"cmd\" | getline var; close(\"cmd\")`.",
    examTips: "Don't forget `$0` is the whole line while `NF` is the **count** of fields and `$NF` is the **last** field on that line!",
    relatedIds: ["sed-bre", "text-filters", "glob-vs-regex"],
    externalLinks: [
      { label: "GNU Awk User's Guide", url: "https://www.gnu.org/software/gawk/manual/gawk.html" }
    ]
  },

  // ======================== MODULE 7 ========================
  {
    id: "sysvinit",
    term: "System V Init (/etc/inittab & /etc/rc*.d)",
    aliases: ["System V", "/etc/inittab", "/etc/init.d", "rc*.d", "chkconfig", "update-rc.d"],
    moduleId: 7,
    lessonId: "M7-L1",
    shortSummary: "Classic sequential Unix init system running /etc/init.d/ scripts via S## / K## symlinks inside /etc/rc<N>.d/ in strict lexicographic order.",
    intuition: "System V boots like a single-file domino line: `S10...`, then `S20...`, then `S30...`—simple and predictable, but slow because service #20 waits even if hardware isn't ready.",
    deepDive: "Under **System V init** (Lecture 7, Slides 5–9):\n- `/etc/inittab` picks the default runlevel (`id:3:initdefault:`) and runs `/etc/rc.local` at the end.\n- Actual service scripts live in `/etc/init.d/<name>` accepting `start | stop | reload | restart | status` and LSB dependency headers (`### BEGIN INIT INFO`).\n- Directories `/etc/rc0.d/` .. `/etc/rc6.d/` (and `rcS.d/`) hold symlinks to `/etc/init.d/`: **`S` + 2 digits** starts a service, **`K` + 2 digits** kills/disables it, strictly in **lexicographic ASCII order** (`S10` before `S20`).\n- Managed via `service <name> start`, `chkconfig`, `update-rc.d`, or GUI `bum`.",
    examTips: "Remember `K` = Kill (stop) and `S` = Start, executed in **lexicographic** order (`K01`..`K99`, then `S01`..`S99`).",
    relatedIds: ["upstart", "systemd", "runlevels", "init-pid1"],
    externalLinks: [
      { label: "Debian Policy — System Run Levels", url: "https://www.debian.org/doc/debian-policy/ch-opersys.html" }
    ]
  },
  {
    id: "upstart",
    term: "Upstart Event-Driven Init",
    aliases: ["Upstart", "initctl", "tty1.conf"],
    moduleId: 7,
    lessonId: "M7-L1",
    shortSummary: "Ubuntu's transitional event-driven init replacing SysV sequential scripts with asynchronous /etc/init/*.conf jobs triggered by events.",
    intuition: "Instead of waiting in a fixed numbered queue like SysV, Upstart works like event invitations: 'as soon as the `filesystem` and `net-device-up` events fire, start `sshd` immediately'.",
    deepDive: "**Upstart** (Lecture 7, Slides 10–11) bridged SysV and `systemd`. Jobs live in `/etc/init/*.conf` (for example `tty1.conf`) with event rules (`start on runlevel [23]`, `stop on runlevel [!2345]`, `respawn`, `exec /sbin/getty ...`) and are controlled with **`initctl`** (`initctl list`, `initctl start`). Unlike `systemd`, Upstart relied mainly on event hooks rather than full dependency graphs + socket activation.",
    examTips: "Know the chronological evolution: **SysVinit** (sequential scripts) -> **Upstart** (event-driven `/etc/init/*.conf`, `initctl`) -> **systemd** (parallel dependency graph + cgroups + socket activation).",
    relatedIds: ["sysvinit", "systemd", "init-pid1"],
    externalLinks: [
      { label: "Upstart Cookbook", url: "https://upstart.ubuntu.com/cookbook/" }
    ]
  },
  {
    id: "systemd",
    term: "systemd, Units & Dependency Targets",
    aliases: ["systemd", "systemctl", "unit files", "EnvironmentFile", "RestartPreventExitStatus"],
    moduleId: 7,
    lessonId: "M7-L2",
    shortSummary: "Modern Linux PID 1 using declarative INI unit files ([Unit], [Service], [Install]), parallel socket activation, cgroups tracking, and systemctl.",
    intuition: "`systemd` starts services like an orchestra where independent sections start playing in parallel as soon as their prerequisite sheet music (sockets/mounts) is ready.",
    deepDive: "**`systemd`** (Lecture 7, Slides 12–16) manages **12 unit types** (`service`, `socket`, `device`, `mount`, `automount`, `swap`, `target`, `path`, `timer`, `snapshot`, `slice`, `scope`) across `/lib/systemd/system/` (vendor) and `/etc/systemd/system/` (admin overrides), plus per-user units in `$XDG_CONFIG_HOME/systemd/user/`.\n\nA `.service` file has three sections:\n- **`[Unit]`:** Metadata & ordering (`Description=`, `After=`, `Requires=`, `Wants=`).\n- **`[Service]`:** Execution (`Type=simple|forking|oneshot`, `ExecStart=`, `EnvironmentFile=`, `Restart=`, `RestartPreventExitStatus=`).\n- **`[Install]`:** Enablement target (**`WantedBy=multi-user.target`** — Erratum E-12: `systemctl enable` creates a symlink inside `multi-user.target.wants/`!).",
    examTips: "Erratum E-12: `WantedBy=` belongs in **`[Install]`**, whereas `After=`/`Requires=` belong in **`[Unit]`**!",
    relatedIds: ["sysvinit", "upstart", "init-pid1", "daemon"],
    externalLinks: [
      { label: "systemd.service(5) Manual Page", url: "https://man7.org/linux/man-pages/man5/systemd.service.5.html" }
    ]
  },
  {
    id: "daemon",
    term: "Unix Daemons & 5-Step Daemonization",
    aliases: ["daemon", "daemons", "daemonize", "setsid"],
    moduleId: 7,
    lessonId: "M7-L2",
    shortSummary: "Background service detached from any controlling terminal via fork, setsid, SIGHUP ignore, chdir /, umask 0, and closing/redirecting FDs 0,1,2 to /dev/null.",
    intuition: "A daemon cuts every cord tying it to your login terminal and current folder so that logging out or unmounting `/home` won't accidentally kill or lock the background server.",
    deepDive: "Traditional Unix services follow the **5-step daemonization recipe** (Lecture 7, Slide 18):\n1. **`fork()` & parent `_exit(0)`:** Detaches from the interactive shell and guarantees the child is not a process group leader.\n2. **`setsid()`:** Creates a brand-new session with **no controlling terminal** (`tty = ?` in `ps`).\n3. **`signal(SIGHUP, SIG_IGN)` & second `fork()`:** Ensures the daemon can never re-acquire a controlling tty.\n4. **`chdir(\"/\")` & `umask(0)`:** Moves working directory to `/` so the daemon doesn't block unmounting (`umount`) of whatever directory launched it!\n5. **Redirect FDs `0, 1, 2` to `/dev/null`:** Prevents stray `printf`/`read` errors on closed terminal descriptors.",
    examTips: "Two classic questions: *Why `chdir(\"/\")`?* So the daemon doesn't keep any non-root filesystem busy and block `umount`. *Why redirect FDs 0,1,2 to `/dev/null`?* So standard I/O doesn't accidentally hit a dead tty or reuse FD 0/1/2 for sockets.",
    relatedIds: ["systemd", "syslog", "file-descriptors", "vfs"],
    externalLinks: [
      { label: "daemon(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/daemon.7.html" }
    ]
  },
  {
    id: "syslog",
    term: "System Logging (syslogd / rsyslogd / logger)",
    aliases: ["syslogd", "rsyslogd", "syslog", "SIGHUP", "logger"],
    caseSensitiveAliases: ["SIGHUP"],
    moduleId: 7,
    lessonId: "M7-L3",
    shortSummary: "Centralized daemon (UDP port 514, reloaded via SIGHUP) routing messages tagged by facility and severity level (0–7) to /var/log/* files.",
    intuition: "Because background daemons have no screen to print onto, they send timestamped postcards (`facility + severity`) to `syslogd`, which sorts them into `/var/log/syslog` or `/var/log/auth.log`.",
    deepDive: "`syslogd` / `rsyslogd` listens on `/dev/log` (local Unix socket) and optionally **UDP port 514** for remote log collection (Lecture 8, Slides 3–7). Sending **`SIGHUP`** reloads its config (`/etc/rsyslog.conf`) without restarting the daemon.\n\nEvery log rule pairs **`facility.severity`** (e.g., `authpriv.*`, `mail.err`):\n- **Facilities:** `kern`, `user`, `mail`, `daemon`, `auth`/`authpriv`, `cron`, `local0..7`.\n- **Severity levels (`0..7`, most severe first):** `0 emerg`, `1 alert`, `2 crit`, `3 err`, `4 warning`, `5 notice`, `6 info`, `7 debug`.\n\nShell scripts write logs via `logger -p user.notice \"backup ok\"`, and admins watch live logs with `tail -f /var/log/syslog`.",
    examTips: "Know syslog severity ordering (`0 emerg` highest down to `7 debug` lowest), **UDP port 514**, and **`SIGHUP`** for live config reload / log rotation.",
    relatedIds: ["daemon", "unix-signals", "cron-anacron-at"],
    externalLinks: [
      { label: "rsyslog Documentation", url: "https://www.rsyslog.com/doc/" }
    ]
  },
  {
    id: "cron-anacron-at",
    term: "Scheduling & Time (cron, anacron, at, hwclock, time)",
    aliases: ["crontab", "anacron", "hwclock", "epoch", "cron -f"],
    moduleId: 7,
    lessonId: "M7-L4",
    shortSummary: "Periodic jobs (cron for always-on hosts, anacron for laptops catching missed runs), one-shot jobs (at), hardware RTC vs OS clock (hwclock), and CPU profiling (time).",
    intuition: "`cron` is a wall alarm that skips rings if the computer was asleep; `anacron` checks 'did we miss yesterday's backup while shut down?'; `at` is a single one-off timer.",
    deepDive: "Lecture 8 Slides 8–21 cover scheduling and clocks:\n- **`crontab` 5 fields:** `min(0-59) hour(0-23) dom(1-31) mon(1-12) dow(0-7, mon-sun)`. **DOM-OR-DOW Trap (Erratum E-13):** If *both* DOM and DOW are non-`*`, cron takes their **union (OR)**, NOT intersection! Also `%` in a crontab command turns into a newline feeding `stdin` unless escaped (`\\%`), and crontab does NOT expand `$VAR` inside another variable's value.\n- **`anacron` (`/etc/anacrontab`):** Daily/weekly/monthly jobs with catch-up timestamps when powered off.\n- **`at` / `atq` / `atrm`:** One-time future command (`EOT` / `Ctrl-D` ends input).\n- **`hwclock` & `date`:** Sync battery-backed RTC with OS clock (`--hctosys`, `--systohc`, `--adjust`); `date --set` / `--date`; Unix **epoch** starts `1970-01-01 00:00:00 UTC`.\n- **`time cmd`:** `real` (wall clock), `user` (user-mode CPU), `sys` (kernel CPU). On multi-core CPUs, `user + sys` can exceed `real`!",
    examTips: "Two classic traps: (1) Vixie `cron` **OR**s DOM and DOW when both are set; (2) on 4-core CPUs, `user + sys` in `time` can be larger than `real`!",
    relatedIds: ["daemon", "syslog", "env-vars"],
    externalLinks: [
      { label: "crontab(5) Linux Manual", url: "https://man7.org/linux/man-pages/man5/crontab.5.html" }
    ]
  },

  // ======================== MODULE 8 ========================
  {
    id: "memory-hierarchy",
    term: "Memory Hierarchy & Storage Geometry",
    aliases: ["memory hierarchy", "cylinder", "platter", "seek time"],
    moduleId: 8,
    lessonId: "M8-L1",
    shortSummary: "Pyramid balancing speed/cost vs. capacity (Registers -> Cache -> RAM -> SSD/HDD -> Tape) plus HDD CHS/LBA geometry.",
    intuition: "Every step down the storage pyramid gets ~10x–1000x bigger and cheaper per gigabyte, while getting orders of magnitude slower—from nanosecond CPU registers down to millisecond spinning platters.",
    deepDive: "Lecture 9 Slides 3–6 trace the hardware hierarchy:\n- **Volatile fast tiers:** CPU Registers (<1 ns) -> L1/L2/L3 SRAM Caches -> Main RAM (DRAM, ~50–100 ns).\n- **Non-volatile tiers:** Flash SSDs (NVMe/SATA) -> Magnetic Hard Disks (HDDs) -> Optical (DVD) / Magnetic Tape.\n\n**HDD Geometry:** Multiple double-sided **platters** share concentric **tracks** divided into **sectors** (512 B logical / 4096 B physical). A **cylinder** is the vertical stack of identically numbered tracks across all surfaces. Total capacity = `platters × surfaces_per_platter × tracks × sectors_per_track × bytes_per_sector`.",
    examTips: "Remember: a **cylinder** cuts vertically through all platters at the same head radius (requiring zero mechanical head seek across surfaces!).",
    relatedIds: ["block-char-devices", "system-bus", "tmpfs"],
    externalLinks: [
      { label: "OSTEP — Hard Disk Drives", url: "https://www.ostep.org/" }
    ]
  },
  {
    id: "block-char-devices",
    term: "Block vs. Character Devices (/dev & Major/Minor Numbers)",
    aliases: ["block device", "character device", "major", "minor", "/dev/sda", "/dev/zero", "/dev/null"],
    moduleId: 8,
    lessonId: "M8-L1",
    shortSummary: "Device special files in /dev connecting paths to kernel drivers via (major, minor) IDs: block devices buffer random-access blocks; char devices stream bytes.",
    intuition: "In `ls -l /dev`, the size column is replaced by `major, minor` (like `8, 0`): `major` picks which driver company runs the device, and `minor` picks which specific drive unit.",
    deepDive: "Unix exposes hardware through `/dev` nodes created with `mknod` or `udev` (Lecture 9, Slide 7):\n- **Block devices (`b`):** Fixed-size blocks (512 B / 4 KiB), OS buffer cache, random seeking (`/dev/sda`, `/dev/loop0`).\n- **Character devices (`c`):** Unbuffered sequential byte streams (`/dev/tty1`, `/dev/null`, `/dev/zero`, `/dev/urandom`).\n- **Major number:** Identifies the kernel **device driver**.\n- **Minor number:** Identifies the specific **device instance or partition** handled by that driver (e.g., `8, 0` = `/dev/sda`; `8, 1` = `/dev/sda1`).",
    examTips: "Know what `ls -l /dev/sda` shows in place of byte size: **`major, minor`** numbers!",
    relatedIds: ["unix-file-types", "memory-hierarchy", "loop-device", "mbr"],
    externalLinks: [
      { label: "Linux Allocated Devices", url: "https://docs.kernel.org/admin-guide/devices.html" }
    ]
  },
  {
    id: "vfs",
    term: "Virtual File System (VFS) & Mounting",
    aliases: ["Virtual File System", "VFS", "mountpoint", "mount", "umount", "target is busy"],
    caseSensitiveAliases: ["VFS"],
    moduleId: 8,
    lessonId: "M8-L2",
    shortSummary: "Kernel abstraction layer allowing ext4, NTFS, FAT32, NFS, /proc, and loop images to plug seamlessly into one unified / directory tree.",
    intuition: "VFS is a universal power adapter: applications always speak `open/read/write` to one unified `/` tree, while VFS translates each folder's calls to `ext4`, `vfat`, or `nfs` drivers underneath.",
    deepDive: "Unlike Windows drive letters (`C:`, `D:`), Unix places every filesystem inside a **single hierarchical tree rooted at `/`** via the **Virtual File System (VFS)**.\n\n**Mounting rules (`mount [-t type] dev dir`):**\n1. You attach a filesystem onto an existing directory (**mountpoint**, e.g., `/mnt/usb`).\n2. **Hiding existing files:** Any files previously sitting inside `/mnt/usb` become **temporarily invisible** (inaccessible, NOT deleted!) while the new device is mounted over `/mnt/usb`; they reappear immediately upon `umount`.\n3. **`target is busy`:** `umount` refuses if any shell's `cwd` (`cd /mnt/usb`) or open file descriptor still references that mountpoint.",
    examTips: "Mounting onto a non-empty directory **hides** its old contents until `umount`; it does NOT erase or merge them!",
    relatedIds: ["fstab-mount", "inode", "nfs-proc-sys", "loop-device"],
    externalLinks: [
      { label: "Linux Kernel VFS Overview", url: "https://docs.kernel.org/filesystems/vfs.html" }
    ]
  },
  {
    id: "fstab-mount",
    term: "/etc/fstab, UUIDs & df vs. du",
    aliases: ["/etc/fstab", "mount -a", "df -h", "du -sh", "fs_passno"],
    moduleId: 8,
    lessonId: "M8-L2",
    shortSummary: "Boot-time 6-column mount table (/etc/fstab) preferring stable UUIDs over /dev/sdX, paired with df (filesystem free blocks/inodes) vs. du (directory tree usage).",
    intuition: "`df` asks the filesystem superblock 'how full is the whole bucket?'; `du` walks every folder weighing each individual file.",
    deepDive: "**`/etc/fstab`** has 6 columns (tested heavily via `mount -a`):\n1. Device / `UUID=...` (preferred because `/dev/sda`/`/dev/sdb` can swap order across boots!)\n2. Mount point (`/` or `/mnt/data` or `none` for swap)\n3. Filesystem type (`ext4`, `vfat`, `nfs`, `swap`)\n4. Options (`defaults`, `ro`, `noexec`, `loop`, `nofail`)\n5. `dump` (`0`/`1`)\n6. `fsck` pass (`0` = skip, `1` = root `/` checked first, `2` = checked after `/`).\n\n**`df` vs. `du` trap:** If a process keeps an **unlinked** 5 GB log file open, **`du`** stops counting it immediately (no directory entry), while **`df`** still reports the 5 GB as used until the process closes the FD!",
    examTips: "Know why `df` and `du` can disagree (open-but-unlinked files!), check free inodes with `df -i`, and remember `fs_passno = 1` is reserved for `/`.",
    relatedIds: ["vfs", "hard-link", "gpt", "loop-device"],
    externalLinks: [
      { label: "fstab(5) Linux Manual", url: "https://man7.org/linux/man-pages/man5/fstab.5.html" }
    ]
  },
  {
    id: "journaling",
    term: "Crash Consistency & Journaling Filesystems",
    aliases: ["journaling", "journal", "ext4", "fsck"],
    moduleId: 8,
    lessonId: "M8-L3",
    shortSummary: "Write-ahead log (journal) recording intended metadata/data updates before modifying on-disk structures so power loss doesn't corrupt the filesystem.",
    intuition: "Like a bank ledger writing 'Transfer \$50 from A to B' in ink *before* updating account balances: if the power cuts halfway, replay the note instead of spending hours auditing every account (`fsck`).",
    deepDive: "Legacy non-journaled filesystems (`ext2`) required a slow full-disk **`fsck`** scan after every power loss because creating a file modifies multiple structures (bitmap, inode, directory) non-atomically.\n\n**Journaling filesystems (`ext3`, `ext4`, `xfs`)** write a transaction record into a circular **journal** first. After a crash, mounting replays only the tiny uncheckpointed journal in milliseconds (`ext4` modes: `journal` = metadata+data, `ordered` = default metadata + flush data first, `writeback` = metadata only).",
    examTips: "Remember `ext4` is a **journaling** filesystem, eliminating slow full-partition `fsck` scans after unexpected power loss.",
    relatedIds: ["inode", "vfs", "tmpfs"],
    externalLinks: [
      { label: "ext4(5) Linux Manual", url: "https://man7.org/linux/man-pages/man5/ext4.5.html" }
    ]
  },
  {
    id: "tmpfs",
    term: "tmpfs vs. Traditional RAM Disk",
    aliases: ["tmpfs", "RAM disk", "ramdisk"],
    moduleId: 8,
    lessonId: "M8-L3",
    shortSummary: "Dynamic kernel memory-backed filesystem that grows/shrinks with contents and can swap out, unlike a fixed-size block RAM disk.",
    intuition: "A classic RAM disk reserves a rigid 1 GiB fenced-off block even when empty; `tmpfs` only borrows RAM pages for the exact kilobytes of files currently inside it.",
    deepDive: "Lecture 9 compares two volatile in-memory filesystems:\n- **Classic RAM disk (`/dev/ram0`):** Emulates a fixed-size **block device** in RAM and formats `ext4` inside it—wastes the full allocated RAM immediately.\n- **`tmpfs` (e.g., `/dev/shm`, `/run`):** Lives directly inside the kernel page cache/VFS (no block-device layer!). It **dynamically allocates only what files use** up to a `size=` cap and **can page out to swap** under memory pressure. All contents vanish on reboot.",
    examTips: "Key contrast: **`tmpfs`** grows/shrinks dynamically and can use swap; a fixed RAM disk locks its full size in RAM upfront.",
    relatedIds: ["vfs", "memory-hierarchy", "journaling"],
    externalLinks: [
      { label: "tmpfs(5) Linux Manual", url: "https://man7.org/linux/man-pages/man5/tmpfs.5.html" }
    ]
  },
  {
    id: "loop-device",
    term: "Loop Devices & Disk Images (dd, losetup)",
    aliases: ["loop device", "losetup", "ext4.img", "dd if="],
    moduleId: 8,
    lessonId: "M8-L3",
    shortSummary: "Pseudo-block device (/dev/loopN) exposing a regular file (like ext4.img or an ISO) as a mountable virtual disk.",
    intuition: "A loop device lets Linux pretend an ordinary `.img` or `.iso` file is a physical USB stick so you can format (`mkfs.ext4`) and `mount` it!",
    deepDive: "Lecture 9 walks through creating and mounting a virtual filesystem inside a regular file:\n1. `dd if=/dev/zero of=~/ext4.img bs=1M count=100` (allocates 100 MiB = `104,857,600` bytes).\n2. `mkfs.ext4 ~/ext4.img` formats the file.\n3. `losetup -f` finds a free `/dev/loopN` (or `mount -o loop` automates steps 3–4); `losetup -j ~/ext4.img` inspects backing files.\n4. **Clean teardown order:** `umount /mnt/img` **FIRST**, then `losetup -d /dev/loopN` (or verify auto-detach).",
    examTips: "Remember `dd` binary units: `bs=1M` = $1024^2 = 1\\,048\\,576$ bytes (1 MiB), and always `umount` before `losetup -d`!",
    relatedIds: ["block-char-devices", "vfs", "fstab-mount"],
    externalLinks: [
      { label: "losetup(8) Linux Manual", url: "https://man7.org/linux/man-pages/man8/losetup.8.html" }
    ]
  },
  {
    id: "nfs-proc-sys",
    term: "NFS (Network File System), /proc & /sys",
    aliases: ["NFS", "/proc", "/sys", "procfs", "sysfs", "XDR"],
    caseSensitiveAliases: ["NFS", "XDR"],
    moduleId: 8,
    lessonId: "M8-L4",
    shortSummary: "Distributed RPC/XDR filesystem (NFS) plus kernel pseudo-filesystems exposing live process/kernel stats (/proc) and structured hardware/driver trees (/sys).",
    intuition: "`/proc` and `/sys` aren't files on a hard drive at all—reading `/proc/cpuinfo` triggers a kernel function that prints live RAM status as text!",
    deepDive: "- **NFS (Network File System):** Mounts remote directories over the network (`server:/export -> /mnt/nfs`). Uses **RPC** and **XDR** (eXternal Data Representation) marshalling so big-endian and little-endian machines exchange identical binary structs.\n- **`procfs` (`/proc`):** Pseudo-filesystem exposing per-process folders (`/proc/<pid>/cmdline`, `/proc/<pid>/fd/`) and global kernel state (`/proc/cpuinfo`, `/proc/meminfo`, `/proc/sys/...` tunable via `sysctl`).\n- **`sysfs` (`/sys`):** Cleanly structured kernel view of hardware devices, buses, drivers, and power management.",
    examTips: "Distinguish **`/proc`** (processes + general kernel stats) from **`/sys`** (structured hardware/device/driver object hierarchy), and pair **NFS** with **RPC + XDR**.",
    relatedIds: ["vfs", "process", "osi-vs-dod"],
    externalLinks: [
      { label: "proc(5) Linux Manual", url: "https://man7.org/linux/man-pages/man5/proc.5.html" }
    ]
  },

  // ======================== MODULE 9 ========================
  {
    id: "compile-link",
    term: "C Compilation & Linking Pipeline (cpp -> cc1 -> as -> ld)",
    aliases: ["gcc", "a.out", "-Wall", "compilation pipeline", "linking"],
    moduleId: 9,
    lessonId: "M9-L1",
    shortSummary: "Four-stage journey turning .c source into an ELF binary: Preprocess (-E -> .i), Compile (-S -> .s), Assemble (-c -> .o), and Link (ld -> a.out).",
    intuition: "`gcc` is really a project manager hiring four specialists in a row: a macro expander (`cpp`), a C-to-assembly translator (`cc1`), an assembler (`as`), and a puzzle-piece linker (`ld`).",
    deepDive: "Lecture 10 Slides 3–7 trace the 4 stages of `gcc main.c`:\n1. **Preprocessing (`gcc -E`):** Expands `#include` headers and `#define` macros -> `.i`.\n2. **Compilation (`gcc -S`):** Translates C into CPU assembly -> `.s`.\n3. **Assembly (`gcc -c`):** Produces relocatable machine-code object file -> `.o` (leaving external symbol addresses unresolved).\n4. **Linking (`ld`):** Resolves external references (`printf`), stitches `.o` files and libraries (`-Ldir -lname` searches for `libname.so`/`libname.a`), and outputs an executable (**default output filename: `a.out`** if `-o` is omitted!).\n\nCommon flags: `-Wall` (warnings), `-g` (DWARF debug symbols for `gdb`), `-O0`/`-O2` (optimization).",
    examTips: "Erratum E-15: `gcc prog.c` without `-o` produces **`a.out`**, and `-lfoo` searches for **`libfoo.so`** or **`libfoo.a`** (and must come *after* the `.o` files that call it!).",
    relatedIds: ["static-vs-dynamic", "fpic-shared-lib", "gdb-debugger", "makefile-dag"],
    externalLinks: [
      { label: "GCC Invoking Manual", url: "https://gcc.gnu.org/onlinedocs/gcc/" }
    ]
  },
  {
    id: "static-vs-dynamic",
    term: "Static (.a) vs. Dynamic (.so) Libraries",
    aliases: ["static library", "dynamic library", "ldd", "ar", "ldconfig"],
    moduleId: 9,
    lessonId: "M9-L2",
    shortSummary: "Static archives (.a built with ar) copy library code into every executable at link time; dynamic shared objects (.so) load once at runtime via ld-linux.so.",
    intuition: "Static linking packs a personal copy of the dictionary inside every suitcase (`a.out`); dynamic linking leaves one shared dictionary in the library (`/lib`) so every app stays tiny and gets security patches instantly.",
    deepDive: "Lecture 10 Slides 8–14 compare static and dynamic linking:\n- **Static Libraries (`libfoo.a`):** Created with `ar rcs libfoo.a foo.o` (inspected with `nm` / `objdump`). Code is copied directly into the executable -> larger binaries, zero external `.so` dependency, must recompile/relink apps to patch a bug.\n- **Dynamic / Shared Libraries (`libfoo.so`):** Loaded into RAM once and mapped into multiple processes! Updating `libfoo.so` automatically fixes every app on next launch without recompiling.\n  - **Load-time linking:** `ld-linux.so` resolves dependencies (`ldd app`) at startup using `/etc/ld.so.cache` (`ldconfig`) or `$LD_LIBRARY_PATH`.\n  - **Run-time linking:** App calls `dlopen()` / `dlsym()` programmatically (plugins).",
    examTips: "Remember: `ar` builds **static `.a`** archives, `ldd` lists **dynamic `.so`** dependencies, and `ldconfig` rebuilds `/etc/ld.so.cache`.",
    relatedIds: ["compile-link", "fpic-shared-lib", "env-vars"],
    externalLinks: [
      { label: "ld.so(8) Dynamic Linker Manual", url: "https://man7.org/linux/man-pages/man8/ld.so.8.html" }
    ]
  },
  {
    id: "fpic-shared-lib",
    term: "Position-Independent Code (-fPIC & -shared)",
    aliases: ["-fPIC", "-fpic", "-shared", "Position-Independent Code"],
    caseSensitiveAliases: ["-fPIC", "-fpic"],
    moduleId: 9,
    lessonId: "M9-L2",
    shortSummary: "Compiler flag generating relative/GOT-indexed machine code so a .so shared library can load at any virtual RAM address across different processes.",
    intuition: "Two apps might map `libc.so` at completely different virtual addresses (ASLR); `-fPIC` makes all jumps relative ('3 steps forward') instead of hardcoded ('go to address 0x401200').",
    deepDive: "Building a Linux shared library takes two explicit flags (Lecture 10, Slide 13):\n1. `gcc -fPIC -c foo.c -o foo.o` (**Position-Independent Code** — uses PC-relative addressing and the Global Offset Table so the `.text` pages can be shared read-only in physical RAM even if mapped at different virtual addresses per process).\n2. `gcc -shared foo.o -o libfoo.so` (produces the shared object ELF).",
    examTips: "Always pass **`-fPIC`** when compiling object files destined for a **`-shared` (`.so`)** library!",
    relatedIds: ["static-vs-dynamic", "compile-link", "elf-segments"],
    externalLinks: [
      { label: "GCC Code Gen Options (-fPIC)", url: "https://gcc.gnu.org/onlinedocs/gcc/Code-Gen-Options.html" }
    ]
  },
  {
    id: "gdb-debugger",
    term: "Debugging C Programs with gdb",
    aliases: ["gdb", "backtrace", "watchpoint", "breakpoint"],
    moduleId: 9,
    lessonId: "M9-L3",
    shortSummary: "GNU source-level debugger (requires gcc -g) supporting breakpoints (b), stepping (n/s), backtraces (bt), variable printing (p), and memory watchpoints.",
    intuition: "`gdb` lets you freeze time inside a crashing C program, climb up the call stack (`bt`) to see who called whom, and inspect variables (`print`) before the crash.",
    deepDive: "Compile with **`gcc -g`** (prefer `-O0` so variables aren't optimized away), then run `gdb ./app`:\n- `break main` (`b 42`): pause before line/function.\n- `run arg1` (`r`): start execution.\n- `next` (`n`) vs `step` (`s`): step over vs. step into function calls.\n- `continue` (`c`): resume until next breakpoint.\n- `print x` (`p x`): inspect variable or pointer expression.\n- `backtrace` (`bt`): dump the full **call stack** (crucial after `SIGSEGV`!).\n- `watch x`: pause automatically whenever variable `x`'s memory changes!",
    examTips: "Don't forget **`-g`** when compiling for `gdb`, and know the difference between **`next`** (steps over function) and **`step`** (enters function), plus **`watch`** (data breakpoint) vs `break` (code breakpoint).",
    relatedIds: ["compile-link", "c-memory-map", "unix-signals"],
    externalLinks: [
      { label: "GNU GDB Documentation", url: "https://sourceware.org/gdb/current/onlinedocs/gdb/" }
    ]
  },
  {
    id: "makefile-dag",
    term: "Makefile Rules, Automatic Variables & Incremental Builds",
    aliases: ["Makefile", "TAB", ".PHONY", "$@", "$^", "$<"],
    moduleId: 9,
    lessonId: "M9-L4",
    shortSummary: "Timestamp-driven build dependency graph (target: prerequisites + TAB-indented recipe) using $@, $<, $^ to recompile only outdated files.",
    intuition: "`make` checks timestamps like a baker checking 'is the flour newer than the bread?': if only `io.c` was edited, it recompiles `io.o` and relinks `app` without touching `main.o`.",
    deepDive: "Lecture 10 Slides 18–22 cover `Makefile` mechanics:\n- **Syntax rule:** Recipe lines MUST start with a literal **TAB character** (spaces cause `missing separator`!).\n- **Default target (Erratum E-15):** Running bare `make` executes the **first** target in the file (conventionally `all:`), NOT alphabetically or named `main`.\n- **Automatic variables:**\n  - **`$@`**: target name\n  - **`$<`**: **first** prerequisite only\n  - **`$^`**: **all** prerequisites (deduplicated)\n- **Pattern/suffix rules & substitutions:** `.c.o:` (or `%.o: %.c`) and `$(SRCS:.c=.o)`.\n- **`.PHONY: all clean install`:** Prevents `make clean` from doing nothing if a file literally named `clean` exists!",
    examTips: "Memorize **`$@` (target)**, **`$<` (first dep)**, **`$^` (all deps)**, **literal TAB indentation**, and that `make` builds the **first target** by default.",
    relatedIds: ["compile-link", "static-vs-dynamic"],
    externalLinks: [
      { label: "GNU Make Manual — Automatic Variables", url: "https://www.gnu.org/software/make/manual/html_node/Automatic-Variables.html" }
    ]
  },

  // ======================== MODULE 10 ========================
  {
    id: "osi-vs-dod",
    term: "RFCs & OSI (7-Layer) vs. DoD/Internet (4-Layer) Models",
    aliases: ["OSI", "DoD", "RFC", "encapsulation", "RFC 791"],
    caseSensitiveAliases: ["OSI", "DoD", "RFC"],
    moduleId: 10,
    lessonId: "M10-L1",
    shortSummary: "Layered networking architectures: OSI splits into 7 layers (Physical..Application), while the Internet DoD stack merges them into 4 (Link, Internet, Transport, Application).",
    intuition: "Sending a network packet is like mailing a letter inside Russian nesting dolls: the Application writes the letter, Transport stamps port numbers on the envelope, IP writes the street address, and Ethernet adds the local truck tag.",
    deepDive: "Lecture 11 Slides 3–8 map Internet standards (**RFCs** published by IETF/ISOC) and protocol layers:\n- **OSI 7 Layers:** 1 Physical (bits) -> 2 Data Link (frames/MAC) -> 3 Network (packets/IP) -> 4 Transport (segments/TCP,UDP) -> 5 Session (RPC) -> 6 Presentation (XDR/TLS/encoding) -> 7 Application (HTTP/SMTP/DNS).\n- **DoD / TCP-IP 4 Layers:**\n  1. **Link / Network Access** (= OSI 1–2: Ethernet, Wi-Fi)\n  2. **Internet** (= OSI 3: **IP**, ICMP)\n  3. **Transport** (= OSI 4: **TCP**, **UDP**)\n  4. **Application** (= OSI 5–7: HTTP, DNS, SMTP, IMAP, POP3, SSH).",
    table: {
      headers: ["OSI Layer", "DoD Layer", "PDU / Unit", "Examples"],
      rows: [
        ["7 App / 6 Pres / 5 Sess", "Application", "Message / Data", "HTTP, DNS, SMTP, RPC, XDR"],
        ["4 Transport", "Transport", "Segment / Datagram", "TCP, UDP"],
        ["3 Network", "Internet", "Packet", "IPv4 (RFC 791), IPv6, ICMP"],
        ["2 Data Link / 1 Physical", "Network Access (Link)", "Frame / Bits", "Ethernet, Wi-Fi"]
      ]
    },
    examTips: "Know where **RPC** (OSI Layer 5 Session) and **XDR** (OSI Layer 6 Presentation) sit, and remember **RFC 791 = IPv4**, **RFC 1035 = DNS**, **RFC 2616 = HTTP/1.1**.",
    relatedIds: ["ip-routing", "tcp-vs-udp", "sockets", "nfs-proc-sys"],
    externalLinks: [
      { label: "IETF RFC Index", url: "https://www.rfc-editor.org/" }
    ]
  },
  {
    id: "ip-routing",
    term: "IP Addressing (IPv4 vs. IPv6), Private Ranges & Routing",
    aliases: ["IPv4", "IPv6", "private IP", "RFC 1918", "192.168"],
    caseSensitiveAliases: ["IPv4", "IPv6"],
    moduleId: 10,
    lessonId: "M10-L2",
    shortSummary: "Best-effort packet addressing across networks: 32-bit IPv4 (including non-routable RFC 1918 private blocks) vs. 128-bit IPv6.",
    intuition: "IP is like the postal envelope's zip-code + street address: routers look at the destination IP to forward each packet hop-by-hop, without promising packets arrive in order or at all (that's TCP's job!).",
    deepDive: "**IP (Internet Protocol, RFC 791)** provides **connectionless, unreliable, best-effort packet delivery** and routing across interconnected networks (Erratum E-16: packet ordering and retransmission belong to **TCP**, NOT IP!).\n\n- **IPv4:** **32-bit** addresses (`4.3 × 10^9`), written in dotted quad (`192.168.1.1`).\n  - **Private / non-routable RFC 1918 blocks** (used behind NAT): `10.0.0.0/8`, `172.16.0.0/12` (`172.16`–`172.31`), `192.168.0.0/16`.\n- **IPv6:** **128-bit** addresses (`3.4 × 10^38`), written as 8 hex groups (`2001:db8::1`).",
    examTips: "Erratum E-16: **IP** handles addressing & routing only; **TCP** handles reliability, ordering, retransmission, and congestion control!",
    relatedIds: ["osi-vs-dod", "dns", "tcp-vs-udp"],
    externalLinks: [
      { label: "RFC 1918 — Private Internets", url: "https://www.rfc-editor.org/rfc/rfc1918" }
    ]
  },
  {
    id: "dns",
    term: "DNS (Domain Name System — RFC 1035)",
    aliases: ["DNS", "/etc/hosts", "nslookup", "dig", "whois", "root name servers"],
    caseSensitiveAliases: ["DNS"],
    moduleId: 10,
    lessonId: "M10-L2",
    shortSummary: "Hierarchical distributed directory translating human hostnames (example.com) into IP addresses, superseding local /etc/hosts files.",
    intuition: "Before DNS, everyone kept one giant address book (`/etc/hosts`) copied by hand. DNS replaced it with a worldwide tree: Root servers (`.`) point to `.ro`/`.com`, which point to `unibuc.ro`.",
    deepDive: "**DNS (RFC 1035)** replaced the unscalable `/etc/hosts` flat file (still checked locally first on most Linux hosts via `/etc/nsswitch.conf`).\n\nResolution walks a hierarchy: Local stub resolver -> Recursive ISP/local DNS resolver -> **13 logical Root Name Server clusters** (`.`) -> Top-Level Domain (TLD, `.com`/`.ro`) -> Authoritative Name Server for the domain.\n\nDiagnostic tools from Lecture 11 Slide 12: **`dig`**, **`nslookup`**, **`whois`** (domain registration metadata), and `host`.",
    examTips: "Remember **RFC 1035** for DNS, `/etc/hosts` for static local overrides, and **`nslookup` / `dig` / `whois`** as the slide-listed lookup tools.",
    relatedIds: ["ip-routing", "http-email", "osi-vs-dod"],
    externalLinks: [
      { label: "RFC 1035 — Domain Names", url: "https://www.rfc-editor.org/rfc/rfc1035" }
    ]
  },
  {
    id: "sockets",
    term: "Network Sockets, 5-Tuple & Port Multiplexing",
    aliases: ["socket", "sockets", "5-tuple", "/etc/services", "inetd", "xinetd"],
    moduleId: 10,
    lessonId: "M10-L3",
    shortSummary: "Bidirectional IPC endpoint identified by the 5-tuple <proto, srcIP:srcPort, dstIP:dstPort>, allowing thousands of simultaneous connections on one server port.",
    intuition: "A server IP is a hotel's street address, port `443` is the front reception desk, and the **5-tuple** (`<TCP, clientIP:54321, serverIP:443>`) is the unique room key keeping two guests' conversations completely separate.",
    deepDive: "Lecture 11 Slides 13–15 define a network connection uniquely by its **5-tuple**:\n`<protocol, srcIP:srcPort, dstIP:dstPort>`\n\n- Well-known port-to-service names live in **`/etc/services`** (e.g., `22` SSH, `25` SMTP, `80` HTTP, `443` HTTPS).\n- Clients use **ephemeral source ports** so two tabs hitting `example.com:443` get different `srcPort`s and never collide.\n- **`inetd` / `xinetd`:** Legacy superservers that listened on multiple ports and launched the corresponding daemon on demand, wiring `stdin`/`stdout` directly to the accepted socket.",
    examTips: "Write out the exact **5-tuple**: `<proto, srcIP, srcPort, dstIP, dstPort>`, and remember `/etc/services` maps service names to port numbers.",
    relatedIds: ["tcp-vs-udp", "osi-vs-dod", "http-email"],
    externalLinks: [
      { label: "socket(7) Linux Manual", url: "https://man7.org/linux/man-pages/man7/socket.7.html" }
    ]
  },
  {
    id: "tcp-vs-udp",
    term: "TCP Byte-Stream vs. UDP Datagrams",
    aliases: ["TCP", "UDP", "SOCK_STREAM", "SOCK_DGRAM", "byte stream"],
    caseSensitiveAliases: ["TCP", "UDP"],
    moduleId: 10,
    lessonId: "M10-L3",
    shortSummary: "TCP provides reliable, ordered, congestion-controlled byte streams (no message boundaries); UDP sends fast, unreliable discrete datagrams (preserves boundaries).",
    intuition: "**TCP** is a continuous water hose (two `write()` pours merge into one stream, so your app needs a delimiter); **UDP** is mailing postcards (each `sendto()` stays separate, though a postcard can vanish or arrive late).",
    deepDive: "Contrast the two Transport protocols (Lecture 11, Slides 10 & 14):\n- **TCP (`SOCK_STREAM`):** Connection-oriented (3-way handshake), **reliable** (ACKs + retransmission), **ordered**, flow/congestion controlled, **byte-stream** semantics—calling `send(40B)` then `send(60B)` can arrive at `recv()` as one 100 B chunk or three 33/33/34 B chunks! Application protocols (like HTTP) must add explicit framing (`\\r\\n` or `Content-Length`).\n- **UDP (`SOCK_DGRAM`):** Connectionless, **unreliable/unordered**, zero retransmission, **preserves message boundaries** (one `sendto()` matches one `recvfrom()`, truncating excess bytes if receiver buffer is too small).",
    examTips: "Classic exam question: *If sender calls `write(40)` then `write(60)` over TCP, is receiver guaranteed two `recv()` calls of 40 and 60?* **NO**—TCP is a byte stream with zero message boundaries!",
    relatedIds: ["sockets", "ip-routing", "osi-vs-dod"],
    externalLinks: [
      { label: "RFC 9293 — TCP Specification", url: "https://www.rfc-editor.org/rfc/rfc9293" }
    ]
  },
  {
    id: "http-email",
    term: "Application Protocols: HTTP/HTTPS & Email (SMTP, POP3, IMAP)",
    aliases: ["HTTP", "HTTPS", "SMTP", "POP3", "IMAP", "SPF", "DKIM", "DMARC", "mbox", "maildir"],
    caseSensitiveAliases: ["HTTP", "HTTPS", "SMTP", "POP3", "IMAP", "SPF", "DKIM", "DMARC"],
    moduleId: 10,
    lessonId: "M10-L4",
    shortSummary: "Plaintext text-command protocols on well-known TCP ports: HTTP (80/443), SMTP push (25), POP3 download-delete (110/995), and IMAP server-sync (143/993).",
    intuition: "`SMTP` is the mail truck delivering letters between post offices (port 25); `POP3` dumps your mailbox into your bag and empties the box; `IMAP` lets your phone, laptop, and webmail view the same synced folders.",
    deepDive: "Lecture 11 Slides 16–19 cover core web & email RFCs:\n- **HTTP/1.1 (RFC 2616, port 80; HTTPS = TLS port 443):** Stateless request/response (`GET / HTTP/1.1` + `Host:` header, testable raw via `telnet`, `curl`, `wget`, `lynx`, `w3m`).\n- **SMTP (RFC 821, port 25):** Pushes mail from sender/MTA to recipient mail server.\n- **POP3 (RFC 1939, ports 110 / 995 TLS):** Downloads and traditionally deletes from server.\n- **IMAP (RFC 3501, ports 143 / 993 TLS):** Keeps mail synced on server across devices.\n- **Storage:** `mbox` (single giant file per folder, locking risk) vs. `maildir` (1 file per message).\n- **Anti-spam:** Reverse DNS, SMTP AUTH, **SPF** (authorized sender IP DNS record), **DKIM** (cryptographic signature), **DMARC** (policy tying SPF/DKIM to `From:`).",
    examTips: "Memorize the RFCs & ports: **HTTP 80 (RFC 2616)**, **HTTPS 443**, **SMTP 25 (RFC 821)**, **POP3 110/995 (RFC 1939)**, **IMAP 143/993 (RFC 3501)**.",
    relatedIds: ["sockets", "tcp-vs-udp", "dns"],
    externalLinks: [
      { label: "MDN — HTTP Overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview" }
    ]
  },

  // ======================== MODULE 11 ========================
  {
    id: "git-areas",
    term: "Git's 3 Local Areas & Content-Addressed Snapshots",
    aliases: ["Staging Area", "Working Directory", "git add", "git commit", ".gitignore"],
    moduleId: 11,
    lessonId: "M11-L1",
    shortSummary: "Git tracks snapshots across Working Directory (edits), Staging Area/Index (next commit draft), and Local .git Repository (immutable SHA-1 commit DAG).",
    intuition: "Working Directory is your workbench, Staging Area (`git add`) is the shipping box you pack selectively, and `git commit` seals that box with a permanent tamper-proof hash.",
    deepDive: "Every local Git repo has **3 areas** (plus optional Remote repos):\n1. **Working Directory:** Checked-out files you edit.\n2. **Staging Area (Index):** Prepared snapshot built by `git add`.\n3. **Local Repository (`.git/`):** Immutable commit objects linked to parent SHA-1 hashes.\n\nKey inspection commands: `git status`, `git diff` (Working vs. Index), `git diff --staged` (Index vs. `HEAD`), and `.gitignore` (ignores untracked files only; already-tracked files must be removed from index with `git rm --cached`).",
    examTips: "Trap: adding a previously committed file to `.gitignore` does NOT untrack it—you must run `git rm --cached <file>`!",
    relatedIds: ["git-branch-merge", "git-remotes"],
    externalLinks: [
      { label: "Pro Git Book — Recording Changes", url: "https://git-scm.com/book/en/v2" }
    ]
  },
  {
    id: "git-branch-merge",
    term: "Git Branches, Fast-Forward vs. 3-Way Merge & Detached HEAD",
    aliases: ["fast-forward", "3-way merge", "merge conflict", "detached HEAD", "git branch"],
    moduleId: 11,
    lessonId: "M11-L3",
    shortSummary: "Branches are lightweight movable 40-char commit pointers; merging fast-forwards linear history or creates a 2-parent merge commit (resolving <<<<<<< ======= >>>>>>> conflicts).",
    intuition: "A Git branch isn't a copied folder—it's just a sticky note (`main` or `feature`) pinned onto one commit, while `HEAD` is the arrow saying which sticky note you're currently standing on.",
    deepDive: "- **`git checkout -b feat` / `git switch -c feat`:** Creates and switches to `feat`.\n- **Fast-forward merge:** If `main` hasn't diverged since `feat` branched, Git simply slides `main`'s pointer forward—zero merge commit needed.\n- **3-way merge:** If both branches added commits, Git compares common ancestor + both tips and creates a **2-parent merge commit**.\n- **Merge conflicts:** Marked with `<<<<<<< HEAD`, `=======`, `>>>>>>> branch`. Edit to resolve, then `git add` + `git commit`.\n- **Detached HEAD:** `HEAD` points directly to a raw commit hash instead of a branch ref.",
    examTips: "A merge conflict ends only after you manually remove the `<<<<<<<`/`=======`/`>>>>>>>` markers, run **`git add`**, and **`git commit`**!",
    relatedIds: ["git-areas", "git-remotes"],
    externalLinks: [
      { label: "Pro Git Book — Branching & Merging", url: "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging" }
    ]
  },
  {
    id: "git-remotes",
    term: "Git Remotes: fetch, pull & push",
    aliases: ["git fetch", "git pull", "git push", "non-fast-forward"],
    moduleId: 11,
    lessonId: "M11-L4",
    shortSummary: "git fetch safely downloads remote commits into origin/main without altering local branches; git pull runs fetch + merge/rebase; git push uploads local commits.",
    intuition: "`git fetch` reads your teammate's updates onto a side table (`origin/main`) without touching your desk; `git pull` dumps them right onto your active branch.",
    deepDive: "- **`git fetch origin`:** Downloads new objects & updates remote-tracking refs (`origin/main`) safely without modifying your Working Directory.\n- **`git pull`:** Equivalent to `git fetch` followed by `git merge` (or `git rebase` with `--rebase`).\n- **`git push origin main`:** Sends local commits to remote. Rejected with **`non-fast-forward`** if the remote received other commits first—always `git pull` (integrate) before retrying `push`.",
    examTips: "Safe rule: `git fetch` never causes merge conflicts in your working files; `git pull` can!",
    relatedIds: ["git-areas", "git-branch-merge", "ssh-keys"],
    externalLinks: [
      { label: "Pro Git Book — Working with Remotes", url: "https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes" }
    ]
  },

  // ======================== MODULE 12 ========================
  {
    id: "ssh-keys",
    term: "SSH Asymmetric Keys, scp & sftp (Port 22)",
    aliases: ["SSH", "authorized_keys", "scp", "sftp", "ssh-keygen"],
    caseSensitiveAliases: ["SSH"],
    moduleId: 12,
    lessonId: "M12-L1",
    shortSummary: "Encrypted remote login & file transfer over TCP port 22 using asymmetric key pairs: public key goes in server ~/.ssh/authorized_keys, private key never leaves client.",
    intuition: "Your **public key** (`~/.ssh/id_ed25519.pub`) is an open padlock you install on any server's `~/.ssh/authorized_keys`; only your **private key** (`id_ed25519`) can unlock the challenge—and you never send the key across the wire.",
    deepDive: "SSH (**TCP port 22**) replaces plaintext `telnet`:\n- **Key generation (`ssh-keygen`):** Creates a private key (`chmod 600` on client—**never** share or upload!) and a `.pub` public key copied into remote `~/.ssh/authorized_keys` (`chmod 600`).\n- **Challenge-response auth:** Server encrypts/challenges using the public key; client signs with the private key locally.\n- **File transfers over SSH:** `scp src user@host:dst` (one-shot copy) and `sftp user@host` (interactive remote file session).",
    examTips: "Never confuse which key goes where: **public key** -> server `~/.ssh/authorized_keys`; **private key** -> stays strictly on your client with `0600` permissions!",
    relatedIds: ["sockets", "http-email", "git-remotes"],
    externalLinks: [
      { label: "OpenSSH Manual Pages", url: "https://www.openssh.com/manual.html" }
    ]
  },
  {
    id: "tar-gzip",
    term: "Archiving (tar) & Compression (gzip, bzip2, xz, zip)",
    aliases: ["tar", "gzip", "bzip2", "-czvf", "-xzvf"],
    moduleId: 12,
    lessonId: "M12-L2",
    shortSummary: "Unix separates bundling files into one stream (tar) from compressing that stream (gzip -z, bzip2 -j, xz -J); flag order matters before -f.",
    intuition: "`tar` packs 500 small toys into one big cardboard box (`.tar`), and `gzip` vacuums the air out of the box (`.tar.gz`). Notice `f` must sit right next to the filename!",
    deepDive: "Unix follows 'do one thing well': **`tar`** bundles directories/permissions/symlinks into a single archive without compression; **`gzip`/`bzip2`/`xz`** compress a single byte stream.\n\n- **Create:** `tar -czvf arch.tar.gz dir/` (`-c` create, `-z` gzip, `-v` verbose, **`-f` filename next**).\n- **List:** `tar -tf arch.tar.gz`\n- **Extract to dir:** `tar -xzvf arch.tar.gz -C /target/dir`\n- **Compression flags:** `-z` = `gzip` (`.gz`), `-j` = `bzip2` (`.bz2`), `-J` = `xz` (`.xz`).\n- **Flag-order bug:** `tar -czfv out.tar.gz dir` fails because `tar` interprets **`v`** as the filename after `-f`!",
    examTips: "Classic trap: **`-f` MUST be immediately followed by the archive filename** (`-czvf file.tar.gz`, NOT `-czfv file.tar.gz`)!",
    relatedIds: ["unix-file-types", "apt-dpkg"],
    externalLinks: [
      { label: "GNU tar Manual", url: "https://www.gnu.org/software/tar/manual/" }
    ]
  },
  {
    id: "apt-dpkg",
    term: "Debian Package Management (dpkg vs. apt)",
    aliases: ["apt", "dpkg", "apt update", "apt upgrade"],
    moduleId: 12,
    lessonId: "M12-L3",
    shortSummary: "Low-level local installer (dpkg -i .deb) vs. high-level repository resolver (apt) that fetches packages and resolves transitive dependencies automatically.",
    intuition: "`dpkg` is a wrench that installs one `.deb` file you already downloaded (failing if prerequisites are missing); `apt` is the full dealership that checks the online catalog (`apt update`) and downloads all needed dependencies automatically.",
    deepDive: "- **`dpkg -i pkg.deb` / `dpkg -l`:** Installs or queries local `.deb` packages directly—does **NOT** fetch missing dependencies from remote repos.\n- **`sudo apt update`:** Refreshes the local package index lists from `/etc/apt/sources.list` (does not upgrade installed packages!).\n- **`sudo apt upgrade`:** Actually downloads and installs newer versions of installed packages based on the cached index.\n- **`sudo apt install pkg`:** Resolves dependencies and invokes `dpkg` under the hood.",
    examTips: "Never forget: **`apt update`** refreshes the *package list*, while **`apt upgrade`** actually installs newer packages!",
    relatedIds: ["tar-gzip", "vim-tmux"],
    externalLinks: [
      { label: "Debian Package Management", url: "https://www.debian.org/doc/manuals/debian-reference/ch02.en.html" }
    ]
  },
  {
    id: "vim-tmux",
    term: "Terminal Productivity: vim & tmux",
    aliases: ["vim", "tmux", "Ctrl-b"],
    moduleId: 12,
    lessonId: "M12-L3",
    shortSummary: "Modal text editor vim (Normal vs Insert vs Command-line :wq) and terminal multiplexer tmux (detachable sessions via Ctrl-b d surviving SSH drops).",
    intuition: "`vim` keeps your hands on the home row by switching modes (Normal = navigation/edits, Insert = typing); `tmux` keeps remote programs alive in a persistent virtual terminal even if your Wi-Fi disconnects.",
    deepDive: "**`vim` Modes:**\n- **Normal mode (`Esc`):** Navigate (`h/j/k/l`), delete line (`dd`), undo (`u`).\n- **Insert mode (`i`, `a`, `o`):** Type literal text.\n- **Command-line (`:`):** `:w` save, `:q` quit, `:wq` save & quit, `:q!` quit without saving.\n\n**`tmux` Sessions:** Default prefix **`Ctrl-b`**:\n- `Ctrl-b d`: detach (processes keep running on the remote host!)\n- `tmux attach`: reattach to running session\n- `Ctrl-b %` / `\"`: split vertical / horizontal panes.",
    examTips: "Know `:wq` vs `:q!` in `vim`, and `Ctrl-b d` + `tmux attach` for surviving SSH disconnects.",
    relatedIds: ["ssh-keys", "apt-dpkg"],
    externalLinks: [
      { label: "tmux Wiki / Getting Started", url: "https://github.com/tmux/tmux/wiki/Getting-Started" }
    ]
  },
  {
    id: "latex",
    term: "LaTeX Document Preparation & Math Mode",
    aliases: ["LaTeX", "\\documentclass", "\\usepackage", "\\begin{document}"],
    moduleId: 12,
    lessonId: "M12-L4",
    shortSummary: "Structured markup typesetting system splitting preamble (\\documentclass, \\usepackage) from document body, with $...$ inline and \\[...\\] display math.",
    intuition: "Instead of dragging margins manually like Word, LaTeX separates *what something is* (`\\section`, `\\frac{a}{b}`) from *how it looks*, compiling `.tex` into publication-grade `.pdf`.",
    deepDive: "Every LaTeX source file splits into two halves:\n1. **Preamble:** `\\documentclass{article}`, `\\usepackage{amsmath}`, `\\title{...}`, `\\author{...}`.\n2. **Body:** Inside `\\begin{document} ... \\end{document}` (`\\maketitle`, `\\section{...}`).\n\n**Special Characters Trap:** `# $ % & _ { }` have special meanings in LaTeX and must be escaped (`\\%`, `\\$`, `\\&`, `\\_`), while `\\` starts commands (use `\\textbackslash{}` for a literal backslash!). Math uses `$x^2$` inline or `\\[ ... \\]` / `\\begin{equation}` for display blocks.",
    examTips: "Don't forget to escape **`%`**, **`$`**, **`&`**, **`_`** in normal LaTeX prose, and remember packages (`\\usepackage`) go in the **preamble** before `\\begin{document}`.",
    relatedIds: ["vim-tmux", "compile-link"],
    externalLinks: [
      { label: "Overleaf — Learn LaTeX in 30 Minutes", url: "https://www.overleaf.com/learn/latex/Learn_LaTeX_in_30_minutes" }
    ]
  }
];
