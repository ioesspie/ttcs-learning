# Phase 2 — Optimised Learning Curriculum & Rigorous Study Guide (TTCS)

This curriculum restructures the 11 lecture decks into **10 pedagogically ordered modules**, moving from hardware/OS boot → files/permissions → shell & search → process/IPC internals → scripting → text processing → services/daemons/scheduling → storage/filesystems → compilation/debugging/Make → networking/protocols.

Every module strictly separates **Lecture Content** from **Prerequisite Background** and **Supplementary Exam Precision**.

---

## Module 1: Computer Architecture, OS Foundations & Booting
- **Source Lectures:** Course 1 (Slides 3–15), Lecture 2 (Slides 3–9)
- **Exam Priority:** Medium
- **Prerequisites:** Basic familiarity with CPU, RAM, and disk storage.

### Learning Objectives
1. Explain the 4-layer computer system structure and how CPU, controllers, and memory contend for the common system bus.
2. Contrast **programmed I/O** with **Direct Memory Access (DMA)** and explain the role of interrupts.
3. Distinguish **kernel**, **system programs**, **middleware**, and **user applications**.
4. Trace the complete boot sequence from power-on reset to user login prompt (`BIOS/UEFI → MBR/GPT → GRUB → vmlinuz → /sbin/init → getty → login → shell`).
5. Map all 7 traditional System V runlevels (`0`–`6`) and explain `runlevel` / `telinit`.

### Intuitive Introduction → Rigorous Explanation
Think of a computer at power-on as an empty orchestra hall: the hardware instruments sit ready, the sheet music (the OS kernel) sits silently on the hard drive, and the CPU only knows how to read instructions from a fixed hardware address in ROM. Bootstrapping is a relay race where each tiny, simple piece of code loads the next larger, smarter piece until the OS kernel takes control and starts `init` (PID 1).

1. **Computer System Components & Bus Contention:**
   - **4 Components:** Hardware (CPU, memory, I/O devices), Operating System (resource allocator & control program), Application programs, Users.
   - **System Bus:** Processors and device controllers (disk, USB, graphics) share a common bus to memory, causing concurrent competition for memory cycles.
   - **Modern Operation:** CPUs execute an instruction cycle + cache/memory data movement, issuing I/O requests to device controllers, which signal completion via **interrupts**. Large transfers use **DMA** directly between device and RAM without tying up the CPU per byte.
2. **OS Definition & Services:**
   - **Kernel:** The one program running continuously on the computer (`interrupt-driven`).
   - **User-facing OS Services:** UI (CLI, GUI, touchscreen, batch), program execution, I/O operations, file manipulation, IPC (shared memory / message passing), error detection & debugging.
   - **System-efficiency Services:** Resource allocation, execution logging/accounting, protection (controlling internal access) & security (external authentication/I/O defense).
3. **Booting & Kernel Initialization:**
   - **Firmware (`BIOS` in ROM/EEPROM vs modern `UEFI`):** Starts at a fixed memory address; may use a two-step boot block to load the bootstrap loader from disk.
   - **Boot Disk Layout:** Sector 0 on legacy disks is **MBR** (partition table + bootstrap code); modern successor is **GPT**. (Slide 4 shows an `msdos` partition table on `/dev/sda`: 500 GB, `512B/4096B` logical/physical sector sizes, primary/extended/logical partitions, `boot` flag on partition 1).
   - **Boot Loader (`LILO`, `GRUB`):** Must locate the kernel (`/boot/vmlinuz`) *before* the OS filesystem drivers exist. Two solutions: (1) hardcode a disk sector map (breaks if kernel moves/defragments, e.g., LILO), or (2) embed minimal FS drivers in the loader to resolve paths like `/boot/vmlinuz` (GRUB).
   - **Kernel → `init`:** Kernel initializes hardware and subsystems (process, memory, files, accounting, time, protection), remains resident, and starts PID 1 (`/sbin/init`).
4. **Runlevels & Non-GUI Login:**
   - **Runlevels:** `0` power-off, `1` single-user mode, `2` multi-user without network, `3` multi-user + network (CLI), `4` undefined/reserved, `5` multi-user + network + GUI, `6` reboot. Commands: `runlevel` (akin to `who -r`), `telinit <n>`.
   - **Console vs GUI:** Runlevel 3 starts `/sbin/getty` on terminals; runlevel 5 starts `getty` + display manager (`xdm`/`gdm`). `Ctrl-Alt-F1`..`F7` switches virtual terminals without killing the GUI.
   - **Text Login Cycle:** `init` → `getty` (username prompt) → `/bin/login` (password prompt, checks `/etc/passwd` + encrypted password in `/etc/shadow`) → launches user's login shell with `USER`, `SHELL`, `HOME` → when shell exits, `init` respawns `getty`.

### Worked Example
**Trace what happens on `telinit 3` from runlevel 5, then `Ctrl-Alt-F1`:**
- `telinit 3` switches runlevel from `5` to `3`, stopping the GUI display manager (`xdm`/`gdm`) while keeping `getty` text terminals active.
- Note the contrast: pressing `Ctrl-Alt-F1` while in runlevel `5` only switches to virtual console 1; the GUI remains running (typically on `F7`).

### Typical Exam Exercises
1. Why can a simple sector-map bootloader break after a kernel upgrade or disk defragmentation, and how does GRUB avoid this?
2. Trace every program and configuration file involved from the moment `init` spawns a text terminal until a user sees their `$` prompt and then types `exit`.

### Common Mistakes & Connections
- **Trap (C1 S15):** Kernel modules are built with `make modules` and installed into `/lib/modules/<ver>/` with `make modules_install`—they are **not** installed into `vmlinuz`.
- **Connections:** Leads directly into **Module 2** (`/etc/passwd`, shells) and **Module 7** (`SysV`/`Upstart`/`systemd` replacing `/etc/inittab` and runlevels).

---

## Module 2: Unix Users, Files, Permissions, Links & I/O Redirection
- **Source Lectures:** Lecture 2 (Slides 10–22), Lecture 3 (Slides 12–19), Lecture 4 (Slide 3)
- **Exam Priority:** **Very High**
- **Prerequisites:** Binary/octal representation (3-bit groups: `0..7`), bitwise AND (`&`) and NOT (`~`).

### Learning Objectives
1. Explain UID, GID, supplementary GIDs, `/etc/passwd`, `/etc/group`, and `root` (`UID=0`).
2. Distinguish **real**, **effective**, and **saved** UID/GID and explain `set-UID` / `set-GID`.
3. Identify all 7 Unix file types from `ls -l` and create/manipulate files, directories, hard links, symbolic links, and special files.
4. Calculate exact octal and symbolic permissions with `chmod` and bitwise **`umask`** masking.
5. Trace file deletion (`rm`), inode link counts, and shell I/O redirection (`<`, `>`, `>>`, `<<`, `2>&1`).

### Intuitive Introduction → Rigorous Explanation
In Unix, *"everything (nearly) is a file"* and every process carries numeric identity badges (`UID`, `GID`). A file's **name** is not the file itself—it is merely a directory label pointing to an **inode** (the kernel's control block storing owner, permissions, timestamps, and disk block pointers).

1. **Identity (`UID`/`GID`) & Special Privileges:**
   - Each user gets a unique `UID` and primary `GID` in `/etc/passwd`; supplementary groups live in `/etc/group`. `UID=0` is `root`, bypassing normal permission checks. Inspect with `id [user]`.
   - **Process Credentials:** Every process has **real UID/GID** (who launched it), **effective UID/GID** (used by the kernel for permission checks), and **saved set-UID/GID** (backup of effective ID).
   - **`set-UID` / `set-GID`:** Setting the SUID bit on an executable temporarily sets the process's **effective UID** to the **file owner's UID** during execution (e.g., `/usr/bin/passwd` is owned by `root` with SUID so regular users can update `/etc/shadow`).
2. **The 7 Unix File Types (`ls -l` first character):**
   - `-` regular file (byte stream; names allow any char except `/` and null), `d` directory (**only the kernel writes to directories**; `.` = current, `..` = parent; in `/`, `./ == ../`), `c` character device, `b` block device, `p` FIFO (named pipe), `s` socket, `l` symbolic link. Use `file <name>` to inspect regular file content types.
3. **Permissions, `chmod`, and `umask` Formulas:**
   - **Permission Bits (12 bits = 4 octal digits):**
     - Special triad ($s$): $4\cdot\text{SUID} + 2\cdot\text{SGID} + 1\cdot\text{Sticky}$
     - User ($u$), Group ($g$), Other ($o$): each has $4\cdot r + 2\cdot w + 1\cdot x$ (`S_IRUSR`, `S_IWUSR`, `S_IXUSR`, etc.).
     - Example: `755` = `rwxr-xr-x`; `644` = `rw-r--r--`.
   - **`umask` Bitwise Derivation:**
     Every newly created regular file starts with base mode `0666` (`110 110 110`); every newly created directory starts with base mode `0777` (`111 111 111`). Bits set to `1` in `umask` are **cleared** (`& ~umask`):
     $$\text{mode}_{\text{file}} = 0666_8 \mathbin{\&} (\neg\,\text{umask}), \qquad \text{mode}_{\text{dir}} = 0777_8 \mathbin{\&} (\neg\,\text{umask})$$
     *Why bitwise AND-NOT instead of subtraction?* Suppose `umask = 0111` (blocking `x`). Naive subtraction gives `0666 - 0111 = 0555` (`r-xr-xr-x` — absurdly removing write and adding execute!). Bitwise masking gives:
     `0666 & ~0111` = `(110 110 110) & (110 110 110)` = `0666` (`rw-rw-rw-`).
4. **Hard Links vs Symbolic Links & File Deletion:**
   - **Hard link (`ln src dst`):** Adds another directory entry pointing to the **exact same inode**. Limitations: (1) must reside on the **same filesystem**, (2) only `root` can hard-link directories (prevents cycles).
   - **Deleting (`rm file`):** Removes the directory entry and decrements the inode's link count. Disk blocks & inode are freed **only when link count reaches 0 AND no process holds an open file descriptor to it**.
   - **Directory Permissions for `rm`:** Deleting `dir/f` modifies `dir`, not `f`. Thus `rm` requires **write (`w`) AND search/execute (`x`)** permission on the **parent directory**, even if `f` itself is read-only!
   - **Symbolic link (`ln -s target linkname`):** A separate small file storing the path string of `target`. Works across filesystems and for directories. Most commands dereference symlinks (`cat link` reads `target`), whereas `ls -l link`, `rm link`, `lstat()`, `unlink()` act on the symlink itself (`rm link` deletes the link, not `target`).
5. **File Descriptors & I/O Redirection:**
   - Standard FDs opened by shell: `0` (`stdin`), `1` (`stdout`), `2` (`stderr`). `/usr/bin/tty` prints the terminal device.
   - `[n]< file` (redirect input of FD `n`, default `0`), `<< marker` (here-document until `marker`), `[n]> file` (truncate & redirect output, default `1`), `[n]>> file` (append), `2>&1` (redirect `stderr` to wherever `stdout` currently points).
   - Essential file commands: `mkdir -p`, `rmdir` (empty only), `touch`, `mv` (same-disk rename without copying bytes vs cross-disk copy+delete), `cp -r`, `rm -r`, `mknod <path> <b|c|p> [maj min]`, `cd -` (previous dir), `pwd`.

### Worked Example
**Given `umask 027`, compute the default permissions of (a) a newly created file `notes.txt` and (b) a newly created directory `labs/`.**
- `umask = 027` in binary: `000 010 111` (`--- -w- rwx`).
- Bitwise complement `~027` (9 bits): `111 101 000` (`rwx r-x ---`).
- (a) File (`base = 0666` = `110 110 110`): `(110 110 110) & (111 101 000) = 110 100 000` = **`0640`** (`rw-r-----`).
- (b) Directory (`base = 0777` = `111 111 111`): `(111 111 111) & (111 101 000) = 111 101 000` = **`0750`** (`rwxr-x---`).

### Common Mistakes & Connections
- **Trap (L2 S15 vs L9 S11):** UID/GID ownership is stored in the **inode**, not the directory entry.
- **Trap:** Confusing `chmod +x` with `umask` (`umask` *subtracts/masks off* bits, never adds bits) or using decimal subtraction instead of bitwise `base & ~umask`.
- **Connections:** Essential prerequisite for **Module 5** (executable scripts, redirection), **Module 8** (inodes, `fsck`, `mknod` block devices).

---

## Module 3: Shell Environment, Job Control, Globbing vs Regex & Search
- **Source Lectures:** Lecture 3 (Slides 3–11), Lecture 4 (Slides 4–6)
- **Exam Priority:** High
- **Prerequisites:** Module 2 (paths, FDs, redirection).

### Learning Objectives
1. Differentiate **local shell variables** from **environment variables** (`export`, `env`, `envp[]`).
2. Trace Bash login vs interactive non-login vs logout configuration files and `source` / `.`.
3. Construct pipelines (`|`, `|&`) and command lists (`;`, `&&`, `||`) using `$?`.
4. Control foreground/background jobs (`&`, `Ctrl-Z`, `jobs`, `fg`, `bg`, `kill %n`) and history (`!n`, `!-n`, `!str`, `!?str?`, `^s1^s2`, `Ctrl-r`).
5. **Eliminate the slide ambiguity** between **shell globbing** and **regular expressions** (BRE vs ERE), and master `grep` and `find`.

### Intuitive Introduction → Rigorous Explanation
The shell is both a command dispatcher and a process manager. Two rules govern half of all shell questions: (1) child processes inherit **exported** variables, not local ones; (2) filename wildcards (`*.c`) and `grep`/`sed` regular expressions (`.*\.c`) look similar but use **different pattern engines**.

1. **Shell Environment & Startup Files:**
   - Variables are `name=value`; `export VAR` promotes a shell variable to an environment variable passed to child processes (accessible in C via `int main(int argc, char* argv[], char *envp[])`). Key vars: `PS1`, `PS2`, `PATH`, `SHELL`, `HOME`, `CPATH`, `LIBRARY_PATH`, `LD_LIBRARY_PATH`.
   - **Login shell** reads `/etc/profile`, then first found of `~/.bash_profile`, `~/.bash_login`, `~/.profile`.
   - **Interactive non-login terminal** reads `~/.bashrc` (reload anytime via `source ~/.bashrc` or `. ~/.bashrc`).
   - **Logout** (`exit` or `Ctrl-d` EOF) executes `~/.bash_logout`. Command history is saved in `~/.bash_history`.
2. **Command Structure & Exit Status (`$?`):**
   - **Pipelines:** `cmd1 | cmd2` runs `cmd1` and `cmd2` **concurrently**, connecting `cmd1`'s `stdout` to `cmd2`'s `stdin`. `cmd1 |& cmd2` is shorthand for `cmd1 2>&1 | cmd2` (pipes both `stdout` and `stderr`).
   - **Sequential (`;`) & Short-Circuit Conditional (`&&`, `||`):**
     - `cmd1 ; cmd2` runs `cmd2` unconditionally after `cmd1` finishes.
     - `cmd1 && cmd2` runs `cmd2` **iff** `cmd1` succeeds (`$? == 0`).
     - `cmd1 || cmd2` runs `cmd2` **iff** `cmd1` fails (`$? != 0`).
   - **`$?`:** Holds exit code of last command (`0` = success). Not an environment variable!
3. **Job Control, History & Internal vs External Commands:**
   - `cmd &` runs in background. `Ctrl-Z` sends `SIGTSTP` to suspend the foreground job. `jobs` lists `%1`, `%2`, ...; `fg %n`, `bg %n` (or `%n &`), `kill %n` manage them.
   - **Internal (built-in) commands:** Executed inside the shell process itself—necessary for commands that must mutate shell state (`cd`, `alias`, `fg`, `bg`, `kill`, `exit`, `exec`). Note: `exec cmd` **replaces** the shell process image with `cmd` (no fork).
   - **External commands:** Separate executables on disk (note Erratum E-04: `pwd` and `echo` have external `/bin/` binaries AND shell built-ins; `echo -e` enables escapes `\a`, `\t`, `\v`, `\b`, `\r`, `\n`).
4. **Globbing vs Regular Expressions (Critical Exam Distinction!):**
   - **Shell Globbing (pathname expansion & `case` patterns):** `*` = 0+ any chars; `?` = exactly 1 char; `[abc]` / `[a-z]` = char class.
   - **Regular Expressions (`grep`, `sed`, `awk`):**
     - `^` start of line, `$` end of line, `.` any single char, `[...]` char class.
     - `*` = 0+ of the **preceding atom** (so `a*` matches `""`, `a`, `aaa`!).
     - `+` = 1+ of the preceding atom; `?` = 0 or 1 of the preceding atom; `(...)` = grouping.
     - **BRE (`grep`, `sed` default)** requires backslashes `\+`, `\?`, `\(..\)`; **ERE (`grep -E`, `sed -E`, `awk`)** uses `+`, `?`, `( )` unescaped.
5. **`grep` & `find`:**
   - `grep [-r|-R] [-i] [-n] [-w] [-v] <pattern> <files>` (`-r` skips symlinks, `-R` follows symlinks, `-i` case-insensitive, `-n` line numbers, `-w` whole word, `-v` invert match).
   - `find <path> [-maxdepth N] [-type f|d|l] [-name|-iname pat] [-exec cmd {} \;]` (`\;` terminates `-exec` so the shell doesn't swallow `;`, and `\*` prevents premature shell globbing!).

### Worked Example
**Explain why `chsh 2>/dev/null && grep $(whoami) /etc/passwd || echo "chsh failed!"` can print `"chsh failed!"` even if `chsh` succeeded, or what happens if `chsh` fails:**
- If `chsh` succeeds (`$? == 0`), `grep` runs; if `grep` finds the user (`$? == 0`), `echo` does not run.
- If `chsh` fails (`$? != 0`), `&&` skips `grep`, the compound `A && B` fails (`$? != 0`), so `||` executes `echo "chsh failed!"`.
- *Subtlety:* If `chsh` succeeded (`0`) but `grep` failed (`1`), `||` would *also* trigger `echo`!

### Common Mistakes & Connections
- **Trap (L4 S4):** Writing `grep *.c` instead of `grep '\.c$'` or `find . -name *.o` without escaping `\*` (if `.o` files exist in `.`, the shell expands `*.o` *before* `find` runs!).
- **Connections:** Foundation for **Module 5** (scripting) and **Module 6** (`sed`/`awk` regex).

---

## Module 4: Processes, C Memory Layout, IPC & Signals
- **Source Lectures:** Lecture 4 (Slides 7–18)
- **Exam Priority:** **Very High**
- **Prerequisites:** Basic C syntax (global vs local variables, `malloc`, `main(argc, argv)`).

### Learning Objectives
1. Define a process and map every C program variable/allocation to the 6-region virtual memory layout.
2. Compare **Shared Memory** vs **Message Passing** IPC, direct vs indirect naming, and blocking/non-blocking/**rendez-vous** synchronization.
3. Contrast anonymous pipes (`|`) with named pipes (`mkfifo` / `mknod p`) and explain blocking open semantics.
4. Explain signal delivery, the 3 dispositions (ignore, terminate, catch), uncatchable signals (`SIGKILL`, `SIGSTOP`), and `kill` commands.

### Intuitive Introduction → Rigorous Explanation
A program on disk is a passive recipe; a **process** is the active kitchen cooking that recipe—with its own ingredients in memory, its own line counter (PC), and its own PID. Processes are isolated for safety, so when they must cooperate, the OS provides explicit **IPC** channels and asynchronous **signals**.

1. **Processes & C Memory Layout (Low Memory → High Memory):**
   - A process = program code + execution state (CPU registers, variable values, PID shown by `ps`). Execution within a single-threaded process is sequential.
   - **Memory Layout (bottom to top, L4 S8):**
     1. **`text`:** Compiled machine instructions (read-only/shared).
     2. **`initialized data`:** Global/static variables with explicit initializers (e.g., global `int y = 15;`).
     3. **`uninitialized data` (BSS):** Global/static variables without explicit initializers (e.g., global `int x;`).
     4. **`heap`:** Dynamically allocated memory (`malloc(sizeof(int)*5)`), grows **upward** toward the **program break**.
     5. **`stack`:** Temporary per-call data (local variables like `int *values; int i;`, function parameters, return addresses), grows **downward** via the **stack pointer**.
     6. **`argc, argv` & `environment variables`:** Top of user address space (high memory).
2. **Inter-Process Communication (IPC):**
   - **Why cooperate:** Information sharing, computation speedup, modularity, convenience.
   - **Shared Memory:** Kernel maps a common memory region into both processes' address spaces; fast (no kernel per read/write), requires user synchronization.
   - **Message Passing (`send`/`receive`):** Kernel manages message queues; easier across networks.
     - *Naming:* **Direct** (`send(P, msg)`, `receive(Q, msg)`) vs **Indirect** via mailboxes/ports (`send(A, msg)`, `receive(A, msg)`).
     - *Synchronization:* **Blocking** = synchronous (sender waits until received; receiver waits until message arrives). **Non-blocking** = asynchronous (sender continues; receiver gets message or `null`). Both blocking = **rendez-vous**.
   - **Unix Pipes:**
     - *Anonymous pipe (`|`):* Unidirectional channel in kernel memory between **related** processes (parent/child/siblings).
     - *Named pipe / FIFO (`mkfifo f` or `mknod f p`):* Special file on disk allowing **unrelated** processes to communicate via FIFO policy (`cat < myfifo &` blocks until `echo ... > myfifo` opens the write end).
3. **Signals:**
   - Asynchronous notifications ("software equivalent of HW/SW exceptions") sent by `kill(pid, sig)`, `kill` CLI, keyboard (`Ctrl-C` → `SIGINT` = `2`; `Ctrl-Z` → `SIGTSTP` = `20`), or the kernel (`SIGCHLD` child exit, `SIGFPE` divide-by-zero, `SIGSEGV` illegal memory access).
   - **Dispositions:** (1) Ignore, (2) Terminate (default for `SIGTERM` = `15`, `SIGINT` = `2`), (3) Catch with a signal handler.
   - **Uncatchable/Unignorable:** **`SIGKILL` (`-9`)** and **`SIGSTOP`** cannot be caught or ignored.
   - CLI: `kill -l` (list signals), `kill -l 15` (`TERM`), `kill -TERM <pid>` (same as `kill <pid>` or `kill -15 <pid>`).

### Worked Example
**Classify where each variable in this C snippet lives in memory:**
```c
int count;              // uninitialized global -> uninitialized data (BSS)
int limit = 100;        // initialized global   -> initialized data
int main(int argc, char *argv[]) { // argc, argv -> high memory above stack
    int n = 5;          // local variable       -> stack
    char *buf = malloc(64); // pointer 'buf'    -> stack; 64-byte block -> heap
}
```

### Common Mistakes & Connections
- **Trap:** Confusing `SIGTERM` (`-15`, polite termination—can be caught for cleanup) with `SIGKILL` (`-9`, immediate kernel termination—cannot be caught).
- **Connections:** Signals (`SIGHUP`) return in **Module 7** (`syslogd` reload); process memory layout & `argc`/`argv` return in **Module 9** (`gdb` stack traces).

---

## Module 5: Shell Scripting & Automation
- **Source Lectures:** Lecture 5 (Slides 1–41)
- **Exam Priority:** **Very High**
- **Prerequisites:** Modules 2 & 3 (permissions, exit codes, quoting, pipelines).

### Learning Objectives
1. Compare `sh`, `csh`, `ksh`, `bash` and write portable `#!` interpreter directives.
2. Predict output of quoting (`'...'`, `"..."`, `` `...` ``), command substitution `$(...)`, and arithmetic expansion `$((...))` with `x++` / `++x`.
3. Use all special script variables (`$0`, `$1`..`${10}`, `$#`, `$*`, `$@`, `$?`, `$$`, `$!`, `shift`).
4. Construct `if`/`elif`/`else`/`fi`, `test`/`[ ]`, `while`, `until`, `for` (list & C-style), and `case` blocks accurately.
5. Trace functions, global variable scope, recursion, return codes, `source` libraries, `read`, and `sh -x`.

### Intuitive Introduction → Rigorous Explanation
Shell scripts glue Unix utilities together. Unlike C or Python, **everything in a shell script is fundamentally a command returning an exit status and strings**, which explains why spaces around `=` or `[` break syntax and why `0` means *true* in `if`.

1. **Shell Variants & `#!`:**
   - `sh` (`/bin/sh`, Bourne shell, portable), `csh` (C-like syntax), `ksh` (Korn shell), `bash` (Bourne-Again shell, feature-rich, less portable).
   - **Shebang (`#!`):** First line `#!/bin/sh` or portable `#!/usr/bin/env python3` (introduced by Dennis Ritchie ~1979); `#` elsewhere is a comment. Run via `./script.sh` (needs `chmod +x`) or `sh script.sh` (no `+x` needed).
2. **Assignment, Expansions & Quoting:**
   - **No spaces:** `x=1` (never `x = 1`).
   - **Command substitution:** `$(cmd)` or legacy `` `cmd` `` captures `stdout`.
   - **Arithmetic expansion:** `$((expr))` evaluates integer math and C-style comparisons (`1` = true, `0` = false, e.g., `$((1 < 1))` → `0`!) plus side effects:
     - Starting at `x=1`: `$((x++))` → prints `1`, `x` becomes `2`; `$((x++))` → prints `2`, `x` becomes `3`; `$((++x))` → `x` becomes `4`, prints `4`.
   - **Quoting:** `'...'` preserves **all** characters literally (cannot contain `'`, even escaped); `"..."` expands `$`, `` ` ``, and `\` while preserving spaces/globs.
3. **Special Script Variables:**
   - `$0` script name; `$1`..`$9`, `${10}`.. positional args (braces mandatory for **2+ digits**); `$#` argument count; `$*` (`"$1 $2 ... $n"` single string) vs `$@` (`"$1" "$2" ... "$n"` separate args); `$?` last exit code; `$$` current shell PID; `$!` PID of last **background** process (`&`); `shift` shifts `$2→$1, $3→$2` and decrements `$#`.
4. **Conditionals, `test` / `[ ]`, Loops & `case`:**
   - **`if` truthiness:** `if cmd; then ... elif cmd2; then ... else ... fi` runs `then` when `cmd` returns **`$? == 0`**.
   - **`test expr` / `[ expr ]`:** `[` is a shell built-in requiring **spaces around `[`, `]`, and operators**.
     - *Numbers:* `-eq`, `-ne`, `-ge`, `-gt`, `-le`, `-lt`.
     - *Strings:* `[ str ]` / `[ -n str ]` (non-empty), `[ -z str ]` (empty), `=` (POSIX) / `==` (bash), `!=`.
     - *Files:* `-e` exists, `-f` regular file, `-d` directory, `-r`/`-w`/`-x` readable/writable/executable.
     - *Boolean combinators:* `-a` (AND), `-o` (OR), `!` (NOT).
   - **Loops:** `while cmd` (loops while `$? == 0`), `until cmd` (loops while `$? != 0`), `for var in list` (portable), `for ((i=1; i<=10; i++))` (bash/ksh only, non-portable), `break`, `continue`.
   - **`case`:** Matches shell **glob** patterns (`pattern) cmds ;;` ... `*) default ;;` ... `esac`).
5. **Functions, Scope, Recursion, Libraries, `read`, `sh -x`:**
   - Functions return status via `return N` (`0`–`255`, read from `$?`), or data via `stdout` capture or **global variables** (in POSIX `sh`, all variables except positional parameters `$1..$n` are **global**!).
   - `exit N` terminates the **entire script**, whereas `return N` exits only the **function**.
   - **Function libraries:** Files **without** a `#!` line loaded into the current shell via `source lib.sh` or `. ./lib.sh`.
   - **`read var1 var2`:** Reads a line from `stdin` (default var `$REPLY` if none given); `cat foo.txt | while read LINE; do ...; done`.
   - **Debugging:** `sh -x script.sh` prints traced commands prefixed with `+ `.

### Worked Example
**Trace `factorial 4` from Lecture 5 Slide 37:**
- `4 > 1` → `prev=3` → recursive call `factorial 3` → `factorial 2` → `factorial 1` (prints `1`).
- Unwinding: `2 * 1 = 2` → `3 * 2 = 6` → `4 * 6 = 24`. Output: `24`.

### Common Mistakes & Connections
- **Trap (E-08, E-09, E-10):** Putting spaces around `=`; forgetting `${10}` braces; writing `if [ $x == "a" ]` in `#!/bin/sh`; forgetting spaces inside `[ "$x" -eq 1 ]`.
- **Connections:** Used directly in **Module 6** pipelines, **Module 7** SysV `init.d` scripts & `cron` commands, **Module 8** loop setups.

---

## Module 6: Text Processing Pipelines, `sed` & `awk`
- **Source Lectures:** Lecture 6 (Slides 1–30)
- **Exam Priority:** **Very High**
- **Prerequisites:** Module 3 (pipes, regex vs globbing), Module 5 (quoting).

### Learning Objectives
1. Define filter, line (`\n` vs `\r\n`), delimiter, and field.
2. Predict exact outputs of `cut`, `paste`, `split`, `join`, `bc`, and `tr` under all covered flags.
3. Write and trace `sed` substitutions (flags `g`, `N`, `wfile`), line deletions, line ranges, and BRE backreferences (`\1`, `\2`).
4. Write and trace `awk` programs using `BEGIN`, pattern-action rules, `END`, `FS`, `NF`, `NR`, `FILENAME`, built-in functions, loops, and `getline`.

### Intuitive Introduction → Rigorous Explanation
Unix text tools follow the **filter philosophy**: read lines from `stdin` (or files), transform each line or field, and write to `stdout`. Knowing *which* tool fits the job—character translation (`tr`), column slicing (`cut`/`paste`), relational merge (`join`), stream regex editing (`sed`), or programmable record processing (`awk`)—makes complex pipelines one-liners.

1. **Line & Column Filters:**
   - **`cut(1)`:** Extracts slices per line: `-b list` (bytes, `-n` don't split multibyte), `-c list` (chars), `-f list` (fields, `-d delim` default `\t`, `-s` skip lines without delimiter). Lists use commas/ranges (`1,7` or `1-8,18-30`).
   - **`paste(1)`:** Combines lines side-by-side vertically; `-` reads `stdin`. `-d list` cycles delimiters (e.g., `ls | paste -s -d '\t\t\n' -` creates 3 columns identical to `ls | paste - - -`). `-s` serializes one file per output line.
   - **`split(1)`:** Splits input into chunks (default **1000 lines**, prefix `x` → `xaa`, `xab`...): `-l N` lines, `-b N` bytes, `-a N` suffix length, optional `[prefix]`.
   - **`join(1)`:** Inner-joins lines matching on key field (`-1 f1 -2 f2`, default field 1). `-a 1` or `-a 2` keeps unpaired lines from file 1 or 2 (left/right outer join). *Prerequisite (E-12):* Input files should be **sorted** on the join field.
2. **`bc(1)` & `tr(1)`:**
   - **`bc(1)`:** Arbitrary-precision calculator. Without `-l`, `1/3` yields `0` (integer division!). `-l` enables floating-point math (`scale=20` default) and math library: `s(x)` sin, `c(x)` cos, `e(x)` $\exp$, `l(x)` $\ln$, `a(x)` $\arctan$, `sqrt(x)`, `scale=n` precision, `quit`. Since $\arctan(1) = \pi/4$, `4*a(1)` computes $\pi$ (`3.1412...` at `scale=4`, `c(4*a(1)) = -1.0000`).
   - **`tr(1)`:** Character-by-character translation on `stdin` (no regex!): `-d` delete chars in `string1`, `-s` squeeze consecutive duplicates, `-c`/`-C` complement `string1`. Example: `tr -cs "[A-Za-z]" "\n"` replaces non-letters with newlines and squeezes runs → one word per line; `tr -cd "[:print:]"` strips non-printable bytes.
3. **`sed(1)` (Stream Editor):**
   - Processes input line-by-line (note: `sed` uses **BRE** by default).
   - **Substitution:** `s/pat/rep/flags` (any delimiter works, e.g., `s,Alex,Paul,`). Flags: none = first match per line; `g` = all matches; `2` = 2nd match only; `wfile` = write modified lines to `file`.
   - **Addressing & Deletion:** `/Paul/d` deletes lines matching `Paul` (vs `s/Paul//g` which erases only the substring); `1,3s/Paul//g` applies only to lines 1–3.
   - **BRE Capture Groups:** `sed 's,^\([A-Z][A-Za-z]*\) \([A-Z][A-Za-z]*\),\2 \1,'` swaps First Last → Last First (`\(` `\)` define groups in BRE; `\1`, `\2` recall them).
4. **`awk(1)` (Pattern-Action Language):**
   - Turing-complete language reading line-by-line: `BEGIN { once_before } /pat/ { per_matching_line } END { once_after }`.
   - Built-in variables: `$0` whole line, `$1..$NF` fields, `FS` field separator (default whitespace), `NF` number of fields on current line, `NR` record/line number so far, `FILENAME` current file.
   - Functions: `toupper()`, `tolower()`, `exp()`, `log()`, `sin()`, `length()`, `int()`.
   - External command pipe: `cmd | getline var; close(cmd);` (remember space in `"basename " $7`!).

### Worked Example
**Trace `awk` on `account.txt` (`IN 10`, `OUT 5`, `IN 20`, `IN 3`, `OUT 25`):**
- `BEGIN`: prints `"Account balance"`, sets `amount = 0`.
- Line 1 (`OP SUM`): matches neither `/IN/` nor `/OUT/`.
- Lines 2–6: $0 + 10 - 5 + 20 + 3 - 25 = 3$.
- `END`: prints **`3 USD`**.

### Common Mistakes & Connections
- **Trap (E-12, E-13, E-15):** Forgetting `join` requires sorted keys; thinking `\(` `\)` in `sed` is for shell escaping rather than BRE grouping; forgetting `-l` in `bc` (`1/3` → `0`).
- **Connections:** Pipelines with `awk`/`sed`/`grep` appear in `crontab` jobs (**Module 7**) and `/proc` inspection (**Module 8**).

---

## Module 7: System Services, Daemons, Logging & Time Management
- **Source Lectures:** Lecture 7 (Slides 1–18), Lecture 8 (Slides 1–21)
- **Exam Priority:** **High**
- **Prerequisites:** Module 1 (boot & runlevels), Module 4 (IPC, signals), Module 5 (scripts).

### Learning Objectives
1. Contrast **System V**, **Upstart**, and **systemd** service architectures, config paths, and management commands.
2. Explain the 5 steps to turn a program into a daemon and why each step is required.
3. Configure and use `syslogd`/`rsyslogd` (`syslog.conf`, priority = `level` + `facility`, `SIGHUP`, `logger`).
4. Write, debug, and contrast `cron`, `anacron`, and `at` schedules (including the `crontab` `%` rule and DOM-OR-DOW rule).
5. Differentiate HW clock (`hwclock`, `/etc/adjtime`) vs system clock (`date`) and interpret `time` (`real`, `user`, `sys`).

### Intuitive Introduction → Rigorous Explanation
Servers (daemons) run invisibly in the background from boot to shutdown without a keyboard or screen. Because they have no terminal, the OS needs (a) an **init supervisor** to start/stop them in dependency order, (b) a **central logger** (`syslogd`) so errors aren't lost, and (c) **time schedulers** (`cron`, `anacron`, `at`) driven by reliable clocks.

1. **System Services Evolution (`SysV` → `Upstart` → `systemd`):**
   - **System V:** `/etc/inittab` (`initdefault`) → `/etc/rc0.d`..`rc6.d`, `rcS.d` containing symlinks to `/etc/init.d/<svc>`. Names starting with `S`+2 digits start services; `K`+2 digits stop/kill them, executed in **lexicographic order**. Linux scripts include LSB headers (`### BEGIN INIT INFO` .. `### END INIT INFO`, `Default-Start`, `Default-Stop`). Tools: `chkconfig`, `update-rc.d`, `service <svc> start|stop|reload|restart|--status-all`.
   - **Upstart:** Event-driven init; jobs in `/etc/init/*.conf` (monitored via `inotify`, overriding `/etc/init.d`); directives `start on`, `stop on`, `respawn`, `exec`; standard events `startup`, `starting`, `started`, `stopping`, `stopped`; supports user sessions (`PID > 1`). Managed via `initctl list|status|start|stop|emit` (state = `goal/current`).
   - **`systemd`:** Modern Linux init using **dependency-driven activation** across **12 unit types** (`service`, `target`, `device`, `mount`, `timer`, etc.). **Targets** replace runlevels (`poweroff.target`, `rescue.target`, `multi-user.target`, `graphical.target`, `reboot.target`, `default.target`). Unit files live in `/etc/systemd/system` or `/lib/systemd/system` with `[Unit]` (description, runtime ordering/deps `After=`), `[Service]` (`ExecStartPre=`, `ExecStart=`, `ExecReload=`, `Restart=`, `Type=`), `[Install]` (`WantedBy=`, `Alias=`). Managed via `systemctl list-units|start|stop|restart|enable|disable`.
2. **Daemons & `syslogd`:**
   - **5 Steps to Daemonize:** (1) Detach from controlling terminal; (2) `chdir /` (so working directory doesn't block `umount` on mounted filesystems and core dump location is deterministic); (3) close all inherited FDs; (4) redirect `stdin`, `stdout`, `stderr` to `/dev/null` (prevents library crashes while discarding I/O); (5) log via `syslogd`.
   - **`syslogd` (`rsyslogd`):** Listens on **UDP port 514**; configured in `syslog.conf` (`facility.level  target`, e.g., `kern.* /dev/console`, `local7.debug /var/log/cisco.log`); reloads config on `SIGHUP` (`kill -HUP <pid>` or `systemctl reload`). Priority = `(facility, level)` where levels `0..7` go from `0` emergency down to `7` debug (default **`LOG_NOTICE` = 5**, default facility **`LOG_USER`**). CLI: `logger -p user.info "..."`, view live with `tail -f /var/log/syslog`, inspect ends with `head -n` / `tail -n`.
3. **Time Schedulers (`cron`, `anacron`, `at`):**
   - **`crond`:** Checks `/var/spool/cron/crontabs/$USER` and `/etc/crontab` (`/etc/cron.hourly`, `daily`, `weekly`, `monthly`) every **60 s**, mailing output to owner or `$MAILTO`. Access control: `/etc/cron.allow` (takes precedence) & `/etc/cron.deny`. Commands: `crontab [-e|-l|-r|file]`.
   - **Crontab Format:** Env assignments (dereferencing like `PATH=$HOME/bin:$PATH` fails in assignments, though `$HOME` works inside the command!) + `min(0-59) hour(0-23) dom(1-31) month(1-12) dow(0-7, 0&7=Sun, mon-sun) cmd`. Supports ranges `8-11`, lists `1,2,5`, steps `0-23/2`, `*`. In `cmd`, the first unescaped `%` becomes a newline and the rest goes to **`stdin`** (escape literal `%` as `\%`, e.g., `date +\%u`).
   - **Cron DOM-OR-DOW Rule:** When both `dom` and `dow` are non-`*`, cron runs if **either** matches! That is why Lecture 8 Slide 15 writes `0 4 8-14 * * test $(date +\%u) -eq 6` to run strictly on the **2nd Saturday** of each month (`8-14` narrows the week; `date +%u -eq 6` checks Saturday).
   - **`anacron`:** For machines not powered on 24/7; `/etc/anacrontab` lines `<period_days> <delay_min> <job_id> <cmd>`, recording completion dates in `/var/spool/anacron/`.
   - **`at` / `atd`:** One-off deferred jobs in queues `a-z`, `A-Z` (default `a`). `at "4pm + 5 days"`, `atq`, `atrm <id>`.
4. **Clocks & Execution Timing:**
   - **HW Clock (RTC/CMOS):** Runs when PC is off; `hwclock --set --date`, `--hctosys` (at boot), `--systohc`, `--adjust` (drift compensation via `/etc/adjtime`), `-c`, `--predict`.
   - **System Clock:** Kernel timer interrupt counting seconds since **1 Jan 1970 00:00:00** (Unix epoch); `date +%d/%m/%y/%H/%M`.
   - **`time` (builtin vs `/usr/bin/time`):** Reports `real` (wall-clock elapsed), `user` (CPU user-mode), `sys` (CPU kernel-mode). For `time sleep 5`, `real ≈ 5.0s`, while `user ≈ 0s`, `sys ≈ 0s` (process sleeps without using CPU!). On multi-core parallel runs, `user + sys` can exceed `real`.

### Worked Example
**Explain what `0 22 * * 1-5 mail -s "It's 10pm" joe%Joe,%%Where are your kids?%` does:**
- Runs at `22:00` (`min=0, hour=22`) every day of month/month (`* *`), Monday through Friday (`1-5`).
- Executes `mail -s "It's 10pm" joe` and feeds `"Joe,\n\nWhere are your kids?\n"` to `mail`'s `stdin` because `%` turns into newlines in `crontab` commands.

### Common Mistakes & Connections
- **Trap (E-16, E-17):** Mixing up `[Unit]` (`After=`) and `[Install]` (`WantedBy=`); thinking `0 4 8-14 * 6` runs only on the 2nd Saturday (it runs on *every* day 8–14 AND *every* Saturday!).
- **Connections:** `systemd` mount units and `umount` blocking by daemons connect to **Module 8**; `syslogd` UDP 514 connects to **Module 10**.

---

## Module 8: Data Storage, Block Devices, Loop Devices & File Systems
- **Source Lectures:** Lecture 9 (Slides 1–26)
- **Exam Priority:** **High**
- **Prerequisites:** Module 1 (DMA, boot disk), Module 2 (inodes, `mount`, `mknod`).

### Learning Objectives
1. Explain HDD geometry, the memory hierarchy pyramid, caching, and device drivers.
2. Contrast DMA vs programmed I/O and work with `/dev` block devices (major/minor numbers, `mknod`, `mkfs`, `mkswap`/`swapon`/`swapoff`).
3. Inspect disks and space usage with `parted`, `fdisk`, `blkid`, `lsblk`, `df`, `du`, and `free`.
4. Read and write `/etc/fstab` (all 6 fields) and trace crash recovery with `fsck` (`lost+found`) vs journaling FS.
5. Configure `tmpfs`, loop devices (`dd` + `losetup`), NFS (RPC/XDR/ASN.1), `procfs` (`/proc`), and `sysfs` (`/sys`).

### Intuitive Introduction → Rigorous Explanation
Between a magnetic platter (or flash chip) and a user opening `notes.txt` sit three layers of abstraction: (1) hardware controllers + **DMA** transferring raw blocks, (2) kernel **block device drivers** exposed as `/dev/*` nodes, and (3) **file systems** unified under the **VFS** (`Virtual Filesystem Switch`) so `ext4`, `ntfs`, `tmpfs`, and `nfs` all look like one directory tree rooted at `/`.

1. **Hardware, Hierarchy & Block Devices:**
   - **HDD Geometry:** Rotating platters → concentric **tracks** → **sectors**; vertically aligned tracks across platters form a **cylinder**. Total capacity:
     $$\text{Capacity} = \text{Cylinders} \times \text{Tracks/Cylinder} \times \text{Sectors/Track} \times \text{Bytes/Sector}$$
   - **Hierarchy (top = fastest/smallest/volatile → bottom = slowest/largest/non-volatile):**
     Primary/Volatile (`registers → cache → main memory/DRAM`) → Secondary/Non-volatile (`NVM/SSD → HDD`) → Tertiary (`optical → magnetic tapes`). Main memory caches secondary storage.
   - **Block Devices & DMA:** Data transfer unit = block. **DMA** transfers directly between RAM and block device via a programmable chip without CPU mediation (unlike programmed I/O). Unix exposes `/dev/sda1` with **major number** (identifies driver) and **minor number** (identifies device unit), created with `mknod /dev/sdc1 b 8 1`.
   - **Disk Commands:** `parted -l` / `fdisk` (partitions), `blkid` / `lsblk -f` (UUID/FS info), `df -h` (mounted FS capacity/free space), `du -sh *` (directory/file disk usage), `free -h` (RAM & swap).
   - **Formatting vs Swap:** `mkfs -t ext4 /dev/sda1` (`mkfs.ext4`) writes FS structures; swap is unformatted virtual-memory space (`mkswap`, `swapon`, `swapoff`).
2. **Inodes, VFS & `/etc/fstab`:**
   - Filename (ASCII) → **inode** (metadata: atime/mtime, owner, permissions, size, disk block pointers).
   - **VFS** integrates diverse filesystems under `/`; `mount -t ext4 /dev/sda1 /` and `umount /dev/sda1` (or `umount /`). Active mounts appear in `/etc/mtab` and `/proc/mounts`.
   - **`/etc/fstab` (6 fields, mounted at boot via `mount -a`):**
     1. `fs_spec`: device, `LABEL=...`, `UUID=...` (preferred—survives device renaming), or remote export (`fmi.unibuc.ro:/home`).
     2. `fs_file`: mountpoint (or `none` for swap).
     3. `fs_vfstype`: `ext4`, `xfs`, `vfat`, `ntfs`, `nfs`, `proc`, `swap`, etc.
     4. `fs_mntops`: `defaults` (= `rw,suid,dev,exec,auto,nouser,async`), `user`/`owner`, `noauto`.
     5. `fs_freq` (*typo `fs_req` in slide*): `dump` backup flag (usually `0`).
     6. `fs_passno`: `fsck` boot check order — **`1`** for `/`, **`2`** for other local FSs, **`0`** to skip (remote/virtual FSs).
3. **Crash Consistency & Journaling vs Special FSs:**
   - **Inconsistency Scenario:** Process keeps deleted (unlinked) file open → power fails → directory entry is gone, inode still exists on disk → `fsck` detects orphan and moves it to `lost+found` (or cleans inconsistent metadata), causing long downtime on large disks.
   - **Journaling FS (`ext4`, `xfs`, `reiserfs`):** Writes metadata updates sequentially as committed transactions to a **journal/log** first, applies them asynchronously to FS structures, then retires the log entry. Crash recovery replays only uncommitted/pending journal transactions → fast recovery + metadata consistency. *(Note E-18: true log-structured FSs append everything to a log, whereas `ext4`/`xfs` journal metadata alongside in-place structures.)*
   - **`tmpfs`:** Volatile RAM filesystem backed by **swap** (prevents OOM compared to fixed RAM disks, unlike a block-emulated RAM disk). `mount -t tmpfs ramfs /mnt -o size=1g`.
   - **Loop Devices (`/dev/loop0`):** Pseudo-device turning a regular file into a block device (`mount -o loop -t iso9660 cdrom.iso /cdrom`, or `dd` + `losetup --show -f` + `mkfs.ext4`/`mkswap` + `mount`/`swapon` + `umount`/`losetup -d`).
     **`dd` Size Formula:**
     $$\text{File size (bytes)} = \text{bs} \times \text{count}$$
     e.g., `dd if=/dev/zero of=~/ext4.img bs=1K count=1M` produces $1024 \times 1{,}048{,}576 = 1{,}073{,}741{,}824\text{ bytes} = 1\text{ GiB}$.
   - **NFS:** Client-server distributed FS over **RPC**; local client stub calls remote server stub, converting parameters/results via **XDR** or **ASN.1** (**marshalling/unmarshalling**).
   - **Pseudo FSs:**
     - **`procfs` (`/proc`):** Kernel/process interface (`/proc/[pid]/` cmdline, cwd, environ, exe, fd 0/1/2, io, pagemap, mounts, stat, status, syscall, task; global: `/proc/cpuinfo`, `/proc/meminfo` → `free`, `/proc/loadavg` → `uptime`, `/proc/mounts`, `/proc/partitions`, `/proc/swaps`, `/proc/devices`, `/proc/filesystems`, `/proc/modules`, `/proc/sys`, `/proc/vmstat`, `/proc/bus/pci/devices` → `lspci`).
     - **`sysfs` (`/sys`):** Structured device/kernel tree (`/sys/block` symlinks to `/sys/devices`, `/sys/fs/cgroup`, `/sys/kernel/mm`, `/sys/module`).

### Worked Example
**Why would `df -h` and `du -sh /var/log` disagree right after deleting a huge open log file?**
- `du` sums sizes of files reachable via directory entries (the unlinked name is gone, so `du` drops immediately).
- `df` queries the filesystem's allocated blocks; because the daemon still holds an open FD, the inode and data blocks remain allocated until the process closes the FD or restarts!

### Common Mistakes & Connections
- **Trap:** Putting `fs_passno = 1` on `/home` instead of `/` (or `0` on `/`); confusing `df` (FS block usage) with `du` (directory tree usage); mixing up binary `1K*1M = 1 GiB` vs decimal `1 GB`.
- **Connections:** `procfs` memory/fd info connects to **Module 4**; `tmpfs` cgroups & `systemd` mount units connect to **Module 7**.

---

## Module 9: Compiling, Linking, Libraries, `gdb` & `Makefile`
- **Source Lectures:** Lecture 10 (Slides 1–22), Course 1 (Slide 15)
- **Exam Priority:** **Very High**
- **Prerequisites:** Module 3 (`$PATH`, `$LD_LIBRARY_PATH`), Module 4 (C memory layout, stack frames).

### Learning Objectives
1. Trace compilation stages (`source → object → executable`) and contrast **static**, **load-time dynamic**, and **run-time dynamic** linking.
2. Build and inspect static archives (`lib*.a` via `ar`, `nm`, `objdump`) and shared libraries (`lib*.so` via `-fPIC -shared`, `ldconfig`, `LD_LIBRARY_PATH`, `ldd`).
3. Use key `gcc`/`clang` options (`-c`, `-o`, `-l`, `-L`, `-Wall`, `-g`, `-O0`, `-O2`) and run a `gdb` debugging session (`break`, `run`, `next`, `continue`, `print`, `backtrace`, `watch`, `quit`).
4. Write and trace `Makefile` dependency graphs using `all`, `clean`, `install`, TAB-indented rules, `$@`, `$^`, `$<`, `.c.o:`, and `$(VAR:old=new)`.

### Intuitive Introduction → Rigorous Explanation
Turning C code into a running program is a 2-step assembly line: **compiling** translates each `.c` file independently into machine-code object `.o` files, and **linking** stitches those `.o` files together with library code. Because recompiling 500 `.c` files after changing one line wastes time, **`make`** tracks timestamps and rebuilds only what changed.

1. **Compilation & Linking Pipeline:**
   - **Compiler (`gcc`, `clang`, POSIX `cc`/`c++`):** `cc hello.c` produces `a.out` (run with `./a.out` since `.` is not in `$PATH`). `cc -c hello.c` stops after creating object file `hello.o`. `-o name` sets output filename.
   - **Useful Flags:** `-Wall` (warnings), `-g` (debug symbols for `gdb`), `-O0` (no optimization, **the actual default in `gcc`/`clang`**, pair with `-g`), `-O2` (high optimization—note Erratum E-19: slide inaccurately calls `-O2` default).
   - **Static Executable:** Copies all library object code directly into the executable (larger binary, self-contained).
   - **Dynamic Executable:** Embeds stubs; shared libraries stay in separate `.so` files.
     - *Load-time resolution:* OS loads executable, looks up and loads all required `.so` libraries before `main` starts (aborts if any missing).
     - *Run-time (lazy/on-demand) resolution:* Loads strictly necessary libs at start; resolves functions dynamically during execution on first call (aborts if missing).
2. **Static vs Dynamic Libraries:**
   - **Linking flag:** `-lname` (no space!) searches for `libname.so` or `libname.a`; `-Ldir` adds search directory `dir`.
   - **Static (`libhello.a`):** `ar -r libhello.a hello.o` creates archive; inspect with `ar -t`, `objdump -p`, `nm`; link with `gcc -o main main.c -L. -lhello`.
   - **Dynamic (`libhello.so`):** Compile position-independent code (`gcc -c hello.c -fpic` / `-fPIC`), build shared object (`gcc -shared -o libhello.so hello.o`), link (`gcc -o main main.c -L. -lhello`), verify dependencies with `ldd main`.
   - **Runtime Discovery:** Either install `.so` in system lib dirs (`/lib`, `/usr/lib`, `/usr/local/lib`) and run `ldconfig` (updates `/etc/ld.so.cache`), embed `-Wl,-rpath`, or set `LD_LIBRARY_PATH=. ./main`.
3. **Debugging (`gdb`):**
   - Compile with `cc -g -O0 hello.c -o hello`, then `gdb hello`.
   - Concepts: **breakpoint** (stop at function/line/instruction), **backtrace / stack trace** (call chain e.g., `main() -> decompress() -> zip_decompress()`), **watchpoint** (stop when variable/memory changes or condition holds).
   - Commands: `break main` / `break hello.c:10`, `run`, `next` (step over), `continue`, `print var`, `quit`.
4. **`Makefile` & `make`:**
   - Rule syntax (commands MUST start with a literal **TAB**, never spaces!):
     ```makefile
     target: dependency1 dependency2
     <TAB>command
     ```
   - `make` executes the **first target** in the file (which is conventionally `all`). Incremental rule: rebuilds `target` iff `target` is missing or any dependency has a newer modification timestamp ($\text{mtime}(\text{dep}) > \text{mtime}(\text{target})$).
   - **Automatic & Substitution Variables:**
     - `$@` = target name (LHS)
     - `$^` = all dependencies (RHS)
     - `$<` = **first** dependency
     - `.c.o:` = suffix rule transforming `.c` into `.o`
     - `$(SRCS:.c=.o)` = `$(VAR:old=new)` substitution

### Worked Example
**Trace what `make` executes on Slide 22's Makefile when `hello.c` is modified after a previous build:**
- Default first target `all: $(PROG)` → needs `hello` → `$(PROG): $(OBJS)` needs `hello.o`.
- Since `mtime(hello.c) > mtime(hello.o)`, suffix rule `.c.o:` runs `cc -c -o hello.o hello.c` (`$@ = hello.o`, `$< = hello.c`).
- Now `mtime(hello.o) > mtime(hello)`, so `hello` rule runs `cc -o hello hello.o -g -O0` (`$@ = hello`, `$^ = hello.o`).

### Common Mistakes & Connections
- **Trap (E-19):** Writing `-l math` (space!) instead of `-lm`; omitting `-fPIC` when building `.so`; replacing TAB with spaces in `Makefile`; forgetting `LD_LIBRARY_PATH=.` when running locally linked `.so` binaries; believing `-O2` is `gcc`'s default (`-O0` is).
- **Connections:** Uses environment variables (`$LD_LIBRARY_PATH`, `$PATH`) from **Module 3** and stack frames from **Module 4**.

---

## Module 10: Computer Networking, Sockets & Internet Protocols
- **Source Lectures:** Lecture 11 (Slides 1–19)
- **Exam Priority:** Medium-High
- **Prerequisites:** Module 4 (IPC message passing, pipes), Module 7 (daemons, `syslogd` UDP 514).

### Learning Objectives
1. Contrast local pipe IPC with networked TCP/IP sockets and explain RFCs (IETF/ISOC).
2. Map all **7 OSI layers** to the **4 DoD/Internet layers** and place key protocols (`Ethernet`, `IP`, `TCP/UDP`, `RPC`, `XDR/ASN.1`, `DNS/HTTP/SMTP/FTP/SSH`) in their layers.
3. Explain IPv4 (32-bit, private vs public), IPv6 (128-bit), TCP vs IP responsibilities, and DNS resolution (`nslookup`, `whois`, `dig`).
4. Contrast **TCP sockets** (connection, reliable, ordered, **byte-stream**) vs **UDP sockets** (connectionless, unreliable **datagrams**, message boundaries) and 5-tuple connections.
5. Explain `inetd`/`xinetd`, HTTP (`80`/`443`), POP vs IMAP (`mbox` vs `maildir`), and SMTP (`25`, spoofing, SPF/DKIM/DMARC).

### Intuitive Introduction → Rigorous Explanation
While a Unix pipe joins two processes in the *same* kernel's RAM, a **socket** bridges processes across unreliable cables and routers anywhere on Earth. To survive packet loss, reordering, and hardware differences, networking splits responsibilities into a **layered protocol stack**.

1. **Networks, RFCs & Layered Models:**
   - Hosts connected by physical links; logical links represent end-to-end paths (graph problems: traversal, shortest path, TSP, flows). Internet = interconnected public networks.
   - **Protocols:** Specifications (not implementations!) published as **RFCs** by **IETF/ISOC**.
   - **OSI (7 layers) → DoD/Internet (4 layers) Mapping:**
     - L1 Physical + L2 Data Link (`Ethernet CSMA/CD`, `Token Ring`, `ATM`, `Wireless`) → **Link**
     - L3 Network (`IP`) → **Internet**
     - L4 Transport (`TCP`, `UDP`, `SCTP`) → **Transport**
     - L5 Session (`RPC`) + L6 Presentation (`XDR`, `ASN.1`, encryption, compression) + L7 Application (`DNS`, `SMTP`, `HTTP`, `FTP`, `SSH`) → **Application**
2. **IP, TCP & DNS:**
   - **IPv4 (RFC 791):** $32\text{ bits} = 4\text{ bytes}$ (`0.0.0.0`–`255.255.255.255`, $2^{32} \approx 4.29\times 10^9$ addresses). Sub-ranges like `192.168.x.x` and `10.x.x.x` are **private (non-routable)**; public addresses are globally reachable. **IPv6** uses **128 bits**.
   - **IP vs TCP:** **IP** handles packet routing across intermediate hops; **TCP** (Transmission Control Protocol) handles message segmentation/reassembly, in-order delivery, automatic retransmission of lost/corrupted packets, and congestion control.
   - **DNS (RFC 1035):** Maps human hostnames (`fmi.unibuc.ro`) to IP addresses (`193.226.51.6`). Evolved from local `/etc/hosts` files to a global distributed hierarchy of name servers anchored at **root name servers**. Tools: `nslookup`, `whois`, `dig`.
3. **Sockets (TCP vs UDP) & `inetd`/`xinetd`:**
   - **Endpoint = `(IP address, port)`**; `/etc/services` maps well-known server ports. A connection is identified by `<protocol, clientIP:clientPort, serverIP:serverPort>` (e.g., `<TCP, 192.168.1.6:4444, 193.226.51.6:80>`).
   - **TCP Socket:** Reliable, ordered, connection-oriented **byte-stream** (like a pipe—`read()` returns arbitrary byte chunks, not preserved message boundaries!).
   - **UDP Socket:** Unreliable, unordered, connectionless **datagrams**—no auto-retransmission, but reads **one complete message (datagram) at a time**.
   - **Superserver (`inetd`/`xinetd`):** Multiplexes simple services (`daytime`, `echo`, `time`) configured in `/etc/xinetd.d`. Servers use config files; clients take CLI args (`telnet host port`).
4. **Web & Email Protocols:**
   - **HTTP (RFC 2616, port `80`) / HTTPS (port `443`):** URLs, hypertext, CLI tools `lynx`/`w3m` (browsers), `curl`/`wget` (crawlers). Raw HTTP/1.1 request via `telnet host 80`: `GET / HTTP/1.1`, `Host: <host>`, followed by blank line (`<cr/lf><cr/lf>`).
   - **Mail Retrieval:**
     - **POP (RFC 1939, ports `110` / POP3S `995`):** Downloads messages locally and deletes them from the server by default.
     - **IMAP (RFC 3501, ports `143` / IMAPS `993`):** Manipulates messages directly on the server (can cache locally).
     - Server storage formats: **`mbox`** (all messages in one file) vs **`maildir`** (one file per message).
   - **Mail Sending (`SMTP`, RFC 821, port `25` / SMTPS `465`/`587`):** Originally lacked sender verification and authentication → spam/spoofing. Defenses: reverse DNS (IP → name), user/password auth + encryption, **SPF**, **DKIM**, **DMARC**, spammer IP blocklists.

### Worked Example
**Why must a TCP application frame its own messages (e.g., with length prefixes or `\r\n`), whereas a UDP application does not?**
- TCP exposes **byte-stream semantics** (like a Unix pipe): two `write()` calls of 50 bytes each might arrive in a single `read()` of 100 bytes or five `read()`s of 20 bytes.
- UDP preserves **datagram boundaries**: one `sendto()` equals one `recvfrom()` (if it arrives).

### Common Mistakes & Connections
- **Trap (E-20):** Calling TCP "Transport Control Protocol" (it is **Transmission** Control Protocol) or SMTP "Simple Message Transfer Protocol" (**Mail**); assuming UDP automatically retransmits; mixing up POP (`110`, download+delete) vs IMAP (`143`, server-side).
- **Connections:** `XDR`/`ASN.1`/`RPC` link directly to NFS in **Module 8**; `service`/`systemctl` and UDP 514 link to **Module 7**.
