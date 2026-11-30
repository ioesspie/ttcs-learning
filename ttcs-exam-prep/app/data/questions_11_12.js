window.TTCS_QUESTIONS_11_12 = [
  // ======================== MODULE 11 (BONUS: GIT — 12 questions: 4F, 4I, 4A) ========================
  {
    id: "M11-F-01",
    moduleId: 11,
    difficulty: "fundamental",
    type: "mcq",
    concept: "Git 3 local areas",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 1)",
    prompt: "Which command moves file modifications from your **Working Directory** into Git's **Staging Area (Index)**?",
    options: [
      "`git commit`",
      "`git add`",
      "`git push`",
      "`git status`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`git commit` saves what is *already* in the Staging Area into the repository.",
      "2": "`git push` uploads committed snapshots to a remote server.",
      "3": "`git status` only inspects state without staging files."
    },
    explanation: "`git add <file>` stages changes from the Working Directory into the Staging Area (Index) so the next `git commit` includes them.",
    revisionTip: "Review Module 11 Lesson 1 (Git's 3 Areas)."
  },
  {
    id: "M11-F-02",
    moduleId: 11,
    difficulty: "fundamental",
    type: "tf",
    concept: "Distributed VCS offline commits",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 1)",
    prompt: "True or False: Because Git is a **distributed** version control system, each cloned repository contains a full local history in `.git/`, allowing you to commit and view logs offline.",
    correctBool: true,
    explanation: "True. Unlike centralized VCSs, every Git clone is a complete repository with full commit history stored locally in `.git/`.",
    revisionTip: "Review Module 11 Lesson 1 (Distributed VCS)."
  },
  {
    id: "M11-F-03",
    moduleId: 11,
    difficulty: "fundamental",
    type: "short",
    concept: "Creating and switching branches",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 3)",
    prompt: "Write the single Git command (either modern `switch` or classic `checkout`) to **create** a new branch named `feature-x` AND immediately switch `HEAD` onto it.",
    acceptedAnswers: ["git switch -c feature-x", "git checkout -b feature-x"],
    inputPlaceholder: "git ...",
    modelAnswer: "git switch -c feature-x (or git checkout -b feature-x)",
    explanation: "`git switch -c <name>` (or legacy `git checkout -b <name>`) creates the branch pointer at the current commit and moves `HEAD` to it in one step.",
    revisionTip: "Review Module 11 Lesson 3 (Branching)."
  },
  {
    id: "M11-F-04",
    moduleId: 11,
    difficulty: "fundamental",
    type: "mcq",
    concept: ".gitignore purpose",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 2)",
    prompt: "What is the purpose of a `.gitignore` file in a Git repository?",
    options: [
      "To delete files from disk after `git commit`",
      "To tell Git which untracked build artifacts/temporary files (e.g., `*.o`, `a.out`) to ignore so they aren't accidentally staged",
      "To encrypt private keys before `git push`",
      "To disable merge conflict checking"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`.gitignore` never deletes files from your disk.",
      "2": "`.gitignore` does not perform encryption.",
      "3": "Tracked files still participate normally in merges."
    },
    explanation: "`.gitignore` lists glob patterns for untracked files (`*.o`, `a.out`, `build/`) that Git should skip in `git status` and `git add`.",
    revisionTip: "Review Module 11 Lesson 2 (.gitignore)."
  },
  {
    id: "M11-I-01",
    moduleId: 11,
    difficulty: "intermediate",
    type: "mcq",
    concept: "git fetch vs git pull",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 2.5)",
    prompt: "How does `git fetch origin` differ from `git pull origin main`?",
    options: [
      "`git fetch` deletes local commits; `git pull` uploads them.",
      "`git fetch` downloads remote commits into remote-tracking refs (`origin/main`) WITHOUT modifying your local branch or Working Directory, whereas `git pull` fetches AND immediately merges into your current branch.",
      "`git pull` only checks status; `git fetch` merges.",
      "They are exact aliases."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Uploading commits is `git push`; `fetch` never deletes local commits.",
      "2": "Reversed: `fetch` downloads without merging, while `pull` = `fetch` + `merge`.",
      "3": "Only `pull` performs an automatic merge/rebase step."
    },
    explanation: "`git fetch` is completely safe to run anytime because it only updates `origin/*` tracking refs. `git pull` runs `git fetch` followed by `git merge` into your checked-out branch.",
    revisionTip: "Review Module 11 Lesson 4 (Remotes)."
  },
  {
    id: "M11-I-02",
    moduleId: 11,
    difficulty: "intermediate",
    type: "short",
    concept: "git diff vs git diff --staged",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 2.2)",
    prompt: "After running `git add main.c`, running plain `git diff` outputs nothing. Which flag must you add to `git diff` to see the staged changes waiting for the next commit?",
    acceptedAnswers: ["--staged", "--cached", "git diff --staged", "git diff --cached"],
    inputPlaceholder: "--...",
    modelAnswer: "--staged (or --cached)",
    explanation: "Plain `git diff` compares Working Directory vs. Staging Area. `git diff --staged` (synonym `--cached`) compares Staging Area vs. `HEAD` (the last commit).",
    revisionTip: "Review Module 11 Lesson 2 (git diff)."
  },
  {
    id: "M11-I-03",
    moduleId: 11,
    difficulty: "intermediate",
    type: "tf",
    concept: "Staging snapshot timing",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 2.2)",
    prompt: "True or False: If you edit `app.c`, run `git add app.c`, and then make additional edits to `app.c` WITHOUT running `git add` again, `git commit` records the latest version currently on disk.",
    correctBool: false,
    explanation: "False. `git commit` snapshots ONLY what was placed in the Staging Area during the earlier `git add app.c`—not subsequent unsaved/unstaged Working Directory edits.",
    revisionTip: "Review Module 11 Lesson 1 (Staging Area)."
  },
  {
    id: "M11-I-04",
    moduleId: 11,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Fast-forward vs 3-way merge",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 3.2)",
    prompt: "When does `git merge feature` perform a **fast-forward** instead of creating a new 3-way merge commit?",
    options: [
      "Whenever `feature` has merge conflicts.",
      "When the target branch (`main`) has had NO new commits since `feature` branched off, so Git simply moves `main`'s pointer forward to `feature`'s tip.",
      "Only when `--no-ff` is passed.",
      "When pushing to a remote fork."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Conflicts only occur when two branches diverged and edited overlapping lines (3-way merge).",
      "2": "`--no-ff` explicitly *forces* a merge commit instead of fast-forwarding.",
      "3": "Fast-forward is a linear branch-pointer condition."
    },
    explanation: "If `main` is a direct ancestor of `feature` (no divergent commits on `main`), merging `feature` into `main` simply slides `main` forward (fast-forward).",
    revisionTip: "Review Module 11 Lesson 3 (Merging)."
  },
  {
    id: "M11-A-01",
    moduleId: 11,
    difficulty: "advanced",
    type: "mcq",
    concept: "Resolving merge conflict markers",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 3.2)",
    prompt: "During `git merge`, a conflict produces `<<<<<<< HEAD`, `=======`, and `>>>>>>> feat`. What is the correct sequence to finish the merge?",
    options: [
      "Run `git push --force` immediately.",
      "Edit the file to choose the final code and remove ALL conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`), then run `git add <file>` and `git commit`.",
      "Run `git init` to reset the markers.",
      "Add the file to `.gitignore` and run `git fetch`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Force-pushing does not resolve local conflict markers and is dangerous.",
      "2": "`git init` does not resolve conflicts.",
      "3": "`.gitignore` does not apply to tracked conflicted files."
    },
    explanation: "To resolve a conflict: edit the file cleanly (deleting all 3 marker lines), stage the resolved file (`git add <file>`), and complete the merge commit (`git commit`).",
    revisionTip: "Review Module 11 Lesson 3 (Conflict Resolution)."
  },
  {
    id: "M11-A-02",
    moduleId: 11,
    difficulty: "advanced",
    type: "short",
    concept: "Untracking committed file added to .gitignore",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 2.2)",
    prompt: "You accidentally committed `config.log` earlier, then added `config.log` to `.gitignore`, yet Git still tracks changes to it. Which command removes `config.log` from Git's index WITHOUT deleting it from your Working Directory?",
    acceptedAnswers: ["git rm --cached config.log"],
    inputPlaceholder: "git ...",
    modelAnswer: "git rm --cached config.log",
    explanation: "`git rm --cached config.log` removes the file from Git's Staging Area/tracking index while preserving the physical file in your Working Directory.",
    revisionTip: "Review Module 11 Lesson 2 (.gitignore Trap)."
  },
  {
    id: "M11-A-03",
    moduleId: 11,
    difficulty: "advanced",
    type: "mcq",
    concept: "Detached HEAD state",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 3)",
    prompt: "What does a **detached `HEAD`** mean in Git?",
    options: [
      "The `.git/` directory has been deleted.",
      "`HEAD` points directly to a specific commit hash rather than to a branch name—so new commits won't belong to any branch unless you create one (`git switch -c <name>`).",
      "The remote `origin` server is offline.",
      "Two branches have identical commit histories."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "If `.git/` is missing, Git reports 'not a git repository'.",
      "2": "`HEAD` is purely local; remote availability doesn't detach `HEAD`.",
      "3": "Identical branches still attach `HEAD` to the checked-out branch name."
    },
    explanation: "Normally `HEAD` points symbolically to a branch (e.g., `main`). Checking out a raw commit hash detaches `HEAD` directly onto that commit.",
    revisionTip: "Review Module 11 Lesson 3 (Detached HEAD)."
  },
  {
    id: "M11-A-04",
    moduleId: 11,
    difficulty: "advanced",
    type: "tf",
    concept: "Non-fast-forward push rejection",
    lectureRef: "Bonus Module 11 (Pro Git Ch. 2.5)",
    prompt: "True or False: If `origin/main` contains a teammate's new commit that you don't have locally, running `git push origin main` succeeds by automatically merging on the server.",
    correctBool: false,
    explanation: "False. Remote servers reject non-fast-forward pushes so you don't overwrite someone else's commits; you must `git pull` (fetch + merge) locally first, then push.",
    revisionTip: "Review Module 11 Lesson 4 (Push Rejection)."
  },

  // ======================== MODULE 12 (BONUS: SSH, ARCHIVES, PACKAGES, LATEX — 12 questions: 4F, 4I, 4A) ========================
  {
    id: "M12-F-01",
    moduleId: 12,
    difficulty: "fundamental",
    type: "short",
    concept: "SSH default port and authorized_keys",
    lectureRef: "Bonus Module 12 (ssh(1))",
    prompt: "What is the default TCP port for SSH, and in which file on the remote server (`~/.ssh/...`) do you append your `.pub` key for passwordless login?",
    acceptedAnswers: [
      "22, ~/.ssh/authorized_keys",
      "22, authorized_keys",
      "22 ~/.ssh/authorized_keys"
    ],
    inputPlaceholder: "port, file path",
    modelAnswer: "22, ~/.ssh/authorized_keys",
    explanation: "SSH (`sshd`, cf. `ssh.service` in Lecture 7) listens on TCP port **22**, and checks trusted public keys listed in **`~/.ssh/authorized_keys`**.",
    revisionTip: "Review Module 12 Lesson 1 (SSH Keys)."
  },
  {
    id: "M12-F-02",
    moduleId: 12,
    difficulty: "fundamental",
    type: "mcq",
    concept: "tar archive vs gzip compression",
    lectureRef: "Bonus Module 12 (tar(1))",
    prompt: "Which `tar` command creates a **gzip-compressed** archive `lab.tar.gz` containing `src/`?",
    options: [
      "`tar -xzvf lab.tar.gz src/`",
      "`tar -czvf lab.tar.gz src/`",
      "`tar -tf lab.tar.gz src/`",
      "`tar -czfv lab.tar.gz src/`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`-x` extracts an archive rather than creating (`-c`) one.",
      "2": "`-t` lists archive contents without creating or extracting.",
      "3": "Putting `v` after `f` causes `tar` to treat `v` as the output filename!"
    },
    explanation: "`-c` create, `-z` gzip compress, `-v` verbose, `-f` archive filename (always immediately preceding `lab.tar.gz`).",
    revisionTip: "Review Module 12 Lesson 2 (tar Flags)."
  },
  {
    id: "M12-F-03",
    moduleId: 12,
    difficulty: "fundamental",
    type: "tf",
    concept: "apt update vs apt upgrade",
    lectureRef: "Bonus Module 12 (apt(8))",
    prompt: "True or False: Running `sudo apt update` automatically downloads and installs the newest versions of all software packages on your system.",
    correctBool: false,
    explanation: "False. `apt update` only refreshes the local package index from configured repositories; `sudo apt upgrade` actually installs newer versions.",
    revisionTip: "Review Module 12 Lesson 3 (apt vs dpkg)."
  },
  {
    id: "M12-F-04",
    moduleId: 12,
    difficulty: "fundamental",
    type: "mcq",
    concept: "vim save and quit",
    lectureRef: "Bonus Module 12 (Vim)",
    prompt: "In `vim`, if you are in Insert mode and want to discard all edits and exit immediately without saving, what should you press/type?",
    options: [
      "`Ctrl-C` then `exit`",
      "`Esc` then `:q!` and Enter",
      "`Esc` then `:wq` and Enter",
      "`:x` directly in Insert mode"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`Ctrl-C` does not exit `vim`.",
      "2": "`:wq` writes (saves) changes before quitting.",
      "3": "Typing `:x` while in Insert mode literally types `:x` into the text file."
    },
    explanation: "Press `Esc` to return to Normal mode, then `:q!` (quit force, discarding changes) + Enter.",
    revisionTip: "Review Module 12 Lesson 3 (Vim Modes)."
  },
  {
    id: "M12-I-01",
    moduleId: 12,
    difficulty: "intermediate",
    type: "mcq",
    concept: "Private vs public SSH keys",
    lectureRef: "Bonus Module 12 (ssh-keygen(1))",
    prompt: "After running `ssh-keygen`, you get `id_ed25519` and `id_ed25519.pub`. Which statement is correct?",
    options: [
      "Copy `id_ed25519` onto every server and keep `id_ed25519.pub` secret.",
      "Keep `id_ed25519` (private key, mode `0600`) strictly on your client machine, and copy ONLY `id_ed25519.pub` (public key) to servers/GitHub.",
      "Both files contain the unencrypted root password.",
      "`id_ed25519.pub` expires after 24 hours."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Never expose your private key `id_ed25519`!",
      "2": "SSH keys use asymmetric cryptography, not `/etc/shadow` passwords.",
      "3": "SSH key pairs do not automatically expire after 24 hours."
    },
    explanation: "Asymmetric SSH auth keeps the private key (`id_ed25519`) secret on your machine and distributes only the public `.pub` key into remote `authorized_keys`.",
    revisionTip: "Review Module 12 Lesson 1 (SSH Key Pairs)."
  },
  {
    id: "M12-I-02",
    moduleId: 12,
    difficulty: "intermediate",
    type: "short",
    concept: "tar list and extract to directory",
    lectureRef: "Bonus Module 12 (tar(1))",
    prompt: "Write the `tar` command to **extract** `backup.tar.gz` directly into `/tmp/restore` using the target-directory flag (`-C`).",
    acceptedAnswers: ["tar -xzvf backup.tar.gz -C /tmp/restore", "tar -xzf backup.tar.gz -C /tmp/restore"],
    inputPlaceholder: "tar ...",
    modelAnswer: "tar -xzvf backup.tar.gz -C /tmp/restore",
    explanation: "`-x` extract, `-z` gzip, `-v` verbose (optional), `-f backup.tar.gz`, and `-C /tmp/restore` changes to the destination directory before extracting.",
    revisionTip: "Review Module 12 Lesson 2 (tar Extract)."
  },
  {
    id: "M12-I-03",
    moduleId: 12,
    difficulty: "intermediate",
    type: "tf",
    concept: "dpkg vs apt dependency resolution",
    lectureRef: "Bonus Module 12 (dpkg(1) / apt(8))",
    prompt: "True or False: Unlike `apt install`, running `dpkg -i package.deb` does NOT automatically download missing dependency packages from remote repositories.",
    correctBool: true,
    explanation: "True. `dpkg` is the low-level package tool operating on local `.deb` files; `apt` sits on top to resolve and fetch dependencies automatically.",
    revisionTip: "Review Module 12 Lesson 3 (dpkg vs apt)."
  },
  {
    id: "M12-I-04",
    moduleId: 12,
    difficulty: "intermediate",
    type: "mcq",
    concept: "LaTeX document structure & preamble",
    lectureRef: "Bonus Module 12 (LaTeX)",
    prompt: "Where do `\\documentclass{article}` and `\\usepackage{amsmath}` go in a LaTeX `.tex` file, and which CLI tool compiles `report.tex` directly into `report.pdf`?",
    options: [
      "Inside `\\begin{document}...\\end{document}`; compiled with `gcc`.",
      "In the **preamble** (before `\\begin{document}`); compiled with `pdflatex report.tex`.",
      "Inside `Makefile` only; compiled with `make -f report.tex`.",
      "In `.gitignore`; compiled with `awk`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`\\documentclass` and `\\usepackage` must appear in the preamble *before* `\\begin{document}`, and `gcc` compiles C, not LaTeX.",
      "2": "`make` can invoke `pdflatex`, but `pdflatex` is the LaTeX compiler.",
      "3": "`.gitignore` and `awk` do not compile LaTeX."
    },
    explanation: "LaTeX places document class and package imports in the preamble before `\\begin{document}`, and `pdflatex report.tex` produces `report.pdf`.",
    revisionTip: "Review Module 12 Lesson 4 (LaTeX Structure)."
  },
  {
    id: "M12-A-01",
    moduleId: 12,
    difficulty: "advanced",
    type: "mcq",
    concept: "scp vs sftp & tar+gzip separation",
    lectureRef: "Bonus Module 12 (scp(1), tar(1), gzip(1))",
    prompt: "Why does `gzip myfolder/` fail unless combined with `tar`, and how do you securely copy `src/` recursively to a remote machine?",
    options: [
      "`gzip` only compresses single data streams/files (so `tar` bundles directories first); use `scp -r src/ user@host:/dest/`.",
      "`gzip` only compresses `.tex` files; use `telnet` to copy folders.",
      "`tar` compresses files better than `gzip`; use `cp -r` across the Internet.",
      "`scp` cannot copy directories."
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`gzip` works on any byte stream/file, and `telnet` is an unencrypted terminal protocol, not recursive file copy.",
      "2": "Plain `tar` bundles without compressing; `cp -r` works only on local/mounted paths.",
      "3": "`scp -r` copies directories recursively over SSH."
    },
    explanation: "Unix separates bundling (`tar`) from stream compression (`gzip`), and `scp -r` copies directories securely over SSH.",
    revisionTip: "Review Module 12 Lessons 1 & 2."
  },
  {
    id: "M12-A-02",
    moduleId: 12,
    difficulty: "advanced",
    type: "short",
    concept: "LaTeX special character escaping",
    lectureRef: "Bonus Module 12 (LaTeX)",
    prompt: "In LaTeX prose, why does typing `50%` truncate the rest of the line, and how do you write a literal percent sign?",
    acceptedAnswers: ["% starts a comment; write \\%", "\\%", "% is a comment, use \\%"],
    inputPlaceholder: "Why + escaped syntax",
    modelAnswer: "`%` starts a LaTeX comment (ignoring the rest of the line); escape it as `\\%`.",
    explanation: "In LaTeX, `%` begins a comment through the end of the line. Literal `%`, `&`, `$`, `#`, `_` must be backslashed (`\\%`).",
    revisionTip: "Review Module 12 Lesson 4 (LaTeX Special Chars)."
  },
  {
    id: "M12-A-03",
    moduleId: 12,
    difficulty: "advanced",
    type: "mcq",
    concept: "tmux persistent remote sessions",
    lectureRef: "Bonus Module 12 (tmux(1))",
    prompt: "You start a long build over `ssh` inside a `tmux` session, and your Wi-Fi disconnects. What happens to the build and how do you resume watching it?",
    options: [
      "The build receives `SIGHUP` and dies immediately.",
      "The `tmux` server keeps running in the background on the remote machine; after reconnecting via `ssh`, run `tmux attach` to reattach to the exact terminal session.",
      "`tmux` automatically emails output via `anacron`.",
      "You must reboot with `telinit 6`."
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Without `tmux` (or `nohup`/daemonization), a dropped SSH shell kills foreground jobs; `tmux` protects them.",
      "2": "`anacron` is for periodic day-level jobs, not SSH multiplexers.",
      "3": "Rebooting kills the running process!"
    },
    explanation: "`tmux` runs a persistent server holding virtual terminals/panes; `tmux attach` restores your exact session after an SSH drop.",
    revisionTip: "Review Module 12 Lesson 3 (tmux)."
  },
  {
    id: "M12-A-04",
    moduleId: 12,
    difficulty: "advanced",
    type: "tf",
    concept: "tar flag order -czfv bug",
    lectureRef: "Bonus Module 12 (tar(1))",
    prompt: "True or False: Running `tar -czfv backup.tar.gz src/` creates `backup.tar.gz` cleanly just like `tar -czvf backup.tar.gz src/`.",
    correctBool: false,
    explanation: "False. The argument immediately following `f` is treated as the archive filename—so `-czfv backup.tar.gz src/` tries to create an archive named `v` and pack `backup.tar.gz` inside it!",
    revisionTip: "Review Module 12 Lesson 2 (tar Flag Trap)."
  }
];
