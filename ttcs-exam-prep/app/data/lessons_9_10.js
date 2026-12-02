window.TTCS_LESSONS_9_10 = [
  // ======================== MODULE 9 ========================
  {
    id: "M9-L1",
    moduleId: 9,
    lessonNumber: 1,
    title: "From C Source to Process: Compiling, Linking & Dynamic Loading",
    readMinutes: 6,
    lectureRefs: "Lecture 10, Slides 3–9 & 14",
    interactiveWidget: "compilation-pipeline-anim",
    intuition: "Turning `hello.c` into a running program is a two-act play: **compiling** translates each `.c` source file into machine-code `.o` object puzzle pieces, and **linking** snaps those `.o` pieces together with prebuilt libraries. You can either glue all library pieces permanently inside your binary (**static**), or leave small IOU stubs that fetch shared `.so` libraries at load time or on demand at run time (**dynamic**).",
    sections: [
      {
        heading: "Static Executables vs. Load-Time & Run-Time Dynamic Linking",
        body: "- **Static executable:** Bundles all `.o` objects and library code directly into the executable binary. Self-contained, larger binary.\n- **Dynamic executable:** Contains only its own code/data + **stubs**; libraries remain in separate `.so` files.\n  - **Load-time resolution:** OS loads the binary, looks up and loads ALL referenced libraries before execution starts (aborts if any library is missing).\n  - **Run-time (lazy/on-demand) resolution:** Before execution, only strictly needed startup libraries are loaded. When a library function is needed during execution, the program pauses, the loader finds & maps the library into memory, and execution resumes (aborts if missing)."
      },
      {
        heading: "Compilers & Key Compilation Options",
        body: "Unix solutions: **`gcc`** (GNU Compiler Collection), **`clang`** (LLVM front-end), plus POSIX commands **`cc`** / **`c++`**.\n\n- `$ cc hello.c`: compiles and links into default **`a.out`** (historical original Unix executable name); run with **`./a.out`** (required because `.` is not in `$PATH`!).\n- **`-o name`**: set output filename (`cc -o hello hello.c`).\n- **`-c`**: compile ONLY to an **object file** (`hello.o`) without linking.\n- **`-Wall`**: enable all standard warning messages.\n- **`-g`**: embed debug symbols for `gdb`.\n- **`-Onumber`**: optimization level (`-O0` = none, pair with `-g` for debugging; `-O2` = high optimization)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Compile-Time vs. Debug Builds",
      code: "$ cc -c hello.c                 # produces hello.o only\n$ cc -g -O0 hello.c -o hello    # debuggable unoptimized executable\n$ ./hello                       # ./ needed since . is not in $PATH",
      steps: [
        "`cc -c hello.c` stops after creating `hello.o` (to be linked later with other `.o` files/libraries).",
        "`cc -g -O0 hello.c -o hello` generates debug symbols (`-g`) with optimizations turned off (`-O0`) so `gdb` line numbers and variables match source lines accurately."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 10, Slide 14: Default Optimization Is `-O0`)",
        body: "Lecture 10 Slide 14 states *'`-O2` is used by default'*. In reality, both **`gcc` and `clang` default to `-O0` (no optimization)** unless you explicitly pass `-O2`! Always know both the slide's claim and real compiler behavior."
      }
    ],
    sanityChecks: [
      {
        question: "Why must you type `./a.out` instead of just `a.out` after `cc hello.c`?",
        answer: "The shell only searches directories listed in `$PATH` for bare command names, and `.` (the current directory) is excluded from `$PATH` for security."
      }
    ],
    goDeeper: [
      {
        label: "Silberschatz OS Concepts Companion",
        url: "https://codex.cs.yale.edu/avi/os-book/",
        note: "Source of the Compile-Time -> Load-Time -> Run-Time diagram on Slide 6"
      }
    ]
  },
  {
    id: "M9-L2",
    moduleId: 9,
    lessonNumber: 2,
    title: "Static (.a) vs. Dynamic (.so) Libraries in Practice",
    readMinutes: 7,
    lectureRefs: "Lecture 10 (S10–S13), Course 1 (S15)",
    interactiveWidget: "dynamic-linking-anim",
    intuition: "Why copy the entire `printf` or math library into 500 different programs on disk (and have to recompile all 500 if a security bug is fixed)? **Static libraries (`.a`)** are zip-like archives baked straight into your executable, while **dynamic/shared libraries (`.so`)** sit once on disk and are shared at runtime—if you only know how to point the compiler (`-L`) and runtime loader (`LD_LIBRARY_PATH` / `ldconfig`) to them!",
    sections: [
      {
        heading: "Creating & Inspecting Static Libraries (`lib*.a`)",
        body: "- Link any predefined library with **`-lname` (NO space!)**, which searches for `libname.so` or `libname.a` (e.g., `$ cc hello.c -lm` links math `libm`). Add library directories at link time with **`-Ldir`**.\n- Build static archive: **`$ ar -r libhello.a hello.o`**\n- Inspect archive: **`ar -t libhello.a`** (list members), **`objdump -p libhello.a`**, **`nm libhello.a`** (symbol table).\n- Link: **`$ gcc -o main main.c -L. -lhello`**"
      },
      {
        heading: "Building & Running Dynamic Shared Libraries (`lib*.so`)",
        body: "1. Compile with Position-Independent Code: **`$ gcc -c hello.c -fpic`** (or `-fPIC`, required so the `.so` can load at any virtual address).\n2. Link shared object: **`$ gcc -shared -o libhello.so hello.o`**\n3. Link program: **`$ gcc -o main main.c -L. -lhello`**\n4. Inspect runtime dependencies: **`$ ldd main`**\n5. Run it: either install `.so` in `/lib`, `/usr/lib`, `/usr/local/lib` and run **`ldconfig`**, OR pass **`$ LD_LIBRARY_PATH=. ./main`**."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Fixing 'error while loading shared libraries'",
      code: "$ gcc -c hello.c -fPIC\n$ gcc -shared -o libhello.so hello.o\n$ gcc -o main main.c -L. -lhello\n$ ldd main | grep hello\n\tlibhello.so => not found\n$ LD_LIBRARY_PATH=. ./main\nHello from shared library!",
      steps: [
        "`-L.` only tells the **link-time** linker where `libhello.so` is—it does NOT save `.` for runtime!",
        "Running `ldd main` reveals `libhello.so => not found` because `.` isn't in the system's `ldconfig` cache.",
        "Prefixing `LD_LIBRARY_PATH=. ./main` tells the **runtime** dynamic loader (`ld.so`) to look in `.`."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Corrections (L10 S10/S13 & Course 1 S15)",
        body: "1. **L10 S10 & S13:** `ldconfig` updates the **runtime** dynamic loader cache (`/etc/ld.so.cache`), not compile-time search; and `rpath` (embedded via `-Wl,-rpath,...`) is distinct from `ldconfig`.\n2. **Course 1 S15:** Kernel modules are compiled with `make modules` and installed into `/lib/modules/<version>/` using **`make modules_install`**—NOT inside `vmlinuz`!"
      }
    ],
    sanityChecks: [
      {
        question: "Why does `gcc hello.c -l m` (with a space) fail?",
        answer: "`-lname` must have **no space** (`-lm`); with a space, `gcc` thinks `m` is an input filename."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: ld.so(8) & ldd(1)",
        url: "https://man7.org/linux/man-pages/man8/ld.so.8.html",
        note: "How `rpath`, `LD_LIBRARY_PATH`, and `ldconfig` cache resolve `.so` files"
      }
    ]
  },
  {
    id: "M9-L3",
    moduleId: 9,
    lessonNumber: 3,
    title: "Debugging Like a Detective with gdb",
    readMinutes: 5,
    lectureRefs: "Lecture 10, Slides 15–17",
    intuition: "Debugging with `printf` is like turning off the lights and guessing where you tripped. **`gdb`** (the GNU Debugger) gives you a freeze-ray: pause the program on any exact line (**breakpoint**), walk backward up the function call chain (**backtrace**), inspect any variable (**print**), or tell the CPU *'alert me the instant variable `x` changes!'* (**watchpoint**).",
    sections: [
      {
        heading: "3 Core Debugging Concepts",
        body: "- **Breakpoint (`break`):** Stops execution at a function name (`break main`), source line (`break hello.c:10`), or assembly instruction so you can inspect variables.\n- **Backtrace / Stack Trace (`backtrace`):** Displays the active chain of function calls on the stack (e.g., `main() -> decompress() -> zip_decompress()`).\n- **Watchpoint (`watch`):** Stops execution **if a user-specified condition is met**, such as a variable or memory area being modified."
      },
      {
        heading: "Essential `gdb` Commands",
        body: "Always compile with **`cc -g -O0`** first, then launch `$ gdb ./hello`:\n\n- **`break <symbol|file:line>`:** Set a breakpoint.\n- **`run`:** Start execution from `main`.\n- **`next`:** Step to the **next** line/instruction (stepping over function calls).\n- **`continue`:** Resume running until the next breakpoint/watchpoint or exit.\n- **`print <var>`:** Evaluate and display a variable's value.\n- **`quit`:** Exit `gdb`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Stepping Through `hello` in `gdb` (Slide 17)",
      code: "$ cc -g -O0 hello.c -o hello\n$ gdb hello\n(gdb) break main\nBreakpoint 1 at 0x546: file hello.c, line 5.\n(gdb) run\nBreakpoint 1, main () at hello.c:5\n5       printf(\"Hello, World!\");\n(gdb) next\nHello, World!\n6       return 0;\n(gdb) continue\nProgram exited normally.\n(gdb) quit",
      steps: [
        "`-g -O0` keeps variable names and source line mapping intact.",
        "`break main` sets Breakpoint 1 at line 5; `run` starts the binary and pauses at line 5.",
        "`next` executes `printf(...)` and pauses on line 6 (`return 0;`).",
        "`continue` finishes `main`, prints `Program exited normally`, and `quit` exits."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (Debugging with GDB Manual)",
        body: "Remember the difference between **`next`** (steps *over* a function call onto the next line of the current function) and **`step`** (steps *inside* a called function). Also `backtrace` (`bt`) prints the exact stack frames we studied in Module 4!"
      }
    ],
    sanityChecks: [
      {
        question: "What is the difference between a **breakpoint** and a **watchpoint** in `gdb`?",
        answer: "A **breakpoint** stops at a specific code location (function/line/instruction), whereas a **watchpoint** stops whenever a specified variable or memory address changes (or a condition holds)."
      }
    ],
    goDeeper: [
      {
        label: "Debugging with GDB (Official GNU Manual)",
        url: "https://sourceware.org/gdb/current/onlinedoc/gdb/",
        note: "Breakpoints, watchpoints, backtraces, and `print` expressions"
      }
    ]
  },
  {
    id: "M9-L4",
    moduleId: 9,
    lessonNumber: 4,
    title: "Automating Builds with Makefile & make",
    readMinutes: 7,
    lectureRefs: "Lecture 10, Slides 18–22",
    interactiveWidget: "makefile-dag-lab",
    intuition: "Imagine a large C project with 200 `.c` files. Recompiling all 200 every time you fix one typo in `io.c` is agonizing. **`make`** solves this using file modification timestamps (`mtime`): it builds a dependency graph from a `Makefile` and recompiles **only** the targets whose dependencies are newer than the target itself!",
    sections: [
      {
        heading: "Anatomy of a `Makefile` Rule & Strict TAB Requirement",
        body: "A `Makefile` (or custom file via `$ make -f MyOwnMakefile`) consists of rules:\n\n```makefile\ntarget: dependency1 dependency2 [...]\n<TAB>commands\n```\n\n- **`target`:** File to produce (e.g., `hello.o`, `hello`) or phony action (`clean`, `install`).\n- **`dependencies`:** Resources required before building `target`.\n- **Attention (TAB rule!):** Every command line MUST start with a literal **TAB** character—spaces trigger `missing separator`!\n- **Incremental builds:** `make` checks $\\text{mtime}(\\text{dependency}) > \\text{mtime}(\\text{target})$ and skips targets that are already up to date."
      },
      {
        heading: "Automatic & Substitution Variables",
        body: "Master these 5 Makefile shorthands from Lecture 10 Slide 21:\n\n- **`$@`**: Name of the current **target** (left-hand side).\n- **`$^`**: **All** dependencies (right-hand side).\n- **`$<`**: Name of the **first** dependency only (`dependency1`).\n- **`.c.o:`** (`.type1.type2:`): Suffix rule automatically compiling any `.c` into `.o`.\n- **`$(VAR:old=new)`**: Replaces suffix `old` with `new` across words in `VAR` (e.g., `OBJS=$(SRCS:.c=.o)`)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Tracing the Complex `Makefile` (Lecture 10, Slide 22)",
      code: "PROG=hello\nSRCS=hello.c\nOBJS=$(SRCS:.c=.o)\nCC=cc\nCFLAGS=-g -O0\nINSTALL=install\n\nall: $(PROG)\n$(PROG): $(OBJS)\n\t$(CC) -o $@ $^ $(CFLAGS)\n.c.o:\n\t$(CC) -c -o $@ $< $(CFLAGS)\ninstall: $(PROG)\n\t$(INSTALL) $< ${HOME}/bin\nclean:\n\t-rm $(PROG) $(OBJS)",
      steps: [
        "`OBJS=$(SRCS:.c=.o)` evaluates to `hello.o`.",
        "Running `$ make` executes the first target `all`, which requires `$(PROG)` (`hello`), which requires `hello.o`.",
        "Suffix rule `.c.o:` runs `cc -c -o hello.o hello.c -g -O0` (`$@ = hello.o`, `$< = hello.c`).",
        "Then `hello` links via `cc -o hello hello.o -g -O0` (`$@ = hello`, `$^ = hello.o`).",
        "Notice `-rm` in `clean`: the leading `-` tells `make` to ignore errors if the files don't exist yet!"
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Corrections (Lecture 10, Slides 19 & 22)",
        body: "1. **Slide 19:** Says *'the first target or, if it exists, `all` will be executed by default'*. Actually, GNU `make` **always runs the first non-dot target in the file** (`all` runs by default only when you place `all:` first!).\n2. **Slide 22:** Wraps `CFLAGS=-g` / `-O0` onto two lines due to slide width—keep `CFLAGS=-g -O0` on **one line** in a real `Makefile`."
      }
    ],
    sanityChecks: [
      {
        question: "In `app: main.o io.o`, what do `$@`, `$^`, and `$<` expand to?",
        answer: "`$@` = `app`, `$^` = `main.o io.o`, and `$<` = `main.o`."
      }
    ],
    goDeeper: [
      {
        label: "GNU Make Official Manual",
        url: "https://www.gnu.org/software/make/manual/",
        note: "Automatic variables, suffix/pattern rules, and `.PHONY` targets"
      }
    ]
  },

  // ======================== MODULE 10 ========================
  {
    id: "M10-L1",
    moduleId: 10,
    lessonNumber: 1,
    title: "Networks, RFCs & OSI (7) vs. DoD (4) Layers",
    readMinutes: 6,
    lectureRefs: "Lecture 11, Slides 3–7",
    interactiveWidget: "network-encapsulation-anim",
    intuition: "When two processes run on the *same* machine, the kernel acts as a trusted postman using a pipe (`|`). When they sit on *different* machines across cables, Wi-Fi, and unreliable routers, nobody owns the whole path—so engineers split the problem into a **layered protocol stack**, just like shipping a letter (write message -> put in addressed envelope -> hand to postal truck -> drive on asphalt roads).",
    sections: [
      {
        heading: "Networks, Graph Problems & RFC Specifications",
        body: "- **Network / Intranet:** Nodes (**hosts**) joined by **physical links** (cables, wireless) and end-to-end **logical links** across intermediate hops (involving graph problems: traversal, shortest path, TSP, network flows). **Internet** = interconnected public networks.\n- **Protocols:** Standardized in **RFC** (*Request for Comments*) documents by **IETF** / **ISOC**. Remember: **a protocol is a specification, NOT an implementation!**"
      },
      {
        heading: "Mapping OSI (7 Layers) to DoD / Internet (4 Layers)",
        body: "Higher layers call services immediately below on send, and packets unwrap in reverse on receive. **Sockets** bridge user applications to the transport layer:",
        table: {
          headers: ["OSI Layer", "DoD / Internet Layer", "Protocol Examples (Lecture 11, Slide 7)"],
          rows: [
            ["7. Application", "**4. Application**", "`DNS`, `SMTP`, `HTTP`, `FTP`, `SSH`"],
            ["6. Presentation", "(merged into Application)", "`XDR`, `ASN.1`, encryption, compression"],
            ["5. Session", "(merged into Application)", "`RPC` (Remote Procedure Call)"],
            ["4. Transport", "**3. Transport**", "`TCP`, `UDP`, `SCTP`"],
            ["3. Network", "**2. Internet**", "`IP`"],
            ["2. Data Link", "**1. Link**", "`Ethernet (CSMA/CD)`, `Token Ring`, `ATM`, `Wireless`"],
            ["1. Physical", "(merged into Link)", "Cables, radio signals, bit transmission"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Tracing Protocol Layer Encapsulation",
      code: "Application (HTTP GET) -> Transport (TCP segment) -> Network (IP packet) -> Link (Ethernet frame)",
      steps: [
        "Your browser speaks `HTTP` (Layer 7), passing data down to `TCP` (Layer 4) for reliable delivery.",
        "`TCP` hands segments to `IP` (Layer 3) for cross-network routing.",
        "`Ethernet` (Layer 2) wraps the IP packet in a LAN frame and sends raw signals over Physical Layer 1."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Note (Lecture 11, Slide 7: Physical Layer)",
        body: "Slide 7 lists protocol examples for layers 2–7 and omits Layer 1 (Physical) from the bullet list. Keep all 7 OSI layers memorized: Physical, Data Link, Network, Transport, Session, Presentation, Application."
      }
    ],
    sanityChecks: [
      {
        question: "Which 3 OSI layers merge into the single `Application` layer of the DoD/Internet model?",
        answer: "**Session** (L5), **Presentation** (L6), and **Application** (L7)."
      }
    ],
    goDeeper: [
      {
        label: "IETF RFC Editor",
        url: "https://www.rfc-editor.org/retrieve/",
        note: "Cited on Lecture 11 Slide 5 — official source of all Internet standards"
      }
    ]
  },
  {
    id: "M10-L2",
    moduleId: 10,
    lessonNumber: 2,
    title: "IP Addressing, Routing & DNS Name Resolution",
    readMinutes: 6,
    lectureRefs: "Lecture 11, Slides 8–10",
    interactiveWidget: "dns-resolution-anim",
    intuition: "Every host on a network needs a numerical postal code (**IP address**) so routers know where to forward packets—and a reliable delivery protocol (**TCP**) on top because IP packets can get lost or arrive out of order. Since humans are terrible at memorizing `193.226.51.6`, **DNS** acts like the Internet's distributed phonebook turning `fmi.unibuc.ro` into that IP.",
    sections: [
      {
        heading: "IPv4 vs. IPv6 & Private vs. Public Addresses",
        body: "- **IPv4 (RFC 791):** **32 bits** = 4 bytes separated by dots (`0.0.0.0` to `255.255.255.255`, $2^{32} \\approx 4.29 \\times 10^9$ addresses).\n- **IPv6:** **128 bits** (solves IPv4 address exhaustion).\n- **Private (non-routable) vs. Public:** Sub-ranges like `192.168.1.1` and `10.0.0.1` are private (local LANs only, not routable on the public Internet); public IPs like `8.8.8.8` or `193.226.51.6` are globally reachable."
      },
      {
        heading: "IP Routing vs. TCP Guarantees & DNS Resolution",
        body: "- **IP's job:** Routing packets between source and destination across intermediate routers (adapting when links go down).\n- **TCP's job:** Splitting/reassembling messages into packets, **in-order delivery**, **automatic retransmission** of lost/corrupted packets, and **congestion control**.\n- **DNS (RFC 1035):** Originally everyone kept a local `/etc/hosts` file; today **name servers** anchored by **root name servers** resolve domain names (`fmi.unibuc.ro -> 193.226.51.6`). CLI tools: **`nslookup`**, **`whois`**, **`dig`**."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Querying DNS & Checking IPv4 Ranges",
      code: "$ dig fmi.unibuc.ro          # queries DNS -> 193.226.51.6\n$ nslookup fmi.unibuc.ro     # alternative DNS lookup\n$ whois unibuc.ro            # domain registration info",
      steps: [
        "`dig` and `nslookup` ask configured DNS name servers for the IPv4 (`A`) record of `fmi.unibuc.ro`.",
        "If `fmi.unibuc.ro` moves to a new server IP, updating DNS keeps the domain name unchanged for users."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Corrections (Lecture 11, Slides 9 & 10)",
        body: "1. **Slide 9:** Calls TCP *'Transport Control Protocol'*—the official RFC name is **Transmission Control Protocol**.\n2. **Slide 10:** Says DNS is *'centralized'*—while governed hierarchically (vs separate `/etc/hosts` files), DNS is actually a **distributed, hierarchical** database spread across root, TLD, and authoritative name servers worldwide."
      }
    ],
    sanityChecks: [
      {
        question: "Between TCP and IP, which layer handles rerouting around failed intermediate routers vs. retransmitting lost packets?",
        answer: "**IP** routes packets around intermediate failures; **TCP** detects and retransmits lost/corrupted packets."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: dig(1) & hosts(5)",
        url: "https://man7.org/linux/man-pages/man5/hosts.5.html",
        note: "Static `/etc/hosts` lookup vs DNS resolution"
      }
    ]
  },
  {
    id: "M10-L3",
    moduleId: 10,
    lessonNumber: 3,
    title: "Sockets: TCP Byte-Stream vs. UDP Datagrams",
    readMinutes: 6,
    lectureRefs: "Lecture 11, Slides 11–15",
    interactiveWidget: "tcp-udp-lab",
    intuition: "If an IP address is an apartment building's street address, a **port** is the apartment number (`80` for web, `25` for mail). A **socket** is one `(IP, port)` endpoint. Connecting over **TCP** is like a telephone call—guaranteed, in-order stream of audio where words flow continuously (**byte-stream**). Sending over **UDP** is like mailing postcards (**datagrams**)—each card arrives whole (or gets lost!), possibly out of order.",
    sections: [
      {
        heading: "Endpoints, Ports & The Connection 5-Tuple",
        body: "- **Endpoint** = `(IP address, port)`. Server ports identify services (listed in `/etc/services`, e.g., `80` HTTP, `514` syslog); client ports are ephemeral numbers identifying the client process.\n- A TCP connection connects two endpoints via a protocol: **`<TCP, 192.168.1.6:4444, 193.226.51.6:80>`**."
      },
      {
        heading: "TCP Sockets vs. UDP Sockets (Crucial Framing Difference!)",
        body: "- **TCP socket:** Connection-oriented, guaranteed correct & in-order delivery, automatic retransmission, **byte-stream semantics (like a pipe)**—`read()` returns raw bytes, NOT guaranteed message boundaries!\n- **UDP socket:** Connectionless, **no guarantees** (datagrams can be lost, duplicated, or reordered; no auto-retransmission), **reads whole messages one datagram at a time**."
      },
      {
        heading: "Simple Services & `inetd` / `xinetd`",
        body: "Simple protocols (`daytime`, `echo`, `time`) can be tested with `$ telnet host port` and hosted by the Internet superserver **`inetd`/`xinetd`** (multiplexing services configured in `/etc/xinetd.d`). In general, servers use config files while clients take CLI arguments; control services via `service` / `systemctl`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Why Two `write()` Calls Behave Differently on TCP vs. UDP",
      code: "// Client sends two writes: 40 bytes, then 60 bytes.\n// On TCP: server's single read() may return 100 bytes (or 25, then 75)!\n// On UDP: server's recvfrom() returns 40 bytes (1st datagram), then 60 bytes (2nd datagram).",
      steps: [
        "TCP treats data as one continuous stream of bytes—applications must add their own delimiters (like `\\r\\n` in HTTP) or length prefixes.",
        "UDP preserves exact datagram boundaries—each send corresponds to one datagram read (assuming it wasn't dropped by the network!)."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (Beej's Guide to Network Programming)",
        body: "Because TCP is a byte stream, never assume one `send()` equals one `recv()` in C/Python socket code—always loop until you read your expected delimiter or byte count!"
      }
    ],
    sanityChecks: [
      {
        question: "In `<TCP, 192.168.1.6:4444, 193.226.51.6:80>`, which side is the client and which is the server?",
        answer: "`192.168.1.6:4444` is the client process (ephemeral port `4444`), connecting to the web server `193.226.51.6` on well-known port `80`."
      }
    ],
    goDeeper: [
      {
        label: "Beej's Guide to Network Programming",
        url: "https://beej.us/guide/bgnet/",
        note: "Gold-standard tutorial on TCP stream vs UDP datagram sockets"
      },
      {
        label: "Linux man-pages: services(5)",
        url: "https://man7.org/linux/man-pages/man5/services.5.html",
        note: "How `/etc/services` maps protocol/port numbers to names"
      }
    ]
  },
  {
    id: "M10-L4",
    moduleId: 10,
    lessonNumber: 4,
    title: "Application Protocols: HTTP/HTTPS & Email (POP, IMAP, SMTP)",
    readMinutes: 6,
    lectureRefs: "Lecture 11, Slides 16–19",
    intuition: "Email works with **two completely separate protocols**: one protocol (**SMTP**) pushes outgoing letters from sender to the recipient's mail server, and a second protocol (**POP** or **IMAP**) lets you read your inbox later. Similarly, the Web (**HTTP/HTTPS**) is simply a human-readable text conversation over a TCP socket on port 80 or 443!",
    sections: [
      {
        heading: "WWW, HTTP (Port 80) & HTTPS (Port 443)",
        body: "Invented at CERN (1991), the Web identifies resources by **URL** and transfers hypertext via **HTTP (RFC 2616, port 80)** or encrypted **HTTPS (port 443)**. Unix CLI tools: browsers **`lynx`**, **`w3m`**; downloaders/crawlers **`curl`**, **`wget`**."
      },
      {
        heading: "Email Retrieval (`POP` vs. `IMAP`) & Sending (`SMTP`)",
        body: "",
        table: {
          headers: ["Protocol", "RFC & Port(s)", "Role & Key Behavior"],
          rows: [
            ["**POP** (Post Office Protocol)", "RFC 1939; **110** (POP3S **995**)", "Downloads messages to local copy and **deletes from server**"],
            ["**IMAP** (Internet Message Access)", "RFC 3501; **143** (IMAPS **993**)", "Operates **directly on server** (can keep partial local copy)"],
            ["**SMTP** (Simple Mail Transfer)", "RFC 821; **25** (SMTPS **465/587**)", "**Sends** mail; legacy lack of sender check/auth enabled **spam & spoofing**"]
          ]
        }
      },
      {
        heading: "Mailbox Formats & Anti-Spam Defenses",
        body: "- **Server storage formats:** **`mbox`** (all messages concatenated inside a single file) vs. **`maildir`** (each message stored in its own separate file).\n- **Anti-spam/anti-spoofing solutions for SMTP:** Reverse DNS (IP -> hostname), user/password auth + encryption, IP spammer blacklists, plus **`SPF`** (Sender Policy Framework), **`DKIM`** (DomainKeys Identified Mail), and **`DMARC`** (Domain-based Message Authentication, Reporting and Conformance)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Sending a Raw HTTP/1.1 Request via `telnet` (Slide 17)",
      code: "$ telnet fmi.unibuc.ro 80\nGET / HTTP/1.1\nHost: fmi.unibuc.ro\n<blank line (CR/LF)>",
      steps: [
        "`telnet fmi.unibuc.ro 80` opens a plain TCP connection to HTTP port `80`.",
        "Line 1 requests path `/` using `HTTP/1.1` (`GET /index.html HTTP/1.1` also works).",
        "Line 2 supplies the mandatory `Host:` header (since one server IP can host multiple domains).",
        "Pressing Enter twice sends the blank `<cr/lf>` line signaling end-of-headers so the server replies with HTML."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 11, Slide 19: SMTP Expansion & Ports)",
        body: "Slide 19 expands SMTP as *'Simple Message Transfer Protocol'*—its true name in RFC 821 is **Simple Mail Transfer Protocol**. Also note encrypted mail submission/SMTPS uses ports **587** / **465** (port **25** is server-to-server relay)."
      }
    ],
    sanityChecks: [
      {
        question: "Compare `mbox` vs `maildir`, and `POP` vs `IMAP`.",
        answer: "`mbox` stores all emails in one file while `maildir` uses one file per email; `POP` (110/995) downloads & deletes from server while `IMAP` (143/993) manages mail directly on the server."
      }
    ],
    goDeeper: [
      {
        label: "IETF RFC Editor (RFC 2616, 1939, 3501, 821)",
        url: "https://www.rfc-editor.org/retrieve/",
        note: "Look up any HTTP or Email RFC directly"
      }
    ]
  }
];
