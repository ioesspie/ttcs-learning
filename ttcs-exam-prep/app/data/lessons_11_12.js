window.TTCS_LESSONS_11_12 = [
  // ======================== MODULE 11 (BONUS: GIT) ========================
  {
    id: "M11-L1",
    moduleId: 11,
    lessonNumber: 1,
    title: "Why Version Control? Git's 3 Areas Explained Simply",
    readMinutes: 6,
    lectureRefs: "Bonus Module (FMI TTCS Labs & Pro Git)",
    interactiveWidget: "git-flow-lab",
    intuition: "Have you ever saved files named `project_final.c`, `project_final_v2.c`, and `project_FINAL_PLEASE_WORK.c`? **Git** solves that chaos by taking permanent, timestamped **snapshots** of your entire project. Think of shipping a package: first you pack items on your desk (**Working Directory**), then you place selected items inside a shipping box (**Staging Area / Index**), and finally you tape it shut with a tracking number (**`git commit`** into the **Repository**).",
    sections: [
      {
        heading: "Centralized vs. Distributed Version Control (Why Git Is Distributed)",
        body: "Older tools kept history only on one central server—if the server died or you were on a plane without Wi-Fi, you couldn't commit or view history.\n\nGit is **distributed**: every developer's laptop holds a **complete copy of the entire repository and commit history** inside the hidden `.git/` directory. You can commit, branch, and inspect history offline, then sync later with a remote server like GitHub or GitLab."
      },
      {
        heading: "Git's 3 Local Areas + Remote",
        body: "Every file in a Git project moves through three local states:",
        table: {
          headers: ["Area", "What Lives Here", "How Files Move"],
          rows: [
            ["**1. Working Directory**", "The normal files you edit in your editor", "Edit files freely; untracked or modified"],
            ["**2. Staging Area (Index)**", "A draft checklist of exact changes for the *next* snapshot", "`git add <file>` stages changes cleanly"],
            ["**3. Local Repository (`.git/`)**", "Permanent, immutable commit snapshots chained by parent hashes", "`git commit -m \"...\"` records the snapshot"],
            ["**4. Remote (`origin`)**", "Shared copy on GitHub/GitLab/server", "`git push` uploads; `git fetch` / `git pull` downloads"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: First Snapshot Cycle",
      code: "$ git status                # shows modified/untracked files in Working Dir\n$ git add main.c            # moves snapshot of main.c into Staging Area\n$ git commit -m \"Fix bug\"   # seals Staging Area into a permanent commit",
      steps: [
        "`git status` inspects differences between your Working Directory, Staging Area, and latest commit (`HEAD`).",
        "Why does Git have a Staging Area at all? So if you edited both `main.c` (bugfix) and `notes.txt` (messy scratchpad), you can stage and commit **only `main.c`** into a clean commit!",
        "`git commit` generates a unique cryptographic hash (e.g., `a3f9c12`) storing author, timestamp, message, and tree snapshot."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (Pro Git Book — Chapter 1.3)",
        body: "Unlike older systems that store file *deltas* (line-by-line diffs from v1), Git thinks of its data like a series of **snapshots** of a miniature filesystem—pointing unchanged files to their previous stored blob for speed."
      }
    ],
    sanityChecks: [
      {
        question: "If you edit `app.c`, run `git add app.c`, and THEN edit `app.c` again without running `git add`, what gets committed by `git commit`?",
        answer: "Only the version of `app.c` that was in the **Staging Area** when you ran `git add`! Always check `git status` before committing."
      }
    ],
    goDeeper: [
      {
        label: "Pro Git Book (Official Free Book — Ch. 1–2)",
        url: "https://git-scm.com/book/en/v2",
        note: "Authoritative guide to Git's 3 states and snapshot model"
      }
    ]
  },
  {
    id: "M11-L2",
    moduleId: 11,
    lessonNumber: 2,
    title: "Everyday Git Workflow: init, clone, diff, log & .gitignore",
    readMinutes: 6,
    lectureRefs: "Bonus Module (FMI TTCS Labs & Pro Git)",
    intuition: "Ninety percent of daily work in Git uses six commands: starting or downloading a repo (`init`/`clone`), checking what changed (`status`/`diff`), saving clean checkpoints (`add`/`commit`), and ignoring compiled junk like `.o` and `a.out` (`*.o` inside `.gitignore`) so binaries never pollute your code history.",
    sections: [
      {
        heading: "Starting, Inspecting & Committing",
        body: "- **`git init`:** Turns the current directory into a brand-new Git repo (creates `.git/`).\n- **`git clone <url>`:** Downloads a full remote repository + all history.\n- **`git status`:** Shows current branch, staged changes, unstaged changes, and untracked files.\n- **`git diff` vs. `git diff --staged`:** `git diff` compares Working Directory vs. Staging Area; `git diff --staged` compares Staging Area vs. last commit (`HEAD`).\n- **`git log` / `git log --oneline`:** Shows commit history (`HEAD` points to your active branch/commit)."
      },
      {
        heading: "Keeping Trash Out with `.gitignore`",
        body: "Remember Module 9 (`gcc` builds `.o` objects and `a.out` executables)? You should NEVER commit compiled binaries or OS temp files. List shell-glob patterns inside a `.gitignore` file at the repo root:\n\n```text\n*.o\na.out\nbuild/\n.DS_Store\n```"
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Cloning, Editing & Inspecting Diffs",
      code: "$ git clone https://github.com/user/ttcs-lab.git\n$ cd ttcs-lab\n$ echo \"*.o\" >> .gitignore\n$ git diff                  # inspect unstaged edits\n$ git add .gitignore main.c\n$ git commit -m \"Add main.c and ignore object files\"\n$ git log --oneline -n 3",
      steps: [
        "`git clone` creates `ttcs-lab/` with remote `origin` automatically configured.",
        "Adding `*.o` to `.gitignore` prevents compiled object files from cluttering `git status`.",
        "`git log --oneline -n 3` prints the 3 most recent commits compactly with short hashes."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: `.gitignore` Doesn't Untrack Already-Committed Files",
        body: "Adding `secret.txt` to `.gitignore` stops *untracked* files from being staged—if `secret.txt` was already committed earlier, Git still tracks it until you run `git rm --cached secret.txt`!"
      }
    ],
    sanityChecks: [
      {
        question: "Which command shows the exact line-by-line changes that are already staged (`git add`ed) and ready for the next commit?",
        answer: "`git diff --staged` (or `git diff --cached`). Plain `git diff` only shows *unstaged* working-tree edits."
      }
    ],
    goDeeper: [
      {
        label: "Pro Git — Recording Changes to the Repository",
        url: "https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository",
        note: "Deep dive on `status`, `diff`, `.gitignore`, and `rm --cached`"
      }
    ]
  },
  {
    id: "M11-L3",
    moduleId: 11,
    lessonNumber: 3,
    title: "Branching, Merging & Resolving Merge Conflicts",
    readMinutes: 7,
    lectureRefs: "Bonus Module (FMI TTCS Labs & Pro Git)",
    interactiveWidget: "git-branch-merge-anim",
    intuition: "Think of a Git **branch** not as a heavy folder copy, but as a lightweight **sticky note pointer** (`main`, `feature-login`) stuck onto one commit! Creating a branch takes zero milliseconds because Git just writes a 41-byte pointer file. And **`HEAD`** is simply the arrow showing which branch sticky note you currently have checked out.",
    sections: [
      {
        heading: "Creating & Switching Branches (`HEAD`)",
        body: "- **`git branch <name>`:** Creates a new branch pointer at the current commit.\n- **`git switch <name>`** (modern) or **`git checkout <name>`** (classic): Moves `HEAD` to `<name>` and updates your Working Directory (`git switch -c <name>` / `git checkout -b <name>` creates AND switches in one command).\n- **Fast-Forward Merge:** If `main` hasn't moved since you branched `feat`, `git merge feat` on `main` simply slides `main`'s pointer forward—no new merge commit needed!\n- **3-Way Merge:** If BOTH `main` and `feat` received new commits, Git finds their common ancestor and creates a **merge commit** with two parents."
      },
      {
        heading: "How to Resolve a Merge Conflict Without Panicking",
        body: "When both branches edited the **exact same lines** of a file, Git pauses the merge and inserts clear conflict markers inside the file:\n\n```text\n<<<<<<< HEAD\nint port = 8080;\n=======\nint port = 9090;\n>>>>>>> feat-config\n```\n\nTo resolve: (1) Edit the file to keep the desired code and **delete all three marker lines** (`<<<<<<<`, `=======`, `>>>>>>>`), (2) run `git add <file>` to mark it resolved, and (3) run `git commit` to finish the merge."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Feature Branch + Merge Workflow",
      code: "$ git switch -c fix-bug    # create branch fix-bug & switch HEAD to it\n$ # edit file.c, then:\n$ git add file.c && git commit -m \"Fix edge case\"\n$ git switch main\n$ git merge fix-bug        # fast-forwards or creates 3-way merge commit",
      steps: [
        "`git switch -c fix-bug` leaves `main` untouched while `HEAD` moves onto `fix-bug`.",
        "Any commits made now advance ONLY `fix-bug`.",
        "Switching back to `main` and running `git merge fix-bug` brings the fix onto `main`."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (MIT Missing Semester — Version Control)",
        body: "What is **detached `HEAD`**? Normally `HEAD` points to a branch name (which points to a commit). If you `git checkout <commit-hash>`, `HEAD` points directly to a commit instead of a branch—new commits made there aren't on any branch unless you create one (`git switch -c new-branch`)."
      }
    ],
    sanityChecks: [
      {
        question: "After manually editing away `<<<<<<<`, `=======`, and `>>>>>>>` markers during a merge conflict, what two commands complete the merge?",
        answer: "`git add <resolved-file>` followed by `git commit`."
      }
    ],
    goDeeper: [
      {
        label: "Learn Git Branching (Interactive Visual Sandbox)",
        url: "https://learngitbranching.js.org/",
        note: "Best visual game for mastering branches, HEAD, and merges"
      }
    ]
  },
  {
    id: "M11-L4",
    moduleId: 11,
    lessonNumber: 4,
    title: "Remotes & Team Collaboration: fetch, pull, push & PRs",
    readMinutes: 5,
    lectureRefs: "Bonus Module (FMI TTCS Labs & Pro Git)",
    intuition: "Your local Git repo and the GitHub server (`origin`) don't automatically sync on every save—you decide when to share. **`git fetch`** safely downloads teammates' new commits into hidden tracking branches (`origin/main`) so you can inspect them first; **`git pull`** is `fetch` + `merge` in one step; **`git push`** uploads your commits.",
    sections: [
      {
        heading: "Remote Commands (`remote`, `fetch`, `pull`, `push`)",
        body: "- **`git remote -v`:** Lists configured remote URLs (default remote name after `clone` is `origin`).\n- **`git fetch origin`:** Downloads new commits from `origin` into `origin/main` **without touching** your local `main` or Working Directory.\n- **`git pull`:** Equivalent to `git fetch` + `git merge` (updates your current branch immediately; may trigger a merge conflict if local & remote diverged).\n- **`git push origin main`:** Uploads local commits on `main` to `origin`. Fails (rejected non-fast-forward) if the server has newer commits you haven't pulled yet!"
      },
      {
        heading: "Forks & Pull Requests (Merge Requests)",
        body: "In team/open-source workflows: (1) **Fork** or create a feature branch, (2) push your branch (`git push -u origin feat`), (3) open a **Pull Request (PR)** on GitHub/GitLab so teammates review diffs and run automated tests before merging into `main`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Safe Sync Before Pushing",
      code: "$ git fetch origin\n$ git log --oneline main..origin/main   # inspect teammate commits before merging\n$ git pull origin main\n$ git push origin main",
      steps: [
        "`git fetch` grabs remote updates safely without altering local files.",
        "`main..origin/main` lets you preview what changed upstream.",
        "`git pull` merges upstream changes locally, after which `git push` succeeds cleanly."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: `git fetch` vs. `git pull`",
        body: "Always know the difference: **`git fetch` downloads only** (safe, never modifies your working files or local branch), whereas **`git pull` = `git fetch` + `git merge`** (immediately merges remote changes into your checked-out branch)."
      }
    ],
    sanityChecks: [
      {
        question: "Why does `git push` get rejected with `non-fast-forward` when another teammate pushed to `main` before you?",
        answer: "Your local `main` is missing the teammate's commit, so pushing would overwrite history. Run `git pull` first to merge their work, then `git push`."
      }
    ],
    goDeeper: [
      {
        label: "Pro Git — Working with Remotes",
        url: "https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes",
        note: "Authoritative explanation of `origin`, `fetch`, `pull`, and `push`"
      }
    ]
  },

  // ======================== MODULE 12 (BONUS: SSH, ARCHIVES, PACKAGES, LATEX) ========================
  {
    id: "M12-L1",
    moduleId: 12,
    lessonNumber: 1,
    title: "Secure Remote Access: SSH, Key Pairs, scp & sftp",
    readMinutes: 6,
    lectureRefs: "Bonus Module (connects to Lecture 7 ssh.service & Lecture 11)",
    interactiveWidget: "ssh-handshake-anim",
    intuition: "Remember `telnet` in Lecture 11? Everything you typed—including your password!—traveled across the network in plain text. **SSH (Secure Shell, TCP port 22)** encrypts the entire session. Even better, with **SSH public-key authentication**, you put a digital padlock (`id_*.pub`) on the remote server while keeping the matching private key (`id_*`) strictly on your own laptop.",
    sections: [
      {
        heading: "SSH Login & Asymmetric Key Authentication",
        body: "- Connect to a remote Linux host: **`$ ssh user@host`** (default TCP port **22**; override with `-p <port>`). Runs against the `sshd` daemon you saw in `ssh.service` (Lecture 7, Slide 17!).\n- **Generating a key pair:** **`$ ssh-keygen`** creates two files in `~/.ssh/`:\n  1. **Private key** (e.g., `~/.ssh/id_ed25519` or `id_rsa`, permissions `0600`) — **NEVER share this!**\n  2. **Public key** (e.g., `~/.ssh/id_ed25519.pub`) — safe to copy onto servers and GitHub.\n- **Passwordless server login:** Append your `.pub` key into **`~/.ssh/authorized_keys`** on the remote server (`ssh-copy-id user@host`)."
      },
      {
        heading: "Encrypted File Transfer: `scp` and `sftp`",
        body: "- **`scp`** (Secure Copy — like `cp` over SSH): `$ scp local.txt user@host:/remote/dir/` (use `-r` for directories).\n- **`sftp user@host`:** Interactive encrypted file-transfer shell (`ls`, `cd`, `get`, `put`, replacing insecure plain `ftp`)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Setting Up Key-Based SSH & Copying a File",
      code: "$ ssh-keygen -t ed25519\n$ ssh-copy-id student@fmi.unibuc.ro   # adds .pub to remote ~/.ssh/authorized_keys\n$ scp report.pdf student@fmi.unibuc.ro:~/submissions/",
      steps: [
        "`ssh-keygen` generates a private/public key pair inside `~/.ssh/`.",
        "`ssh-copy-id` appends the `.pub` key to `~/.ssh/authorized_keys` on the remote host.",
        "`scp` transfers `report.pdf` encrypted over SSH port 22."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: Which Key Goes Where?",
        body: "Never copy your **private key** (`id_rsa`/`id_ed25519`) to remote servers or GitHub! Only the **public key (`.pub`)** goes into the remote server's `~/.ssh/authorized_keys` (and `~/.ssh/authorized_keys` must not be group/world-writable, typically `600`)."
      }
    ],
    sanityChecks: [
      {
        question: "What TCP port does SSH use by default, and which file on the remote server lists trusted public keys?",
        answer: "TCP port **22**, and **`~/.ssh/authorized_keys`**."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: ssh(1) & ssh-keygen(1)",
        url: "https://man7.org/linux/man-pages/man1/ssh.1.html",
        note: "Key authentication, `~/.ssh/` permissions, and port forwarding"
      }
    ]
  },
  {
    id: "M12-L2",
    moduleId: 12,
    lessonNumber: 2,
    title: "Archiving & Compression in Unix: tar, gzip & zip",
    readMinutes: 5,
    lectureRefs: "Bonus Module (connects to Lecture 11 L6 presentation compression)",
    intuition: "In Windows, `.zip` does two jobs at once: bundling 50 files into one container AND shrinking them. Unix separates those two jobs cleanly! **`tar`** (Tape Archive) acts like a moving box packing 50 files + permissions into one `.tar` file (without shrinking anything), and **`gzip`** acts like a vacuum-sealer shrinking that single `.tar` stream into `.tar.gz` (`.tgz`).",
    sections: [
      {
        heading: "Why `tar` + `gzip` Are Separate Tools",
        body: "- **`gzip file` / `gunzip file.gz`:** Compresses a **single** file stream (cannot bundle multiple files by itself!).\n- **`tar` (Tape Archive):** Bundles a directory tree (preserving permissions, symlinks, ownership) into one `.tar` archive.\n- **`zip -r out.zip dir/` / `unzip out.zip`:** Cross-platform archive + compression in one tool."
      },
      {
        heading: "The 4 `tar` Flag Combos You Must Know",
        body: "Decode every flag letter in `tar`: **`c`** create, **`x`** extract, **`t`** list contents, **`z`** filter through `gzip` (`.tar.gz`), **`j`** filter through `bzip2` (`.tar.bz2`), **`v`** verbose, **`f <file>`** archive filename (ALWAYS put `f` right before the filename!).",
        table: {
          headers: ["Command", "Action"],
          rows: [
            ["`tar -czvf backup.tar.gz dir/`", "Create (`c`) gzip-compressed (`z`) verbose (`v`) archive file (`f`)"],
            ["`tar -xzvf backup.tar.gz`", "Extract (`x`) gzip-compressed archive into current directory"],
            ["`tar -tf backup.tar.gz`", "List (`t`) filenames inside archive without extracting"],
            ["`tar -xzvf backup.tar.gz -C /tmp`", "Extract directly into `/tmp` (`-C`)"]
          ]
        }
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Packing and Inspecting a C Project",
      code: "$ tar -czvf project.tar.gz src/ Makefile\n$ tar -tf project.tar.gz\n$ tar -xzvf project.tar.gz -C /tmp/test_build",
      steps: [
        "`tar -czvf project.tar.gz src/ Makefile` packs `src/` and `Makefile` into a gzipped tarball.",
        "`tar -tf` inspects the archive safely before unpacking.",
        "`-C /tmp/test_build` unpacks into a clean test folder."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: Position of `-f` in `tar`",
        body: "Never put another option *after* `-f` before the filename! `tar -czfv out.tar.gz dir/` fails because `tar` tries to create an archive literally named **`v`**! Always keep `f` last: `tar -czvf out.tar.gz dir/`."
      }
    ],
    sanityChecks: [
      {
        question: "What is the difference between `tar -tf archive.tar.gz` and `tar -xzvf archive.tar.gz`?",
        answer: "`-tf` only **lists** the contents of the archive; `-xzvf` **extracts** the gzipped files onto disk."
      }
    ],
    goDeeper: [
      {
        label: "Linux man-pages: tar(1) & gzip(1)",
        url: "https://man7.org/linux/man-pages/man1/tar.1.html",
        note: "Complete `tar` flags (`-c`, `-x`, `-t`, `-z`, `-j`, `-C`)"
      }
    ]
  },
  {
    id: "M12-L3",
    moduleId: 12,
    lessonNumber: 3,
    title: "Linux Package Management (apt / dpkg) & vim / tmux",
    readMinutes: 5,
    lectureRefs: "Bonus Module (FMI TTCS Labs)",
    intuition: "Installing software on Linux isn't downloading random `.exe` installers from websites—Linux uses an app-store-like **package manager** (`apt` on Debian/Ubuntu) layered over a low-level package installer (`dpkg`). Meanwhile, working over SSH without a GUI requires knowing terminal essentials like **`vim`** (text editing) and **`tmux`** (keeping terminal sessions alive!).",
    sections: [
      {
        heading: "Package Management: `apt` vs. `dpkg`",
        body: "- **`dpkg`** (low-level): installs local `.deb` files (`sudo dpkg -i pkg.deb`) and lists installed packages (`dpkg -l`), **but does NOT automatically fetch missing dependencies**.\n- **`apt`** (high-level, resolves dependencies automatically from `/etc/apt/sources.list`):\n  - **`sudo apt update`:** Refreshes the *local index* of available package versions (does NOT upgrade installed apps!).\n  - **`sudo apt upgrade`:** Actually downloads and installs newer versions of installed packages.\n  - **`sudo apt install gcc gdb make`:** Installs packages + dependencies; `apt remove` / `apt search`."
      },
      {
        heading: "Terminal Survival: `vim` Modes & `tmux`",
        body: "- **`vim`:** Modal editor! Starts in **Normal mode** (navigation/commands: `dd` delete line, `yy` yank, `p` paste, `/word` search). Press **`i`** (or `a`) for **Insert mode**; press **`Esc`** to return to Normal mode; type **`:w`** (save), **`:q`** (quit), **`:wq`** (save+quit), **`:q!`** (quit discarding changes).\n- **`tmux`:** Terminal multiplexer allowing split panes and **persistent sessions** that keep running even if your SSH connection drops (`tmux attach`)."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Updating & Installing Build Tools on Ubuntu",
      code: "$ sudo apt update\n$ sudo apt install build-essential gdb\n$ dpkg -l | grep gcc",
      steps: [
        "`apt update` fetches fresh package lists so `apt` knows the latest versions.",
        "`apt install build-essential gdb` automatically resolves and installs `gcc`, `make`, `libc6-dev`, and `gdb`.",
        "`dpkg -l | grep gcc` verifies installed `.deb` packages."
      ]
    },
    callouts: [
      {
        kind: "trap",
        title: "Watch Out — Exam Trap: `apt update` vs. `apt upgrade`",
        body: "`sudo apt update` ONLY refreshes the catalog list—it installs **zero** updates! You must run `sudo apt upgrade` afterward to actually upgrade packages."
      }
    ],
    sanityChecks: [
      {
        question: "In `vim`, if you are currently typing text in Insert mode, what keystrokes save and exit without losing changes?",
        answer: "Press **`Esc`** (to enter Normal mode), then type **`:wq`** and press Enter."
      }
    ],
    goDeeper: [
      {
        label: "MIT Missing Semester — Editors (Vim) & tmux",
        url: "https://missing.csail.mit.edu/",
        note: "Interactive overview of Vim modal editing and tmux sessions"
      }
    ]
  },
  {
    id: "M12-L4",
    moduleId: 12,
    lessonNumber: 4,
    title: "Technical Document Preparation with LaTeX",
    readMinutes: 6,
    lectureRefs: "Bonus Module (FMI TTCS Labs; see `fisier.tex` in Lecture 6 S11)",
    intuition: "Notice `fisier.tex` on Lecture 6 Slide 11—and notice the clean mathematical typography of all your lecture slides! Those were written in **LaTeX**, a markup language where you write plain text + structure commands (`\\section`, `\\frac{a}{b}`) and compile a publication-grade PDF (via `pdflatex`), letting you version-control documents cleanly in Git!",
    sections: [
      {
        heading: "Skeleton of Every LaTeX Document",
        body: "Every `.tex` file splits into two halves:\n\n1. **Preamble** (before `\\begin{document}`): chooses class (`\\documentclass{article}` or `beamer` for slides!), loads packages (`\\usepackage{amsmath, graphicx}`), and sets `\\title` / `\\author`.\n2. **Document body** (between `\\begin{document}` and `\\end{document}`): sections (`\\section{...}`, `\\subsection{...}`), lists (`itemize`, `enumerate`), figures, tables, and math."
      },
      {
        heading: "Math Mode, Figures & Bibliographies",
        body: "- **Inline math:** `$E = mc^2$` or `\\(x_1 + x_2\\)`.\n- **Display (centered) math:** `\\[ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} \\]` or `\\begin{equation} ... \\end{equation}`.\n- **Cross-references & citations:** `\\label{fig:mem}` + `\\ref{fig:mem}`, and BibTeX/BibLaTeX `\\cite{ostep}`."
      }
    ],
    walkthrough: {
      title: "Concrete Walkthrough: Minimal Compilable `report.tex`",
      code: "\\documentclass[11pt]{article}\n\\usepackage{amsmath}\n\\title{TTCS Lab Report}\n\\author{Student}\n\\begin{document}\n\\maketitle\n\\section{Bitwise Formula}\nFor a file, mode is $0666 \\& (\\neg \\text{umask})$.\n\\end{document}\n\n$ pdflatex report.tex   # compiles report.tex -> report.pdf",
      steps: [
        "`\\documentclass{article}` sets document layout; `\\usepackage{amsmath}` enables advanced math formatting.",
        "`\\begin{document}` ... `\\end{document}` wraps visible content (`\\maketitle` prints title/author).",
        "`pdflatex report.tex` compiles the source text into `report.pdf` (often run twice when resolving `\\ref` or table of contents)."
      ]
    },
    callouts: [
      {
        kind: "docs",
        title: "Extra Context from Docs (Learn LaTeX / Overleaf Guides)",
        body: "Special characters like `%` (comment in LaTeX!), `$`, `&`, `#`, `_` must be escaped with `\\` (`\\%`, `\\&`, `\\$`) when typed as literal text outside math mode."
      }
    ],
    sanityChecks: [
      {
        question: "What happens in LaTeX if you write `The exam weight is 50% and score is $10` without escaping `%` and `$`?",
        answer: "LaTeX treats `% and score is $10` as a **comment** and ignores the rest of that line! Literal percent must be written `\\%`."
      }
    ],
    goDeeper: [
      {
        label: "Overleaf — Learn LaTeX in 30 Minutes",
        url: "https://www.overleaf.com/learn/latex/Learn_LaTeX_in_30_minutes",
        note: "Beginner-friendly tutorial covering preamble, math, figures, and BibTeX"
      }
    ]
  }
];
