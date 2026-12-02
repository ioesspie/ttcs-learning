window.TTCS_LESSONS_7_8 = [
  // ======================== MODULE 7 ========================
  {
    id: "M7-L1",
    moduleId: 7,
    lessonNumber: 1,
    title: "Evolution of Linux Init: System V → Upstart → systemd",
    readMinutes: 7,
    lectureRefs: "Lecture 7, Slides 3–15",
    interactiveWidget: "systemd-boot-anim",
    intuition: "When Linux boots, dozens of background services (networking, logging, cron, SSH, GUI) need to start. Early **System V** started them strictly one-by-one in alphabetical order (`S01...`, `S02...`). Then **Upstart** made boot *event-driven* ('start SSH as soon as the network-up event fires!'). Finally, modern **systemd** built a full *dependency graph* so unrelated services launch in parallel as soon as their prerequisites are satisfied.",
    sections: [
      {
        heading: "User vs. System Perspective",
        body: "User commands access OS services either directly via **system calls** (inside the kernel) or indirectly via **user-space servers/daemons** over IPC (shared memory or message passing). System services are started when the OS boots by `init`, run continuously, and support standard actions: `start`, `stop`, `reload`, and `status`."
      },
      {
        heading: "The 3 Init Generations: System V, Upstart, and `systemd`",
        body: "Linux/Unix systems manage boot-time services using one of three architectures:",
        table: {
          headers: ["System", "Config Locations", "How Services Start", "CLI Tool"],
          rows: [
            ["System V", "`/etc/inittab`, `/etc/rc*.d/`, `/etc/init.d/`", "Symlinks `S`+2 digits (start, e.g. `S05rc.local`) / `K`+2 digits (kill) in **lexicographic order**; LSB header `# Default-Start 2 3 4 5`", "`service`, `update-rc.d`, `chkconfig`, `bum`"],
            ["Upstart", "`/etc/init/*.conf` (e.g. `tty1.conf` with `respawn`, `exec /sbin/getty -8 38400 tty1`; watched via `inotify`)", "**Event-driven** (`start on`, `stop on`, `respawn`, `exec`); events `startup`, `starting`, `started`, `stopping`, `stopped`; user mode (`PID > 1`) configs in `$XDG_CONFIG_HOME/upstart`, `$HOME/.init/`, `$XDG_CONFIG_DIRS/upstart`, `/usr/share/upstart/sessions`", "`initctl list|status|start|stop|emit` (`goal/current`)"],
            ["systemd", "`/etc/systemd/system/`, `/lib/systemd/system/` (plus `/dev/initctl` or `/run/initctl` FIFO for Upstart compat)", "**Dependency-based** across **12 unit types** (`service`, `target`, `device`, `mount`, `timer`, ...); **targets** replace runlevels (`multi-user.target`, `graphical.target`, `default.target`)", "`systemctl list-units|start|stop|restart|enable|disable`"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Inspecting `/etc/rc3.d/` vs. `systemctl`",
      code: "$ ls -l /etc/rc3.d/\nK01ssh -> ../init.d/ssh\nS01rsyslog -> ../init.d/rsyslog\nS02cron -> ../init.d/cron\n$ systemctl restart ssh.service",
      steps: [
        "In `/etc/rc3.d/`: `K01ssh` disables/stops `ssh` when entering runlevel 3; `S01rsyslog` starts before `S02cron` strictly due to **lexicographic order** (`S01` < `S02`).",
        "Under `systemd`, `systemctl restart ssh.service` handles stopping/starting cleanly while respecting unit dependencies (`After=network.target`)."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Typos Fixed (Lecture 7, Slides 9, 11, 14, 15)",
        body: "Note exact CLI/path spellings: `service --status-all` (two dashes, not `-status-all`), `init --user` / `systemctl --user` (two dashes), `/etc/systemd/system` (not `/etc/system/system`), and `default.target` / `multi-user.target` (dots, not hyphens or spaces)."
      }
    ],
    sanityChecks: [
      {
        question: "In System V, what prefix disables a service symlink in `/etc/rc3.d/`, and what determines the execution order?",
        answer: "`K` + 2 digits (e.g., `K01ssh`) disables/kills it; execution order is **lexicographic** order of the symlink names."
      }
    ],
    goDeeper: [
      {
        label: "systemd Official Documentation Portal",
        url: "https://www.freedesktop.org/wiki/Software/systemd/",
        note: "Architecture, targets, and compatibility with SysV init.d scripts"
      }
    ]
  },
  {
    id: "M7-L2",
    moduleId: 7,
    lessonNumber: 2,
    title: "Reading systemd Unit Files & Daemonizing Programs",
    readMinutes: 6,
    lectureRefs: "Lecture 7 (S16–S18), Lecture 8 (S3–S4)",
    intuition: "A **daemon** is a server process that quietly runs in the background with **no keyboard or terminal screen** attached—so if you close your SSH terminal, it doesn't die! Turning an ordinary program into a traditional daemon takes 5 deliberate hygiene steps so it won't lock mounted USB drives or crash `printf` calls.",
    sections: [
      {
        heading: "Anatomy of a `systemd` Unit File (`[Unit]`, `[Service]`, `[Install]`)",
        body: "Inspired by XDG `.desktop` files, a `.service` unit file has three main sections (Lecture 7, Slide 17):\n\n- **`[Unit]`:** Metadata, runtime **ordering and dependencies** (`Description=`, `After=network.target auditd.service`, `ConditionPathExists=!/etc/ssh/sshd_not_to_be_run`).\n- **`[Service]`:** How `systemd` starts, reloads, restarts, and stops the daemon (`EnvironmentFile=-/etc/default/ssh`, `ExecStartPre=/usr/sbin/sshd -t`, `ExecStart=`, `ExecReload=`, `KillMode=process`, `Restart=on-failure`, `RestartPreventExitStatus=255`, `Type=notify`).\n- **`[Install]`:** Enable-time target hooks (`WantedBy=multi-user.target`, `Alias=sshd.service`) used when you run `systemctl enable`."
      },
      {
        heading: "The 5 Steps to Daemonize a Traditional Unix Program",
        body: "Why can't a daemon just stay connected to the terminal that launched it? To avoid shell job-control interference, session hangups, and stray console output, Lecture 8 Slide 4 lists 5 mandatory steps:\n\n1. **Detach from the controlling terminal** (via `fork` + `setsid()` in C).\n2. **Change working directory to `/`** (`chdir(\"/\")`) — *crucial!* If a daemon stays inside `/mnt/usb`, an admin could NEVER `umount /mnt/usb` while the daemon runs! Also core files save in CWD.\n3. **Close all inherited open file descriptors** from the parent shell.\n4. **Redirect `stdin`, `stdout`, and `stderr` to `/dev/null`** — keeps FDs `0, 1, 2` open (reads return EOF, writes discard) so C library calls assuming FDs 0–2 won't fail or corrupt real files!\n5. **Use `syslogd`** for logging instead of `fprintf(stderr, ...)`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Key Lines of `ssh.service` (Lecture 7, Slide 17)",
      code: "[Unit]\nDescription=OpenBSD Secure Shell server\nAfter=network.target auditd.service\n\n[Service]\nExecStart=/usr/sbin/sshd -D $SSHD_OPTS\nExecReload=/bin/kill -HUP $MAINPID\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target",
      steps: [
        "`After=network.target`: tells `systemd` to start `sshd` *after* networking is up (`[Unit]`!).",
        "`ExecStart=... -D`: runs `sshd` in foreground-daemon mode so `systemd` supervises `$MAINPID` directly.",
        "`ExecReload=/bin/kill -HUP $MAINPID`: reloads config cleanly on `systemctl reload ssh` using `SIGHUP`.",
        "`WantedBy=multi-user.target`: tells `systemctl enable` to symlink `ssh.service` under `multi-user.target.wants/`."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 7, Slide 16: `[Unit]` vs. `[Install]`)",
        body: "Slide 16 writes `[Install] — used to express dependencies`. Technically, runtime ordering/dependencies (`After=`, `Requires=`, `Wants=`) live in **`[Unit]`**, whereas **`[Install]`** specifies which target wants the unit when enabled (`WantedBy=`, `RequiredBy=`, `Alias=`)."
      },
      {
        kind: "docs",
        title: "Extra Context from Docs (APUE Ch. 13 & `systemd.service(5)`)",
        body: "Notice the difference between traditional daemons (which double-fork and detach themselves) and modern `systemd` services (often launched with `-D` / foreground mode so `systemd` handles logging, restarts, and cgroups for them)."
      }
    ],
    sanityChecks: [
      {
        question: "Why does a daemon redirect FDs 0, 1, 2 to `/dev/null` instead of leaving them completely closed?",
        answer: "If FDs 0, 1, 2 are closed, standard C library functions that write to `stderr` or read `stdin` could fail—or worse, the next `open(\"data.db\")` would get FD `1` and `printf()` would overwrite `data.db`!"
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: systemd.service(5)",
        url: "https://man7.org/linux/man-pages/man5/systemd.service.5.html",
        note: "Authoritative reference for `[Service]` options and `Type=`"
      },
      {
        label: "APUE — Daemon Processes (Ch. 13)",
        url: "http://www.apuebook.com/",
        note: "Classic C code implementing all 5 daemonization steps"
      }
    ]
  },
  {
    id: "M7-L3",
    moduleId: 7,
    lessonNumber: 3,
    title: "System Logging with syslogd / rsyslogd",
    readMinutes: 5,
    lectureRefs: "Lecture 8, Slides 5–8",
    intuition: "Since daemons have no screen to `printf` errors onto, Unix created a central post office for logs called **`syslogd`** (`rsyslogd` on Linux). Any daemon—or shell script via `logger`—drops off messages stamped with *how urgent* it is (`level`) and *who sent it* (`facility`), and `syslog.conf` routes each letter to `/var/log/*`, `/dev/console`, or a remote log server.",
    sections: [
      {
        heading: "How `syslogd` Works & Priority = `level` + `facility`",
        body: "- **Network & Reload:** `syslogd` runs on **UDP port 514** (`/etc/services`) and re-reads `syslog.conf` upon receiving **`SIGHUP`** (`kill -HUP <pid>` or `systemctl reload rsyslog`).\n- **Priority = `(facility, level)`:**\n  - **`level` (`0..7`):** Severity from `0` (emergency—highest) down to `7` (debug—lowest), including alert, critical, error, warning, notice, info. Default: **`LOG_NOTICE` (level 5)**.\n  - **`facility`:** Subsystem sending the message (`kern`, `auth`, `cron`, `mail`, `lpr`, `local0`–`local7`, etc.). Default: **`LOG_USER`**."
      },
      {
        heading: "Inspecting & Sending Logs from CLI",
        body: "- View live appended log lines: **`$ tail -f /var/log/syslog`**.\n- Inspect start/end of files: **`head -n 5 /etc/passwd`**, **`tail -n 20 /var/log/syslog`**.\n- Send a log message from shell scripts: **`$ logger -p user.info \"Some message\"`**."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: `syslog.conf` Routing Rules (Lecture 8, Slide 7)",
      code: "kern.*        /dev/console\nlocal7.debug  /var/log/cisco.log",
      steps: [
        "`kern.* /dev/console`: matches **all severity levels** (`*`) from the kernel facility (`kern`) and prints them straight to `/dev/console`.",
        "`local7.debug /var/log/cisco.log`: matches `local7` messages of severity `debug` (7) and higher (all 0–7!), appending them to `/var/log/cisco.log`."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: Lower Level Number = Higher Severity",
        body: "Don't invert the `0..7` scale! `0` is **emergency** (most severe) and `7` is **debug** (least severe). The default level is `LOG_NOTICE` (`5`), and default facility is `LOG_USER`."
      }
    ],
    sanityChecks: [
      {
        question: "Which UDP port does `syslogd` listen on, and which signal reloads its configuration without restarting?",
        answer: "UDP port **514**, and **`SIGHUP`** (`kill -HUP <pid>`)."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: syslog(3) & logger(1)",
        url: "https://man7.org/linux/man-pages/man1/logger.1.html",
        note: "Facilities, severity levels `0..7`, and `logger -p` syntax"
      }
    ]
  },
  {
    id: "M7-L4",
    moduleId: 7,
    lessonNumber: 4,
    title: "Scheduling & Time: cron, anacron, at, Clocks & time",
    readMinutes: 8,
    lectureRefs: "Lecture 8, Slides 9–21",
    interactiveWidget: "cron-lab",
    intuition: "Unix splits time-based automation across three specialized tools: **`cron`** is an alarm clock for 24/7 servers (checks every minute), **`anacron`** catches up on missed daily/weekly chores on laptops that get turned off overnight, and **`at`** is a single sticky-note reminder ('run this once tomorrow at 3pm').",
    sections: [
      {
        heading: "`crond` & The 5-Field `crontab` Format",
        body: "`crond` wakes every **60 seconds**, checks `/var/spool/cron/crontabs/$USER` and `/etc/crontab` (`/etc/cron.hourly`, `daily`, `weekly`, `monthly`), reloads if spool `mtime` changed, and mails output to owner or `$MAILTO` (or run interactively non-daemonized with `$ cron -f`).\n\n- **Permissions & Env:** `/etc/cron.allow` (takes precedence) & `/etc/cron.deny`. Default env vars: `SHELL=/bin/sh`, `PATH=/usr/bin/:/bin`, `LOGNAME` and `HOME` from `/etc/passwd` (`LOGNAME` cannot be changed!).\n- **Commands:** `crontab <file>` (install), `crontab -e` (launches `$VISUAL`, `$EDITOR`, or `/usr/bin/editor`), `crontab -l` (list), `crontab -r` (delete).\n- **5 Time Fields:** `<min 0-59> <hour 0-23> <dom 1-31> <month 1-12> <dow 0-7 (0&7=Sun, or mon-sun)> <cmd>`.\n  Supports ranges (`8-11`), lists (`1,2,5`), steps (`0-23/2`), and `*`.\n- **The `%` Stdin Rule:** In `<cmd>`, the **first unescaped `%`** becomes a newline and everything after it goes to **`stdin`** (escape literal `%` as `\\%%`, e.g., `date +\\%u`)."
      },
      {
        heading: "`anacron` vs. `at`",
        body: "- **`anacron`:** `/etc/anacrontab` lines have `<period_days> <delay_min> <job_id> <command>`. Records last-run dates in `/var/spool/anacron/<job_id>` so missed runs execute after `<delay_min>` when the PC boots.\n- **`at` / `atd`:** One-off deferred jobs in lettered queues (`a-z`, `A-Z`, default `a`): `at \"4pm + 5 days\"` (finish typing commands with `<EOT>` / `Ctrl-D`), `atq` (list), `atrm <id>` (remove)."
      },
      {
        heading: "HW Clock, System Clock & `time` (`real` / `user` / `sys`)",
        body: "- **HW Clock (RTC/CMOS):** Battery-backed clock running while PC is off (`hwclock --set --date`, `--hctosys`, `--systohc`, `--adjust` via `/etc/adjtime`, `-c` compares every 10s, `--predict`).\n- **System Clock:** Kernel timer interrupt counting seconds since **`1 Jan 1970 00:00:00`** (Unix epoch); `date +%d/%m/%y/%H/%M`.\n- **`time` (builtin vs `/usr/bin/time`):** Prints `real` (wall-clock elapsed), `user` (CPU time in user space), and `sys` (CPU time in kernel). For `time sleep 5`: `real ~ 5s`, `user ~ 0s`, `sys ~ 0s`! On 4-core parallel jobs, `user + sys` can exceed `real`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Why '2nd Saturday' Uses `test $(date +\\%u) -eq 6` (Slide 15)",
      code: "SHELL=/bin/bash\nMAILTO=root\n0 22 * * 1-5   mail -s \"It's 10pm\" joe%Joe,%%Where are your kids?%\n0 4 8-14 * *   test $(date +\\%u) -eq 6 && echo \"2nd Saturday\"",
      steps: [
        "Line 3 runs at `22:00` Mon–Fri (`1-5`) and pipes `Joe,\\n\\nWhere are your kids?\\n` into `mail`'s `stdin` because unescaped `%` turns into newlines.",
        "Line 4 runs at `04:00` on days 8–14 (`8-14`), then tests ISO weekday (`date +%u`, where `6` = Saturday). Notice `\\%u` escapes `%` from `cron`!",
        "Why not write `0 4 8-14 * 6`? Because in standard `cron`, when BOTH `dom` (`8-14`) and `dow` (`6`) are non-`*`, cron runs if **EITHER** matches (OR)—which would fire on all days 8–14 AND every Saturday of the month!"
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Corrections (Lecture 8, Slides 9, 13, 15, 16)",
        body: "1. **Slide 9:** `/etc/crond.daily` is a typo for **`/etc/cron.daily`**.\n2. **Slide 13 vs 15:** Variable dereferencing (`PATH=$HOME/bin:$PATH`) fails in crontab **assignment lines**, NOT inside the **command field** (which runs under `$SHELL`, so `$HOME` works on Slide 15!).\n3. **Slide 16:** `anacron`'s `<job_id>` just names the `/var/spool/anacron/<job_id>` timestamp file—it does NOT strictly have to match a command argument."
      }
    ],
    sanityChecks: [
      {
        question: "Does `0 4 8-14 * 6` mean 'at 04:00 ONLY on the 2nd Saturday of the month'?",
        answer: "**No!** Because `cron` **OR**s `dom` and `dow`, it runs at 04:00 on days 8–14 *plus* every Saturday all month."
      }
    ],
    goDeeper: [
      {
        label: "Crontab Guru — Interactive Schedule Tester",
        url: "https://crontab.guru/",
        note: "Verify 5-field cron schedules and next run times instantly"
      },
      {
        label: "Linux man-pages: crontab(5)",
        url: "https://man7.org/linux/man-pages/man5/crontab.5.html",
        note: "Official `%` stdin rule and `dom`/`dow` OR behavior"
      }
    ]
  },

  // ======================== MODULE 8 ========================
  {
    id: "M8-L1",
    moduleId: 8,
    lessonNumber: 1,
    title: "Storage Hardware, Memory Hierarchy & Unix Block Devices",
    readMinutes: 6,
    lectureRefs: "Lecture 9, Slides 3–10",
    interactiveWidget: "memory-hierarchy-anim",
    intuition: "Why don't we build computers out of 2 TB of CPU registers? Because speed costs money—and faster memory (SRAM/DRAM) is **volatile** (forgets everything when power drops). Computers stack storage in a pyramid: tiny, blazing-fast volatile cache/RAM at the top, backed by huge, cheap, non-volatile SSDs/HDDs below—exposed to Unix as numbered `/dev/*` block devices.",
    sections: [
      {
        heading: "Memory Hierarchy & HDD Geometry",
        body: "- **Hierarchy (Lecture 9, Slides 3 & 6):**\n  - *Primary (volatile):* `registers -> cache -> main memory (DRAM)`\n  - *Secondary (non-volatile):* `NVM / SSD -> hard-disk drives (HDD)`, plus floppy disks, CDROM/DVD, and flash drives\n  - *Tertiary (slowest, archive):* `optical disk -> magnetic tapes`\n  Main memory acts as a **cache** for secondary storage.\n- **HDD Geometry:** Spinning platters divided into concentric **tracks**, split into **sectors**; vertically aligned tracks at the same radius across platters form a **cylinder**. Total capacity = $\\text{Cylinders} \\times \\text{Tracks/Cylinder} \\times \\text{Sectors/Track} \\times \\text{Bytes/Sector}$."
      },
      {
        heading: "Block Devices, Swap & Inspection Commands",
        body: "- **Block devices:** Transfer fixed blocks via **DMA**; represented in `/dev` (`/dev/sda1`) with a **major number** (driver) and **minor number** (unit), created via `mknod /dev/sdc1 b 8 1`.\n- **Formatting vs. Swap:** Format a partition for files with `$ mkfs -t ext4 /dev/sda1` (`mkfs.ext4`). **Swap space** is unformatted raw disk space extending virtual memory (`mkswap /dev/sda2`, `swapon`, `swapoff`).\n- **Essential Disk Tools:** `parted -l` / `fdisk` (partition tables), `blkid` / `lsblk -f` (UUIDs & FS types), **`df -h`** (free/used space per mounted filesystem), **`du -sh *`** (space used by files/dirs), `free -h` (RAM & swap)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Computing Disk Capacity & Inspecting `df` vs `du`",
      code: "# Disk with 1024 cylinders, 8 tracks/cyl, 64 sectors/track, 512 B/sector:\nCapacity = 1024 * 8 * 64 * 512 = 2^10 * 2^3 * 2^6 * 2^9 = 2^28 bytes = 256 MiB\n\n$ df -h      # mounted filesystems (blocks allocated on disk)\n$ du -sh *   # file/folder tree usage (reachable via directory entries)",
      steps: [
        "Multiply `Cylinders * Heads(tracks/cyl) * Sectors/track * Sector_size` using powers of 2 ($1\\text{ MiB} = 2^{20}$ bytes) -> `256 MiB`.",
        "Remember `df` asks the filesystem superblock how many blocks are occupied, whereas `du` walks directory trees."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: `df` vs. `du`",
        body: "Students frequently mix these up: **`d`isk `f`ree (`df`)** reports capacity/usage of **mounted filesystems**, while **`d`isk `u`sage (`du`)** estimates space used by **files and directories**."
      }
    ],
    sanityChecks: [
      {
        question: "In `$ mknod /dev/sdc1 b 8 1`, what do `8` and `1` identify?",
        answer: "`8` is the **major number** (which kernel device driver handles it) and `1` is the **minor number** (which specific device/partition unit it is)."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: lsblk(8), df(1), du(1)",
        url: "https://man7.org/linux/man-pages/man8/lsblk.8.html",
        note: "Block device attributes, UUIDs, and mountpoints"
      }
    ]
  },
  {
    id: "M8-L2",
    moduleId: 8,
    lessonNumber: 2,
    title: "VFS, Mounting & Mastering /etc/fstab",
    readMinutes: 6,
    lectureRefs: "Lecture 9, Slides 11–15",
    interactiveWidget: "vfs-mount-anim",
    intuition: "On Windows, plugging in a USB drive creates a separate `E:\\` letter. In Unix, there is **only one single tree rooted at `/`**, managed by the **Virtual Filesystem Switch (VFS)**. Mounting (`mount`) grafts a disk's root onto an empty folder (a *mountpoint* like `/mnt`), and `/etc/fstab` is the boot-time recipe telling the OS where every disk belongs.",
    sections: [
      {
        heading: "Inodes, VFS & `mount` / `umount`",
        body: "A file is accessed by name -> **inode** (metadata: atime, mtime, owner, permissions, size, block addresses) via `open` – `read`/`write` – `close`. **VFS** unifies `ext3`, `ext4`, `ntfs`, `vfat`, `xfs`, `nfs` under one uniform system-call interface.\n\n- Mount manually: `$ mount -t ext4 /dev/sda1 /`\n- Unmount: `$ umount /dev/sda1` or `$ umount /`\n- Live active mounts: `/etc/mtab` or `/proc/mounts` (printed by `$ mount` with no args)."
      },
      {
        heading: "All 6 Fields of `/etc/fstab` (Executed at Boot via `mount -a`)",
        body: "Each line in `/etc/fstab` has exactly **6 fields**:",
        table: {
          headers: ["#", "Field Name", "Meaning & Exam Rules"],
          rows: [
            ["1", "`fs_spec`", "Block device (`/dev/sda7`), remote (`fmi.unibuc.ro:/home`), or preferred **`LABEL=` / `UUID=`** (via `blkid`/`lsblk -f` — survives device reordering!)"],
            ["2", "`fs_file`", "Mountpoint directory (or `none` for `swap`)"],
            ["3", "`fs_vfstype`", "FS type (`ext4`, `xfs`, `vfat`, `ntfs`, `nfs`, `proc`, `swap`)"],
            ["4", "`fs_mntops`", "Mount options: `defaults` = **`rw, suid, dev, exec, auto, nouser, async`**; `user`/`owner`; `noauto` (skipped by `mount -a`)"],
            ["5", "`fs_freq`", "Used by `dump` backups (usually `0`)"],
            ["6", "`fs_passno`", "`fsck` boot check order: **`1`** for root `/`, **`2`** for other local FSs, **`0`** to skip (remote/virtual FSs)"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Expanding a Sample `/etc/fstab` Line",
      code: "UUID=a1b2c3d4-...  /home  ext4  defaults  0  2",
      steps: [
        "`fs_spec = UUID=...`: safest identifier because `/dev/sdb1` could shift to `/dev/sdc1` if another drive is plugged in.",
        "`fs_file = /home`: mounts onto `/home`.",
        "`fs_vfstype = ext4`: uses the `ext4` driver.",
        "`fs_mntops = defaults`: expands to all 7 options (`rw, suid, dev, exec, auto, nouser, async`).",
        "`fs_freq = 0`: no `dump` backup; `fs_passno = 2`: run `fsck` at boot *after* `/` (`1`)."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 9, Slide 15: `fs_req` -> `fs_freq`)",
        body: "Lecture 9 Slide 15 has a small typo calling field 5 `fs_req`. The real `fstab(5)` field name is **`fs_freq`** (short for *frequency* of `dump` backups)."
      }
    ],
    sanityChecks: [
      {
        question: "What 7 individual options does `defaults` expand to in `/etc/fstab`?",
        answer: "`rw`, `suid`, `dev`, `exec`, `auto`, `nouser`, `async`."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: fstab(5)",
        url: "https://man7.org/linux/man-pages/man5/fstab.5.html",
        note: "Authoritative 6-field `/etc/fstab` reference"
      }
    ]
  },
  {
    id: "M8-L3",
    moduleId: 8,
    lessonNumber: 3,
    title: "Crash Consistency, Journaling, tmpfs & Loop Devices",
    readMinutes: 7,
    lectureRefs: "Lecture 9, Slides 16–22",
    interactiveWidget: "storage-dd-fstab-lab",
    intuition: "Deleting or writing a file takes multiple disk updates (editing the directory, freeing the inode, updating bitmaps). If the power cord gets yanked halfway through, the filesystem wakes up half-written and inconsistent! Checking a multi-terabyte disk line-by-line with `fsck` takes hours—so **journaling** acts like a bank's write-ahead receipt book: write the plan sequentially into a journal first, then replay only the tiny pending journal after a crash.",
    sections: [
      {
        heading: "FS Crash Inconsistency (`fsck` / `lost+found`) vs. Journaling FS",
        body: "- **Classic Inconsistency (Lecture 9, Slide 18):** A program opens a file and keeps it open; a user deletes (`rm`) the file's last directory link. Because the open reference remains, the kernel removes the directory entry yet **keeps the inode** until close. If power fails now, the disk has an orphan inode with no directory entry (`df` still counts its space while `du` doesn't!). On reboot, `fsck` scans the whole disk (slow!) and recovers orphan inodes into **`lost+found`** (or clears corrupted structures).\n- **Journaling FS (`ext4`, `xfs`, `reiserfs`):** Records each metadata update as a **transaction** written sequentially to a **journal/log** (committed once in the log), applies changes asynchronously to main FS structures, then retires the log entry. On crash, replaying pending log transactions yields **fast crash recovery** and **metadata consistency**."
      },
      {
        heading: "`tmpfs` & Loop Device Filesystems (`dd` + `losetup`)",
        body: "- **`tmpfs`:** Volatile RAM filesystem with **swap backing** (avoids hard OOM crashes). Not a block RAM disk (`$ mount -t tmpfs ramfs /mnt -o size=1g` — uses an arbitrary label string instead of `/dev/...`). Used for temporary IPC/config/`cgroups`.\n- **Loop devices (`/dev/loop0`):** Pseudo-devices letting a regular file act like a block device (`mount -o loop -t iso9660 cdrom.iso /cdrom`, `losetup -f file.img`, `losetup -j file.img` to display loop status, creating a swap file via `dd` + `losetup` + `mkswap` + `swapon`, or formatting `~/ext4.img` + checking with `file ~/ext4.img`).\n- **`dd` File Size Formula:** $\\text{Size (bytes)} = \\text{bs} \\times \\text{count}$ (binary prefixes: `1K = 1024`, `1M = 1024^2`)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Creating, Mounting & Detaching an `ext4` Loop Image (Slide 22)",
      code: "$ dd if=/dev/zero of=~/ext4.img bs=1K count=1M   # 1024 * 1048576 = 1 GiB\n$ losetup --show -f ~/ext4.img                 # binds to e.g. /dev/loop0\n$ mkfs.ext4 /dev/loop0\n$ mount /dev/loop0 /mnt\n... \n$ umount /dev/loop0\n$ losetup -d /dev/loop0",
      steps: [
        "`dd` allocates a 1 GiB zero-filled regular file (`1K * 1M = 2^10 * 2^20 = 2^30 bytes`).",
        "`losetup --show -f` attaches `~/ext4.img` to the first free loop device (`/dev/loop0`).",
        "`mkfs.ext4` formats `/dev/loop0`, then `mount` makes it accessible under `/mnt`.",
        "Always **unmount first** (`umount /dev/loop0`), **then detach** (`losetup -d /dev/loop0`)."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Corrections (Lecture 9, Slides 17–19 & 22)",
        body: "1. **Slides 17 & 19:** Label `ext4`/`xfs` as *'log-structured/journaling FS'*. In OS literature (OSTEP), **`ext4`/`xfs` are journaling filesystems** (metadata journal + in-place updates), whereas a true **Log-Structured FS (LFS)** writes ALL data and metadata strictly as an append-only log.\n2. **Slide 22:** Missing space in `umount/dev/loop0` -> must be `umount /dev/loop0`."
      }
    ],
    sanityChecks: [
      {
        question: "What file size in MiB does `dd if=/dev/zero of=disk.img bs=4K count=16384` create?",
        answer: "$4096 \\times 16384 = 2^{12} \\times 2^{14} = 2^{26}\\text{ bytes} = 64\\text{ MiB}$."
      }
    ],
    goDeeper: [
      {
        label: "OSTEP — Crash Consistency: FSCK and Journaling",
        url: "https://www.ostep.org/",
        note: "Deep, clear walkthrough of fsck vs write-ahead metadata journaling"
      },
      {
        label: "Linux man-pages: losetup(8)",
        url: "https://man7.org/linux/man-pages/man8/losetup.8.html",
        note: "Associating and detaching loop devices"
      }
    ]
  },
  {
    id: "M8-L4",
    moduleId: 8,
    lessonNumber: 4,
    title: "Distributed & Pseudo File Systems: NFS, /proc & /sys",
    readMinutes: 6,
    lectureRefs: "Lecture 9, Slides 23–26",
    intuition: "Not every filesystem stores bytes on a local disk! **NFS** lets a folder on a university server (`fmi.unibuc.ro:/home`) behave like a local directory via network **RPC** calls, while **`procfs` (`/proc`)** and **`sysfs` (`/sys`)** are magic windows generated on-the-fly by the kernel so tools like `ps`, `free`, `uptime`, and `lspci` can inspect live kernel state just by reading text files!",
    sections: [
      {
        heading: "Network File System (NFS) & RPC Marshalling",
        body: "NFS follows a client-server message-passing model (`$ mount -t nfs fmi.unibuc.ro:/home /home`):\n\n- **FS Server:** Exports a local directory to remote machines.\n- **FS Client:** Sits between the client's local **VFS** and the remote FS server.\n- **RPC (Remote Procedure Call):** Local **stub client** forwards calls like `read()` to the **stub server**, converting arguments/results between local host format and portable network formats (**XDR**, **ASN.1**) via **marshalling / unmarshalling**."
      },
      {
        heading: "Pseudo File Systems: `procfs` (`/proc`) & `sysfs` (`/sys`)",
        body: "- **`procfs` (`mount -t proc proc /proc`):**\n  - Per-process directories **`/proc/[pid]/`**: `cmdline`, `cpuset`, `cwd`, `environ`, `exe`, `fd` (`0, 1, 2`), `io`, `pagemap`, `mounts`, state for `ps`, memory usage, syscall (`SP`, `PC`), threads/timers.\n  - System-wide files: `/proc/bus/pci/devices` (`lspci`), `/proc/cmdline`, `/proc/cpuinfo`, `/proc/devices` (major numbers), `/proc/filesystems`, `/proc/loadavg` (`uptime`), `/proc/meminfo` (`free`), `/proc/modules`, `/proc/mounts`, `/proc/net`, `/proc/partitions`, `/proc/stat`, `/proc/swaps`, `/proc/sys` (tunable kernel variables), `/proc/vmstat`.\n- **`sysfs` (`mount -t sysfs sysfs /sys`):**\n  - Exports structured kernel trees: `/sys/block` (symlinks to `/sys/devices`), `/sys/devices`, `/sys/fs` (e.g., `cgroups`), `/sys/kernel/`, `/sys/kernel/mm` (memory management), `/sys/module`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Tracing Where Standard CLI Tools Read Their Data",
      code: "$ free -h     # reads /proc/meminfo & /proc/swaps\n$ uptime      # reads /proc/loadavg\n$ lspci       # reads /proc/bus/pci/devices\n$ ps          # reads /proc/[pid]/stat & cmdline",
      steps: [
        "Commands like `free`, `uptime`, `ps`, and `lspci` are ordinary user-space programs—they simply open and format virtual files in `/proc`!",
        "Meanwhile, `/sys` (`sysfs`) organizes hardware devices, drivers, `cgroups` (`/sys/fs`), and kernel modules cleanly."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (`proc(5)` on man7.org & OSTEP NFS)",
        body: "Remember **marshalling** (used by NFS over RPC with XDR/ASN.1) solves CPU architecture differences like big-endian vs little-endian byte order and struct padding between client and server!"
      }
    ],
    sanityChecks: [
      {
        question: "Which pseudo-filesystem contains `/proc/[pid]/fd` and `/proc/meminfo`, and which contains `/sys/block` and `/sys/module`?",
        answer: "`procfs` (`/proc`) contains per-process directories and `/proc/meminfo`; `sysfs` (`/sys`) contains `/sys/block` and `/sys/module`."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: proc(5)",
        url: "https://man7.org/linux/man-pages/man5/proc.5.html",
        note: "Complete catalog of `/proc/[pid]` and `/proc/*` files"
      },
      {
        label: "OSTEP — Sun's Network File System (NFS)",
        url: "https://www.ostep.org/",
        note: "Clear architecture of NFS client/server, VFS, and RPC/XDR"
      }
    ]
  }
];
