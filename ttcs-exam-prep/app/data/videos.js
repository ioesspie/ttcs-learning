window.TTCS_VIDEOS = [
  {
    id: "vid-linux-100s",
    youtubeId: "rrB13utjYV4",
    title: "Linux in 100 Seconds",
    channel: "Fireship",
    duration: "1:58",
    moduleId: 1,
    lessonIds: ["M1-L1", "M1-L3"],
    whyWatch: "Rapid bird's-eye mental map of what the Linux kernel actually is versus user-space GNU tools and shells—perfect before diving into Course 1 & Lecture 2 details.",
    conceptsCovered: ["Kernel vs. User Space", "GNU System Programs", "Process & Syscall Boundary"]
  },
  {
    id: "vid-boot-process",
    youtubeId: "XpFsMB6FoOs",
    title: "How Does Linux Boot Process Work?",
    channel: "Bit Byte Talks",
    duration: "13:27",
    moduleId: 1,
    lessonIds: ["M1-L2", "M1-L3"],
    whyWatch: "Walks visually through every boot baton pass tested in TTCS: BIOS/UEFI POST, MBR/GPT, GRUB2 loading vmlinuz + initramfs, and starting PID 1.",
    conceptsCovered: ["BIOS vs. UEFI", "MBR & GRUB2", "vmlinuz & initramfs", "PID 1 init/systemd"]
  },
  {
    id: "vid-linux-dirs",
    youtubeId: "42iQKuQodW4",
    title: "Linux Directories Explained in 100 Seconds",
    channel: "Fireship",
    duration: "2:17",
    moduleId: 2,
    lessonIds: ["M2-L2", "M8-L2"],
    whyWatch: "Quickly locks in what `/bin`, `/boot`, `/dev`, `/etc`, `/proc`, `/tmp`, and `/var` hold so you recognize paths instantly in `fstab`, `syslog`, and permission questions.",
    conceptsCovered: ["FHS Directory Tree", "/boot /dev /etc /proc", "Single Root Hierarchy"]
  },
  {
    id: "vid-unix-pipeline",
    youtubeId: "bKzonnwoR2I",
    title: "Unix Pipeline (Brian Kernighan)",
    channel: "Computerphile",
    duration: "13:03",
    moduleId: 3,
    lessonIds: ["M3-L2", "M4-L3", "M6-L1"],
    whyWatch: "Told by Unix co-creator Brian Kernighan himself—explains why `|` and composable text filters (`grep`, `sed`, `awk`, `cut`) remain the heart of Unix.",
    conceptsCovered: ["Unix Philosophy", "Pipes (|)", "Standard Streams (stdin/stdout)", "Composable Filters"]
  },
  {
    id: "vid-regex-intro",
    youtubeId: "7DG3kCDx53c",
    title: "Introduction to Regular Expressions",
    channel: "The Coding Train",
    duration: "16:34",
    moduleId: 3,
    lessonIds: ["M3-L3", "M6-L3"],
    whyWatch: "Visualizes anchors (`^`, `$`), character classes (`[...]`), and quantifiers (`*`, `+`, `?`)—reinforcing why regex `*` differs from shell globbing `*`.",
    conceptsCovered: ["Anchors ^ and $", "Character Classes", "Quantifiers * + ?", "Regex Pattern Matching"]
  },
  {
    id: "vid-fork-process",
    youtubeId: "ss1-REMJ9GA",
    title: "Creating new processes with fork()!",
    channel: "Jacob Sorber",
    duration: "12:49",
    moduleId: 4,
    lessonIds: ["M4-L1", "M4-L2"],
    whyWatch: "Shows live C code for `fork()` and PIDs—making it crystal clear why child processes inherit copies of memory/descriptors and how shells spawn commands.",
    conceptsCovered: ["fork() & PIDs", "Parent vs. Child Processes", "Process Memory Isolation"]
  },
  {
    id: "vid-bash-100s",
    youtubeId: "I4EWvMFj37g",
    title: "Bash in 100 Seconds",
    channel: "Fireship",
    duration: "2:06",
    moduleId: 5,
    lessonIds: ["M5-L1", "M5-L3"],
    whyWatch: "Crisp 2-minute refresher on shebangs (`#!/bin/bash`), variables, `$()`, loops, and exit codes right before practicing Module 5 scripting traces.",
    conceptsCovered: ["Shebang (#!)", "Variables & Quoting", "Conditionals & Loops", "Exit Status"]
  },
  {
    id: "vid-systemd-full",
    youtubeId: "Kzpm-rGAXos",
    title: "Systemd Explained: How to Manage Linux Services Easily",
    channel: "Learn Linux TV",
    duration: "44:48",
    moduleId: 7,
    lessonIds: ["M7-L1", "M7-L2"],
    whyWatch: "Watch the first ~12 minutes for a clear practical walkthrough of `systemd` units, `systemctl start/enable/status`, and why `systemd` replaced SysV scripts.",
    conceptsCovered: ["systemd Units & Targets", "systemctl start vs. enable", "Unit File Anatomy"]
  },
  {
    id: "vid-fs-structure",
    youtubeId: "HbgzrKJvDRw",
    title: "Linux File System/Structure Explained!",
    channel: "DorianDotSlash",
    duration: "15:15",
    moduleId: 8,
    lessonIds: ["M8-L2", "M8-L4"],
    whyWatch: "Bridges directory layout with how VFS mounts physical partitions and virtual pseudo-filesystems (`/proc`, `/sys`, `/dev`) seamlessly under `/`.",
    conceptsCovered: ["VFS Mounting", "/dev Block & Char Nodes", "/proc & /sys Pseudo-FS"]
  },
  {
    id: "vid-c-100s",
    youtubeId: "U3aXWizDbQ4",
    title: "C in 100 Seconds",
    channel: "Fireship",
    duration: "1:58",
    moduleId: 9,
    lessonIds: ["M9-L1", "M9-L2"],
    whyWatch: "Connects C compilation (`gcc`), pointers, `malloc`/`free` (Heap vs. Stack), and binary executables in under two minutes.",
    conceptsCovered: ["C Compilation", "Pointers & Heap/Stack", "Native Machine Binaries"]
  },
  {
    id: "vid-osi-model",
    youtubeId: "vv4y_uOneC0",
    title: "OSI Model Explained | OSI Animation | OSI 7 Layers",
    channel: "TechTerms",
    duration: "16:38",
    moduleId: 10,
    lessonIds: ["M10-L1"],
    whyWatch: "Step-by-step animated packet journey through all 7 OSI layers—pairs directly with Lecture 11 Slide 7's OSI-to-DoD layer mapping table.",
    conceptsCovered: ["OSI 7 Layers", "Encapsulation (Frame/Packet/Segment)", "DoD Mapping"]
  },
  {
    id: "vid-dns-works",
    youtubeId: "mpQZVYPuDGU",
    title: "How a DNS Server (Domain Name System) works",
    channel: "PowerCert Animated Videos",
    duration: "6:00",
    moduleId: 10,
    lessonIds: ["M10-L2"],
    whyWatch: "One of the clearest 6-minute animations of recursive resolvers, Root name servers, TLD servers, and authoritative DNS lookups (RFC 1035).",
    conceptsCovered: ["DNS Hierarchy", "Root / TLD / Authoritative Servers", "Hostname to IP Resolution"]
  },
  {
    id: "vid-tcp-udp",
    youtubeId: "uwoD5YsGACg",
    title: "TCP vs UDP Comparison",
    channel: "PowerCert Animated Videos",
    duration: "18:46",
    moduleId: 10,
    lessonIds: ["M10-L3"],
    whyWatch: "Visually contrasts TCP's 3-way handshake, ACKs, ordering, and retransmission against UDP's connectionless datagrams.",
    conceptsCovered: ["TCP Reliability & Ordering", "UDP Datagrams", "Ports & Multiplexing"]
  },
  {
    id: "vid-git-100s",
    youtubeId: "hwP7WQkmECE",
    title: "Git Explained in 100 Seconds",
    channel: "Fireship",
    duration: "2:01",
    moduleId: 11,
    lessonIds: ["M11-L1", "M11-L3"],
    whyWatch: "Ultra-dense visual recap of `init`, `add`, `commit`, branches, and merges for Module 11 bonus lab preparation.",
    conceptsCovered: ["Git Staging & Commits", "Branching & Merging", "Remotes"]
  }
];
