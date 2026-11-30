window.TTCS_LESSONS_5_6 = [
  // ======================== MODULE 5 ========================
  {
    id: "M5-L1",
    moduleId: 5,
    lessonNumber: 1,
    title: "Anatomy of a Shell Script: Shebangs, Variables & Quoting",
    readMinutes: 7,
    lectureRefs: "Lecture 5, Slides 3–15",
    interactiveWidget: "shell-trace-lab",
    intuition: "Why does writing `x = 1` work in Python and C, yet explode in Bash? Because a shell is NOT primarily a math language—it is a **command dispatcher**! Every space separates a command name from its arguments, so `x = 1` tells the shell *'find a program named `x` and pass it `=` and `1`'*. Once you remember that the shell treats everything as text commands separated by spaces, quoting and variable syntax suddenly make total sense.",
    sections: [
      {
        heading: "Shell Variants & The `#!` Shebang",
        body: "Four classic shells appear in Lecture 5 Slide 4: **`sh`** (`/bin/sh`, Bourne shell—minimal & maximally portable), **`csh`** (C-like syntax), **`ksh`** (Korn shell), and **`bash`** (Bourne-Again shell—feature-rich, most widespread, less portable).\n\nA **script** is an interpreted text file automating commands. Its very first line uses `#!` (introduced by Dennis Ritchie ~1979) to tell the kernel which interpreter runs it: `#!/bin/sh`, `#!/bin/bash`, or portably `#!/usr/bin/env ruby` (searches `$PATH`). Everywhere else in the file, `#` starts a comment. Run via `./hello.sh` (requires `chmod +x`) or `sh hello.sh` (**does NOT require `+x`**)."
      },
      {
        heading: "Assignment, Command Substitution `$(...)` & Arithmetic `$((...))`",
        body: "- **Assignment:** `x=1` (**no spaces** around `=`). Dereference with `$x`.\n- **Command substitution:** `$(cmd)` (modern) or `` `cmd` `` (backticks) executes `cmd` and substitutes its `stdout`.\n- **Arithmetic expansion:** `$((expr))` evaluates integer math and C-style comparisons (`1` = true, `0` = false, e.g., `$((1 < 1))` yields `0`!)—including `++` side effects!"
      },
      {
        heading: "Quoting Rules: `'...'` vs. `\"...\"` vs. `` `...` ``",
        body: "- **Single quotes `'...'`:** Freeze **every** character literally (`echo '$x'` prints `$x`). You CANNOT put a single quote inside `'...'`, not even as `\\'`.\n- **Double quotes `\"...\"`:** Preserve spaces/globs, while still expanding `$`, `` ` ``, and `\\` (`echo \"$USER\"` prints your username)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Tracing `$((x++))` and `$((++x))` (Lecture 5, Slide 8)",
      code: "$ x=1\n$ echo $((x++))   # prints 1, then x becomes 2\n$ echo $((x++))   # prints 2, then x becomes 3\n$ echo $((++x))   # x becomes 4 first, then prints 4",
      steps: [
        "`x=1` initializes `x` to `1`.",
        "`$((x++))` is **post-increment**: returns current `x` (`1`), then increments `x` to `2`.",
        "Second `$((x++))` returns `2`, then increments `x` to `3`.",
        "`$((++x))` is **pre-increment**: increments `x` to `4` first, then returns `4`."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 5 Slides 5, 7, 17)",
        body: "Slide 5 correctly warns `x=1 (no spaces!)`, yet Slides 7 and 17 accidentally print `$ V = 2` and `sum = $1`. In real `sh`/`bash`, spaces around `=` ALWAYS fail (`V: command not found`). Always write `V=2` and `sum=$1`."
      }
    ],
    sanityChecks: [
      {
        question: "With `name=Ana`, what does `echo '$name' \"$name\"` output?",
        answer: "`$name Ana` — single quotes suppress `$` expansion, while double quotes allow it."
      },
      {
        question: "Does `$ sh myscript.sh` need `chmod +x myscript.sh`?",
        answer: "No! Only `./myscript.sh` requires `+x`; passing the file as an argument to `sh` only needs read permission."
      }
    ],
    goDeeper: [
      {
        label: "ShellCheck — Online Shell Script Linter",
        url: "https://www.shellcheck.net/",
        note: "Paste any Bash/sh snippet to spot quoting and spacing bugs instantly"
      },
      {
        label: "MIT Missing Semester — Shell Tools & Scripting",
        url: "https://missing.csail.mit.edu/",
        note: "Clear guide to quoting, shebangs, and exit codes"
      }
    ]
  },
  {
    id: "M5-L2",
    moduleId: 5,
    lessonNumber: 2,
    title: "Special Parameters, shift & test / [ ] Mastery",
    readMinutes: 7,
    lectureRefs: "Lecture 5, Slides 16–25",
    intuition: "In C, `true` is `1` and `false` is `0`. In shell `if` statements, it's **flipped**: exit code **`0` means true (success)**, and **non-zero means false (error)**! Why? Because there is only one way for a command to succeed (`0`), whereas there are dozens of error codes (`1`, `2`, `127`...) explaining *how* it failed.",
    sections: [
      {
        heading: "Special Script Variables & `shift` (with `add.sh`, `add2.sh`, `tolower.sh`)",
        body: "Inside a script or function:\n\n- `$0`: script name (e.g., `./hello.sh`).\n- `$1`, `$2`, ..., `${10}`, `${11}`: positional arguments (**braces are mandatory for 2+ digits**, because `$10` means `${1}0`!).\n- `$#`: total number of arguments.\n- `$*` vs. `$@`: `$*` joins all args into `" + "`\"$1 $2 ... $n\"`" + "`, whereas `\"$@\"` preserves each arg separately as `\"$1\" \"$2\" ... \"$n\"` (safe for filenames with spaces!).\n- `$?`: exit status of last command (`0` = success).\n- `$$`: PID of current shell process; `$!`: PID of last **background** (`&`) process.\n- `shift`: discards `$1` and shifts `$2 -> $1`, `$3 -> $2`, decrementing `$#` (Slide 17 `add2.sh`: `sum=$1; shift; echo $(($sum + $1))`; Slide 17 `add.sh`: `echo $(($1 + $2))`; Slide 18 `tolower.sh`: `tr '[A-Z]' '[a-z]' < $1 > $2`)."
      },
      {
        heading: "`if` Truthiness & `test` / `[ ... ]` Operators",
        body: "`if test-cmd; then ... elif ...; then ... else ... fi` checks `$?` of `test-cmd` (`0 -> true`, `!= 0 -> false`). Notice that `[` is actually a **built-in command** (`type [` -> `[ is a shell builtin`), so **you MUST put spaces** after `[` and before `]`!\n\nCombine tests with `-a` (AND), `-o` (OR), and `!` (NOT).",
        table: {
          headers: ["Category", "Operators in `[ ... ]`"],
          rows: [
            ["Integers", "`-eq` (`=`), `-ne` (`!=`), `-ge` (`>=`), `-gt` (`>`), `-le` (`<=`), `-lt` (`<`)"],
            ["Strings", "`[ str ]` or `[ -n str ]` (non-empty), `[ -z str ]` (empty), `=` (identical), `!=` (different)"],
            ["Files", "`-e path` (exists), `-f path` (regular file), `-d path` (directory), `-r`/`-w`/`-x` (readable/writable/executable)"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Testing and Appending to a File (Lecture 5, Slide 21)",
      code: "#!/bin/sh\nif grep \"$1\" \"$2\" > /dev/null\nthen\n    echo \"$1 found in file $2\"\nelse\n    echo \"$1 not found in file $2, appending\"\n    echo \"$1\" >> \"$2\"\nfi",
      steps: [
        "`if` runs `grep \"$1\" \"$2\" > /dev/null` directly (no `[ ]` needed when testing a command's exit code!).",
        "`> /dev/null` hides `grep`'s matched line output so only our message prints.",
        "If `grep` finds `$1`, it exits `0` (`true`), entering the `then` branch; if not found, `grep` exits `1` (`false`), entering `else` and appending `$1` with `>>`."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Corrections (Lecture 5, Slides 16 & 24)",
        body: "1. **Slide 16:** Says braces are needed for *'more than two digits'*—it should be **more than one digit** (`${10}`, `${11}`). Also defines `$!` as *'last process suspended'*—`$!` is actually the PID of the last **background (`&`)** process!\n2. **Slide 24:** Lists `[ str1 == str2 ]` in a `#!/bin/sh` deck. Inside `[ ... ]`, **`=`** is POSIX-portable; **`==`** is a Bash extension that fails in strict `/bin/sh` (`dash`)."
      }
    ],
    sanityChecks: [
      {
        question: "Why does `[ $n < 10 ]` fail or behave bizarrely in `/bin/sh`?",
        answer: "`<` inside `[ ... ]` is treated by the shell as **stdin input redirection** from a file named `10`! Integer comparison must use `-lt`: `[ \"$n\" -lt 10 ]`."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: test(1)",
        url: "https://man7.org/linux/man-pages/man1/test.1.html",
        note: "Official integer, string, and file test operators"
      }
    ]
  },
  {
    id: "M5-L3",
    moduleId: 5,
    lessonNumber: 3,
    title: "Control Flow: while, until, for & case",
    readMinutes: 5,
    lectureRefs: "Lecture 5, Slides 26–33",
    intuition: "Shell loops mirror `if`: instead of evaluating a Boolean expression, `while` and `until` keep running a command over and over and check its `$?` exit code (`while` loves `0`; `until` waits for `0`). Meanwhile, `for` walks over a list of strings (like all `*.c` files), and `case` acts like C's `switch` using shell glob patterns.",
    sections: [
      {
        heading: "`while` vs. `until`",
        body: "- **`while cmd; do ... done`:** Executes the body repeatedly **as long as `cmd` succeeds (`$? == 0`)**.\n- **`until cmd; do ... done`:** Executes the body repeatedly **as long as `cmd` fails (`$? != 0`)**—stopping the moment `cmd` finally returns `0`."
      },
      {
        heading: "`for` Loops (Portable List Form vs. Non-Portable C Form) & `case`",
        body: "- **Portable `for`:** `for var in str1 str2 ... strN; do ... done` (e.g., `for f in *.c; do cc \"$f\" -o \"$f.out\"; done`).\n- **Traditional C-like `for`:** `for (( i=1; i<=10; i++ )); do ... done` — Slide 31 explicitly warns this is **NOT portable** (available in `bash`/`ksh`, fails in POSIX `/bin/sh`).\n- **`case var in ... esac`:** Branches on shell **glob** patterns (`hi)`, `salut)`, `*)` default), ending every branch with `;;` (just like C's `break;`). Use `break` and `continue` inside loops."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: `while` Loop Counter & Single-Line `for`",
      code: "i=1\nwhile [ \"$i\" -le 10 ]\ndo\n    echo \"$i\"\n    i=$((i + 1))\ndone",
      steps: [
        "Initializes `i=1` (no spaces).",
        "On each iteration, `[ \"$i\" -le 10 ]` returns `0` while `i <= 10`.",
        "`i=$((i + 1))` updates `i` via arithmetic expansion (note Lecture 5 Slide 27 uses `$(($i+1))`; both work inside `$((...))`).",
        "When `i` hits `11`, `[ 11 -le 10 ]` exits `1`, terminating the `while` loop."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: C-style `for (( ))` and `case` Patterns",
        body: "Two classic exam questions: (1) Is `for ((i=1; i<=10; i++))` portable to `/bin/sh`? **No!** Use `while` or `for i in 1 2 ...` in `#!/bin/sh`. (2) Does `case` use regex or shell globs? **Shell globs** (`*.txt`, `*)`), NOT regex (`.*\\.txt`), despite Slide 32's loose wording!"
      }
    ],
    sanityChecks: [
      {
        question: "If a loop should keep retrying `ping -c1 host` *until* the server comes online (`$? == 0`), is `while` or `until` cleaner?",
        answer: "`until ping -c1 host; do sleep 2; done` — `until` keeps looping while the command fails (`$? != 0`) and exits as soon as it succeeds."
      }
    ],
    goDeeper: [
      {
        label: "Cornell CS 2043 — Unix Tools and Scripting",
        url: "https://www.cs.cornell.edu/courses/cs2043/",
        note: "Cited on Lecture 5 Slide 3; matches your professor's control-flow examples"
      }
    ]
  },
  {
    id: "M5-L4",
    moduleId: 5,
    lessonNumber: 4,
    title: "Functions, Global Scope, Recursion, Libraries & Debugging",
    readMinutes: 7,
    lectureRefs: "Lecture 5, Slides 34–41",
    intuition: "Surprise: in POSIX shell functions, variables do **NOT** become local when you assign `a=10` inside a function! Unless you specifically check positional arguments (`$1`, `$2`, `$@`), every variable in a shell script lives in one giant shared global bucket. That's why recursive functions like `factorial` must be extra careful (or capture `stdout` in subshells).",
    sections: [
      {
        heading: "Functions, Return Mechanisms & Global Scope",
        body: "Functions are parsed when defined, checked for syntax, and executed only when called. How do shell functions return values?\n\n1. **`return N`:** Sets exit status `$?` (`0..255`) and exits *only the function* (unlike **`exit N`**, which kills the **entire script**!).\n2. **Mutating global variables:** Because shell variables have **no local scope** by default (except `$1..$n`), setting `a=10` inside `somefn()` changes `a` globally.\n3. **Printing to `stdout`:** Caller captures output via `res=$(myfn)` or `` res=`myfn` ``.\n\nNotice a function **cannot modify** the caller's positional arguments (`$1`, `$2`), because each function call gets its own `$1..$n`."
      },
      {
        heading: "Recursion, Function Libraries (`source`), `read` & `sh -x`",
        body: "- **Recursion (`factorial.sh`):** Works cleanly with `` rec=`factorial $prev` `` because command substitution runs in a subshell, isolating `prev`/`rec`/`val` per recursive frame! Note Slide 37's `expr` math: `prev=\\`expr $1 - 1\\`` and `val=\\`expr $1 \\\\* $rec\\`` (where `\\\\*` escapes `*` from shell globbing!).\n- **Function libraries (`renamelib.sh`):** A reusable file of functions that **DOES NOT start with `#!`**, loaded into the current script using **`source ./renamelib.sh`** or **`. ./renamelib.sh`**.\n- **`read var1 var2`:** Reads whitespace-split fields from `stdin` (or stores the whole line in **`$REPLY`** if no var name is given). File loop: `cat foo.txt | while read LINE; do ...; done`.\n- **Debugging (`$ sh -x script.sh`):** Prints every executed command prefixed with `+ `."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Tracing `scope.sh` & `factorial.sh` (Slides 36–37)",
      code: "#!/bin/sh\nsomefn() {\n  echo \"Function call parameters are $@\"\n  a=10\n}\necho \"script arguments are $@\"\na=11\necho \"a is $a\"\nsomefn first string next\necho \"a is $a\"",
      steps: [
        "Invoked as `./scope.sh 1 2 3`, line 1 prints `script arguments are 1 2 3`.",
        "`a=11` prints `a is 11`.",
        "Calling `somefn first string next` temporarily replaces `$@` *inside* `somefn` -> prints `Function call parameters are first string next`, and overwrites global `a=10`.",
        "Back outside, `echo \"a is $a\"` prints **`a is 10`**!"
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (GNU Bash Manual — Pipelines & `read`)",
        body: "Watch out for `cat foo.txt | while read LINE; do count=$((count+1)); done`! Because stages of a `|` pipeline run in **subshells**, `count` modified inside the `while` loop won't persist after `done` in POSIX `sh`/default `bash`. Redirect directly onto `done` instead: `while read LINE; do ...; done < foo.txt`."
      }
    ],
    sanityChecks: [
      {
        question: "Why must a shell function library (`renamelib.sh`) be loaded with `. ./renamelib.sh` (or `source`) instead of `./renamelib.sh`?",
        answer: "Running `./renamelib.sh` spawns a subshell that exits immediately—losing all its functions and variables. `source`/`.` executes the library inside the caller's shell."
      }
    ],
    goDeeper: [
      {
        label: "GNU Bash Reference Manual — Shell Functions",
        url: "https://www.gnu.org/software/bash/manual/",
        note: "Variable scope, `return`, and subshell execution in pipelines"
      }
    ]
  },

  // ======================== MODULE 6 ========================
  {
    id: "M6-L1",
    moduleId: 6,
    lessonNumber: 1,
    title: "Slicing, Stitching & Splitting: cut, paste, split, join",
    readMinutes: 6,
    lectureRefs: "Lecture 6, Slides 3–13",
    intuition: "Think of Unix text files as spreadsheets made of plain lines (`\\n`-terminated; `\\r\\n` on Windows) broken into **fields** by a **separator/delimiter**. Before pulling out heavy programming tools like `awk`, Unix gives you four sharp pocketknives: `cut` extracts columns, `paste` glues columns side-by-side, `split` chops huge files into chunks, and `join` merges two tables on a matching key.",
    sections: [
      {
        heading: "`cut(1)` and `paste(1)`",
        body: "- **`cut(1)`:** Slices each line by **`-b list`** (bytes, `-n` prevents splitting multi-byte UTF-8), **`-c list`** (characters, e.g., `who | cut -c 1-8,18-30`), or **`-f list`** (fields, default delimiter **`\\t`**, change with **`-d delim`**, skip lines lacking delimiter with **`-s`**).\n- **`paste(1)`:** Combines input files vertically as columns (e.g., `paste firstnames.txt lastnames.txt`). Use **`-`** for `stdin`, **`-s`** to serialize an entire file into one line, and **`-d list`** to cycle delimiters across columns (`ls | paste -s -d '\\t\\t\\n' -` is identical to `ls | paste - - -`!)."
      },
      {
        heading: "`split(1)` and `join(1)`",
        body: "- **`split(1)`:** Chops a file into pieces of **1000 lines each by default**, named `xaa`, `xab`, `xac`... Options: **`-l N`** (lines), **`-b N`** (bytes), **`-a N`** (suffix length), optional `[file [prefix]]`.\n- **`join(1)`:** Joins lines from two files sharing an identical key field (`-1 field` in file 1, `-2 field` in file 2; default field 1). **`-a file_number`** keeps unpaired lines from file `1` or `2` (like SQL LEFT/RIGHT OUTER JOIN)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Column Extraction & Serialization",
      code: "$ cut -d : -f 1,7 /etc/passwd\n$ find / -name bin -type d | paste -s -d : -\n$ join -a1 age.sorted.txt income.sorted.txt",
      steps: [
        "`cut -d : -f 1,7 /etc/passwd`: splits each line on `:` and extracts field 1 (username) and field 7 (login shell).",
        "`paste -s -d : -`: serializes (`-s`) all directory paths from `stdin` (`-`) onto one line separated by `:`, just like `$PATH`!",
        "`join -a1`: inner-joins matching names AND preserves any unpaired lines from file 1 (`age.sorted.txt`)."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 6, Slide 13: `join` Requires Sorted Keys!)",
        body: "Slide 13 displays `age.txt` with `Paul`, `Alex`, `Ann` in **unsorted** order and shows `join` matching `Paul` and `Ann`. In real POSIX/GNU `join(1)`, **both files MUST be sorted on the join field first** (`sort`!)—otherwise `Alex` out of order can cause `Ann` to be missed!"
      }
    ],
    sanityChecks: [
      {
        question: "What does `split -a 1 -l 100 fisier.tex fisier` create if `fisier.tex` has 362 lines?",
        answer: "4 files (`fisiera`, `fisierb`, `fisierc` with 100 lines each, and `fisierd` with 62 lines) using prefix `fisier` and 1-letter suffixes."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: cut(1), paste(1), join(1)",
        url: "https://man7.org/linux/man-pages/man1/join.1.html",
        note: "Note the explicit sorted-input requirement in `join(1)`"
      }
    ]
  },
  {
    id: "M6-L2",
    moduleId: 6,
    lessonNumber: 2,
    title: "Math & Character Surgery: bc & tr",
    readMinutes: 5,
    lectureRefs: "Lecture 6, Slides 14–19",
    intuition: "Bash's built-in `$((...))` only knows integers (`1/3` = `0`). When you need arbitrary-precision decimals, square roots, or trigonometry in a pipeline, you pipe math to **`bc -l`**. And when you need fast character-by-character replacement, deletion, or duplicate squeezing without full regex overhead, **`tr`** is your surgical scalpel.",
    sections: [
      {
        heading: "`bc(1)` — Basic Calculator",
        body: "- Without `-l`, `bc` performs **integer division** (`echo \"1/3\" | bc` prints `0`).\n- **`-l`** enables floating-point mode (default `scale=20`) and loads the math library: **`s(x)`** (sin), **`c(x)`** (cos), **`e(x)`** (exp), **`l(x)`** (natural log), **`a(x)`** (arctan), **`sqrt(x)`**.\n- **`scale=n`** sets decimal precision to `n` digits. Pass inline expressions with `-e expr` and exit interactive mode with `quit`. Note: `&&`, `||`, `!` exist in GNU `bc` but are NOT in POSIX `bc`.\n- Classic identity: since $\\arctan(1) = \\pi / 4$, **`4*a(1)`** computes $\\pi$, and `c(4*a(1))` evaluates $\\cos(\\pi) = -1$."
      },
      {
        heading: "`tr(1)` — Translate, Delete & Squeeze Characters",
        body: "`tr` reads **only from `stdin`** (no file argument!) and transforms individual characters (no regex!):\n\n- `tr string1 string2`: replaces each char in `string1` with the matching position in `string2` (e.g., `tr \"[a-z]\" \"[A-Z]\"`).\n- **`-d`**: deletes characters in `string1`.\n- **`-s`**: squeezes repeated consecutive occurrences into one.\n- **`-c` / `-C`**: **complements** `string1` (selects every character *not* in `string1`)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Word Splitting & Printable String Extraction with `tr`",
      code: "$ echo \"Billy goes home\" | tr -cs \"[A-Za-z]\" \"\\n\"\nBilly\ngoes\nhome\n$ cat binary_file | tr -cd \"[:print:]\"",
      steps: [
        "In `tr -cs \"[A-Za-z]\" \"\\n\"`: `-c` complements letters (selecting spaces, punctuation, etc.), translates them to `\\n`, and `-s` squeezes repeated newlines—producing one clean word per line!",
        "In `tr -cd \"[:print:]\"`: `-c` selects all **non-printable** bytes, and `-d` deletes them, extracting human-readable strings from a compiled binary."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: `tr` Takes No Filename & `bc` Needs `-l`",
        body: "Two frequent mistakes: (1) writing `tr a-z A-Z file.txt` fails because `tr` ONLY reads `stdin`—you must redirect `< file.txt` or pipe `cat file.txt | tr ...`; (2) forgetting `-l` in `bc` turns `1/3` into `0` and disables `sqrt`/`s`/`c`/`a`."
      }
    ],
    sanityChecks: [
      {
        question: "In `bc -l` with `scale=4`, what does `c(4*a(1))` return and why?",
        answer: "`-1.0000`, because `a(1)` is $\\arctan(1) = \\pi/4$, `4*a(1)` is $\\pi$, and `c(\\pi) = \\cos(\\pi) = -1$."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: bc(1) & tr(1)",
        url: "https://man7.org/linux/man-pages/man1/tr.1.html",
        note: "POSIX character classes (`[:print:]`, `[:alpha:]`) and `tr` modes"
      }
    ]
  },
  {
    id: "M6-L3",
    moduleId: 6,
    lessonNumber: 3,
    title: "Stream Editing with sed (and BRE Capture Groups)",
    readMinutes: 7,
    lectureRefs: "Lecture 6, Slides 20–24",
    interactiveWidget: "sed-lab",
    intuition: "Imagine an assembly-line robot reading a text file **one line at a time** into a small workspace, checking if that line matches a regex pattern, editing it (substituting or deleting), printing the result, and moving to the next line. That is **`sed`** (Stream EDitor)—so powerful people have even written full games like **Sed Arkanoid** (`aurelio.net/projects/sedarkanoid/`) in it!",
    sections: [
      {
        heading: "Substitution (`s/pat/rep/flags`) & Delimiters",
        body: "You don't have to use `/` as the separator—**any** delimiter works (`s,Alex,Paul,`), which saves ugly `\\/` escaping on file paths!\n\nFlags after the 3rd delimiter:\n\n- *(no flag)*: replaces only the **first** match per line.\n- **`g`**: global—replaces **all** matches on the line.\n- **`2`** (or any number `N`): replaces ONLY the **Nth** match on the line.\n- **`wfile`**: writes modified lines to `file`."
      },
      {
        heading: "Deleting Lines (`/pat/d`), Line Ranges (`1,3s`) & BRE Capture Groups",
        body: "- **`sed '/Paul/d'`:** Deletes **entire lines** matching `Paul` (whereas `sed 's/Paul//g'` deletes only the substring `Paul`).\n- **`sed '1,3s/Paul//g'`:** Applies substitution ONLY to lines 1 through 3.\n- **BRE Capture Groups (`\\(` `\\)` & `\\1`, `\\2`):** Wrap matched regex pieces inside `\\(...\\)` and recall them in the replacement string as `\\1`, `\\2`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Swapping First and Last Names (Lecture 6, Slide 23)",
      code: "$ echo \"Paul McCartney\" | sed 's,^\\([A-Z][A-Za-z]*\\) \\([A-Z][A-Za-z]*\\),\\2 \\1,'\nMcCartney Paul",
      steps: [
        "Delimiter is `,` (`s,pattern,replacement,`).",
        "`^` anchors at the start of the line.",
        "Group 1 `\\([A-Z][A-Za-z]*\\)` captures `Paul` (an uppercase letter + 0+ letters) into **`\\1`**.",
        "Literal space ` ` matches the space between names.",
        "Group 2 captures `McCartney` into **`\\2`**.",
        "Replacement `\\2 \\1` outputs `McCartney Paul`."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Correction (Lecture 6, Slide 23: Why `\\(` Needs a Backslash)",
        body: "Slide 23 claims `\\(` and `\\)` inside `'...'` are escaped *'so that they are not interpreted by the shell'*. That's inaccurate: **single quotes `'...'` already stop all shell interpretation!** The backslashes are required by **`sed`'s Basic Regular Expression (BRE)** syntax—in BRE, `\\(` `\\)` mean capture groups, whereas bare `(` `)` match literal parentheses. (With `sed -E` ERE mode, no backslashes are used.)"
      }
    ],
    sanityChecks: [
      {
        question: "What does `echo \"Paul Alex Alex Ann\" | sed 's,Alex,Paul,2'` print?",
        answer: "`Paul Alex Paul Ann` — the `2` flag replaces ONLY the 2nd match of `Alex`."
      }
    ],
    goDeeper: [
      {
        label: "GNU sed Official Manual",
        url: "https://www.gnu.org/software/sed/manual/",
        note: "Authoritative guide to `sed` addressing, flags, and BRE vs ERE (`-E`)"
      },
      {
        label: "Regex101",
        url: "https://regex101.com/",
        note: "Visualize capture groups `\\1` and `\\2` live"
      }
    ]
  },
  {
    id: "M6-L4",
    moduleId: 6,
    lessonNumber: 4,
    title: "Programmable Text Processing with awk",
    readMinutes: 7,
    lectureRefs: "Lecture 6, Slides 25–30",
    interactiveWidget: "awk-lab",
    intuition: "If `sed` is an editing robot, **`awk`** (named after Aho, Weinberger, and Kernighan) is a full Turing-complete spreadsheet processor! Every input line is automatically split into numbered columns `$1`, `$2`, ..., `$NF` (with `$0` holding the whole line), and for each line `awk` checks a list of `pattern { action }` rules (like `/[Dd]an/ { dan++ } /[Aa]nn/ { ann++ }` from Slide 26)—plus `BEGIN` before line 1 and `END` after the last line.",
    sections: [
      {
        heading: "Program Structure: `BEGIN`, Pattern-Action & `END`",
        body: "An `awk` program runs in three phases:\n\n1. **`BEGIN { commands }`** — runs **once** before reading any line (ideal for setting `FS` or initializing sums).\n2. **`pattern { commands }`** — checked in order for **every** input line.\n3. **`END { commands }`** — runs **once** after EOF (ideal for printing totals/summaries)."
      },
      {
        heading: "Essential `awk` Variables & Functions",
        body: "- **`$0`:** Entire current line; **`$1, $2, ...`:** individual fields; **`$(10)`:** multi-digit field syntax.\n- **`FS`:** Field separator (whitespace by default; change with `BEGIN { FS = \":\" }` or `-F:`).\n- **`NF`:** Number of fields in the current line (great for `for (i=1; i<=NF; i++) print $i`).\n- **`NR`:** Number of lines read so far; **`FILENAME`:** current filename.\n- **Functions:** `toupper()`, `tolower()`, `exp()`, `log()`, `sin()`, `length()`, `int()`.\n- **External commands:** `cmd | getline var; close(cmd);` captures a shell command's output line into `var`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Tracing `account.txt` (Lecture 6, Slide 27)",
      code: "OP   SUM\nIN   10\nOUT  5\nIN   20\nIN   3\nOUT  25\n\n$ awk 'BEGIN { print \"Account balance\"; amount = 0 }\n       /IN/  { amount += $2 }\n       /OUT/ { amount -= $2 }\n       END   { print amount \" USD\" }' account.txt\nAccount balance\n3 USD",
      steps: [
        "`BEGIN` runs once: prints `Account balance` and sets `amount = 0`.",
        "Line 1 (`OP SUM`): matches neither `/IN/` nor `/OUT/` -> skipped.",
        "Lines 2–6: `+10 - 5 + 20 + 3 - 25 = 3`.",
        "`END` runs once after EOF: prints `3 USD`."
      ]
    },
    callouts: [
      {
        kind: "correction",
        title: "Slide Corrections (Lecture 6, Slides 25 & 30)",
        body: "1. **Slide 25:** Dates AWK to `1970`—it was actually created in **1977** at Bell Labs.\n2. **Slide 30:** Writes `cmd = \"basename\" $7;`—missing a trailing space! Without a space (`\"basename \" $7`), `awk` builds `\"basename/bin/ksh\"`, which fails. Always include the space inside the string literal."
      }
    ],
    sanityChecks: [
      {
        question: "In `awk`, if a line has 4 words, what is `$NF` and what is `NF`?",
        answer: "`NF` is `4` (the count of fields), and `$NF` is `$4` (the **value** of the last field!)."
      }
    ],
    goDeeper: [
      {
        label: "GAWK: Effective AWK Programming (GNU Manual)",
        url: "https://www.gnu.org/software/gawk/manual/gawk.html",
        note: "Authoritative reference for `BEGIN`/`END`, `FS`/`NF`/`NR`, and `getline`"
      },
      {
        label: "MIT Missing Semester — Data Wrangling",
        url: "https://missing.csail.mit.edu/",
        note: "Practical `sed` and `awk` pipeline exercises"
      }
    ]
  }
];
