window.TTCS_LESSONS_3_4 = [
  // ======================== MODULE 3 ========================
  {
    id: "M3-L1",
    moduleId: 3,
    lessonNumber: 1,
    title: "Shell Environment, export & Bash Startup Files",
    readMinutes: 6,
    lectureRefs: "Lecture 3 (S3–S6), Lecture 5 (S5–S7)",
    intuition: "Think of a shell session like an office desk. Sticky notes sitting on your desk (**local variables**) are visible only to you while working at that desk. Putting a rule inside the company handbook (**`export`ing an environment variable**) means every assistant you hire (`child processes`) automatically receives a copy of that handbook—and even C programs can read it via `envp[]`!",
    sections: [
      {
        heading: "Local Variables vs. Exported Environment Variables",
        body: "Inside Bash, `x=1` creates a **local shell variable** (conventionally lowercase). Local variables exist ONLY inside the current shell instance. If you launch a child program—or even another `bash` subshell—it will NOT see `x`.\n\nTo pass a variable down to child processes, promote it with **`export`** (environment variables are conventionally UPPERCASE: **`PS1`** primary prompt usually `$` or `%` for users and `#` for root, **`PS2`** continuation prompt usually `>`, `PATH`, `SHELL`, `HOME`, `EDITOR`, `LANG`, plus compiler/linker paths **`CPATH`**, **`LIBRARY_PATH`**, **`LD_LIBRARY_PATH`**). View all exported variables with `env` (or `/usr/bin/env`) and individual ones with `printenv VAR`. In C, a child program receives them through `int main(int argc, char* argv[], char *envp[])`."
      },
      {
        heading: "Which Startup File Runs When?",
        body: "Bash uses different configuration files depending on whether you just **logged in**, opened a **new terminal tab**, or **logged out**:",
        table: {
          headers: ["Session Event", "Files Read / Executed", "Notes"],
          rows: [
            ["Login shell (once at login)", "`/etc/profile`, then first of `~/.bash_profile`, `~/.bash_login`, `~/.profile`", "Sets `PATH`, `umask`, login-only environment"],
            ["Interactive non-login terminal", "`~/.bashrc`", "Reload anytime with `source ~/.bashrc` or `. ~/.bashrc`"],
            ["Logout (`exit` or `Ctrl-d`)", "`~/.bash_logout`", "Note: `Ctrl-d` sends EOF to the shell"],
            ["Command history", "`~/.bash_history`", "Stores past commands across sessions"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Local vs. Environment Variable Inheritance (Lecture 5, Slide 7)",
      code: "$ V=2\n$ bash -c 'echo \"child sees: [$V]\"'\nchild sees: []\n$ export V\n$ bash -c 'echo \"child sees: [$V]\"'\nchild sees: [2]",
      steps: [
        "First, `V=2` creates a local variable in the parent shell (remember: **no spaces around `=`**!).",
        "Spawning a child `bash` prints `[]` because local variables are NOT copied into the child's environment.",
        "Running `export V` marks `V` for export to all future child processes.",
        "Spawning `bash` again now prints `[2]`."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (GNU Bash Reference Manual — Startup Files)",
        body: "Remember that child processes receive a **copy** of exported variables—they can NEVER modify the parent shell's variables. That's why loading aliases or `PATH` edits requires `source ~/.bashrc` (runs inside the *current* shell) rather than `./script.sh` (runs in a child process)."
      }
    ],
    sanityChecks: [
      {
        question: "Why does `~/.bashrc` need `source ~/.bashrc` (or `. ~/.bashrc`) to take effect immediately in your open terminal?",
        answer: "`~/.bashrc` is normally read only when a new terminal starts; `source`/`.` executes its commands directly inside your *current* shell rather than a temporary subshell."
      }
    ],
    goDeeper: [
      {
        label: "GNU Bash Reference Manual — Bash Startup Files",
        url: "https://www.gnu.org/software/bash/manual/",
        note: "Exact execution order for login vs non-login shells"
      }
    ]
  },
  {
    id: "M3-L2",
    moduleId: 3,
    lessonNumber: 2,
    title: "Pipelines, Short-Circuit Lists, Jobs & History",
    readMinutes: 7,
    lectureRefs: "Lecture 3, Slides 7–11",
    interactiveWidget: "shell-terminal-anim",
    intuition: "In Bash, commands are like LEGO bricks joined by different connectors: `|` builds an assembly line where two workers run side-by-side passing output down a conveyor belt; `;` runs workers one after another no matter what; `&&` and `||` act like smart relays controlled by the previous worker's green (`0`) or red (`!= 0`) exit light.",
    sections: [
      {
        heading: "Pipelines (`|`, `|&`) vs. Command Lists (`;`, `&&`, `||`)",
        body: "- **`cmd1 | cmd2`:** Runs `cmd1` and `cmd2` **in parallel**, wiring `cmd1`'s `stdout` into `cmd2`'s `stdin`. **`cmd1 |& cmd2`** is shorthand for `cmd1 2>&1 | cmd2` (pipes both `stdout` and `stderr`).\n- **`cmd1 ; cmd2`:** Runs `cmd1`, waits for it to finish, then runs `cmd2` unconditionally.\n- **`cmd1 && cmd2`:** Runs `cmd2` **only if `cmd1` succeeded** (`$? == 0`).\n- **`cmd1 || cmd2`:** Runs `cmd2` **only if `cmd1` failed** (`$? != 0`).\n- **`$?`:** Holds the exit code of the last command (`0` = success). Remember: `?` is NOT an environment variable."
      },
      {
        heading: "Job Control & History Shortcuts",
        body: "- **Foreground vs. Background:** Suffix `&` (`$ cmd &`) launches a job in the background so your prompt returns immediately.\n- **Suspend & Resume:** Pressing `Ctrl-Z` sends **`SIGTSTP`** to pause the foreground job. Run `jobs` to see job numbers (`[1]`, `[2]`), then `fg %n` (bring to foreground), `bg %n` or `%n &` (resume in background), or `kill %n`.\n- **History (`~/.bash_history`):** `!n` (run command #n), `!-n` (n commands ago), `!string` (most recent starting with `string`), `!?string?` (most recent containing `string`), `^str1^str2` (repeat previous replacing `str1` with `str2`), and `Ctrl-r` (interactive reverse search)."
      },
      {
        heading: "Internal (Built-in) vs. External Commands & `echo -e` Escapes",
        body: "**Internal commands** live inside Bash itself because they must change the shell's own state (`cd`, `alias l='ls -l'`, `fg`/`bg`/`kill`, `exit <status>`, and **`exec <cmd>`**, which *replaces* the shell's process image with `<cmd>`). **External commands** are separate executable files loaded from disk (`$PATH`).\n\nAlso know the `echo -e` escape sequences from Lecture 3 Slide 11 (`\\a` bell, `\\t` horizontal tab, `\\v` vertical tab, `\\b` backspace, `\\r` carriage return, `\\n` newline) and useful pipeline commands like **`tee`** (`ls -lR | tee files.lst | wc -l` saves output to a file *and* passes it down the pipe) and **`whoami`** (`chsh 2>/dev/null && grep \\`whoami\\` /etc/passwd || echo \"chsh failed!\"`)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: The Left-to-Right `A && B || C` Precedence Trap",
      code: "$ mkdir out && cp missing.txt out/ || echo \"Something failed!\"\ncp: cannot stat 'missing.txt': No such file or directory\nSomething failed!",
      steps: [
        "`mkdir out` succeeds (`$? = 0`), so `&&` runs `cp missing.txt out/`.",
        "`cp` fails (`$? = 1`), so the left side `(mkdir out && cp ...)` evaluates to `1` (failure).",
        "Because `&&` and `||` have **equal precedence** and evaluate left-to-right, `||` now fires and prints `Something failed!` even though `mkdir` succeeded!"
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 3, Slide 11: `pwd` and `echo`)",
        body: "Lecture 3 Slide 11 lists `pwd` and `echo` under *External commands*. While `/bin/pwd` and `/bin/echo` do exist on disk, in `bash` (and `sh`) **both `pwd` and `echo` are also shell built-ins** that shadow `/bin/pwd` and `/bin/echo` unless called by full path. That matters because `echo -e` vs POSIX `echo` behavior depends on which implementation runs!"
      }
    ],
    sanityChecks: [
      {
        question: "If you run `exec sleep 100` in your terminal and then press `Ctrl-C`, why might your terminal window close instead of returning to `$`?",
        answer: "`exec` replaces the shell process itself with `sleep 100`—there is no parent shell left behind to show a prompt when `sleep` exits."
      }
    ],
    goDeeper: [
      {
        label: "GNU Bash Reference Manual — Lists & Job Control",
        url: "https://www.gnu.org/software/bash/manual/",
        note: "Authoritative rules on `&&`/`||` precedence, `|&`, and `jobs`"
      }
    ]
  },
  {
    id: "M3-L3",
    moduleId: 3,
    lessonNumber: 3,
    title: "Globbing vs. Regular Expressions (Fixing the Biggest Slide Trap!)",
    readMinutes: 7,
    lectureRefs: "Lecture 4 (Slide 4), Lecture 5 (Slide 32)",
    interactiveWidget: "regex-glob-lab",
    intuition: "One of the easiest ways to lose exam points in TTCS is confusing **shell globbing** (used for filenames like `ls *.c` and `case` patterns) with **regular expressions** (used inside `grep`, `sed`, and `awk`). In globbing, `*` means *'any characters at all'*. In regex, `*` NEVER stands alone—it is a multiplier saying *'repeat the thing right before me 0 or more times'*!",
    sections: [
      {
        heading: "Side-by-Side Comparison: Shell Globbing vs. Regex",
        body: "Notice how the exact same symbols (`*`, `?`, `.`) mean **completely different things** depending on whether the **shell** or a **regex tool** (`grep`/`sed`/`awk`) is reading them:",
        table: {
          headers: ["Symbol", "In Shell Globbing (`ls`, `case`, `find -name`)", "In Regular Expressions (`grep`, `sed`, `awk`)"],
          rows: [
            ["`.`", "Literal dot `.`", "Matches **any single character** (escape as `\\.` for a real dot!)"],
            ["`*`", "Matches **0 or more of ANY character** (`*.c`)", "Matches **0 or more of the PRECEDING atom** (`a*` = `\"\"`, `a`, `aa`...)"],
            ["`?`", "Matches **any 1 single character** (`file?.txt`)", "(ERE) Matches **0 or 1** of the preceding atom (`colou?r`)"],
            ["`+`", "Literal `+` character", "(ERE) Matches **1 or more** of the preceding atom (`[0-9]+`)"],
            ["`^` / `$`", "Literal characters (not anchors)", "Anchors: start of line (`^`) and end of line (`$`)"],
            ["`[a-z]`", "Character class (one char in range)", "Character class (one char in range)"]
          ]
        }
      },
      {
        heading: "BRE (`grep`, `sed`) vs. ERE (`grep -E`, `awk`)",
        body: "Inside regex tools themselves, there are two dialects:\n\n- **BRE (Basic Regular Expressions)** — used by default `grep` and `sed`. Here `^`, `$`, `.`, `*`, `[...]` are special, while `+`, `?`, and grouping `(...)` are literal unless backslashed: **`\\+`**, **`\\?`**, **`\\(...\\)`**.\n- **ERE (Extended Regular Expressions)** — used by `grep -E`, `sed -E`, and `awk`. Here **`+`**, **`?`**, **`(...)`**, and **`|`** work directly *without* backslashes."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Matching `.c` Filenames Correctly in Both Worlds",
      code: "$ ls *.c                 # Shell glob: any chars followed by literal '.c'\n$ grep '\\.c$' files.txt   # Regex: literal dot + 'c' anchored at end of line ($)",
      steps: [
        "In `ls *.c`, the **shell** expands `*.c` against filenames in the current directory (`*` = any chars, `.` = literal dot).",
        "In `grep '\\.c$' files.txt`, single quotes keep the shell away so `grep` sees the regex `\\.c$`.",
        "We escape `\\.` because unescaped `.` in regex matches *any* character (`mainxc` would falsely match!), and `$` ensures `.c` is at the end of the line."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 4 Slide 4 & Lecture 5 Slide 32)",
        body: "Lecture 4 Slide 4 is titled *'Wildcards (special characters interpreted by the shell)'*, yet it actually lists **Extended Regular Expression** operators (`^`, `$`, `*`, `+`, `?` on a preceding atom)! Similarly, Lecture 5 Slide 32 says `case` patterns resemble `grep(1)` wildcards. **Keep them strictly separated:** `ls`/`case` use **shell globs**; `grep`/`sed`/`awk` use **regular expressions**."
      }
    ],
    sanityChecks: [
      {
        question: "In regex, what does `a*` match? Does it match `'bbb'`?",
        answer: "`a*` matches 0 or more `'a'`s—so it matches the empty string `\"\"` at the start of `'bbb'`! To require at least one `'a'`, use `a+` (ERE) or `aa*` (BRE)."
      }
    ],
    goDeeper: [
      {
        label: "Regex101 Interactive Tester",
        url: "https://regex101.com/",
        note: "Test regexes live and see plain-English explanations of every token"
      },
      {
        label: "MIT Missing Semester — Data Wrangling",
        url: "https://missing.csail.mit.edu/",
        note: "Clear walkthrough of regex atoms, anchors, and quoting"
      }
    ]
  },
  {
    id: "M3-L4",
    moduleId: 3,
    lessonNumber: 4,
    title: "Searching Like a Pro: grep & find",
    readMinutes: 5,
    lectureRefs: "Lecture 4, Slides 5–6",
    intuition: "Students often mix up `grep` and `find` when rushing: **`find`** searches the *filesystem tree* (filenames, types, directory depth) like browsing library shelves by book title, whereas **`grep`** opens files and searches *inside their text lines* like scanning book pages for a quote.",
    sections: [
      {
        heading: "`grep`: Searching Inside File Contents",
        body: "Syntax: `$ grep [options] <pattern> <files...>`\n\nEssential exam options (Lecture 4, Slide 5):\n\n- **`-r` vs. `-R`:** Recursive search through subdirectories (`-r` skips symbolic links during recursion; **`-R`** dereferences/follows symbolic links).\n- **`-i`:** Case-insensitive match.\n- **`-n`:** Print matching line numbers.\n- **`-w`:** Whole-word match only (so `printf` won't match `fprintf` or `printf2`).\n- **`-v`:** Invert match (print lines that do **NOT** match)."
      },
      {
        heading: "`find`: Searching Directories & Running Actions",
        body: "Syntax: `$ find <pathname> [tests/options]`\n\n- **`-name` / `-iname`:** Match filename using a **shell glob** (`-iname` is case-insensitive).\n- **`-type`:** Restrict by file type (`f` regular file, `d` directory, `l` symlink).\n- **`-maxdepth N`:** Limit directory recursion depth.\n- **`-exec <cmd> {} \\;`:** Run `<cmd>` on each found path (`{}` is replaced by the path; `\\;` ends the command)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Decoding Both Lecture 4 Examples",
      code: "$ ls -l | grep ^d\n$ find . -iname \\*.o -exec rm {} \\;",
      steps: [
        "`ls -l | grep ^d`: filters `ls -l` lines starting (`^`) with `d`—printing only subdirectories.",
        "`find . -iname \\*.o`: searches `.` recursively for filenames ending in `.o` or `.O`. Notice `\\*` stops the shell from expanding `*.o` *before* `find` runs!",
        "`-exec rm {} \\;`: substitutes each matched path into `{}` and deletes it; `\\;` escapes `;` from the shell so `find` sees it as `-exec`'s terminator."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: Unescaped `*.o` in `find`",
        body: "If you write `find . -name *.o` without quotes or `\\`, and the current folder happens to contain `main.o`, the shell rewrites your command to `find . -name main.o`—silently missing all `.o` files in subdirectories! Always quote or escape: `\"*.o\"` or `\\*.o`."
      }
    ],
    sanityChecks: [
      {
        question: "What does `$ grep -v -w printf *.[ch]` print?",
        answer: "Across all `.c` and `.h` files in the current directory, it prints every line that does **NOT** (`-v`) contain the exact whole word (`-w`) `printf`."
      }
    ],
    goDeeper: [
      {
        label: "Explainshell",
        url: "https://explainshell.com/",
        note: "Inspect `find -exec {} \\;` and `grep` flag combinations visually"
      },
      {
        label: "Linux man-pages: grep(1) & find(1)",
        url: "https://man7.org/linux/man-pages/man1/find.1.html",
        note: "Full predicate & action reference"
      }
    ]
  },

  // ======================== MODULE 4 ========================
  {
    id: "M4-L1",
    moduleId: 4,
    lessonNumber: 1,
    title: "What Is a Process? Inside C's 6-Region Memory Map",
    readMinutes: 7,
    lectureRefs: "Lecture 4, Slides 7–8",
    interactiveWidget: "c-memory-map",
    intuition: "A compiled executable on disk is like a PDF of a novel—static and lifeless. A **process** is an active reader currently reading that novel, bookmarking a page (the Program Counter) and scribbling scratch notes in the margins (variables on the stack and heap). Two people reading the same PDF are two separate processes with different bookmarks and notes.",
    sections: [
      {
        heading: "Program vs. Process",
        body: "A **process** is the OS abstraction of a running program: its binary image in RAM plus its live execution state (CPU registers, variables, open files), identified by a unique **Process ID (PID)** visible with `ps`. Running the same program twice creates **two independent processes with distinct PIDs**. Within a single-threaded process, instruction execution is strictly sequential."
      },
      {
        heading: "The 6-Region Virtual Memory Layout of a C Process",
        body: "Memorize this diagram from **low memory** (bottom) to **high memory** (top) from Lecture 4 Slide 8—it explains pointers, globals, stack overflows, and `malloc`:\n\n```text\nHIGH MEMORY\n  +-------------------------+\n  | env vars, argc, argv    |  <- Command-line args & environment\n  +-------------------------+\n  |         stack           |  <- Local vars, params, return addrs\n  |           |             |     (grows DOWNWARD via stack pointer)\n  |           v             |\n  |         (gap)           |\n  |           ^             |\n  |           |             |     (grows UPWARD toward program break)\n  |          heap           |  <- Dynamic memory: malloc(), calloc()\n  +-------------------------+\n  | uninitialized data (BSS)|  <- Globals/statics without initializer\n  +-------------------------+\n  |    initialized data     |  <- Globals/statics WITH initializer\n  +-------------------------+\n  |          text           |  <- Compiled machine instructions\n  +-------------------------+\nLOW MEMORY\n```"
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Mapping Every Variable in Lecture 4 Slide 8",
      code: "int x;                         // 1. Uninitialized global\nint y = 15;                    // 2. Initialized global\nint main(int argc, char *argv[]) { // 3. argc, argv\n    int *values;               // 4. Local pointer variable\n    int i;                     // 5. Local integer variable\n    values = malloc(sizeof(int) * 5); // 6. Allocated 5-int block\n    return 0;\n}",
      steps: [
        "`int x;` -> **uninitialized data (BSS)** (no initial value at compile time).",
        "`int y = 15;` -> **initialized data** (explicitly initialized global).",
        "`argc, argv` -> **high memory** block above the stack.",
        "`int *values;` and `int i;` -> **stack** (local variables inside `main`'s stack frame).",
        "`malloc(sizeof(int) * 5)` -> **heap**! Notice the critical distinction: the *pointer variable* `values` sits on the **stack**, while the *20 bytes it points to* live on the **heap**."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Typo Note (Lecture 4, Slide 8)",
        body: "The diagram on Slide 8 contains a small typo `argc, agrv` in the top box—it means `argc, argv`. Also in C textbooks, the `uninitialized data` segment is commonly called **BSS**."
      },
      {
        kind: "docs",
        title: "Extra Context from Docs (OSTEP — Abstraction: Address Spaces)",
        body: "Why do stack and heap grow **toward each other** across the empty middle gap? So neither hits a premature fixed ceiling unless total free virtual address space between them runs out."
      }
    ],
    sanityChecks: [
      {
        question: "In `void f() { char *p = malloc(100); }`, where does `p` live vs. where do the 100 bytes live?",
        answer: "`p` (the pointer variable) lives on the **stack**; the 100 dynamically allocated bytes live on the **heap**."
      }
    ],
    goDeeper: [
      {
        label: "OSTEP — The Abstraction: Address Spaces",
        url: "https://www.ostep.org/",
        note: "Crystal-clear explanation of stack, heap, and code segments"
      }
    ]
  },
  {
    id: "M4-L2",
    moduleId: 4,
    lessonNumber: 2,
    title: "How Processes Talk: Shared Memory vs. Message Passing",
    readMinutes: 6,
    lectureRefs: "Lecture 4, Slides 9–13",
    interactiveWidget: "process-lifecycle-anim",
    intuition: "Two coworkers in the same office can collaborate in two ways: either they both write onto the **same shared whiteboard** on the wall (Shared Memory—super fast, zero courier needed, though they must avoid writing over each other!), or they **mail envelopes** through the front desk (Message Passing—cleaner isolation and works even across separate buildings/networks).",
    sections: [
      {
        heading: "Why Processes Cooperate & The Two IPC Models",
        body: "Processes are either **independent** or **cooperating** (cooperating for information sharing, computation speedup, modularity, or convenience).\n\n1. **Shared Memory:** The kernel maps a common RAM region into the address spaces of Process A and Process B. After setup, processes read/write normal memory directly (fast, requires user-level synchronization).\n2. **Message Passing:** Processes share no variables and communicate via OS primitives `send(message)` and `receive(message)` (fixed or variable message size) managed through kernel message queues."
      },
      {
        heading: "Naming (Direct vs. Indirect) & Synchronization",
        body: "Message passing varies along two axes:\n\n- **Direct communication:** Processes name each other explicitly: `send(P, msg)` and `receive(Q, msg)`.\n- **Indirect communication:** Messages go through shared **mailboxes (ports)** with unique IDs: `send(A, msg)` and `receive(A, msg)`. Operations: create mailbox, send/receive, delete mailbox.\n- **Synchronization:** **Blocking** mode is **synchronous** (`blocking send` waits until message is received; `blocking receive` waits until a message arrives). **Non-blocking** mode is **asynchronous** (`non-blocking send` continues immediately; `non-blocking receive` returns either a message or `null`)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Identifying a Rendez-vous",
      code: "Process P: send(Q, msg)     // blocking send: P pauses here\nProcess Q: receive(P, msg)  // blocking receive: Q pauses until msg arrives\n// Both meet at the exact handoff point -> RENDEZ-VOUS",
      steps: [
        "If `send` is **blocking** and `receive` is **blocking**, neither process proceeds until the message is physically handed from sender to receiver.",
        "Lecture 4 Slide 13 names this simultaneous meeting point a **rendez-vous**."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (Silberschatz OS Concepts, Ch. 3)",
        body: "Message passing is easier to implement in distributed systems across networks (no shared physical RAM), whereas shared memory shines for high-throughput IPC on a single multicore machine once the shared region is established."
      }
    ],
    sanityChecks: [
      {
        question: "What happens when a process performs a **non-blocking receive** on an empty mailbox?",
        answer: "Instead of sleeping/blocking, it immediately returns either a valid message (if one was waiting) or an empty (`null`) message."
      }
    ],
    goDeeper: [
      {
        label: "Silberschatz OS Concepts Companion (Ch. 3)",
        url: "https://codex.cs.yale.edu/avi/os-book/",
        note: "Interprocess Communication diagrams & examples"
      }
    ]
  },
  {
    id: "M4-L3",
    moduleId: 4,
    lessonNumber: 3,
    title: "Unix Pipes & Named Pipes (FIFOs)",
    readMinutes: 5,
    lectureRefs: "Lecture 3 (S12), Lecture 4 (S14)",
    interactiveWidget: "ipc-pipe-anim",
    intuition: "An **anonymous pipe (`|`)** is a temporary cardboard tube connecting two siblings standing next to each other (`cat hello.c | grep printf`)—once they finish, the tube vanishes. A **named pipe (FIFO)** is a permanent mailbox slot bolted onto the filesystem (`mkfifo myfifo`) so two complete strangers running in different terminals can pass a stream of bytes in strict First-In, First-Out order.",
    sections: [
      {
        heading: "Anonymous Pipes (`|`) vs. Named Pipes (FIFOs)",
        body: "- **Anonymous pipes (`|`):** Created by the shell (via `pipe()`), residing purely in kernel memory. Connect **related** processes (parent/child or siblings from the same shell pipeline) in **one direction**.\n- **Named pipes / FIFOs:** Special files (`p` in `ls -l`) created on disk via **`mkfifo myfifo`** or **`mknod myfifo p`**. Because they have a filesystem path, **unrelated** processes that don't know each other's PID can communicate indirectly using standard file redirection or `open`/`read`/`write` with FIFO ordering."
      },
      {
        heading: "Blocking Open Semantics",
        body: "Look closely at Lecture 4 Slide 14's example:\n\n1. `$ cat < myfifo &` starts a reader in the background.\n2. Why doesn't `cat` print EOF and exit immediately? Because opening a FIFO for reading **blocks** until another process opens it for writing (and opening for writing blocks until a reader is waiting)!"
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Sending Data Through a Named Pipe",
      code: "$ mkfifo myfifo                           # or: mknod myfifo p\n$ cat < myfifo &                          # blocks waiting for a writer\n$ echo \"write some message in myfifo\" > myfifo\nwrite some message in myfifo",
      steps: [
        "`mkfifo myfifo` creates a zero-byte `p`-type entry in the directory.",
        "`cat < myfifo &` opens the read end and sleeps in background (`&`) until a writer appears.",
        "`echo ... > myfifo` opens the write end, unblocks `cat`, streams the message through kernel FIFO memory, and closes—sending EOF so `cat` prints the line and exits."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 3 Slide 12 vs. Lecture 4 Slide 14)",
        body: "Lecture 3 Slide 12 calls FIFOs *'bidirectional, unlike |'*. In POSIX/Linux reality (`fifo(7)`), a single FIFO is fundamentally a **unidirectional byte stream** (as used in Lecture 4 Slide 14). Opening one FIFO `O_RDWR` for two-way chat causes a process to read its own bytes! For real two-way IPC, create **two separate FIFOs** (one per direction) or use a **socket**."
      }
    ],
    sanityChecks: [
      {
        question: "What command creates a named pipe `pipeA` (give either of the two commands shown in Lecture 4)?",
        answer: "`mkfifo pipeA` or `mknod pipeA p`."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: fifo(7)",
        url: "https://man7.org/linux/man-pages/man7/fifo.7.html",
        note: "Authoritative behavior of FIFO open blocking and unidirectional streams"
      }
    ]
  },
  {
    id: "M4-L4",
    moduleId: 4,
    lessonNumber: 4,
    title: "Unix Signals: Interrupts for User Processes",
    readMinutes: 6,
    lectureRefs: "Lecture 4, Slides 15–18",
    interactiveWidget: "signal-flow-anim",
    intuition: "Earlier in Module 1, hardware used *interrupts* to tap the CPU on the shoulder. **Signals** are the software equivalent for user-space processes: asynchronous notifications delivered by the kernel or another process saying *'Hey! Stop what you're doing—someone pressed Ctrl-C, you divided by zero, or your child process just exited!'*",
    sections: [
      {
        heading: "Where Signals Come From",
        body: "- **System call / CLI:** `kill(pid, signal)` in C or `$ kill -<sig> <pid>` in the shell.\n- **Keyboard shortcuts:** `Ctrl-C` sends **`SIGINT`** (`2`); `Ctrl-Z` sends **`SIGTSTP`** (`20`).\n- **Kernel hardware/software events:** **`SIGCHLD`** (sent to parent when a child process terminates), **`SIGFPE`** (division by zero / floating-point exception), **`SIGSEGV`** (illegal memory access / segmentation fault)."
      },
      {
        heading: "The 3 Signal Dispositions & Uncatchable Signals",
        body: "When a process receives a signal, one of three things happens:\n\n1. **Ignore:** Process silently drops the signal (for harmless events).\n2. **Terminate (default for most fatal signals):** Kernel kills the process.\n3. **Catch (handle):** Process runs its custom signal-handler routine (e.g., catching `SIGINT` on `Ctrl-C` to save work cleanly instead of dying immediately).\n\n**Crucial Exception:** **`SIGKILL` (`-9`)** and **`SIGSTOP`** CANNOT be caught, blocked, or ignored! `kill -9 <pid>` unconditionally terminates any process (except uninterruptible kernel waits/zombies)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Using `kill` & Signal Numbers (Lecture 4, Slides 16–18)",
      code: "$ kill -l            # list all signals\n$ kill -l 15         # prints TERM\n$ kill 4899          # default! sends SIGTERM (-15), can be caught\n$ kill -TERM 4899    # identical to kill 4899 and kill -15 4899\n$ kill -9 4899       # sends SIGKILL (-KILL), CANNOT be caught\n$ kill -SIGINT 4899  # same as Ctrl-C (-2)\n$ kill -SIGTSTP 4899 # same as Ctrl-Z (-20), suspends process",
      steps: [
        "You can pass either full names (`SIGTERM`), short names (`TERM`), or numbers (`-15`).",
        "Plain `kill <pid>` sends `SIGTERM` (`15`), asking the process politely to clean up and exit.",
        "Only if a process is hung and ignores `SIGTERM` should you escalate to `kill -9 <pid>` (`SIGKILL`)."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: `SIGTERM` vs. `SIGKILL` & `Ctrl-Z`",
        body: "Don't assume `kill <pid>` sends `SIGKILL`! Plain `kill` sends **`SIGTERM` (`15`)**, which a process *can* catch. Also remember `Ctrl-Z` (`SIGTSTP`, `20`) does NOT terminate the process—it pauses it so you can resume it with `fg` or `bg`."
      }
    ],
    sanityChecks: [
      {
        question: "Which two signals can NEVER be caught or ignored by a user process?",
        answer: "`SIGKILL` (`9`) and `SIGSTOP`."
      },
      {
        question: "What signal does the kernel send to a process that divides by zero vs. dereferences unallocated memory?",
        answer: "`SIGFPE` (division by zero) and `SIGSEGV` (illegal memory access)."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: signal(7)",
        url: "https://man7.org/linux/man-pages/man7/signal.7.html",
        note: "Complete standard signal table and dispositions"
      },
      {
        label: "Linux man-pages: kill(1)",
        url: "https://man7.org/linux/man-pages/man1/kill.1.html",
        note: "Signal naming and PID/job syntax"
      }
    ]
  }
];
