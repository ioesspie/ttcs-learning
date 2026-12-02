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
      "`git add`",
      "`git commit`",
      "`git push`",
      "`git status`"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "`git commit` records what is already in the Staging Area into the repository.",
      "2": "`git push` uploads committed snapshots to a remote repository.",
      "3": "`git status` inspects repository state without staging files."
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
      "To remove compiled object files from disk after `git commit`",
      "To encrypt SSH keys and credentials before running `git push`",
      "To specify untracked file patterns that Git skips staging",
      "To suppress merge conflict markers on tracked branch files"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`.gitignore` never deletes files from your disk.",
      "1": "`.gitignore` does not encrypt files or credentials.",
      "3": "Tracked files still participate normally in merges and conflict detection."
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
      "`git fetch` removes local commits, while `git pull` uploads new commits to `origin`",
      "`git pull` only checks remote branch status, while `git fetch` merges changes",
      "`git fetch` and `git pull` are exact aliases that both update the working tree",
      "`git fetch` updates `origin/*` refs only; `git pull` fetches and merges"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "Uploading commits is `git push`; `git fetch` never deletes local commits.",
      "1": "It is the reverse: `git fetch` downloads without merging, whereas `git pull` runs `fetch` plus `merge`.",
      "2": "Only `git pull` performs an automatic merge or rebase into your checked-out branch."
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
      "When `main` has no new commits since branching, so `main` moves forward",
      "Whenever `feature` has overlapping line edits that cause merge conflicts",
      "Only when `--no-ff` is passed to force a linear branch history update",
      "Whenever `feature` is pushed to an upstream remote repository fork"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Merge conflicts only arise when two branches diverged and edited overlapping lines (requiring a 3-way merge).",
      "2": "`--no-ff` explicitly forces Git to create a merge commit instead of fast-forwarding.",
      "3": "Fast-forward depends on local branch ancestry, not whether you are pushing to a remote fork."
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
      "Run `git push --force` to overwrite the remote branch history immediately",
      "Edit the file to remove markers, run `git add <file>`, then `git commit`",
      "Run `git init` in the repository root to reset the conflict markers",
      "Add the conflicted file path to `.gitignore` and run `git fetch`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Force-pushing does not resolve local conflict markers and can overwrite remote history.",
      "2": "`git init` reinitializes metadata and does not resolve merge conflicts.",
      "3": "`.gitignore` has no effect on already tracked conflicted files."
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
      "The `.git/` metadata directory was deleted from the working tree",
      "The remote `origin` server is unreachable over the network",
      "`HEAD` points directly to a commit hash instead of a branch name",
      "Two local branches currently share identical commit histories"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "If `.git/` is missing, Git reports 'not a git repository' rather than detached `HEAD`.",
      "1": "`HEAD` is purely local; remote server availability does not detach `HEAD`.",
      "3": "Two branches pointing to the same commit still keep `HEAD` attached to the checked-out branch name."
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
      "`tar -tf lab.tar.gz src/`",
      "`tar -czfv lab.tar.gz src/`",
      "`tar -czvf lab.tar.gz src/`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`-x` extracts an archive rather than creating (`-c`) one.",
      "1": "`-t` lists archive contents without creating or extracting.",
      "2": "Putting `v` after `f` causes `tar` to treat `v` as the output filename."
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
      "`Esc` then `:wq` and Enter",
      "`Esc` then `:q!` and Enter",
      "`:x` directly in Insert mode"
    ],
    correctIndex: 2,
    wrongReasons: {
      "0": "`Ctrl-C` interrupts commands in Normal mode and does not exit `vim`.",
      "1": "`:wq` writes (saves) changes before quitting.",
      "3": "Typing `:x` while in Insert mode inserts `:x` into the buffer."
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
      "Keep `id_ed25519` private on your client; copy `id_ed25519.pub` to servers",
      "Copy `id_ed25519` to remote servers and keep `id_ed25519.pub` secret locally",
      "Both key files store the user's unencrypted `/etc/shadow` login password",
      "The public key `id_ed25519.pub` expires automatically after 24 hours"
    ],
    correctIndex: 0,
    wrongReasons: {
      "1": "Never copy or expose your private key `id_ed25519` to remote servers.",
      "2": "SSH keys use asymmetric cryptography, not `/etc/shadow` passwords.",
      "3": "Generated SSH key pairs do not automatically expire after 24 hours."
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
      "Inside `\\begin{document}...\\end{document}`; compiled with `gcc`",
      "In the preamble before `\\begin{document}`; built with `pdflatex`",
      "Inside a `Makefile` target only; compiled with `make -f report.tex`",
      "Inside `.gitignore` rules; compiled directly into PDF with `awk`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "`\\documentclass` and `\\usepackage` must appear in the preamble before `\\begin{document}`, and `gcc` compiles C, not LaTeX.",
      "2": "`make` can invoke `pdflatex`, but `pdflatex` is the actual LaTeX compiler.",
      "3": "`.gitignore` and `awk` do not compile LaTeX source files."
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
      "`gzip` only compresses `.tex` sources; use `telnet` to copy folders remotely",
      "`tar` achieves higher compression than `gzip`; use `cp -r` across hosts",
      "`gzip` handles directories natively, but `scp` cannot copy directories",
      "`gzip` compresses single files only (`tar` bundles first); use `scp -r`"
    ],
    correctIndex: 3,
    wrongReasons: {
      "0": "`gzip` compresses any byte stream or single file, and `telnet` is an unencrypted terminal protocol rather than recursive file copy.",
      "1": "Plain `tar` bundles files without compressing them, and `cp -r` only works on local or mounted paths.",
      "2": "`gzip` requires an archive stream from `tar` for directories, whereas `scp -r` copies directories recursively over SSH."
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
      "The build process receives `SIGHUP` and terminates immediately",
      "`tmux` persists remotely; reconnect and run `tmux attach`",
      "`tmux` automatically emails build logs to the user via `anacron`",
      "The build pauses until you reboot the server using `telinit 6`"
    ],
    correctIndex: 1,
    wrongReasons: {
      "0": "Without `tmux` (or `nohup`), dropping an SSH shell sends `SIGHUP` to foreground jobs; `tmux` protects them.",
      "2": "`anacron` schedules periodic daily jobs, not SSH terminal multiplexers.",
      "3": "Rebooting with `telinit 6` terminates the running build."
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
