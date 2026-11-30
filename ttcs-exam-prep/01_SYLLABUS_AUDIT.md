# Phase 1 — Complete Syllabus Audit: Tools and Techniques in Computer Science (TTCS)

> [!CAUTION]
> **CRITICAL COURSE IDENTITY DISCREPANCY (PLEASE VERIFY IMMEDIATELY)**
> Your prompt expands **TTCS** as *"Teoria Transmiterii și Codării Semnalelor"*, whereas **all 11 uploaded lecture PDFs** are from **Tools and Techniques in Computer Science (TTCS)**, Fall Semester 2026, taught by **Prof. Vlad Olaru** (Faculty of Mathematics and Computer Science, University of Bucharest).
>
> Following your instruction to treat the uploaded course materials as the **primary source of truth**, this entire preparation system is built around **Tools and Techniques in Computer Science (TTCS)** as taught in the 11 uploaded slide decks. If you intended a different course or uploaded the wrong files, please let me know before we begin Phase 6 tutoring.

> [!WARNING]
> **SYLLABUS COMPLETENESS & EXAMINATION UNCERTAINTY**
> - The 11 uploaded decks span **Course 1**, an unnumbered **Lecture 2** (22 slides), and **Lectures 3–11** (**252 slides total**).
> - A standard FMI Fall semester typically comprises **12–14 lectures** plus **laboratory assignments/worksheets**. Therefore, **Lectures 12+** (for example, version control such as Git, SSH/cryptography, containers/virtualization, or additional networking/scripting topics) and **lab-specific practical exercises** are **not present** in the uploaded documents.
> - No past exam papers, grading rubrics, or format specifications (written vs. practical vs. multiple-choice vs. oral) were provided. Do not assume the uploaded slides alone exhaust everything the professor may examine—always check your course portal/Moodle and lab notes for Lectures 12+ and practical lab requirements.

---

## 1. Uploaded Course Materials Inventory

| # | Deck Label in Slides | Title / Outline Topics | Slides | Assigned Pedagogical Module(s) |
| :--- | :--- | :--- | :---: | :--- |
| 1 | **Course 1** | Computer system structure, what is an OS, OS services, system startup / kernel build | 15 | M1 (foundations), M9 (Linux kernel build note) |
| 2 | **Lecture 2** *(unnumbered)* | System startup (boot process), user login process, user interface (CLI/GUI), UID/GID, files & directories, VFS/mount, FDs & I/O redirection | 22 | M1, M2 |
| 3 | **Lecture 3** | Command interpreter (recap), shell environment, `.bashrc`/profiles, pipelines & command lists, job control, history, internal/external cmds, file types, `setuid`/`setgid`, permissions/`umask`, hard & symbolic links, directories | 19 | M2, M3 |
| 4 | **Lecture 4** | Files & directories epilogue (`mkdir`, `rmdir`, `touch`, `mv`, `cp`, `rm`, `ln`, `mknod`), "Wildcards" (regex), `grep`, `find`, processes & C memory layout, IPC (shared memory, message passing, pipes/FIFOs), signals | 19 | M2, M3, M4 |
| 5 | **Lecture 5** | Shell programming: variants (`sh`, `csh`, `ksh`, `bash`), local vs env vars, `$(cmd)`, `$((expr))`, quoting, pipelines/lists, `#!` directives, special vars (`$1`..`$#`, `$*`, `$@`, `$?`, `$$`, `$!`, `shift`), `if`/`test`/`[ ]`, `while`, `until`, `for` (list & C-style), `case`, functions, scope, recursion, libraries (`source`/`.`), `return`, `read`, `sh -x` | 41 | M5 |
| 6 | **Lecture 6** | Text processing: `cut`, `paste`, `split`, `join`, `bc`, `tr`, `sed` (substitution, flags, deletion, line ranges, BRE capture groups), `awk` (`BEGIN`/`END`, patterns, `$0`–`$NF`, `FS`, `NR`, `FILENAME`, functions, `getline`) | 30 | M6 |
| 7 | **Lecture 7** | User vs system perspective, servers/daemons, services: System V (`inittab`, `rc*.d`, `init.d`, LSB headers, `update-rc.d`, `service`), Upstart (`/etc/init`, events, `initctl`, user mode), `systemd` (12 unit types, targets, `[Unit]`/`[Service]`/`[Install]`, `systemctl`) | 18 | M7 |
| 8 | **Lecture 8** | Daemons (5-step daemonization), `syslogd`/`rsyslogd` (UDP 514, `SIGHUP`, `level`/`facility`, `logger`, `tail -f`, `head`/`tail`), `cron`/`crond`/`crontab` (allow/deny, env vars, 5-field syntax, `%` stdin), `anacron`, `at`/`atq`/`atrm`, `hwclock`, system clock/`date`, `time` / `/usr/bin/time` | 21 | M7 |
| 9 | **Lecture 9** | Data storage (RAM vs secondary storage, HDD platters/tracks/sectors/cylinders, NVM), memory hierarchy, caching, device drivers, block devices (DMA vs programmed I/O, `/dev`, major/minor, `mknod`), loop devices (`losetup`), `mkfs`, swap (`mkswap`, `swapon`, `swapoff`), `parted`/`fdisk`/`blkid`/`lsblk`/`df`/`du`/`free`, files & inodes, VFS & `mount`/`umount`, `/etc/fstab` (6 fields), `fsck`/`lost+found`, journaling FS, `tmpfs`, loop FS/`dd`, NFS/RPC/XDR/ASN.1, `procfs` (`/proc`), `sysfs` (`/sys`) | 26 | M8 |
| 10 | **Lecture 10** | Compiling & linking (static vs dynamic executables, load-time vs run-time dynamic linking), `gcc`/`clang`/`cc`/`c++`, `a.out`, `-c`, `-lname`, `ldconfig`, `$LD_LIBRARY_PATH`, static libs (`ar`, `nm`, `objdump`, `-L`), dynamic libs (`-fpic`/`-fPIC`, `-shared`, `ldd`), `-Wall`/`-g`/`-O0`/`-O2`, debugging (`gdb`: breakpoints, backtrace, watchpoints, `run`/`next`/`continue`/`print`/`quit`), `Makefile` (`target: deps`, TAB, `all`, `$@`, `$^`, `$<`, `.c.o:`, `$(VAR:old=new)`, `install`, `clean`) | 22 | M9 |
| 11 | **Lecture 11** | Networking: IPC context (pipe vs TCP/IP socket), networks/hosts/links/graph problems, RFCs (IETF/ISOC), OSI (7 layers) vs DoD/Internet (4 layers), protocol stack & examples, IP (IPv4 32-bit, IPv6 128-bit, private vs public), TCP (packetization, ordering, retransmission, congestion control, IP routing), DNS (RFC 1035, `/etc/hosts`, root name servers, `nslookup`/`whois`/`dig`), client-server & sockets (`<proto, srcIP:srcPort, dstIP:dstPort>`, `/etc/services`, TCP byte-stream vs UDP datagrams), `telnet`, `inetd`/`xinetd`, HTTP/HTTPS (`80`/`443`, RFC 2616, `GET / HTTP/1.1`, `lynx`/`w3m`/`curl`/`wget`), Email (POP RFC 1939 `110`/`995`, IMAP RFC 3501 `143`/`993`, `mbox` vs `maildir`, SMTP RFC 821 `25`, anti-spam: reverse DNS, auth, SPF, DKIM, DMARC) | 19 | M10 |
| **Total** | **11 Decks** | **Complete TTCS Core Syllabus (Lectures 1–11)** | **252** | **10 Pedagogical Modules (M1–M10)** |

---

## 2. Exhaustive Slide-by-Slide Content Map (Zero Omissions)

### Course 1 (15 slides)
- **C1 S3–S6**: Computer system components (Hardware, OS, Application programs, Users); Abstract View diagram; Computer System Organization (common system bus, CPU + disk/USB/graphics controllers competing for memory cycles); Modern computer operation (CPU `*N` with cache & thread of execution, instruction execution cycle & data movement, I/O request / data / interrupt lines, DMA to memory).
- **C1 S7–S9**: What is an OS? Intermediary, objectives (execute programs, software abstractions like files vs disk blocks, network connections vs bit strings, hardware efficiency); Views (desktop user vs supercomputer resource allocator & control program vs workstation vs mobile/touchscreen vs embedded); OS definition (`kernel` = continuously running program; system programs; applications; GPOS/mobile `middleware`).
- **C1 S10–S13**: OS Services: User assistance (UI: CLI/GUI/touchscreen/Batch; program execution; I/O operations; file manipulation; communication via shared memory or message passing; error detection & debugging) + System efficiency (resource allocation, execution logging/accounting, protection & security); OS Services layered architecture diagram.
- **C1 S14–S15**: OS Installation & Booting from scratch; Linux kernel build workflow (`kernel.org`, `make menuconfig`, `make` → `vmlinuz`, `make modules`, `make install`).

### Lecture 2 (22 slides — unnumbered)
- **L2 S3–S5**: Booting: fixed memory reset address; BIOS (ROM/EEPROM) vs two-step boot block vs UEFI; GRUB (multi-disk/kernel selection, single-user mode); MBR (first sector of boot disk: partition table + bootstrap code) vs GPT; `parted`/`fdisk` partition layout example (`/dev/sda`, 512B/4096B sector sizes, `msdos` table, primary/extended/logical, `ntfs`/`ext4`/`linux-swap(v1)`, `boot` flag); Boot loader kernel loading problem (sector map vs FS-aware drivers, LILO vs GRUB).
- **L2 S6–S9**: Kernel (`/boot/vmlinuz`) takes control → HW init → instantiates process/memory/file/accounting/time/protection subsystems → stays resident ("interrupt-driven program") → spawns PID 1 (`/sbin/init`); Runlevels `0`–`6` (`0` power-off, `1` single-user, `2` multi-user no net, `3` multi-user + net no GUI, `4` undefined/reserved, `5` multi-user + net + GUI, `6` reboot), `systemd` targets, `runlevel` / `who -r`, `telinit`; GUI vs non-GUI (`getty` vs `xdm`/`gdm`, `Ctrl-Alt-F1`..`F7`); Text login flow (`init` → `getty` → `/bin/login` → `/etc/passwd` + `/etc/shadow` → user shell + `USER`/`SHELL`/`HOME` → `init` respawns `getty` on exit).
- **L2 S10–S15**: The Shell (CLI, interactive vs batch, internal vs external commands, `root` `UID=0`, `/etc/shells`); GUI history (Xerox PARC, icons, Windows, macOS X, Unix CDE/KDE/GNOME); User Identification: UID (`/etc/passwd`, unique, root-only write, kernel checks), `root` risks; GID & `/etc/group` (primary + supplementary GIDs), `/usr/bin/id`, `id root`.
- **L2 S16–S22**: Files & directories (byte stream, any char except `/`, `ls -l`, hierarchical tree starting at `/`, `.` and `..`, `/` where `./` == `../`, absolute vs relative paths, home dir, executables as paths `/bin/ls`); File system & VFS (`ext3`, `ext4`, `ntfs`, `vfat`), `mount -t`, mountpoint, `/etc/fstab` & `mount -a`, `df -h` before/after mount; File descriptors (`0` stdin, `1` stdout, `2` stderr, `/usr/bin/tty`); Shell I/O redirection (`[n]<`, `<< marker` here-doc, `[n]>`, `[n]>>`).

### Lecture 3 (19 slides)
- **L3 S3–S11**: Command interpreter recap (interactive vs batch, `PS1`, `PS2`, `<< EOF >> out`); Shell environment (`name=value`, `PATH`, `CPATH`, `LIBRARY_PATH`, `LD_LIBRARY_PATH`, `export`, `/usr/bin/env`, C `int main(int argc, char* argv[], char *envp[])`); Bash startup/logout files (`/etc/profile`, `~/.profile`, `~/.bash_profile`, `~/.bash_login`, `~/.bashrc`, `source`/`.`, `~/.bash_logout`, `Ctrl-d` EOF, `~/.bash_history`); Pipelines (`|`, `|&` = `2>&1 |`), command lists (`;`, `&&`, `||`), `$?` exit status; Job control (foreground/background, `&`, `Ctrl-z` `SIGTSTP`, `jobs`, `kill %n`, `fg %n`, `bg %n`, `%n &`); History expansion (`!n`, `!-n`, `!string`, `!?string?`, `^str1^str2`, `Ctrl-r`); Internal (`cd`, `alias`, `fg`/`bg`/`kill`, `exit`, `exec`) vs External (`pwd`, `echo -e` escapes `\a`, `\t`, `\v`, `\b`, `\r`, `\n`).
- **L3 S12–S19**: 7 Unix File Types (`-` regular, `d` directory — only kernel writes to it, `c` char, `b` block, `p` FIFO/named pipe, `s` Unix/TCP-IP socket, `l` symbolic link) + `file <name>`; `set-UID`/`set-GID` (real vs effective vs saved set-UID/GID, `/usr/bin/passwd` writing `/etc/shadow`); Permissions (`S_IRUSR`..`S_IXOTH`, `set-uid`, `set-gid`, `sticky bit`, `chmod` symbolic & octal); `umask 022`; Hard links (`ln`, inode link count, deleting last link deletes file, `rm` needs `w` + `x` on parent directory); Symbolic links (`ln -s`, limitations of hard links: same FS + only root for dirs; `lstat`/`rm`/`ls -l` vs `cat` dereferencing); Directory ops (`mkdir -p`, `rmdir`, `cd`, `cd -`, `pwd`).

### Lecture 4 (19 slides)
- **L4 S3–S6**: File command summary (`mkdir`, `rmdir`, `touch`, `mv` — rename vs cross-disk copy, `cp -r`, `rm -r`, `ln`, `mknod` char/block/FIFO); Regex/wildcard metacharacters (`^`, `$`, atom `[]`/`()`, `*`, `+`, `?`); `grep` (`-R`/`-r`, `-i`, `-n`, `-w`, `-v`); `find` (`-name`, `-iname`, `-type`, `-maxdepth`, `-exec ... {} \;`).
- **L4 S7–S14**: Processes (program image + execution state, PID, `ps`, sequential execution, sections: text, CPU registers, stack, initialized/uninitialized data, heap); C memory layout diagram (low→high: text, initialized data, uninitialized data, heap ↑ program break, stack ↓ stack pointer, `argc`/`argv`, environment variables); IPC (independent vs cooperating processes; reasons: sharing, speedup, modularity, convenience; shared memory vs message passing `send`/`receive`, fixed vs variable size); Direct (`send(P,msg)`) vs indirect/mailboxes (`send(A,msg)`); Synchronization (blocking = synchronous, non-blocking = asynchronous, both blocking = **rendez-vous**); Anonymous pipes (`|`) vs Named pipes/FIFOs (`mknod myfifo p` / `mkfifo myfifo`, `cat < myfifo &`, `echo ... > myfifo`).
- **L4 S15–S18**: Signals (async notifications, software equivalent of HW/SW exceptions, sources: `kill(pid,sig)`, `kill -TERM`, keyboard `DEL`/`Ctrl-C`/`Ctrl-Z`, kernel events `SIGCHLD`, `SIGFPE`, `SIGSEGV`); Handling dispositions (ignore, terminate, catch via handler; uncatchable `SIGKILL`/`-9` and `SIGSTOP`); `kill` command (`kill -TERM 4899` / `kill 4899` / `kill -15`, `kill -l`, `kill -l 15`, `Ctrl-c` = `SIGINT`/`-2`, `Ctrl-z` = `SIGTSTP`/`-20`, `fg`/`bg`).

### Lecture 5 (41 slides)
- **L5 S3–S12**: Shell scripting motivation & sources (Cornell CS2043); Variants (`sh`, `csh`, `ksh`, `bash` — portability vs features); Local vs environment variables (`x=1` no spaces, `export`, `printenv`, `env`, child subshell inheritance); Expansions (`$(cmd)`, `$((expr))` arithmetic & `x++`/`++x`/comparisons); Quoting (`'...'` literal, `"..."` expands `$`, `` ` ` ``, `\`, backticks `` `cmd` ``); Pipelines & command lists (`|`, `|&`, `;`, `&&`, `||`, `$?`).
- **L5 S13–S25**: Scripting & interpreters (`#!`, `#!/usr/bin/env`, Dennis Ritchie ~1979, `chmod +x` vs `sh script.sh`); Special variables (`$1`..`${10}`, `$0`, `$#`, `$*`, `$@`, `$?`, `$$`, `$!`, `shift`); `if`/`then`/`elif`/`else`/`fi` (`0` = true, `!=0` = false); `test` / `[ expr ]` (spaces required, `[` is a builtin, `-a`, `-o`, `!`; integer `-eq`, `-ne`, `-ge`, `-gt`, `-le`, `-lt`; string `[ str ]`, `-n`, `-z`, `=`, `==`, `!=`; file `-e`, `-f`, `-d`, `-r`, `-w`, `-x`).
- **L5 S26–S41**: Loops (`while`, `until`, `for var in ...`, non-portable C-style `for ((i=1; i<=10; i++))`); `case var in ... esac`; Functions (return via globals, `exit`, `return`, stdout capture `` `cmd` ``; cannot mutate call args, parsed before execution, global variable scope by default, recursion `factorial.sh` with `expr`, function libraries without `#!` loaded via `source`/`.`); Return codes (`$?`); `read` (`read x y`, `$REPLY`, `while read LINE`); Debugging (`sh -x`).

### Lecture 6 (30 slides)
- **L6 S3–S13**: Text processing vocabulary (filter, line `\n` vs `\r\n`, separator/delimiter, field); `cut(1)` (`-b`, `-c`, `-f`, `-d` default `\t`, `-n`, `-s`, ranges/lists); `paste(1)` (vertical columns, `-d` delimiter list cycling e.g. `'\t\t\n'`, `-s` serialize, `-` stdin); `split(1)` (default 1000 lines, `xaa`.., `-a`, `-b`, `-l`, prefix); `join(1)` (`-1`, `-2`, `-a file_number` outer join).
- **L6 S14–S24**: `bc(1)` (`-l` mathlib & floating point, `-e`, C ops, `&&`/`||`/`!` non-POSIX, `while`, `s(x)`, `c(x)`, `e(x)`, `l(x)`, `a(x)`, `sqrt(x)`, `scale=n`, `quit`, $4\cdot a(1) \approx \pi$); `tr(1)` (`string1`→`string2`, `-c`/`-C` complement, `-d` delete, `-s` squeeze, `[:print:]`); `sed(1)` (line-by-line stream editor, `s,pat,text,`, flags `g`, `2`, `wfile`, `/pat/d`, line range `1,3s/...`, BRE capture groups `\(..\)` and backreferences `\1`, `\2`, `^`).
- **L6 S25–S30**: `awk(1)` (Aho/Weinberger/Kernighan, pattern `{ commands }` loop, Turing complete, `BEGIN`/`END`, `$0`, `$1`..`$(10)`, `FS`, `NF`, `NR`, `FILENAME`, `toupper`/`tolower`/`exp`/`log`/`sin`/`length`/`int`, `for` loop over fields, `cmd | getline var`, `close(cmd)`).

### Lecture 7 (18 slides)
- **L7 S3–S9**: User vs system perspective (syscall interface vs userspace servers/daemons via IPC); System services started by `init` per runlevel (`start`, `stop`, `reload`, `status`); System V (`/etc/inittab` `initdefault`, `/etc/rc0.d`..`rc6.d`, `rcS.d`, symlinks to `/etc/init.d/`, lexicographic order, `K`+2 digits disable, `S`+2 digits enable, LSB `### BEGIN INIT INFO` / `Default-Start` / `Default-Stop`, `chkconfig`/`update-rc.d`/`bum`, `service <name> start|stop|reload|restart|--status-all`).
- **L7 S10–S18**: Upstart (event-driven, jobs in `/etc/init`, `inotify`, `start on`/`stop on`, `respawn`, `exec`, standard events `startup`/`starting`/`started`/`stopping`/`stopped`, user mode `PID > 1`, `initctl list|status|start|stop|emit`, `goal/current` state); `systemd` (dependency-based, 12 unit types: service, target, device, mount, timer, etc.; targets replacing runlevels: `poweroff.target`, `rescue.target`, `multi-user.target`, `graphical.target`, `reboot.target`, `default.target`; unit files `[Unit]`, `[Service]`, `[Install]` inspired by `.desktop`; full `ssh.service` example; `systemctl list-units|start|stop|restart|enable|disable`).

### Lecture 8 (21 slides)
- **L8 S3–S8**: Daemons (background, no controlling terminal, avoid shell job control/session/output issues); 5 steps to daemonize (detach terminal, `chdir /` so FS can `umount` & core dumps have known CWD, close inherited FDs, redirect `stdin`/`stdout`/`stderr` to `/dev/null`, log via `syslogd`); `syslogd`/`rsyslogd` (`syslog.conf`, UDP 514, `SIGHUP` reload, `syslog()` vs `logger`, priority = `level` `0..7` [default `LOG_NOTICE = 5`] + `facility` [default `LOG_USER`], `kern.*`, `local7.debug`, `tail -f /var/log/syslog`, `head -n`/`tail -n`).
- **L8 S9–S18**: `crond` (`cron -f`, `/var/spool/cron/crontabs/$USER`, `/etc/crontab`, `cron.hourly`/`daily`/`weekly`/`monthly`, 60s poll + spool mtime check, `MAILTO`); `crontab` (`/etc/cron.allow` & `cron.deny` precedence, `-e`, `-r`, `-l`, env var rules: no dereferencing in assignments, defaults `SHELL=/bin/sh`, `PATH=/usr/bin:/bin`, `LOGNAME`/`HOME` from `/etc/passwd`, 5 time fields `min hour dom month dow`, ranges/lists/steps/`*`, `%`→newline/stdin unless `\%`, `test $(date +\%u) -eq 6` 2nd Saturday trick); `anacron` (`/etc/anacrontab`: `<period_days> <delay_min> <job_id> <cmd>`, `/var/spool/anacron` date stamp); `at`/`atd` (`a-z`/`A-Z` queues, `atq`, `atrm`, time formats).
- **L8 S19–S21**: Clocks: HW clock (RTC/CMOS, `hwclock --set --date`, `--hctosys`, `--systohc`, `--adjust` via `/etc/adjtime`, `-c`, `--predict`); System clock (kernel timer interrupt, Unix epoch `1 Jan 1970 00:00:00`, `date +%d/%m/%y/%H/%M`); `time` builtin vs `/usr/bin/time` (`real`, `user`, `sys` + resource summary).

### Lecture 9 (26 slides)
- **L9 S3–S10**: Main memory (DRAM, volatile, CPU-accessible) vs secondary storage (non-volatile: HDD, SSD/NVM, optical); HDD geometry (platters, spindle, tracks, sectors, cylinders, disk controller); Memory hierarchy pyramid (registers → cache → main memory [primary/volatile] | NVM → HDD [secondary/non-volatile] | optical → magnetic tapes [tertiary]); Caching & device drivers; Block devices in Unix (data block unit, DMA vs programmed I/O, `/dev/sda1`, major = driver, minor = unit, `mknod /dev/sdc1 b 8 1`); Loop devices (`/dev/loop0`, `losetup -f`, `-j`); Using block devices (`mkfs -t ext4` / `mkfs.ext4`, swap: `mkswap`, `swapon`, `swapoff`); Commands (`parted -l`, `fdisk`, `blkid`, `lsblk -f`, `df -h`, `du -sh *`, `free -h`).
- **L9 S11–S22**: Files & metadata (name → `inode`, `open`/`read`/`write`/`close`, metadata: atime/mtime/uid/permissions/size/block addresses); File system & VFS (`mount -t`, `umount`); `/etc/fstab` (`mount -a`, `/etc/mtab`, `/proc/mounts`, 6 fields: `fs_spec` [LABEL/UUID preferred], `fs_file`, `fs_vfstype`, `fs_mntops` [`defaults` = `rw,suid,dev,exec,auto,nouser,async`], `fs_freq` [dump], `fs_passno` [`1` root, `2` others, `0` skip], `fsck`); FS categories; Crash inconsistency example (unlinked open file + power loss → `fsck` moves orphan inode to `lost+found`); Journaling FS (metadata transactions committed sequentially to log, applied asynchronously, replayed on crash: `ext4`, `xfs`, `reiserfs`); `tmpfs` (volatile RAM + swap backing, not a RAM disk, `mount -t tmpfs ramfs /mnt -o size=1g`); Loop device FS (`mount -o loop -t iso9660`, swap file via `dd` + `losetup`, `ext4.img` via `dd` + `losetup` + `mkfs.ext4` + `mount` + `umount` + `losetup -d`).
- **L9 S23–S26**: Distributed FS (NFS, client-server, RPC stubs, XDR/ASN.1 marshalling/unmarshalling); Pseudo FS: `procfs` (`/proc/[pid]/` cmdline, cpuset, cwd, environ, exe, fd 0/1/2, io, maps/pagemap, mounts, stat/ps, status/memory, syscall, task/timers; system-wide `/proc/bus/pci/devices` `lspci`, `cmdline`, `cpuinfo`, `devices`, `filesystems`, `loadavg` `uptime`, `meminfo` `free`, `modules`, `mounts`, `net`, `partitions`, `stat`, `swaps`, `sys`, `vmstat`); `sysfs` (`/sys/block`, `/sys/devices`, `/sys/fs/cgroup`, `/sys/kernel/`, `/sys/kernel/mm`, `/sys/module`).

### Lecture 10 (22 slides)
- **L10 S3–S6**: Source → compiler → object → library → linker → executable; Static vs dynamic executable (code+data+stubs); Load-time vs Run-time (lazy/on-demand) dynamic dependency resolution; Compilation-linking-loading pipeline diagram (Silberschatz OS book).
- **L10 S7–S14**: `gcc`, `clang`, `cc`, `c++`; `a.out` & `./a.out` (not in `$PATH`), `-o`; `-c` object files; `-lname` (`libname.a`/`libname.so`, no space), `ldconfig`, `$LD_LIBRARY_PATH`; Creating static libs (`ar -r`, `ar -t`, `objdump -p`, `nm`, `gcc -o main main.c -L. -lhello`); Creating dynamic libs (`-fpic`/`-fPIC`, `-shared`, `ldconfig`, `ldd`); Running dynamic binaries (`LD_LIBRARY_PATH=. ./main`); Compiler flags (`-Wall`, `-g`, `-O0`, `-O2`).
- **L10 S15–S22**: Debugging (`breakpoint`, `backtrace`/stack trace, `watchpoint`, `gdb`: `break`, `run`, `next`, `continue`, `print`, `quit`, sample session); Managing multi-file projects (`Makefile`, `make -f`, `target: deps` + TAB-indented commands, default first target or `all`, incremental rebuild advantage, `$@`, `$^`, `$<`, suffix rule `.c.o:`, `$(VAR:old=new)`, `clean`, `install`).

### Lecture 11 (19 slides)
- **L11 S3–S7**: IPC context (`pipe` in shared kernel memory vs `TCP/IP socket` across network requiring protocols); Network concepts (hosts, physical vs logical links, graph problems: traversal, shortest path, TSP, network flows; Internet = interconnected public networks); Protocols as specifications (RFCs, IETF, ISOC, `rfc-editor.org`); OSI 7-layer model vs DoD/Internet 4-layer model (`link`, `internet`/network, `transport`, `application`); Protocol stack principle & sockets; Protocol examples per layer (Data Link: Ethernet CSMA/CD, Token Ring, ATM, Wireless; Network: IP; Transport: TCP, UDP, SCTP; Session: RPC; Presentation: XDR, ASN.1, encryption, compression; Application: DNS, SMTP, HTTP, FTP, SSH).
- **L11 S8–S14**: IP (IPv4 32-bit RFC 791 `0.0.0.0`–`255.255.255.255`, IPv6 128-bit, private non-routable vs public routable); TCP vs IP responsibilities; DNS (RFC 1035, `/etc/hosts` history, name servers, root name servers, `nslookup`, `whois`, `dig`); Client-server architecture & Sockets (IP + port = endpoint, `/etc/services`, 5-tuple `<TCP,192.168.1.6:4444,193.226.51.6:80>`); TCP sockets (connection-oriented, reliable, in-order, **byte-stream** semantics) vs UDP sockets (connectionless, unreliable datagrams, **message-boundary** semantics).
- **L11 S15–S19**: Application protocols: `daytime`/`echo`/`time`, `telnet host port`, `inetd`/`xinetd` superserver (`/etc/xinetd.d`), servers (config files) vs clients (CLI args), `service`/`systemctl`; WWW/HTTP (CERN 1991, URL, hypertext, HTTP RFC 2616 port `80`, HTTPS port `443`, `lynx`/`w3m`/`curl`/`wget`, raw `telnet <host> 80` `GET / HTTP/1.1` + `Host:` + double `<cr/lf>`); Email: POP (RFC 1939, downloads & deletes by default, `110`/`995`) vs IMAP (RFC 3501, server-side management, `143`/`993`), `mbox` (single file) vs `maildir` (1 file/message), SMTP (RFC 821, port `25`, `SMTPS`, lack of auth/sender verification → spam/spoofing, anti-spam: reverse DNS, auth/encryption, SPF, DKIM, DMARC, IP blacklists).

---

## 3. Three-Tier Knowledge Classification

| Tier | Description | Examples Across This Syllabus |
| :--- | :--- | :--- |
| **A. Explicitly Covered in Lectures** | Every concept, command, flag, file path, protocol, and diagram printed in the 11 PDFs. | `chmod`/`umask`, `ln`/`ln -s`, `grep`/`find`, C memory layout, pipes/FIFOs, signals, Bash syntax & `test`/`[ ]`, `cut`/`paste`/`split`/`join`/`bc`/`tr`/`sed`/`awk`, SysV/Upstart/`systemd`, `syslogd`/`cron`/`anacron`/`at`/`hwclock`/`date`/`time`, HDD/hierarchy/DMA/block & loop devices/`fstab`/journaling/`tmpfs`/NFS/`procfs`/`sysfs`, `gcc`/`ar`/`-shared`/`ldd`/`gdb`/`Makefile`, OSI vs DoD, IP/TCP/UDP/DNS/HTTP/POP/IMAP/SMTP. |
| **B. Prerequisite Knowledge Needed to Understand the Lectures** | Foundational CS/math concepts assumed by the slides without derivation. | 1. **Octal & bitwise binary arithmetic** (`&`, `~`) for `chmod` and `umask` masks.<br>2. **Binary size prefixes** ($1\text{K}=1024$, $1\text{M}=1024^2$) for `dd` and `df`/`free`.<br>3. **Basic C programming** (`argc`/`argv`/`envp`, pointers, `malloc`, stack vs heap variables, compilation units `.c`/`.h`/`.o`).<br>4. **Unix exit-code logic vs Boolean logic** (`0` = success/true in shell vs `0` = false in C/`$(( ))`/`awk`).<br>5. **Shell globbing vs Regular Expressions (BRE vs ERE)** (so L4 S4 and L5 S32 do not confuse you).<br>6. **Basic networking & graph vocabulary** (byte order/serialization, client-server request/response, TCP port multiplexing). |
| **C. Supplementary High-Advantage Exam Material** | Precision details omitted or misstated in the slides that directly prevent lost points on tricky exam questions. | 1. **POSIX `sh` vs GNU `bash` differences** (`echo -e`, `[ = ]` vs `==`, `[[ ]]`, `for (( ))`).<br>2. **`cron` DOM-vs-DOW OR rule** (why `0 4 8-14 * * test $(date +\%u) -eq 6` is needed for "2nd Saturday").<br>3. **`join` sorted-input requirement** and `sed` BRE vs ERE escaping.<br>4. **`gcc` default `-O0`** (not `-O2`), `make modules_install`, and `ldconfig` vs `rpath`.<br>5. **Real vs Effective vs Saved UID/GID** and why `set-UID` fails on shell scripts on modern Linux.<br>6. **True Journaling FS vs Log-Structured FS**, and `tmpfs` vs `ramfs` vs RAM disk.<br>7. **`systemd` `[Unit]` vs `[Install]`** dependency semantics. |

---

## 4. Concept Relationship & Dependency Graph

```mermaid
flowchart TD
    M1["M1: OS Structure & Booting (C1, L2)"] --> M2["M2: Users, Files, Perms & I/O Redir (L2, L3, L4)"]
    M1 --> M4["M4: Processes, C Memory, IPC & Signals (L4)"]
    M2 --> M3["M3: Shell Env, Jobs, Regex & Search (L3, L4)"]
    M2 --> M8["M8: Storage, Block/Loop Devices & FS (L9)"]
    M3 --> M5["M5: Shell Scripting & Automation (L5)"]
    M4 --> M5
    M3 --> M6["M6: Text Pipelines, sed & awk (L6)"]
    M5 --> M6
    M4 --> M7["M7: Services, Daemons, Logs & Cron (L7, L8)"]
    M5 --> M7
    M8 --> M7
    M4 --> M9["M9: Compiling, Libraries, gdb & Make (L10)"]
    M5 --> M9
    M4 --> M10["M10: Networking, Sockets & Protocols (L11)"]
    M7 --> M10
```

---

## 5. Exam Importance, Rigor & Practice Intensity Matrix

| Module | Topic | Lecture Weight | Exam Risk | Practice Intensity | Key High-Yield / Tricky Skills |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **M1** | OS Foundations & Booting | Low-Med | Medium | Low | BIOS/UEFI, MBR/GPT, GRUB sector-map vs FS-driver, kernel init → PID 1, runlevels `0`–`6` |
| **M2** | Users, Files, Permissions & Redir | High | **Very High** | **High** | `chmod` octal, `umask` bitwise `base & ~mask`, `setuid`/`setgid`, hard vs symlinks, `rm` dir perms, `[n]>` / `2>&1` |
| **M3** | Shell Env, Jobs, Regex & Search | Med-High | **High** | **High** | Env vs local, `.bash_profile` vs `.bashrc`, `\|&`, `&&`/`\|\|`, job control `%n`, glob vs regex, `grep` flags, `find -exec` |
| **M4** | Processes, Memory, IPC & Signals | High | **Very High** | Med-High | C memory diagram (text/data/bss/heap/stack/env), shared mem vs msg passing, rendez-vous, FIFO blocking, `SIGKILL`/`SIGSTOP`/`SIGINT`/`SIGTSTP` |
| **M5** | Shell Scripting | **Very High** | **Very High** | **Very High** | Quoting `'` vs `"`, `$((x++))`, `$*` vs `$@` vs `$#`, `shift`, `[ ]` spacing & `-eq` vs `=`, global scope, recursion, `source`, `sh -x` |
| **M6** | Text Processing (`sed`/`awk`/filters) | **Very High** | **Very High** | **Very High** | `cut`, `paste -s -d`, `split`, `join -a`, `bc -l` & `scale`, `tr -cs`/`-cd`, `sed` flags/`\1 \2`/ranges, `awk` `BEGIN`/`END`/`FS`/`NR`/`NF` |
| **M7** | Services, Daemons, Logs & Cron | **Very High** | **High** | **High** | SysV `K`/`S` links, Upstart events, `systemd` units & targets, 5-step daemonization, `syslog` levels, `crontab` 5 fields + `%`, `anacron`, `at`, `hwclock`, `time` |
| **M8** | Storage, Block Devices & FS | **Very High** | **High** | Med-High | DMA vs PIO, major/minor, `losetup` + `dd` size math, `mkswap`/`swapon`, `df` vs `du`, `/etc/fstab` 6 fields & `fsck`/`lost+found`, journaling, `tmpfs`, NFS/RPC/XDR, `/proc` & `/sys` |
| **M9** | Compiling, Libs, `gdb` & `Make` | High | **Very High** | **High** | Static vs dynamic linking (load-time vs run-time), `ar`/`nm`, `-fPIC -shared`, `LD_LIBRARY_PATH`/`ldd`, `-g -O0`, `gdb` commands, `Makefile` DAG + TAB + `$@`/`$^`/`$<` + `.c.o:` |
| **M10** | Networking & Protocols | High | Medium-High | Medium | OSI vs DoD, IPv4 vs IPv6, TCP vs UDP sockets (byte-stream vs datagram), DNS `/etc/hosts`/tools, HTTP `GET`, POP vs IMAP, `mbox` vs `maildir`, SMTP & SPF/DKIM/DMARC |

---

## 6. Complete Audit of Slide Errata, Ambiguities & Contradictions

Every item below was observed directly in the 11 uploaded PDFs. Knowing these protects you from repeating slide bugs in practical exams or falling into textbook-vs-slide traps:

| ID | Slide Ref | What the Slide Says | Reality / Technical Correction | Exam Advice |
| :--- | :--- | :--- | :--- | :--- |
| **E-01** | **C1 S15** | *"install the kernel modules into vmlinuz using 'make modules'"* | `make modules` compiles modules; `make modules_install` installs them into `/lib/modules/<kernel-version>/`, **not** into `vmlinuz`. | Know both the slide wording and real `make modules_install` behavior. |
| **E-02** | **L2 S8, S10, S12** | Typos: `init porneste getty` (Romanian), `(bin/bash)` missing `/`, `UNIX kernel UNIX`, `GNOME))`. | Minor editorial typos: `/bin/bash`, `init starts getty`. | Cosmetic only. |
| **E-03** | **L2 S15 vs L9 S11** | L2 S15: *"directory entries for each file in the system contain the pair (UID, GID) of the owner"*. L9 S11: *"metadata (also part of the inode): ... file owner, permissions, file size"*. | **L9 S11 is correct.** In Unix filesystems, a directory entry maps `filename -> inode number`; ownership `(UID, GID)` lives inside the **inode**, which is why hard links share the same owner and permissions. | If asked where UID/GID is stored, answer **in the inode**. |
| **E-04** | **L3 S11** | Lists `pwd` and `echo` purely under *"External commands"*. | `/bin/pwd` and `/bin/echo` exist on disk, **but** in `bash`/`sh` both `pwd` and `echo` are also **shell built-ins** that shadow the external binaries unless called by full path. | Relevant when `echo -e` differs between `bash` builtin and `/bin/echo`. |
| **E-05** | **L3 S12 vs L4 S14** | L3 S12 calls FIFOs *"bidirectional, unlike \|"*; L4 S14 uses a FIFO unidirectionally (`cat < myfifo &`, `echo ... > myfifo`). | POSIX FIFOs are fundamentally **unidirectional byte streams** in standard IPC (opening one FIFO `O_RDWR` allows a process to read its own writes, causing race conditions). True bidirectional IPC uses **two FIFOs** or **Unix domain sockets**. | Emphasize unidirectional stream usage (L4 S14) and two FIFOs / sockets for two-way IPC. |
| **E-06** | **L4 S4 & L5 S32** | L4 S4 is titled *"Wildcards (special characters interpreted by the shell)"* yet defines regex operators (`^`, `$`, `*`, `+`, `?` on preceding atom). L5 S32 says `case` patterns are *"similar to the wildcards used for grep(1)"*. | **Critical distinction!** Shell **globbing** (`case`, `ls *.c`) uses `*` = any string, `?` = single char, `[...]`. **Regular expressions** (`grep`, `sed`, `awk`) use `*` = 0+ repetitions of the preceding atom, `.` = any char, `^`/`$` = anchors. Default `grep`/`sed` use **BRE** (`\+`, `\?`, `\(..\)`), while `+` and `?` unescaped belong to **ERE** (`grep -E`, `awk`). | Never mix up `*.c` (shell glob) with `.*\.c` (regex) on exam questions! |
| **E-07** | **L4 S8** | Diagram labels `argc, agrv`. | Typo for `argc, argv`. | Cosmetic. |
| **E-08** | **L5 S7 & S17 vs L5 S5** | L5 S5 says `x=1 (no spaces!)`, then L5 S7 writes `$ V = 2` and L5 S17 writes `sum = $1`. | Both `$ V = 2` and `sum = $1` fail in `sh`/`bash` (the shell executes `V` or `sum` as a command with argument `=`). | **Never put spaces around `=`** in shell variable assignments! |
| **E-09** | **L5 S16** | (a) *"if the argument number has more than two digits, it must be enclosed in braces"* (`${10}`, `${11}`); (b) *"`$!` – the ID of the last process suspended from execution"*. | (a) Braces are required for **more than one digit** ($\ge 10$, i.e., 2+ digits; `$10` means `${1}0`). (b) `$!` is the PID of the last **background** process (`cmd &`), not a suspended (`Ctrl-Z`) job. | Memorize `${10}` (2+ digits) and `$!` = last background PID. |
| **E-10** | **L5 S24** | Lists `[ str1 == str2 ]` in a POSIX `#!/bin/sh` slide deck. | Inside single-bracket `test` / `[ ]`, `=` is POSIX-portable; `==` is a `bash`/`ksh` extension and fails in strict POSIX shells like `dash`. | Use `=` inside `[ ... ]` for `#!/bin/sh` scripts. |
| **E-11** | **L5 S35/39 & L6 S8/22/23/26** | Uses `echo "Paul\nAlex"` or `echo "...\t..."` without `-e`. | In GNU `bash`, `echo` does **not** expand `\n`/`\t` without `-e` (unlike OpenBSD `sh` / `dash` / XSI `echo`). | In Bash scripts/exams, use `echo -e` or `printf`. |
| **E-12** | **L6 S13 (`join`)** | `age.txt` has `Paul`, `Alex`, `Ann` (unsorted) and `join age.txt income.txt` prints `Paul` and `Ann`. | Standard `join(1)` requires both input files to be **sorted on the join field**; otherwise `Alex` being out of order can cause `Ann` to be missed unless `sort` is run first. | Always `sort` files by join key before calling `join`. |
| **E-13** | **L6 S23 (`sed`)** | Claims `\(` and `\)` inside single quotes `'...'` need `\` *"so that they are not interpreted by the shell"*. | Single quotes already suppress all shell interpretation. The backslashes are required by **Basic Regular Expression (BRE)** syntax in `sed` so `(` `)` act as capture groups rather than literal parentheses. | Know BRE `\( \)` vs ERE (`sed -E`) `( )`. |
| **E-14** | **L6 S25** | Dates AWK to `(1970)`. | AWK was designed in **1977** at Bell Labs (1970 was Unix epoch / early Unix). | Minor historical slip. |
| **E-15** | **L6 S30 (`awk`)** | `cmd = "basename" $7;` | Missing trailing space after `"basename"`: evaluates to `"basename/bin/ksh"`. Must be `"basename " $7`. | Watch string concatenation spacing in `awk`. |
| **E-16** | **L7 S9, S11, S14, S15, S16** | Typos: `service -status-all`, `upstart -user`, `systemd -user`, `/etc/system/system`, `default-target`, `multi-user target`. Also S16 claims `[Install]` *"is used to express dependencies"*. | Correct forms: `service --status-all`, `init --user` / `systemctl --user`, `/etc/systemd/system`, `default.target`, `multi-user.target`. Furthermore, runtime ordering/dependencies (`After=`, `Requires=`, `Wants=`) live in **`[Unit]`**; **`[Install]`** defines enable-time target symlinks (`WantedBy=`, `RequiredBy=`, `Alias=`). | Critical for `systemd` unit-file questions! |
| **E-17** | **L8 S9, S13, S15, S16** | (a) `/etc/crond.daily`; (b) S13 says *"environment variable dereferencing does not work"* (`PATH=$HOME/bin:$PATH`), while S15 uses `$HOME` in commands; (c) S16 says `anacron` `<job id>` *"must match one of the command's arguments"*. | (a) Typo for `/etc/cron.daily`. (b) Dereferencing fails in **crontab variable assignment lines**, NOT in the **command field** (which is executed by `$SHELL`). (c) `<job id>` only identifies the timestamp file in `/var/spool/anacron/<job_id>`; it does not have to appear in `<command>`. (d) Also note on S15: `0 4 8-14 * * test $(date +\%u) -eq 6` is needed because cron **ORs** day-of-month and day-of-week if both are specified! | Know both why `$HOME` works in commands and the cron DOM-OR-DOW rule. |
| **E-18** | **L9 S15, S17–S19, S22** | (a) `fs_req` typo; (b) calls `ext4`/`xfs` *"log-structured/journaling FS"* interchangeably; (c) S18 says `fsck` recovers deleted open file to `lost+found` *"and deletes the file (the inode) from the disk"*; (d) `umount/dev/loop0`. | (a) Field 5 is **`fs_freq`**. (b) `ext4`/`xfs` are **journaling** FS (metadata/data journal + in-place updates); a true **log-structured FS (LFS)** writes the entire filesystem as an append-only log. (c) `fsck` either links an orphaned-but-valid inode into `lost+found` OR deletes unreferenced/corrupted structures—not both on the same file. (d) Missing space `umount /dev/loop0`. | Distinguish journaling FS vs LFS clearly. |
| **E-19** | **L10 S10, S13, S14, S19, S22** | (a) `ldconfig` maintains compile-time search paths; (b) *"if the library is in the rpath (ldconfig has been run, ldd finds it)"*; (c) *"`-O2` is used by default"*; (d) *"the first target or, if it exists, `all` will be executed by default"*; (e) `CFLAGS=-g` / `-O0` split across 2 lines. | (a) `ldconfig` configures the **runtime dynamic linker** cache (`/etc/ld.so.cache`), whereas compile/link-time uses `-L` and compiler library paths. (b) `rpath` is embedded in the ELF executable (`-Wl,-rpath,...`), distinct from `ldconfig` global cache. (c) **`-O0` is the default** in `gcc`/`clang`, not `-O2`. (d) `make` **always** runs the **first target** by default (`all` is only default by convention when placed first!). (e) `CFLAGS=-g -O0` must be on one line. | High-probability exam traps on `gcc`, `ldconfig`, and `Makefile` default target! |
| **E-20** | **L11 S7, S9, S10, S19** | (a) S7 skips OSI Layer 1; (b) *"Transport Control Protocol (TCP)"*; (c) DNS *"today the process is centralized"*; (d) *"Simple Message Transfer Protocol (SMTP)"* and omits SMTPS port numbers. | (a) Physical layer is Layer 1; Data Link is Layer 2. (b) TCP = **Transmission** Control Protocol. (c) DNS is **distributed and hierarchical** (root → TLD → authoritative servers), not stored on one central server. (d) SMTP = **Simple Mail Transfer Protocol**; submission/SMTPS use ports **587** / **465** (port 25 is SMTP relay). | Use exact protocol names and port numbers. |

---

## 7. Master Syllabus Checklist (Track Progress Across M1–M10)

### Module 1 — OS Foundations & Booting (`Course 1`, `Lecture 2 S3–S9`)
- [ ] Explain the 4 computer system components (hardware, OS, applications, users) & common bus contention
- [ ] Trace CPU instruction cycle, interrupts, and DMA vs programmed I/O
- [ ] Define kernel vs system programs vs middleware vs applications
- [ ] List all OS services (user assistance vs resource/protection services)
- [ ] Trace the boot chain: ROM/BIOS/UEFI → MBR/GPT → boot loader (sector map vs FS driver, LILO/GRUB) → kernel (`/boot/vmlinuz`) → PID 1 (`/sbin/init`)
- [ ] Recall all 7 runlevels (`0`–`6`) and commands `runlevel`, `who -r`, `telinit`
- [ ] Trace non-GUI login (`init` → `getty` → `/bin/login` → `/etc/passwd` + `/etc/shadow` → shell) and virtual console switching (`Ctrl-Alt-F1..F7`)

### Module 2 — Users, Files, Permissions, Links & I/O Redirection (`L2 S10–S22`, `L3 S12–S19`, `L4 S3`)
- [ ] Explain UID, GID, supplementary GIDs, `UID=0` (`root`), `/etc/passwd`, `/etc/group`, `id`
- [ ] Contrast real, effective, and saved set-UID/set-GID (`passwd` + `/etc/shadow` example)
- [ ] Identify all 7 Unix file types (`-`, `d`, `c`, `b`, `p`, `s`, `l`) in `ls -l` and use `file`
- [ ] Compute `chmod` symbolic and octal modes (including SUID `4`, SGID `2`, sticky `1`)
- [ ] Compute resulting permissions from `umask` via bitwise `base & ~umask` (files `0666`, dirs `0777`)
- [ ] Explain hard links (`ln`), inode reference counts, `rm` directory permission requirements (`w` + `x`), and limitations
- [ ] Explain symbolic links (`ln -s`) and command dereferencing (`lstat`/`rm`/`ls -l` vs `cat`)
- [ ] Use `mkdir -p`, `rmdir`, `touch`, `mv` (same-FS vs cross-FS), `cp -r`, `rm -r`, `mknod`, `cd -`, `pwd`
- [ ] Redirect FDs `0`, `1`, `2` with `<`, `>`, `>>`, `<< marker`, `2>&1`

### Module 3 — Shell Environment, Job Control, Regex & Search (`L3 S3–S11`, `L4 S4–S6`)
- [ ] Distinguish local shell variables vs exported environment variables (`export`, `env`, `printenv`, `envp[]`)
- [ ] Trace Bash startup/logout files (`/etc/profile`, `~/.bash_profile`, `~/.profile`, `~/.bashrc`, `~/.bash_logout`, `source`/`.`)
- [ ] Use pipelines (`|`, `|&`), lists (`;`, `&&`, `||`), and `$?`
- [ ] Manage foreground/background jobs (`&`, `Ctrl-Z` `SIGTSTP`, `jobs`, `fg`, `bg`, `kill %n`)
- [ ] Use history shortcuts (`!n`, `!-n`, `!str`, `!?str?`, `^s1^s2`, `Ctrl-r`) and distinguish internal vs external commands (`exec`, `alias`, `echo -e`)
- [ ] Distinguish shell globbing (`*`, `?`, `[...]`) from regex (BRE vs ERE: `^`, `$`, `*`, `+`, `?`, `()`, `[]`)
- [ ] Search file contents with `grep` (`-r`/`-R`, `-i`, `-n`, `-w`, `-v`) and file trees with `find` (`-name`, `-iname`, `-type`, `-maxdepth`, `-exec ... {} \;`)

### Module 4 — Processes, C Memory Layout, IPC & Signals (`L4 S7–S18`)
- [ ] Define a process (program image + CPU registers/variables + PID) and inspect with `ps`
- [ ] Draw and explain the 6-region C memory layout (text, initialized data, uninitialized data/BSS, heap + program break, stack + SP, `argc`/`argv`/env)
- [ ] Compare shared memory vs message passing IPC models
- [ ] Distinguish direct vs indirect (mailbox/port) communication and blocking vs non-blocking vs rendez-vous synchronization
- [ ] Compare anonymous pipes (`|`) vs named pipes/FIFOs (`mkfifo`/`mknod p`, reader/writer blocking)
- [ ] Explain signal sources (`kill()`, `kill`, keyboard, kernel `SIGCHLD`/`SIGFPE`/`SIGSEGV`), handling modes, and uncatchable signals (`SIGKILL`/`-9`, `SIGSTOP`)
- [ ] Use `kill -l`, `kill -TERM`, `kill -9`, `SIGINT` (`-2`, `Ctrl-C`), `SIGTSTP` (`-20`, `Ctrl-Z`)

### Module 5 — Shell Scripting & Automation (`L5 S1–S41`)
- [ ] Compare `sh`, `csh`, `ksh`, `bash` and write portable `#!` directives (`#!/bin/sh`, `#!/usr/bin/env ...`)
- [ ] Apply assignment syntax (no spaces around `=`), `$(cmd)`, `$((expr))` (including `x++` vs `++x`), and quoting rules (`'` vs `"` vs `` ` ``)
- [ ] Use positional and special variables (`$0`, `$1`..`${10}`, `$#`, `$*`, `$@`, `$?`, `$$`, `$!`, `shift`)
- [ ] Write `if`/`elif`/`else`/`fi` and `test`/`[ ]` expressions (numeric `-eq..-lt`, string `-n/-z/=/!=`, file `-e/-f/-d/-r/-w/-x`, `-a/-o/!`)
- [ ] Write `while`, `until`, `for var in ...`, C-style `for (( ))`, and `case ... esac`
- [ ] Write functions with return codes (`return`), stdout capture, global variable scope, recursion, and `source` libraries (without `#!`)
- [ ] Read input with `read` / `$REPLY` / `while read LINE` and trace scripts with `sh -x`

### Module 6 — Text Processing Pipelines, `sed` & `awk` (`L6 S1–S30`)
- [ ] Extract columns/bytes/chars with `cut` (`-b`, `-c`, `-f`, `-d`, `-s`, `-n`)
- [ ] Combine/serialize columns with `paste` (`-d` delimiter cycling, `-s`, `-`)
- [ ] Split files with `split` (`-l`, `-b`, `-a`, prefix) and join sorted tables with `join` (`-1`, `-2`, `-a`)
- [ ] Compute arbitrary-precision math with `bc` (`-l`, `-e`, `scale=n`, `s`/`c`/`e`/`l`/`a`/`sqrt`)
- [ ] Translate/delete/squeeze characters with `tr` (`-c`/`-C`, `-d`, `-s`, character classes)
- [ ] Write `sed` substitutions (`s`, flags `g`/`N`/`wfile`), line deletions (`/pat/d`), ranges (`1,3s/...`), and BRE backreferences (`\1`, `\2`)
- [ ] Write `awk` programs (`BEGIN`, pattern-action, `END`, `$0`, `$1..$NF`, `FS`, `NF`, `NR`, `FILENAME`, string/math functions, `getline`/`close`)

### Module 7 — Services, Daemons, Logging & Time Management (`L7`, `L8`)
- [ ] Contrast System V (`/etc/inittab`, `rc*.d` `S`/`K` lexicographic symlinks, `/etc/init.d` LSB headers, `update-rc.d`, `service`), Upstart (`/etc/init` events, `initctl`), and `systemd` (12 unit types, targets, `[Unit]`/`[Service]`/`[Install]`, `systemctl`)
- [ ] Explain the 5 steps to daemonize a program and why `chdir /` + `/dev/null` redirection matter
- [ ] Configure/use `syslogd`/`rsyslogd` (UDP 514, `SIGHUP`, `level` `0..7`, `facility`, `logger`, `tail -f`, `head`/`tail`)
- [ ] Write and read `crontab` entries (5 time fields, ranges/lists/steps/`*`, DOM-OR-DOW rule, `%` → stdin, env vars, `cron.allow`/`cron.deny`)
- [ ] Contrast `cron`, `anacron` (`/etc/anacrontab`, `/var/spool/anacron`), and `at`/`atq`/`atrm`
- [ ] Manage HW clock vs system clock (`hwclock`, `/etc/adjtime`, epoch, `date +fmt`) and interpret `time` / `/usr/bin/time` (`real`, `user`, `sys`)

### Module 8 — Storage, Block Devices, Loop Devices & File Systems (`L9`)
- [ ] Differentiate DRAM vs NVM vs HDD (platters, tracks, sectors, cylinders) and the storage hierarchy pyramid
- [ ] Contrast DMA vs programmed I/O, block special files (`/dev`), major/minor numbers, and `mknod`
- [ ] Create and manage filesystems, swap (`mkfs`, `mkswap`, `swapon`, `swapoff`), and inspect disks (`parted`, `fdisk`, `blkid`, `lsblk`, `df`, `du`, `free`)
- [ ] Explain inodes, VFS, `mount`/`umount`, and all 6 fields of `/etc/fstab` (including `defaults` and `fs_passno` `1`/`2`/`0`)
- [ ] Trace FS crash inconsistency, `fsck`/`lost+found`, and journaling FS recovery (`ext4`, `xfs`)
- [ ] Use `tmpfs` (RAM + swap, vs RAM disk) and loop devices (`dd` byte math + `losetup` + `mount -o loop`)
- [ ] Explain NFS (RPC client/server stubs, XDR/ASN.1 marshalling), `procfs` (`/proc/[pid]`, `/proc/cpuinfo`, `/proc/meminfo`, `/proc/mounts`, `/proc/sys`), and `sysfs` (`/sys/block`, `/sys/devices`, `/sys/fs`, `/sys/kernel`, `/sys/module`)

### Module 9 — Compiling, Linking, Libraries, `gdb` & `Makefile` (`L10`, `C1 S15`)
- [ ] Trace source → compiler → object (`.o`) → linker → executable (static vs dynamic)
- [ ] Contrast load-time vs run-time dynamic dependency resolution
- [ ] Use `gcc`/`clang`/`cc` flags (`-c`, `-o`, `-l`, `-L`, `-Wall`, `-g`, `-O0`, `-O2`)
- [ ] Build & inspect static (`ar -r/-t`, `nm`, `objdump -p`) and dynamic (`-fPIC`, `-shared`, `ldconfig`, `LD_LIBRARY_PATH`, `ldd`) libraries
- [ ] Debug executables with `gdb` (`break`, `run`, `next`, `continue`, `print`, `backtrace`, `watch`, `quit`)
- [ ] Write and trace `Makefile` rules (`target: deps`, TAB rule, first target / `all`, `$@`, `$^`, `$<`, `.c.o:`, `$(VAR:old=new)`, `clean`, `install`)

### Module 10 — Computer Networking, Sockets & Internet Protocols (`L11`)
- [ ] Compare IPC via pipe vs TCP/IP socket and explain protocol specifications (RFC, IETF, ISOC)
- [ ] Map the 7 OSI layers to the 4 DoD/Internet layers and classify protocols per layer
- [ ] Explain IPv4 (32-bit, private vs public), IPv6 (128-bit), and TCP vs IP responsibilities
- [ ] Explain DNS resolution (`/etc/hosts` vs distributed hierarchy, root name servers, `nslookup`, `whois`, `dig`)
- [ ] Contrast TCP sockets (connection, reliable, ordered, byte-stream) vs UDP sockets (unreliable datagrams, message boundaries) and 5-tuple endpoints (`/etc/services`)
- [ ] Explain `inetd`/`xinetd`, HTTP/HTTPS (`80`/`443`, `GET / HTTP/1.1`, `curl`/`wget`/`lynx`), POP vs IMAP (`110`/`995` vs `143`/`993`, `mbox` vs `maildir`), and SMTP (`25`, spoofing, SPF/DKIM/DMARC/reverse DNS)
