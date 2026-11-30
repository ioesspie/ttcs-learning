(function () {
  "use strict";

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function makeHeader(title, subtitle) {
    return `
      <div class="widget-head">
        <div>
          <div class="widget-title">${esc(title)}</div>
          <div class="widget-sub">${esc(subtitle)}</div>
        </div>
        <span class="badge badge-interactive">Interactive Lab</span>
      </div>
    `;
  }

  // 1. boot-relay-lab (M1-L2)
  function bootRelayLab(container) {
    const stages = [
      {
        name: "1. Power On & BIOS/UEFI",
        where: "Motherboard ROM / Flash",
        ram: "0 MB (Real Mode / UEFI PEI-DXE)",
        job: "Runs POST (Power-On Self-Test) hardware check, locates boot device, and hands off to the first boot sector (MBR / EFI System Partition).",
        cmd: "Firmware reads LBA 0 (MBR 512 B) or \\EFI\\ubuntu\\grubx64.efi"
      },
      {
        name: "2. Bootloader (GRUB2)",
        where: "Disk MBR/ESP + /boot/grub",
        ram: "GRUB Stage 2 loaded into RAM",
        job: "Displays OS menu, parses /boot/grub/grub.cfg, loads the compressed kernel image (vmlinuz) and initial RAM disk (initrd/initramfs) into RAM.",
        cmd: "linux /boot/vmlinuz-... root=UUID=... ro quiet splash\ninitrd /boot/initrd.img-..."
      },
      {
        name: "3. Linux Kernel & initramfs",
        where: "RAM (Decompressed Kernel)",
        ram: "Kernel space + temporary tmpfs root",
        job: "Initializes CPU scheduling, virtual memory, and drivers from initramfs, mounts the real root filesystem (/) in read-write mode, and launches PID 1.",
        cmd: "exec /sbin/init   # usually symlinked to /lib/systemd/systemd"
      },
      {
        name: "4. Init System (PID 1)",
        where: "User Space (PID 1)",
        ram: "systemd / SysVinit / Upstart",
        job: "Mounts filesystems in /etc/fstab, starts background daemons (networking, cron, sshd), and switches to multi-user.target / graphical.target.",
        cmd: "systemctl isolate multi-user.target"
      },
      {
        name: "5. getty & login",
        where: "Virtual Consoles (tty1..tty6)",
        ram: "agetty -> /bin/login",
        job: "getty opens each tty device, displays the login prompt, reads the username, and invokes login(1) to verify your password hash in /etc/shadow.",
        cmd: "login: student  -> checks /etc/passwd & /etc/shadow -> setuid()"
      },
      {
        name: "6. Interactive Shell",
        where: "User Space (UID = student)",
        ram: "/bin/bash (or /bin/zsh)",
        job: "Reads /etc/profile and ~/.bash_profile / ~/.bashrc, prints $PS1 prompt, and runs the Read-Eval-Print loop waiting for commands.",
        cmd: "student@fmi:~$ _   # ready for your commands!"
      }
    ];

    let active = 0;
    function render() {
      const s = stages[active];
      container.innerHTML = `
        ${makeHeader("Boot & Login Relay Explorer", "Click each baton pass from power button to bash prompt.")}
        <div class="widget-controls">
          ${stages.map((st, idx) => `<button type="button" class="btn-chip ${idx === active ? "active" : ""}" data-stage="${idx}">${esc(st.name)}</button>`).join("")}
        </div>
        <div class="widget-grid">
          <div class="widget-card">
            <div class="widget-kv"><strong>Storage / Origin:</strong> <code>${esc(s.where)}</code></div>
            <div class="widget-kv"><strong>Active in RAM:</strong> <code>${esc(s.ram)}</code></div>
            <p class="widget-note">${esc(s.job)}</p>
          </div>
          <div class="widget-card">
            <div class="widget-label">What happens under the hood</div>
            <pre class="widget-pre">${esc(s.cmd)}</pre>
            <div class="widget-controls" style="margin-top:8px;">
              <button type="button" class="btn-mini" data-move="-1" ${active === 0 ? "disabled" : ""}>← Prev Stage</button>
              <button type="button" class="btn-mini" data-move="1" ${active === stages.length - 1 ? "disabled" : ""}>Pass Baton →</button>
            </div>
          </div>
        </div>
      `;
      container.querySelectorAll("[data-stage]").forEach((btn) => {
        btn.addEventListener("click", () => { active = Number(btn.dataset.stage); render(); });
      });
      container.querySelectorAll("[data-move]").forEach((btn) => {
        btn.addEventListener("click", () => { active = Math.max(0, Math.min(stages.length - 1, active + Number(btn.dataset.move))); render(); });
      });
    }
    render();
  }

  // 2. chmod-umask-lab (M2-L3)
  function chmodUmaskLab(container) {
    const macros = [
      { key: "ur", label: "Owner R", macro: "S_IRUSR", bit: 0o400 },
      { key: "uw", label: "Owner W", macro: "S_IWUSR", bit: 0o200 },
      { key: "ux", label: "Owner X", macro: "S_IXUSR", bit: 0o100 },
      { key: "gr", label: "Group R", macro: "S_IRGRP", bit: 0o040 },
      { key: "gw", label: "Group W", macro: "S_IWGRP", bit: 0o020 },
      { key: "gx", label: "Group X", macro: "S_IXGRP", bit: 0o010 },
      { key: "or", label: "Other R", macro: "S_IROTH", bit: 0o004 },
      { key: "ow", label: "Other W", macro: "S_IWOTH", bit: 0o002 },
      { key: "ox", label: "Other X", macro: "S_IXOTH", bit: 0o001 }
    ];
    let mode = 0o755;
    let umask = 0o022;

    function fmtRwx(val) {
      const chars = ["r", "w", "x", "r", "w", "x", "r", "w", "x"];
      return macros.map((m, i) => ((val & m.bit) ? chars[i] : "-")).join("");
    }
    function fmtOct(val) {
      return val.toString(8).padStart(3, "0");
    }

    function render() {
      const activeMacros = macros.filter((m) => (mode & m.bit) !== 0).map((m) => m.macro);
      const fileResult = 0o666 & (~umask & 0o777);
      const dirResult = 0o777 & (~umask & 0o777);
      const naiveSubFile = 0o666 - umask;
      const trapDiffers = naiveSubFile !== fileResult;

      container.innerHTML = `
        ${makeHeader("chmod & Bitwise umask Calculator", "Toggle permission bits and test why umask uses bitwise AND-NOT instead of subtraction.")}
        <div class="widget-grid">
          <div class="widget-card">
            <div class="widget-label">1. Direct chmod Mode Builder</div>
            <div class="perm-matrix">
              ${["Owner (u)", "Group (g)", "Others (o)"].map((grp, gIdx) => `
                <div class="perm-row">
                  <span class="perm-grp">${esc(grp)}</span>
                  ${macros.slice(gIdx * 3, gIdx * 3 + 3).map((m) => `
                    <label class="perm-chk">
                      <input type="checkbox" data-bit="${m.bit}" ${(mode & m.bit) ? "checked" : ""} />
                      <span>${esc(m.label.split(" ")[1])}</span>
                    </label>
                  `).join("")}
                </div>
              `).join("")}
            </div>
            <div class="widget-kv"><strong>Octal:</strong> <code>chmod 0${fmtOct(mode)} file</code> &nbsp; <strong>Symbolic:</strong> <code>-${fmtRwx(mode)}</code></div>
            <div class="widget-kv"><strong>POSIX C Macros:</strong> <code>${activeMacros.length ? activeMacros.join(" | ") : "0"}</code></div>
          </div>
          <div class="widget-card">
            <div class="widget-label">2. umask Bitwise Simulator</div>
            <div class="widget-controls">
              ${[0o022, 0o027, 0o037, 0o077, 0o111].map((u) => `
                <button type="button" class="btn-chip ${umask === u ? "active" : ""}" data-umask="${u}">umask ${fmtOct(u)}</button>
              `).join("")}
            </div>
            <div class="widget-kv"><strong>Binary mask (~umask):</strong> <code>${(~umask & 0o777).toString(2).padStart(9, "0")}</code></div>
            <div class="widget-kv"><strong>New file (0666 &amp; ~${fmtOct(umask)}):</strong> <code>${fmtOct(fileResult)} (-${fmtRwx(fileResult)})</code></div>
            <div class="widget-kv"><strong>New dir &nbsp;(0777 &amp; ~${fmtOct(umask)}):</strong> <code>${fmtOct(dirResult)} (d${fmtRwx(dirResult)})</code></div>
            <p class="widget-note ${trapDiffers ? "warn-note" : ""}">
              ${trapDiffers
                ? `Exam Trap Triggered! Naive subtraction 666 - ${fmtOct(umask)} gives ${fmtOct(Math.max(0, naiveSubFile))}, which is WRONG. Bitwise clearing never borrows across bits and never turns off an x bit that wasn't in 0666.`
                : `Here 0666 & ~${fmtOct(umask)} happens to match arithmetic subtraction, ONLY because every masked bit was already 1 in 0666. Try umask 037 or 111 to see why subtraction fails!`}
            </p>
          </div>
        </div>
      `;
      container.querySelectorAll("input[data-bit]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const bit = Number(cb.dataset.bit);
          mode = cb.checked ? (mode | bit) : (mode & ~bit);
          render();
        });
      });
      container.querySelectorAll("[data-umask]").forEach((btn) => {
        btn.addEventListener("click", () => {
          umask = Number(btn.dataset.umask);
          render();
        });
      });
    }
    render();
  }

  // 3. regex-glob-lab (M3-L3)
  function regexGlobLab(container) {
    const sampleFiles = ["a.txt", "ab.txt", "a1.txt", "ax.c", "note.txt", "123.log", "A.txt", "test_1.sh", "file..txt"];
    const presets = [
      { mode: "glob", pat: "a?.txt", note: "Glob: ? matches exactly ONE character, * matches zero or more." },
      { mode: "glob", pat: "[a-z]*.txt", note: "Glob: starts with lowercase letter, ends with .txt." },
      { mode: "regex", pat: "^a.*\\.txt$", note: "Regex: ^ starts with 'a', .* zero-or-more chars, \\. literal dot." },
      { mode: "regex", pat: "^[0-9]+\\.(log|sh)$", note: "ERE Regex: one or more digits, dot, then log or sh." }
    ];
    let mode = "regex";
    let pat = "^a.*\\.txt$";

    function globToRegex(glob) {
      let out = "^";
      for (let i = 0; i < glob.length; i++) {
        const ch = glob[i];
        if (ch === "*") out += ".*";
        else if (ch === "?") out += ".";
        else if (ch === "[") {
          const end = glob.indexOf("]", i + 1);
          if (end !== -1) {
            let cls = glob.slice(i + 1, end);
            if (cls.startsWith("!")) cls = "^" + cls.slice(1);
            out += "[" + cls + "]";
            i = end;
          } else out += "\\[";
        } else if ("\\.^$+(){}|".includes(ch)) {
          out += "\\" + ch;
        } else {
          out += ch;
        }
      }
      return new RegExp(out + "$");
    }

    function render() {
      let err = "";
      let re = null;
      try {
        re = mode === "glob" ? globToRegex(pat) : new RegExp(pat);
      } catch (e) {
        err = e.message;
      }

      container.innerHTML = `
        ${makeHeader("Glob vs Regex Live Matcher", "Compare how shell pathname globs (*, ?) differ from Regular Expressions (.*, ^, $).")}
        <div class="widget-controls">
          ${presets.map((p, i) => `<button type="button" class="btn-chip" data-preset="${i}">${esc(p.mode.toUpperCase())}: ${esc(p.pat)}</button>`).join("")}
        </div>
        <div class="widget-controls">
          <button type="button" class="btn-mini ${mode === "glob" ? "active" : ""}" data-mode="glob">Shell Glob Mode</button>
          <button type="button" class="btn-mini ${mode === "regex" ? "active" : ""}" data-mode="regex">Regex (ERE) Mode</button>
          <input type="text" id="rg-pat-input" class="widget-input" value="${esc(pat)}" aria-label="Pattern" />
        </div>
        ${err ? `<p class="widget-note warn-note">Invalid pattern: ${esc(err)}</p>` : ""}
        <div class="widget-match-list">
          ${sampleFiles.map((f) => {
            if (!re) return `<span class="match-pill">${esc(f)}</span>`;
            const m = f.match(re);
            if (!m) return `<span class="match-pill miss">${esc(f)}</span>`;
            const idx = m.index || 0;
            const hit = m[0];
            const html = esc(f.slice(0, idx)) + `<mark class="highlight-match">${esc(hit)}</mark>` + esc(f.slice(idx + hit.length));
            return `<span class="match-pill hit">${html}</span>`;
          }).join("")}
        </div>
        <p class="widget-note">Notice: in Glob mode <code>*</code> means "any chars", while in Regex <code>a*</code> means "zero or more of the preceding atom <code>a</code>" — to match any chars in Regex you must write <code>.*</code>!</p>
      `;

      const inp = container.querySelector("#rg-pat-input");
      inp.addEventListener("input", () => {
        pat = inp.value;
        const pos = inp.selectionStart;
        render();
        const nextInp = container.querySelector("#rg-pat-input");
        nextInp.focus();
        nextInp.setSelectionRange(pos, pos);
      });
      container.querySelectorAll("[data-mode]").forEach((b) => {
        b.addEventListener("click", () => { mode = b.dataset.mode; render(); });
      });
      container.querySelectorAll("[data-preset]").forEach((b) => {
        b.addEventListener("click", () => {
          const p = presets[Number(b.dataset.preset)];
          mode = p.mode;
          pat = p.pat;
          render();
        });
      });
    }
    render();
  }

  // 4. c-memory-map (M4-L1)
  function cMemoryMap(container) {
    const lines = [
      { code: 'const char *msg = "TTCS";', region: "rodata", explain: 'String literal "TTCS" lives in Read-Only Data (.text/.rodata); msg pointer itself sits on stack/data.' },
      { code: "int global_init = 42;", region: "data", explain: "Initialized global/static variable goes into the .data segment inside the ELF file." },
      { code: "int global_zero;", region: "bss", explain: "Uninitialized global/static goes into .bss (occupies 0 bytes on disk; kernel zero-fills at load)." },
      { code: "void greet(int n) {", region: "text", explain: "Compiled machine instructions of greet() reside in the executable Read-Only .text segment." },
      { code: "    int local_x = n * 2;", region: "stack", explain: "Function parameters, return address, and local variables are pushed onto the Stack (grows downward)." },
      { code: "    int *p = malloc(64);", region: "heap", explain: "malloc() reserves dynamic memory on the Heap (grows upward); pointer p lives on the Stack." },
      { code: "    free(p);", region: "heap", explain: "Returns the 64-byte Heap block so future malloc calls can reuse it, avoiding a memory leak." },
      { code: "}", region: "stack", explain: "Pops greet()'s stack frame and returns to caller; local_x and p vanish immediately." }
    ];
    const regions = [
      { id: "stack", title: "Stack (High Addresses -> Grows Down)", detail: "Local variables, parameters, saved return addresses (LIFO)." },
      { id: "heap", title: "Heap (Grows Up via brk / mmap)", detail: "Dynamic allocations via malloc / calloc / realloc until free()." },
      { id: "bss", title: "Uninitialized Data (.bss)", detail: "Zero-initialized globals & statics (not stored verbatim in binary)." },
      { id: "data", title: "Initialized Data (.data)", detail: "Globals & statics with explicit non-zero initial values." },
      { id: "rodata", title: "Read-Only Data (.rodata)", detail: 'String literals like "TTCS" and global const tables.' },
      { id: "text", title: "Machine Code (.text, Low Addresses)", detail: "Executable CPU instructions (shared read-only across processes)." }
    ];

    let activeLine = 0;
    function render() {
      const sel = lines[activeLine];
      container.innerHTML = `
        ${makeHeader("C Process Memory Layout Explorer", "Click any C statement on the left to light up its exact virtual memory segment.")}
        <div class="widget-grid">
          <div class="widget-card">
            <div class="widget-label">Click a line of C code</div>
            <div class="code-line-list">
              ${lines.map((ln, idx) => `
                <button type="button" class="code-line-btn ${idx === activeLine ? "active" : ""}" data-line="${idx}">
                  <code>${esc(ln.code)}</code>
                </button>
              `).join("")}
            </div>
            <p class="widget-note"><strong>Why it maps there:</strong> ${esc(sel.explain)}</p>
          </div>
          <div class="widget-card">
            <div class="widget-label">Virtual Memory Map (High -> Low)</div>
            <div class="mem-stack">
              ${regions.map((r) => `
                <div class="mem-box ${r.id === sel.region ? "lit" : ""}">
                  <div class="mem-title">${esc(r.title)}</div>
                  <div class="mem-desc">${esc(r.detail)}</div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
      container.querySelectorAll("[data-line]").forEach((b) => {
        b.addEventListener("click", () => { activeLine = Number(b.dataset.line); render(); });
      });
    }
    render();
  }

  // 5. shell-trace-lab (M5-L1)
  function shellTraceLab(container) {
    let tab = "arith";
    let startVal = 5;
    let quoteInput = "HOME";

    function render() {
      const postOut = startVal;
      const postAfter = startVal + 1;
      const preOut = startVal + 1;
      const preAfter = startVal + 1;

      container.innerHTML = `
        ${makeHeader("Bash Expansion & Arithmetic Stepper", "Compare pre/post increment in $((...)) and single vs double vs backtick quoting.")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${tab === "arith" ? "active" : ""}" data-tab="arith">$((x++)) vs $((++x))</button>
          <button type="button" class="btn-chip ${tab === "quote" ? "active" : ""}" data-tab="quote">'...' vs "..." vs $(...)</button>
        </div>
        ${tab === "arith" ? `
          <div class="widget-card">
            <div class="widget-controls">
              <span>Initial <code>x = ${startVal}</code></span>
              <button type="button" class="btn-mini" data-dx="-1">-1</button>
              <button type="button" class="btn-mini" data-dx="1">+1</button>
            </div>
            <div class="widget-grid">
              <div class="widget-card">
                <div class="widget-label">Post-increment: echo $((x++))</div>
                <pre class="widget-pre">Output printed : ${postOut}
Final x after  : ${postAfter}</pre>
                <p class="widget-note">Evaluates to the OLD value of x first, then adds 1.</p>
              </div>
              <div class="widget-card">
                <div class="widget-label">Pre-increment: echo $((++x))</div>
                <pre class="widget-pre">Output printed : ${preOut}
Final x after  : ${preAfter}</pre>
                <p class="widget-note">Adds 1 first, then evaluates to the NEW value.</p>
              </div>
            </div>
          </div>
        ` : `
          <div class="widget-card">
            <div class="widget-controls">
              ${["HOME", "DATE_CMD", "SPACE_GLOB"].map((q) => `
                <button type="button" class="btn-chip ${quoteInput === q ? "active" : ""}" data-q="${q}">${esc(q)}</button>
              `).join("")}
            </div>
            <pre class="widget-pre">${esc(
              quoteInput === "HOME"
                ? "Single quotes: echo '$HOME'   -> $HOME          (literal, no expansion)\nDouble quotes: echo \"$HOME\"   -> /home/student  (variable expanded)\nUnquoted:      echo $HOME     -> /home/student  (also word-split + globbed!)"
                : quoteInput === "DATE_CMD"
                  ? "Single quotes: echo '$(date)' -> $(date)        (literal text)\nDouble quotes: echo \"$(date)\" -> Mon Dec  7 ... (command substitution runs)\nLegacy style:  echo \"`date`\"  -> Mon Dec  7 ... (backticks; harder to nest)"
                  : "Unquoted:      for f in *.txt -> word splits filenames with spaces!\nDouble quotes: cp \"$file\" dst -> preserves spaces safely; blocks globbing\nSingle quotes: cp '$file' dst -> tries to copy file literally named $file"
            )}</pre>
          </div>
        `}
      `;
      container.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; render(); }));
      container.querySelectorAll("[data-dx]").forEach((b) => b.addEventListener("click", () => { startVal += Number(b.dataset.dx); render(); }));
      container.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => { quoteInput = b.dataset.q; render(); }));
    }
    render();
  }

  // 6. sed-lab (M6-L3)
  function sedLab(container) {
    const sampleLines = [
      "Ana has 2 apples and 2 pears",
      "Dan reads ttcs notes",
      "# comment line to ignore",
      "Bob 100 Smith",
      "Eve 200 Jones"
    ];
    const presets = [
      { label: "First match per line: s/2/9/", cmd: "s/2/9/" },
      { label: "Global flag: s/2/9/g", cmd: "s/2/9/g" },
      { label: "2nd occurrence only: s/2/9/2", cmd: "s/2/9/2" },
      { label: "Delete comments: /^#/d", cmd: "/^#/d" },
      { label: "Address range: 1,2s/a/A/g", cmd: "1,2s/a/A/g" },
      { label: "BRE backreference swap", cmd: "s/\\([A-Za-z]*\\) \\([0-9]*\\) \\([A-Za-z]*\\)/\\3 \\2 \\1/" }
    ];
    let cmd = "s/2/9/g";

    function applySed(expr, lines) {
      const trimmed = expr.trim();
      if (!trimmed) return { out: lines, info: "Empty command (no change)." };

      // Delete command: /pat/d
      const delMatch = trimmed.match(/^\/(.+)\/d$/);
      if (delMatch) {
        const re = new RegExp(delMatch[1]);
        return {
          out: lines.filter((l) => !re.test(l)),
          info: `Deleted lines matching /${delMatch[1]}/`
        };
      }

      // Substitute: optional range (1,2) + s + delim + pat + delim + rep + delim + flags
      const subMatch = trimmed.match(/^(?:(\d+),(\d+))?s(.)/);
      if (!subMatch) {
        return { out: lines, info: "Supported in this sandbox: [n,m]s/pat/rep/[g|N] or /pat/d" };
      }
      const startLine = subMatch[1] ? Number(subMatch[1]) : 1;
      const endLine = subMatch[2] ? Number(subMatch[2]) : lines.length;
      const delim = subMatch[3];
      const body = trimmed.slice(subMatch[0].length);

      const parts = [];
      let cur = "";
      for (let i = 0; i < body.length; i++) {
        if (body[i] === "\\" && i + 1 < body.length && body[i + 1] === delim) {
          cur += delim;
          i++;
        } else if (body[i] === delim && parts.length < 2) {
          parts.push(cur);
          cur = "";
        } else {
          cur += body[i];
        }
      }
      parts.push(cur);
      if (parts.length < 2) return { out: lines, info: "Incomplete s command (expected delimiter)." };

      let pat = parts[0].replace(/\\\(/g, "(").replace(/\\\)/g, ")").replace(/\\\{/g, "{").replace(/\\\}/g, "}");
      const rep = parts[1];
      const flags = parts[2] || "";
      const nth = /^\d+$/.test(flags) ? Number(flags) : 0;
      const global = flags.includes("g");

      const re = new RegExp(pat, global || nth > 0 ? "g" : "");
      const out = lines.map((line, idx) => {
        const ln = idx + 1;
        if (ln < startLine || ln > endLine) return line;
        if (nth > 0) {
          let count = 0;
          return line.replace(re, (...args) => {
            count++;
            if (count !== nth) return args[0];
            return rep.replace(/\\(\d)/g, (_, d) => args[Number(d)] || "").replace(/&/g, args[0]);
          });
        }
        return line.replace(re, (...args) => rep.replace(/\\(\d)/g, (_, d) => args[Number(d)] || "").replace(/&/g, args[0]));
      });
      return { out, info: `Applied s${delim}${parts[0]}${delim}${rep}${delim}${flags} on lines ${startLine}..${endLine}` };
    }

    function render() {
      let result;
      let err = "";
      try {
        result = applySed(cmd, sampleLines);
      } catch (e) {
        err = e.message;
        result = { out: sampleLines, info: "" };
      }

      container.innerHTML = `
        ${makeHeader("sed Stream Editor Sandbox", "Test s///g, nth-match s///2, line ranges, /pat/d, and BRE \\(...\\) backreferences.")}
        <div class="widget-controls">
          ${presets.map((p, i) => `<button type="button" class="btn-chip" data-sed="${i}">${esc(p.label)}</button>`).join("")}
        </div>
        <div class="widget-controls">
          <code>sed -e '</code>
          <input type="text" id="sed-cmd-input" class="widget-input" value="${esc(cmd)}" aria-label="sed expression" />
          <code>' input.txt</code>
        </div>
        ${err ? `<p class="widget-note warn-note">Regex error: ${esc(err)}</p>` : `<p class="widget-note">${esc(result.info)}</p>`}
        <div class="widget-grid">
          <div class="widget-card">
            <div class="widget-label">Original input.txt</div>
            <pre class="widget-pre">${esc(sampleLines.map((l, i) => `${i + 1}: ${l}`).join("\n"))}</pre>
          </div>
          <div class="widget-card">
            <div class="widget-label">sed stdout (original file stays untouched unless -i)</div>
            <pre class="widget-pre">${esc(result.out.map((l, i) => `${i + 1}: ${l}`).join("\n"))}</pre>
          </div>
        </div>
      `;
      const inp = container.querySelector("#sed-cmd-input");
      inp.addEventListener("input", () => {
        cmd = inp.value;
        const pos = inp.selectionStart;
        render();
        const nextInp = container.querySelector("#sed-cmd-input");
        nextInp.focus();
        nextInp.setSelectionRange(pos, pos);
      });
      container.querySelectorAll("[data-sed]").forEach((b) => {
        b.addEventListener("click", () => { cmd = presets[Number(b.dataset.sed)].cmd; render(); });
      });
    }
    render();
  }

  // 7. awk-lab (M6-L4)
  function awkLab(container) {
    const rows = [
      { nr: 1, raw: "Ana 120", f1: "Ana", f2: "120", hit: false },
      { nr: 2, raw: "Dan 450", f1: "Dan", f2: "450", hit: true },
      { nr: 3, raw: "dan 300", f1: "dan", f2: "300", hit: true },
      { nr: 4, raw: "Ion 90",  f1: "Ion", f2: "90",  hit: false }
    ];
    const steps = [
      { phase: "BEGIN", activeNr: 0, total: 0, note: "Runs ONCE before reading account.txt: initializes total = 0 and prints table header.", output: "Checking Dan's balance..." },
      { phase: "Row 1", activeNr: 1, total: 0, note: 'NR=1, $0="Ana 120", $1="Ana". Pattern /[Dd]an/ is FALSE -> skipped.', output: "Checking Dan's balance..." },
      { phase: "Row 2", activeNr: 2, total: 450, note: 'NR=2, $1="Dan", $2=450. Pattern /[Dd]an/ MATCHES! total += 450.', output: "Checking Dan's balance...\nLine 2: Dan -> 450" },
      { phase: "Row 3", activeNr: 3, total: 750, note: 'NR=3, $1="dan", $2=300. Pattern /[Dd]an/ MATCHES lowercase d too! total += 300.', output: "Checking Dan's balance...\nLine 2: Dan -> 450\nLine 3: dan -> 300" },
      { phase: "Row 4", activeNr: 4, total: 750, note: 'NR=4, $1="Ion". Pattern /[Dd]an/ is FALSE -> skipped.', output: "Checking Dan's balance...\nLine 2: Dan -> 450\nLine 3: dan -> 300" },
      { phase: "END",   activeNr: 4, total: 750, note: "Runs ONCE after EOF: prints final accumulated total (750).", output: "Checking Dan's balance...\nLine 2: Dan -> 450\nLine 3: dan -> 300\nTotal = 750" }
    ];

    let step = 0;
    function render() {
      const s = steps[step];
      container.innerHTML = `
        ${makeHeader("AWK BEGIN -> Row Loop -> END Stepper", "Step through awk 'BEGIN{...} /[Dd]an/{total+=$2} END{print total}' account.txt.")}
        <div class="widget-controls">
          ${steps.map((st, idx) => `<button type="button" class="btn-chip ${idx === step ? "active" : ""}" data-astep="${idx}">${esc(st.phase)}</button>`).join("")}
        </div>
        <div class="widget-grid">
          <div class="widget-card">
            <div class="widget-label">Input File (account.txt) &amp; Variables</div>
            <div class="awk-rows">
              ${rows.map((r) => `
                <div class="awk-row ${s.activeNr === r.nr && s.phase.startsWith("Row") ? "lit" : ""}">
                  <code>NR=${r.nr}</code> | <code>$1="${esc(r.f1)}"</code> | <code>$2=${esc(r.f2)}</code> | <code>NF=2</code>
                </div>
              `).join("")}
            </div>
            <div class="widget-kv"><strong>Accumulator:</strong> <code>total = ${s.total}</code></div>
            <p class="widget-note">${esc(s.note)}</p>
          </div>
          <div class="widget-card">
            <div class="widget-label">stdout accumulated so far</div>
            <pre class="widget-pre">${esc(s.output)}</pre>
            <div class="widget-controls" style="margin-top:8px;">
              <button type="button" class="btn-mini" data-amove="-1" ${step === 0 ? "disabled" : ""}>← Step Back</button>
              <button type="button" class="btn-mini" data-amove="1" ${step === steps.length - 1 ? "disabled" : ""}>Next Cycle →</button>
            </div>
          </div>
        </div>
      `;
      container.querySelectorAll("[data-astep]").forEach((b) => b.addEventListener("click", () => { step = Number(b.dataset.astep); render(); }));
      container.querySelectorAll("[data-amove]").forEach((b) => b.addEventListener("click", () => { step = Math.max(0, Math.min(steps.length - 1, step + Number(b.dataset.amove))); render(); }));
    }
    render();
  }

  // 8. cron-lab (M7-L4)
  function cronLab(container) {
    // Simulated 31-day month where Day 1 = Mon (dow=1), Day 6 = Sat (dow=6) ...
    const presets = [
      {
        label: "Exam Trap: 0 4 8-14 * 6",
        expr: "0 4 8-14 * 6",
        domSet: [8, 9, 10, 11, 12, 13, 14],
        dowNum: 6,
        orMode: true,
        msg: "TRAP! When BOTH Day-of-Month (8-14) and Day-of-Week (6=Sat) are restricted, Vixie cron takes their UNION (OR): it runs EVERY day 8..14 PLUS EVERY Saturday!"
      },
      {
        label: "Fix with guard: 0 4 8-14 * * + date +%u",
        expr: '0 4 8-14 * * [ "$(date +\\%u)" = "6" ] && backup.sh',
        domSet: [8, 9, 10, 11, 12, 13, 14],
        dowNum: 6,
        orMode: false,
        msg: "CORRECT! Leave DOW as * so cron only checks 8..14, then let shell test date +%u == 6 (Saturday) to get the true second Saturday (day 13 here)."
      },
      {
        label: "Every weekday 08:30: 30 8 * * 1-5",
        expr: "30 8 * * 1-5",
        domSet: null,
        dowList: [1, 2, 3, 4, 5],
        orMode: true,
        msg: "DOM is *, so only Mon-Fri (1..5) fires at 08:30."
      },
      {
        label: "Every 15 min: */15 * * * *",
        expr: "*/15 * * * *",
        domSet: null,
        dowList: [0, 1, 2, 3, 4, 5, 6],
        orMode: true,
        msg: "Runs at minutes 00, 15, 30, 45 every single day of the month."
      }
    ];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let active = 0;

    function render() {
      const p = presets[active];
      const parts = p.expr.split(/\s+/).slice(0, 5);
      const days = [];
      for (let d = 1; d <= 31; d++) {
        // Suppose day 1 is Monday (dow = 1) => dow = d % 7
        const dow = d % 7;
        let hit = false;
        if (p.orMode) {
          if (p.domSet && p.dowNum !== undefined) {
            hit = p.domSet.includes(d) || dow === p.dowNum;
          } else if (p.dowList) {
            hit = p.dowList.includes(dow);
          }
        } else {
          hit = p.domSet.includes(d) && dow === p.dowNum;
        }
        days.push({ d, dow, hit });
      }

      container.innerHTML = `
        ${makeHeader("Crontab Schedule & DOM-vs-DOW Trap", "Visualize which days actually fire in a 31-day month (assuming the 1st is Monday).")}
        <div class="widget-controls">
          ${presets.map((pr, idx) => `<button type="button" class="btn-chip ${idx === active ? "active" : ""}" data-cron="${idx}">${esc(pr.label)}</button>`).join("")}
        </div>
        <div class="cron-fields">
          <span><strong>min:</strong> <code>${esc(parts[0])}</code></span>
          <span><strong>hour:</strong> <code>${esc(parts[1])}</code></span>
          <span><strong>dom:</strong> <code>${esc(parts[2])}</code></span>
          <span><strong>mon:</strong> <code>${esc(parts[3])}</code></span>
          <span><strong>dow:</strong> <code>${esc(parts[4])}</code></span>
        </div>
        <div class="cal-grid">
          ${days.map((item) => `
            <div class="cal-day ${item.hit ? "hit" : ""}">
              <span class="cal-num">${item.d}</span>
              <span class="cal-dow">${dayNames[item.dow]}</span>
            </div>
          `).join("")}
        </div>
        <p class="widget-note ${active === 0 ? "warn-note" : ""}">${esc(p.msg)}</p>
      `;
      container.querySelectorAll("[data-cron]").forEach((b) => b.addEventListener("click", () => { active = Number(b.dataset.cron); render(); }));
    }
    render();
  }

  // 9. storage-dd-fstab-lab (M8-L3)
  function storageDdFstabLab(container) {
    let bsKey = "1M";
    let count = 100;
    let fstabIdx = 0;
    const bsMap = { "512": 512, "4K": 4096, "1M": 1024 * 1024, "10M": 10 * 1024 * 1024 };
    const fstabFields = [
      { col: "1. Device / UUID", val: "UUID=a1b2-...", why: "Identifies the partition or loop image safely even if /dev/sdX letters shift." },
      { col: "2. Mount Point", val: "/mnt/data", why: "Existing empty directory where the filesystem tree attaches." },
      { col: "3. Filesystem Type", val: "ext4", why: "Filesystem driver (ext4, xfs, vfat, swap, loop)." },
      { col: "4. Mount Options", val: "defaults,nofail", why: "ro/rw, noexec, user, loop (for .img files), nofail (avoid emergency boot drop)." },
      { col: "5. dump (0 or 1)", val: "0", why: "Legacy dump(8) backup flag; almost always 0 today." },
      { col: "6. fsck pass", val: "2", why: "0 = skip fsck; 1 = check first (only for / root); 2 = check after /." }
    ];

    function render() {
      const bytes = bsMap[bsKey] * count;
      const mib = (bytes / (1024 * 1024)).toFixed(2);
      const blocks512 = Math.floor(bytes / 512);
      const selF = fstabFields[fstabIdx];

      container.innerHTML = `
        ${makeHeader("dd Byte Size & /etc/fstab Inspector", "Verify binary dd capacities (bs x count) and click any /etc/fstab column.")}
        <div class="widget-grid">
          <div class="widget-card">
            <div class="widget-label">1. dd Size Calculator</div>
            <div class="widget-controls">
              <span>bs=</span>
              ${Object.keys(bsMap).map((k) => `<button type="button" class="btn-chip ${bsKey === k ? "active" : ""}" data-bs="${k}">${esc(k)}</button>`).join("")}
            </div>
            <div class="widget-controls">
              <span>count=</span>
              ${[1, 10, 100, 1024].map((c) => `<button type="button" class="btn-chip ${count === c ? "active" : ""}" data-cnt="${c}">${c}</button>`).join("")}
            </div>
            <pre class="widget-pre">dd if=/dev/zero of=~/ext4.img bs=${esc(bsKey)} count=${count}</pre>
            <div class="widget-kv"><strong>Total bytes:</strong> <code>${bytes.toLocaleString()} B</code> (<strong>${mib} MiB</strong>)</div>
            <div class="widget-kv"><strong>512-byte sectors:</strong> <code>${blocks512.toLocaleString()}</code></div>
          </div>
          <div class="widget-card">
            <div class="widget-label">2. Clickable /etc/fstab 6-Column Anatomy</div>
            <div class="widget-controls">
              ${fstabFields.map((f, idx) => `<button type="button" class="btn-chip ${idx === fstabIdx ? "active" : ""}" data-fs="${idx}">${esc(f.val)}</button>`).join("")}
            </div>
            <div class="widget-kv"><strong>Field:</strong> ${esc(selF.col)}</div>
            <p class="widget-note">${esc(selF.why)}</p>
          </div>
        </div>
      `;
      container.querySelectorAll("[data-bs]").forEach((b) => b.addEventListener("click", () => { bsKey = b.dataset.bs; render(); }));
      container.querySelectorAll("[data-cnt]").forEach((b) => b.addEventListener("click", () => { count = Number(b.dataset.cnt); render(); }));
      container.querySelectorAll("[data-fs]").forEach((b) => b.addEventListener("click", () => { fstabIdx = Number(b.dataset.fs); render(); }));
    }
    render();
  }

  // 10. makefile-dag-lab (M9-L4)
  function makefileDagLab(container) {
    let tick = 1;
    let times = { "defs.h": 1, "main.c": 1, "io.c": 1, "main.o": 2, "io.o": 2, "app": 3 };
    let lastLog = "Everything is up to date. Edit a source file or header, then click 'Run make'!";
    let rebuiltNodes = [];

    function touch(file) {
      tick++;
      times[file] = tick;
      rebuiltNodes = [file];
      lastLog = `Touched ${file} (timestamp now t=${tick}). Click 'Run make' to watch minimal incremental rebuilds.`;
      render();
    }

    function runClean() {
      tick++;
      times["main.o"] = 0;
      times["io.o"] = 0;
      times["app"] = 0;
      rebuiltNodes = [];
      lastLog = "$ rm -f main.o io.o app   # outputs removed; next 'make' rebuilds all.";
      render();
    }

    function runMake() {
      const cmds = [];
      const rebuilt = [];
      if (times["main.o"] < Math.max(times["main.c"], times["defs.h"])) {
        tick++;
        times["main.o"] = tick;
        rebuilt.push("main.o");
        cmds.push("gcc -Wall -c main.c -o main.o   # $< = main.c, $@ = main.o");
      }
      if (times["io.o"] < Math.max(times["io.c"], times["defs.h"])) {
        tick++;
        times["io.o"] = tick;
        rebuilt.push("io.o");
        cmds.push("gcc -Wall -c io.c -o io.o       # $< = io.c, $@ = io.o");
      }
      if (times["app"] < Math.max(times["main.o"], times["io.o"])) {
        tick++;
        times["app"] = tick;
        rebuilt.push("app");
        cmds.push("gcc main.o io.o -o app          # $^ = main.o io.o, $@ = app");
      }
      rebuiltNodes = rebuilt;
      lastLog = cmds.length ? cmds.join("\n") : "make: 'app' is up to date. (0 commands executed!)";
      render();
    }

    function render() {
      const nodeNames = ["defs.h", "main.c", "io.c", "main.o", "io.o", "app"];
      container.innerHTML = `
        ${makeHeader("Makefile Incremental Dependency DAG", "Touch individual files and run make to watch timestamp-driven minimal recompilation.")}
        <div class="widget-controls">
          <button type="button" class="btn-mini" data-touch="main.c">Edit main.c</button>
          <button type="button" class="btn-mini" data-touch="io.c">Edit io.c</button>
          <button type="button" class="btn-mini" data-touch="defs.h">Edit defs.h (header!)</button>
          <button type="button" class="btn-mini" data-clean="1">make clean</button>
          <button type="button" class="btn-chip active" data-make="1">Run make ▶</button>
        </div>
        <div class="dag-grid">
          ${nodeNames.map((n) => `
            <div class="dag-node ${rebuiltNodes.includes(n) ? "rebuilt" : ""}">
              <strong>${esc(n)}</strong>
              <span>${times[n] === 0 ? "missing" : "t=" + times[n]}</span>
            </div>
          `).join("")}
        </div>
        <pre class="widget-pre">${esc(lastLog)}</pre>
      `;
      container.querySelectorAll("[data-touch]").forEach((b) => b.addEventListener("click", () => touch(b.dataset.touch)));
      container.querySelector("[data-clean]").addEventListener("click", runClean);
      container.querySelector("[data-make]").addEventListener("click", runMake);
    }
    render();
  }

  // 11. tcp-udp-lab (M10-L3)
  function tcpUdpLab(container) {
    let proto = "tcp";
    let dropReorder = false;
    let tcpRead = "one";

    function render() {
      let wire = "";
      let receiver = "";
      let takeaway = "";

      if (proto === "tcp") {
        wire = dropReorder
          ? "Seq=1 [40B] -> LOST -> Fast Retransmit! | Seq=41 [60B] buffered out-of-order until Seq=1 arrives"
          : "Continuous TCP Byte Stream: [Bytes 1..40: 40B] + [Bytes 41..100: 60B]";
        receiver = tcpRead === "one"
          ? "recv(fd, buf, 200) -> could return ALL 100 bytes merged, or 40B, or 23B! TCP preserves ZERO message boundaries."
          : "recv(fd, buf, 50) -> returns 50 bytes (40B from msg1 + 10B of msg2!). Next recv returns remaining 50B.";
        takeaway = "Exam Key: TCP is a reliable, ordered BYTE STREAM (SOCK_STREAM). Application code MUST add its own framing (length prefix or '\\n')!";
      } else {
        wire = dropReorder
          ? "Packet #1 [40B]: DROPPED (never resent!)   |   Packet #2 [60B]: arrives alone"
          : "Datagram #1 [40B]   |||   Datagram #2 [60B]   (two separate UDP packets)";
        receiver = dropReorder
          ? "recvfrom(fd, buf, 200) -> returns 60B (Packet #2). Packet #1 is gone forever unless the app resends it."
          : "1st recvfrom(fd, buf, 200) -> returns EXACTLY 40B (#1). 2nd recvfrom -> returns EXACTLY 60B (#2). (Warning: if buf=20, excess bytes are truncated!)";
        takeaway = "Exam Key: UDP preserves MESSAGE BOUNDARIES (SOCK_DGRAM), but gives no delivery or ordering guarantee.";
      }

      container.innerHTML = `
        ${makeHeader("TCP Byte-Stream vs UDP Datagram Lab", "Sender fires write(40B) then write(60B). Inspect what arrives on the receiver side.")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${proto === "tcp" ? "active" : ""}" data-proto="tcp">TCP (SOCK_STREAM)</button>
          <button type="button" class="btn-chip ${proto === "udp" ? "active" : ""}" data-proto="udp">UDP (SOCK_DGRAM)</button>
          <button type="button" class="btn-mini ${dropReorder ? "active" : ""}" data-drop="1">${dropReorder ? "Network Loss/Reorder: ON" : "Simulate Packet Loss"}</button>
          ${proto === "tcp" ? `
            <button type="button" class="btn-mini ${tcpRead === "one" ? "active" : ""}" data-read="one">recv(200)</button>
            <button type="button" class="btn-mini ${tcpRead === "split" ? "active" : ""}" data-read="split">recv(50)</button>
          ` : ""}
        </div>
        <div class="widget-grid">
          <div class="widget-card">
            <div class="widget-label">On the Wire</div>
            <pre class="widget-pre">${esc(wire)}</pre>
          </div>
          <div class="widget-card">
            <div class="widget-label">Receiver Application Reads</div>
            <pre class="widget-pre">${esc(receiver)}</pre>
          </div>
        </div>
        <p class="widget-note">${esc(takeaway)}</p>
      `;
      container.querySelectorAll("[data-proto]").forEach((b) => b.addEventListener("click", () => { proto = b.dataset.proto; render(); }));
      container.querySelector("[data-drop]").addEventListener("click", () => { dropReorder = !dropReorder; render(); });
      container.querySelectorAll("[data-read]").forEach((b) => b.addEventListener("click", () => { tcpRead = b.dataset.read; render(); }));
    }
    render();
  }

  // 12. git-flow-lab (M11-L1)
  function gitFlowLab(container) {
    let state = {
      working: "main.c (modified!)",
      staging: "(empty)",
      local: "c0a1f00: Initial commit",
      remote: "c0a1f00: Initial commit",
      lastCmd: "Edit main.c in your Working Directory, then stage -> commit -> push!"
    };

    function act(op) {
      if (op === "edit") {
        state.working = "main.c (unsaved edits)";
        state.lastCmd = "$ nano main.c   # File modified in Working Directory only (untracked by Git index until add).";
      } else if (op === "add") {
        state.staging = state.working;
        state.working = "main.c (clean vs Index)";
        state.lastCmd = "$ git add main.c   # Snapshot copied into Staging Area (Index).";
      } else if (op === "commit") {
        if (state.staging === "(empty)") {
          state.lastCmd = "$ git commit   # Nothing staged! Run git add first (or use git commit -a).";
        } else {
          const hash = Math.random().toString(16).slice(2, 9);
          state.local = `${hash}: feat(main)\n` + state.local;
          state.staging = "(empty)";
          state.lastCmd = `$ git commit -m "feat(main)"   # Recorded immutable commit ${hash} in Local .git Repo!`;
        }
      } else if (op === "push") {
        state.remote = state.local;
        state.lastCmd = "$ git push origin main   # Uploaded local commits to Remote origin/main.";
      }
      render();
    }

    function render() {
      container.innerHTML = `
        ${makeHeader("Git 4-Zone Lifecycle Visualizer", "Move a file change cleanly across Working Directory -> Staging -> Local Repo -> Remote.")}
        <div class="widget-controls">
          <button type="button" class="btn-mini" data-git="edit">1. Edit File</button>
          <button type="button" class="btn-mini" data-git="add">2. git add</button>
          <button type="button" class="btn-mini" data-git="commit">3. git commit</button>
          <button type="button" class="btn-chip active" data-git="push">4. git push ▶</button>
        </div>
        <div class="git-zones">
          <div class="git-zone"><div class="widget-label">Working Directory</div><pre class="widget-pre">${esc(state.working)}</pre></div>
          <div class="git-zone"><div class="widget-label">Staging Area (Index)</div><pre class="widget-pre">${esc(state.staging)}</pre></div>
          <div class="git-zone"><div class="widget-label">Local Repo (.git)</div><pre class="widget-pre">${esc(state.local)}</pre></div>
          <div class="git-zone"><div class="widget-label">Remote (origin)</div><pre class="widget-pre">${esc(state.remote)}</pre></div>
        </div>
        <p class="widget-note"><code>${esc(state.lastCmd)}</code></p>
      `;
      container.querySelectorAll("[data-git]").forEach((b) => b.addEventListener("click", () => act(b.dataset.git)));
    }
    render();
  }

  window.TTCS_WIDGETS = {
    "boot-relay-lab": bootRelayLab,
    "chmod-umask-lab": chmodUmaskLab,
    "regex-glob-lab": regexGlobLab,
    "c-memory-map": cMemoryMap,
    "shell-trace-lab": shellTraceLab,
    "sed-lab": sedLab,
    "awk-lab": awkLab,
    "cron-lab": cronLab,
    "storage-dd-fstab-lab": storageDdFstabLab,
    "makefile-dag-lab": makefileDagLab,
    "tcp-udp-lab": tcpUdpLab,
    "git-flow-lab": gitFlowLab
  };
})();
