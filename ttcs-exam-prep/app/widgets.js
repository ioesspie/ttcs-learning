(function () {
  "use strict";

  const activeIntervals = new Set();
  const activeTimeouts = new Set();

  function trackInterval(fn, ms) {
    const id = setInterval(fn, ms);
    activeIntervals.add(id);
    return id;
  }

  function trackTimeout(fn, ms) {
    const id = setTimeout(() => {
      activeTimeouts.delete(id);
      fn();
    }, ms);
    activeTimeouts.add(id);
    return id;
  }

  function clearWidgetTimers() {
    activeIntervals.forEach((id) => clearInterval(id));
    activeIntervals.clear();
    activeTimeouts.forEach((id) => clearTimeout(id));
    activeTimeouts.clear();
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function makeHeader(title, subtitle, badgeText) {
    return `
      <div class="widget-head">
        <div>
          <div class="widget-title">${esc(title)}</div>
          <div class="widget-sub">${esc(subtitle)}</div>
        </div>
        <span class="badge badge-interactive">${esc(badgeText || "Interactive Lab")}</span>
      </div>
    `;
  }

  // 1. boot-relay-lab (M1-L2) — upgraded with Auto-Play Relay + Disk Sector 0 Inspector (MBR vs GPT)
  function bootRelayLab(container) {
    const stages = [
      {
        name: "1. Power On & BIOS/UEFI",
        short: "BIOS/UEFI",
        where: "Motherboard ROM / Flash",
        ram: "0 MB (Real Mode / UEFI PEI-DXE)",
        job: "Runs POST (Power-On Self-Test) hardware check, locates boot device, and hands off to the first boot sector (MBR / EFI System Partition).",
        cmd: "Firmware reads LBA 0 (MBR 512 B) or \\EFI\\ubuntu\\grubx64.efi"
      },
      {
        name: "2. Bootloader (GRUB2)",
        short: "GRUB2",
        where: "Disk MBR/ESP + /boot/grub",
        ram: "GRUB Stage 2 loaded into RAM",
        job: "Displays OS menu, parses /boot/grub/grub.cfg, loads the compressed kernel image (vmlinuz) and initial RAM disk (initrd/initramfs) into RAM.",
        cmd: "linux /boot/vmlinuz-... root=UUID=... ro quiet splash\ninitrd /boot/initrd.img-..."
      },
      {
        name: "3. Linux Kernel & initramfs",
        short: "vmlinuz",
        where: "RAM (Decompressed Kernel)",
        ram: "Kernel space + temporary tmpfs root",
        job: "Initializes CPU scheduling, virtual memory, and drivers from initramfs, mounts the real root filesystem (/) in read-write mode, and launches PID 1.",
        cmd: "exec /sbin/init   # usually symlinked to /lib/systemd/systemd"
      },
      {
        name: "4. Init System (PID 1)",
        short: "PID 1",
        where: "User Space (PID 1)",
        ram: "systemd / SysVinit / Upstart",
        job: "Mounts filesystems in /etc/fstab, starts background daemons (networking, cron, sshd), and switches to multi-user.target / graphical.target.",
        cmd: "systemctl isolate multi-user.target"
      },
      {
        name: "5. getty & login",
        short: "getty/login",
        where: "Virtual Consoles (tty1..tty6)",
        ram: "agetty -> /bin/login",
        job: "getty opens each tty device, displays the login prompt, reads the username, and invokes login(1) to verify your password hash in /etc/shadow.",
        cmd: "login: student  -> checks /etc/passwd & /etc/shadow -> setuid()"
      },
      {
        name: "6. Interactive Shell",
        short: "bash",
        where: "User Space (UID = student)",
        ram: "/bin/bash (or /bin/zsh)",
        job: "Reads /etc/profile and ~/.bash_profile / ~/.bashrc, prints $PS1 prompt, and runs the Read-Eval-Print loop waiting for commands.",
        cmd: "student@fmi:~$ _   # ready for your commands!"
      }
    ];

    const mbrBlocks = [
      { label: "Bootstrap Code", size: "446 B", offset: "0x000–0x1BD", flex: 5, cls: "seg-code", role: "Tiny machine-code stub loaded into RAM (0x7C00) by BIOS. Scans the 4 partition entries for the active boot flag and chain-loads GRUB Stage 1.5/2." },
      { label: "P1 (ntfs, boot)", size: "16 B", offset: "0x1BE–0x1CD", flex: 1.5, cls: "seg-p", role: "Primary slot 1 (16 bytes): stores boot flag (0x80), 32-bit start LBA, and sector count (32-bit address caps MBR disks at 2 TiB)." },
      { label: "P2 (ntfs)", size: "16 B", offset: "0x1CE–0x1DD", flex: 1.5, cls: "seg-p", role: "Primary slot 2 (16 bytes): second primary partition entry." },
      { label: "P3 (ntfs)", size: "16 B", offset: "0x1DE–0x1ED", flex: 1.5, cls: "seg-p", role: "Primary slot 3 (16 bytes): third primary partition entry." },
      { label: "P4 Extended → L5, L6", size: "16 B", offset: "0x1EE–0x1FD", flex: 2, cls: "seg-ext", role: "Because MBR fits only 4 entries, slot 4 is marked 'extended' and links a chain of EBR headers holding logical partitions /dev/sda5 (swap) and /dev/sda6 (ext4)." },
      { label: "0x55AA", size: "2 B", offset: "0x1FE–0x1FF", flex: 0.9, cls: "seg-sig", role: "2-byte Magic Boot Signature (0x55 0xAA). BIOS refuses to execute sector 0 if these last 2 bytes are missing." }
    ];

    const gptBlocks = [
      { label: "LBA 0: Protective MBR", size: "512 B", offset: "LBA 0", flex: 1.5, cls: "seg-sig", role: "Dummy MBR claiming one giant 0xEE partition covering the disk so legacy BIOS/MBR tools don't think a GPT disk is empty and overwrite it." },
      { label: "LBA 1: Primary GPT Header", size: "512 B", offset: "LBA 1", flex: 1.5, cls: "seg-code", role: "Stores disk GUID, 64-bit LBA bounds (~9.4 ZB max), backup header LBA, and CRC32 checksums over both header and partition array." },
      { label: "LBA 2–33: 128 GUID Entries", size: "16 KiB", offset: "LBA 2–33", flex: 2.5, cls: "seg-p", role: "128 equal partition slots (128 B each) with unique 128-bit GUIDs and UTF-16 names—no extended/logical partition workaround needed." },
      { label: "EFI System Partition (ESP)", size: "FAT32", offset: "Part 1", flex: 2, cls: "seg-ext", role: "Dedicated FAT32 partition read natively by UEFI firmware to launch \\EFI\\ubuntu\\grubx64.efi without fragile raw-sector boot code." },
      { label: "OS Partitions (/, swap, home)", size: "64-bit LBA", offset: "Parts 2..128", flex: 2.5, cls: "seg-p", role: "Standard flat partitions identified cleanly by PARTUUID/UUID in /etc/fstab." },
      { label: "Backup GPT Table & Header", size: "33 LBAs", offset: "End of Disk", flex: 1.6, cls: "seg-code", role: "Mirror copy at the end of the disk: if LBA 1 is corrupted, CRC32 detects it and tools recover from the backup GPT." }
    ];

    let active = 0;
    let playing = false;
    let playTimer = null;
    let diskMode = "mbr";
    let sectorIdx = 0;

    function stopPlay() {
      playing = false;
      if (playTimer) {
        clearInterval(playTimer);
        activeIntervals.delete(playTimer);
        playTimer = null;
      }
    }

    function togglePlay() {
      if (playing) {
        stopPlay();
        render();
        return;
      }
      playing = true;
      if (active >= stages.length - 1) active = 0;
      render();
      playTimer = trackInterval(() => {
        if (active < stages.length - 1) {
          active++;
          render();
        } else {
          stopPlay();
          render();
        }
      }, 1400);
    }

    function render() {
      const s = stages[active];
      const blocks = diskMode === "mbr" ? mbrBlocks : gptBlocks;
      const selBlock = blocks[Math.min(sectorIdx, blocks.length - 1)];

      container.innerHTML = `
        ${makeHeader("Boot & Login Relay Explorer + MBR/GPT Disk Inspector", "Watch the boot baton pass stage-by-stage, or click any disk sector block below.", "Animated Lab")}
        <div class="anim-relay-track">
          ${stages.map((st, idx) => `
            <div class="relay-node ${idx === active ? "active" : idx < active ? "passed" : ""}" data-stage="${idx}">
              <span class="relay-dot">${idx + 1}</span>
              <span class="relay-lbl">${esc(st.short)}</span>
            </div>
          `).join('<span class="relay-arrow">&rarr;</span>')}
        </div>
        <div class="widget-controls">
          <button type="button" class="btn-chip ${playing ? "active" : ""}" data-autoplay="1">${playing ? "⏸ Pause Relay" : "▶ Auto-Play Relay"}</button>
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

        <div class="widget-card" style="margin-top:12px;">
          <div class="widget-head" style="margin-bottom:8px;">
            <div class="widget-label" style="margin-bottom:0;">Disk Sector 0 Inspector: MBR (512 B) vs. GPT Layout</div>
            <div class="widget-controls" style="margin-bottom:0;">
              <button type="button" class="btn-mini ${diskMode === "mbr" ? "active" : ""}" data-diskmode="mbr">MBR (Legacy BIOS)</button>
              <button type="button" class="btn-mini ${diskMode === "gpt" ? "active" : ""}" data-diskmode="gpt">GPT (Modern UEFI)</button>
            </div>
          </div>
          <div class="sector-bar">
            ${blocks.map((b, i) => `
              <button type="button" class="sector-seg ${esc(b.cls)} ${i === sectorIdx ? "selected" : ""}" style="flex:${b.flex};" data-sec="${i}">
                <span class="seg-name">${esc(b.label)}</span>
                <span class="seg-size">${esc(b.size)}</span>
              </button>
            `).join("")}
          </div>
          <div class="widget-kv" style="margin-top:8px;">
            <strong>${esc(selBlock.label)}</strong> &bull; Offset: <code>${esc(selBlock.offset)}</code> &bull; Size: <code>${esc(selBlock.size)}</code>
          </div>
          <p class="widget-note" style="margin-top:4px;">${esc(selBlock.role)}</p>
        </div>
      `;
      container.querySelector("[data-autoplay]").addEventListener("click", togglePlay);
      container.querySelectorAll("[data-stage]").forEach((btn) => {
        btn.addEventListener("click", () => { stopPlay(); active = Number(btn.dataset.stage); render(); });
      });
      container.querySelectorAll("[data-move]").forEach((btn) => {
        btn.addEventListener("click", () => { stopPlay(); active = Math.max(0, Math.min(stages.length - 1, active + Number(btn.dataset.move))); render(); });
      });
      container.querySelectorAll("[data-diskmode]").forEach((btn) => {
        btn.addEventListener("click", () => { diskMode = btn.dataset.diskmode; sectorIdx = 0; render(); });
      });
      container.querySelectorAll("[data-sec]").forEach((btn) => {
        btn.addEventListener("click", () => { sectorIdx = Number(btn.dataset.sec); render(); });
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

  // 13. cpu-bus-dma-anim (M1-L1)
  function cpuBusDmaAnim(container) {
    let mode = "dma"; // "pio" | "dma"
    let step = 0;
    let playing = false;
    let timer = null;

    const pioSteps = [
      { cpu: "CALL read() & setup", bus: "CPU → Disk Ctrl (Request sector 42)", ram: "Buffer empty [0/4 words]", disk: "Reading sector 42", irq: false, note: "1. Programmed I/O: CPU instructs disk controller to fetch sector 42." },
      { cpu: "STALLED (polling word 1)", bus: "Word 1: Disk → CPU → RAM", ram: "[W1][ ][ ][ ]", disk: "Sending word 1", irq: false, note: "2. CPU stalls reading Word 1 into a CPU register, then writing it to RAM across the bus." },
      { cpu: "STALLED (polling word 2)", bus: "Word 2: Disk → CPU → RAM", ram: "[W1][W2][ ][ ]", disk: "Sending word 2", irq: false, note: "3. CPU stalls again copying Word 2 word-by-word—zero useful app work done!" },
      { cpu: "STALLED (polling words 3-4)", bus: "Words 3-4: Disk → CPU → RAM", ram: "[W1][W2][W3][W4]", disk: "Transfer complete", irq: false, note: "4. Notice how Programmed I/O hijacked 100% of CPU cycles for the entire transfer." }
    ];

    const dmaSteps = [
      { cpu: "Setup DMA (addr, count)", bus: "CPU → DMA Ctrl (1 setup command)", ram: "Buffer empty [0/4 blocks]", disk: "DMA programmed", irq: false, note: "1. CPU tells DMA controller: 'Put sector 42 into RAM 0x4000, tell me when done.'" },
      { cpu: "FREE: running other threads!", bus: "DMA Burst: Disk ══► RAM (Contention)", ram: "[B1][B2][ ][ ]", disk: "DMA transferring...", irq: false, note: "2. DMA controller drives the System Bus directly into RAM while the CPU runs other programs!" },
      { cpu: "FREE: executing user code!", bus: "DMA Burst: Disk ══► RAM (Contention)", ram: "[B1][B2][B3][B4]", disk: "Block finished!", irq: false, note: "3. Entire block reaches RAM without touching CPU registers (competing briefly for memory cycles)." },
      { cpu: "ISR handles IRQ -> wakes app!", bus: "⚡ Hardware Interrupt (IRQ) → CPU", ram: "[B1][B2][B3][B4] READY", disk: "Idle (IRQ raised)", irq: true, note: "4. Disk controller fires ONE hardware interrupt (IRQ) so the kernel wakes the waiting process." }
    ];

    function stop() {
      playing = false;
      if (timer) { clearInterval(timer); activeIntervals.delete(timer); timer = null; }
    }

    function togglePlay() {
      if (playing) { stop(); render(); return; }
      playing = true;
      if (step >= 3) step = 0;
      render();
      timer = trackInterval(() => {
        if (step < 3) { step++; render(); }
        else { stop(); render(); }
      }, 1300);
    }

    function render() {
      const list = mode === "dma" ? dmaSteps : pioSteps;
      const cur = list[step];
      container.innerHTML = `
        ${makeHeader("CPU, System Bus Contention, DMA & Interrupt Animator", "Compare Programmed I/O (CPU stalls per word) vs. DMA + Interrupts (CPU stays free).", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${mode === "dma" ? "active" : ""}" data-io-mode="dma">DMA + Interrupt (Modern)</button>
          <button type="button" class="btn-chip ${mode === "pio" ? "active" : ""}" data-io-mode="pio">Programmed I/O (Legacy)</button>
          <button type="button" class="btn-mini ${playing ? "active" : ""}" data-io-play="1">${playing ? "⏸ Pause" : "▶ Play Animation"}</button>
          <button type="button" class="btn-mini" data-io-step="1">Step (${step + 1}/4) →</button>
          <button type="button" class="btn-mini" data-io-reset="1">Reset</button>
        </div>
        <div class="anim-stage">
          <div class="anim-row">
            <div class="anim-node ${mode === "pio" && step > 0 ? "node-warn" : step > 0 ? "node-ok" : "node-active"}">
              <div class="anim-node-title">CPU + Cache</div>
              <div class="anim-node-sub">${esc(cur.cpu)}</div>
            </div>
            <div class="anim-node ${cur.irq ? "node-irq" : step > 0 ? "node-active" : ""}">
              <div class="anim-node-title">Disk Controller ${mode === "dma" ? "+ DMA" : ""}</div>
              <div class="anim-node-sub">${esc(cur.disk)}</div>
            </div>
            <div class="anim-node ${step === 3 ? "node-ok" : step > 0 ? "node-active" : ""}">
              <div class="anim-node-title">Main Memory (RAM)</div>
              <div class="anim-node-sub"><code>${esc(cur.ram)}</code></div>
            </div>
          </div>
          <div class="anim-bus ${step > 0 ? "bus-live" : ""} ${cur.irq ? "bus-irq" : ""}">
            <span class="bus-label">Common System Bus:</span>
            <span class="anim-packet">${esc(cur.bus)}</span>
          </div>
        </div>
        <p class="widget-note ${mode === "pio" && step > 0 ? "warn-note" : ""}">${esc(cur.note)}</p>
      `;
      container.querySelectorAll("[data-io-mode]").forEach((b) => b.addEventListener("click", () => { stop(); mode = b.dataset.ioMode; step = 0; render(); }));
      container.querySelector("[data-io-play]").addEventListener("click", togglePlay);
      container.querySelector("[data-io-step]").addEventListener("click", () => { stop(); step = (step + 1) % 4; render(); });
      container.querySelector("[data-io-reset]").addEventListener("click", () => { stop(); step = 0; render(); });
    }
    render();
  }

  // 14. login-cycle-anim (M1-L4)
  function loginCycleAnim(container) {
    const steps = [
      { active: "init", arrow: "spawns /sbin/getty on tty1", files: "inittab / systemd getty@.service", note: "1. PID 1 (`init`) spawns a fresh `getty` process on virtual console `/dev/tty1`." },
      { active: "getty", arrow: "execs /bin/login student", files: "/etc/issue -> prints login:", note: "2. `getty` displays `login:`, reads username `student`, and hands control via `exec()` to `/bin/login`." },
      { active: "login", arrow: "verifies hash & setuid(1000)", files: "/etc/passwd (metadata) + /etc/shadow (root-only hash)", note: "3. `/bin/login` checks password against `/etc/shadow`, sets `USER`, `SHELL`, `HOME`, and drops privileges to UID 1000." },
      { active: "shell", arrow: "interactive session running", files: "/etc/shells validated -> /bin/bash", note: "4. User works in `/bin/bash`. Click 'Simulate exit' to watch `init` automatically respawn `getty`!" },
      { active: "respawn", arrow: "SIGCHLD -> init respawns getty!", files: "Fresh tty1 login: prompt ready", note: "5. Shell exits -> kernel sends `SIGCHLD` to `PID 1` -> `init` immediately respawns `getty` so the terminal never stays dead." }
    ];
    let idx = 0;
    let playing = false;
    let timer = null;

    function stop() {
      playing = false;
      if (timer) { clearInterval(timer); activeIntervals.delete(timer); timer = null; }
    }

    function togglePlay() {
      if (playing) { stop(); render(); return; }
      playing = true;
      if (idx >= steps.length - 1) idx = 0;
      render();
      timer = trackInterval(() => {
        if (idx < steps.length - 1) { idx++; render(); }
        else { stop(); render(); }
      }, 1350);
    }

    function render() {
      const cur = steps[idx];
      const nodes = [
        { id: "init", title: "PID 1: init", sub: "Supervisor" },
        { id: "getty", title: "getty (tty1)", sub: "Prompts username" },
        { id: "login", title: "/bin/login", sub: "Checks shadow" },
        { id: "shell", title: "/bin/bash", sub: "UID=1000" }
      ];
      container.innerHTML = `
        ${makeHeader("Text Login & Respawn Loop Animator", "Trace how init -> getty -> /bin/login -> shell form an endless cycle.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${playing ? "active" : ""}" data-lg-play="1">${playing ? "⏸ Pause" : "▶ Auto-Play Cycle"}</button>
          <button type="button" class="btn-mini" data-lg-next="1">Next Step →</button>
          <button type="button" class="btn-mini" data-lg-exit="1">Simulate User \`exit\`</button>
          <button type="button" class="btn-mini" data-lg-reset="1">Reset</button>
        </div>
        <div class="anim-stage">
          <div class="anim-relay-track">
            ${nodes.map((n) => `
              <div class="relay-node ${(cur.active === n.id || (cur.active === "respawn" && n.id === "init")) ? "active" : ""}">
                <span class="relay-dot">${esc(n.title.split(" ")[0])}</span>
                <span class="relay-lbl">${esc(n.sub)}</span>
              </div>
            `).join('<span class="relay-arrow">&rarr;</span>')}
          </div>
          <div class="anim-bus bus-live">
            <span class="bus-label">Active Handoff:</span>
            <span class="anim-packet">${esc(cur.arrow)}</span>
            <span class="muted">(${esc(cur.files)})</span>
          </div>
        </div>
        <p class="widget-note">${esc(cur.note)}</p>
      `;
      container.querySelector("[data-lg-play]").addEventListener("click", togglePlay);
      container.querySelector("[data-lg-next]").addEventListener("click", () => { stop(); idx = (idx + 1) % steps.length; render(); });
      container.querySelector("[data-lg-exit]").addEventListener("click", () => { stop(); idx = 4; render(); });
      container.querySelector("[data-lg-reset]").addEventListener("click", () => { stop(); idx = 0; render(); });
    }
    render();
  }

  // 15. inode-links-anim (M2-L4)
  function inodeLinksAnim(container) {
    let hasOrig = true;
    let hasHard = false;
    let hasSym = false;
    let cmdLog = "Initial state: `orig` points to Inode #4091 (link_count=1). Try creating a hard link vs symlink, then `rm orig`!";

    function render() {
      const linkCount = (hasOrig ? 1 : 0) + (hasHard ? 1 : 0);
      const dataAlive = linkCount > 0;
      const symDangling = hasSym && !hasOrig;

      container.innerHTML = `
        ${makeHeader("Inode, Hard Link & Symlink Graph Simulator", "Watch directory entries, inode link_count, and disk blocks react live to ln and rm.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-mini" data-lk="hard" ${hasHard || !hasOrig ? "disabled" : ""}>ln orig hard2</button>
          <button type="button" class="btn-mini" data-lk="sym" ${hasSym ? "disabled" : ""}>ln -s orig sym1</button>
          <button type="button" class="btn-mini" data-lk="rm-orig" ${!hasOrig ? "disabled" : ""}>rm orig</button>
          <button type="button" class="btn-mini" data-lk="rm-hard" ${!hasHard ? "disabled" : ""}>rm hard2</button>
          <button type="button" class="btn-mini" data-lk="rm-sym" ${!hasSym ? "disabled" : ""}>rm sym1</button>
          <button type="button" class="btn-chip" data-lk="reset">Reset</button>
        </div>
        <div class="inode-graph">
          <div class="inode-col">
            <div class="widget-label">Directory Entries</div>
            ${hasOrig ? `<div class="anim-node node-ok"><strong>orig</strong><span>→ Inode #4091</span></div>` : `<div class="anim-node node-dead"><strong>orig</strong><span>(unlinked)</span></div>`}
            ${hasHard ? `<div class="anim-node node-ok"><strong>hard2</strong><span>→ Inode #4091 (peer)</span></div>` : ""}
            ${hasSym ? `<div class="anim-node ${symDangling ? "node-err" : "node-active"}"><strong>sym1</strong><span>Inode #4092 → path "orig" ${symDangling ? "(DANGLING!)" : ""}</span></div>` : ""}
          </div>
          <div class="inode-col">
            <div class="widget-label">Inode Table</div>
            <div class="anim-node ${dataAlive ? "node-active" : "node-dead"}">
              <strong>Inode #4091</strong>
              <span>link_count = <strong>${linkCount}</strong></span>
              <span>${dataAlive ? "type: - (regular)" : "FREED (link_count == 0)"}</span>
            </div>
            ${hasSym ? `<div class="anim-node ${symDangling ? "node-err" : "node-active"}"><strong>Inode #4092</strong><span>type: l (symlink)</span><span>payload: "orig"</span></div>` : ""}
          </div>
          <div class="inode-col">
            <div class="widget-label">Disk Data Blocks</div>
            <div class="anim-node ${dataAlive ? "node-ok" : "node-dead"}">
              <strong>Blocks [901..904]</strong>
              <span>${dataAlive ? '"Hello TTCS!" (INTACT)' : "(Reclaimed / Free space)"}</span>
            </div>
          </div>
        </div>
        <p class="widget-note ${symDangling ? "warn-note" : ""}"><code>${esc(cmdLog)}</code></p>
      `;

      container.querySelectorAll("[data-lk]").forEach((b) => {
        b.addEventListener("click", () => {
          const act = b.dataset.lk;
          if (act === "hard") { hasHard = true; cmdLog = "$ ln orig hard2   # hard2 points straight to Inode #4091 -> link_count becomes 2!"; }
          else if (act === "sym") { hasSym = true; cmdLog = '$ ln -s orig sym1  # sym1 gets NEW Inode #4092 storing pathname string "orig" (link_count of #4091 unchanged!).'; }
          else if (act === "rm-orig") { hasOrig = false; cmdLog = "$ rm orig   # Unlinks orig. " + (hasHard ? "hard2 keeps link_count=1 so data survives!" : "link_count=0 -> data blocks freed!") + (hasSym ? " sym1 is now DANGLING!" : ""); }
          else if (act === "rm-hard") { hasHard = false; cmdLog = "$ rm hard2  # link_count drops to " + (hasOrig ? "1" : "0 -> data freed!"); }
          else if (act === "rm-sym") { hasSym = false; cmdLog = "$ rm sym1   # Deletes ONLY the symlink inode #4092; target data untouched."; }
          else { hasOrig = true; hasHard = false; hasSym = false; cmdLog = "Reset: `orig` -> Inode #4091 (link_count=1)."; }
          render();
        });
      });
    }
    render();
  }

  // 16. ipc-pipe-anim (M4-L3)
  function ipcPipeAnim(container) {
    let pipeType = "anon"; // "anon" | "fifo"
    let buffer = ["line1", "line2"];
    const cap = 6;
    let writeClosed = false;
    let readClosed = false;
    let consumerPaused = false;
    let streaming = false;
    let timer = null;
    let msg = "Pipe active in kernel RAM. Producer writes chunks; Consumer reads FIFO.";

    function stopStream() {
      streaming = false;
      if (timer) { clearInterval(timer); activeIntervals.delete(timer); timer = null; }
    }

    function writeChunk() {
      if (writeClosed) { msg = "Write-end already closed."; render(); return; }
      if (readClosed) { stopStream(); msg = "SIGPIPE! Writing to a pipe with ALL read-ends closed kills the writer with SIGPIPE!"; render(); return; }
      if (buffer.length >= cap) { msg = "Writer BLOCKED: kernel pipe buffer is FULL (6/6)! Unpause or read a chunk."; render(); return; }
      buffer.push("chunk" + (buffer.length + 1));
      msg = "Producer wrote 1 chunk into kernel RAM FIFO buffer (" + buffer.length + "/6).";
      render();
    }

    function readChunk() {
      if (readClosed) { msg = "Read-end already closed."; render(); return; }
      if (consumerPaused) { msg = "Consumer is paused."; render(); return; }
      if (buffer.length === 0) {
        msg = writeClosed ? "Consumer read EOF (0 bytes) because buffer is empty AND write-end is closed!" : "Consumer BLOCKED: pipe buffer is empty, waiting for writer...";
        render();
        return;
      }
      const item = buffer.shift();
      msg = "Consumer read `" + item + "` in strict FIFO order (" + buffer.length + "/6 remaining).";
      render();
    }

    function toggleStream() {
      if (streaming) { stopStream(); render(); return; }
      streaming = true;
      render();
      timer = trackInterval(() => {
        if (!consumerPaused && buffer.length > 0 && !readClosed) readChunk();
        else if (!writeClosed && !readClosed && buffer.length < cap) writeChunk();
        else { stopStream(); render(); }
      }, 900);
    }

    function render() {
      const sigpipe = readClosed && !writeClosed;
      const eof = writeClosed && buffer.length === 0;
      const blockedFull = buffer.length >= cap;
      container.innerHTML = `
        ${makeHeader("Kernel Pipe & FIFO Ring-Buffer Animator", "Visualize producer/consumer blocking, EOF, and SIGPIPE inside kernel memory.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${pipeType === "anon" ? "active" : ""}" data-pt="anon">Anonymous Pipe (ls | grep)</button>
          <button type="button" class="btn-chip ${pipeType === "fifo" ? "active" : ""}" data-pt="fifo">Named Pipe (mkfifo myfifo)</button>
          <button type="button" class="btn-mini" data-p="write">Write Chunk →</button>
          <button type="button" class="btn-mini" data-p="read">← Read Chunk</button>
          <button type="button" class="btn-mini ${streaming ? "active" : ""}" data-p="stream">${streaming ? "⏸ Stop Stream" : "▶ Auto-Stream"}</button>
          <button type="button" class="btn-mini ${consumerPaused ? "active" : ""}" data-p="pause">${consumerPaused ? "Resume Reader" : "Pause Reader"}</button>
          <button type="button" class="btn-mini" data-p="close-w">Close Write-End</button>
          <button type="button" class="btn-mini" data-p="close-r">Close Read-End</button>
          <button type="button" class="btn-mini" data-p="reset">Reset</button>
        </div>
        <div class="pipe-diagram">
          <div class="anim-node ${writeClosed ? "node-dead" : blockedFull ? "node-warn" : sigpipe ? "node-err" : "node-ok"}">
            <div class="anim-node-title">Producer (${pipeType === "anon" ? "ls -l" : "echo > myfifo"})</div>
            <div class="anim-node-sub">${writeClosed ? "FD closed" : sigpipe ? "⚡ SIGPIPE RISK" : blockedFull ? "BLOCKED (buffer full)" : "Ready (writes FD 1)"}</div>
          </div>
          <div class="pipe-buffer-box">
            <div class="widget-label" style="margin-bottom:4px;">Kernel RAM FIFO (${buffer.length}/${cap}) ${pipeType === "fifo" ? "• Path: myfifo (0 B on disk)" : "• No path (RAM only)"}</div>
            <div class="pipe-slots">
              ${Array.from({ length: cap }, (_, i) => `<div class="pipe-slot ${buffer[i] ? "filled" : ""}">${esc(buffer[i] || "empty")}</div>`).join("")}
            </div>
          </div>
          <div class="anim-node ${readClosed ? "node-dead" : eof ? "node-active" : consumerPaused ? "node-warn" : "node-ok"}">
            <div class="anim-node-title">Consumer (${pipeType === "anon" ? "grep .c" : "cat < myfifo"})</div>
            <div class="anim-node-sub">${readClosed ? "FD closed" : eof ? "EOF (exits 0)" : consumerPaused ? "PAUSED" : "Reading FD 0"}</div>
          </div>
        </div>
        <p class="widget-note ${(sigpipe || blockedFull) ? "warn-note" : ""}">${esc(msg)}</p>
      `;
      container.querySelectorAll("[data-pt]").forEach((b) => b.addEventListener("click", () => { pipeType = b.dataset.pt; render(); }));
      container.querySelectorAll("[data-p]").forEach((b) => {
        b.addEventListener("click", () => {
          const act = b.dataset.p;
          if (act === "write") writeChunk();
          else if (act === "read") readChunk();
          else if (act === "stream") toggleStream();
          else if (act === "pause") { consumerPaused = !consumerPaused; msg = consumerPaused ? "Reader paused—write chunks to fill buffer and observe blocking!" : "Reader resumed."; render(); }
          else if (act === "close-w") { writeClosed = true; msg = "Writer closed write-end. Remaining bytes drain, then reader receives EOF!"; render(); }
          else if (act === "close-r") { readClosed = true; msg = "Reader closed read-end! Next write triggers SIGPIPE!"; render(); }
          else { stopStream(); buffer = ["line1", "line2"]; writeClosed = false; readClosed = false; consumerPaused = false; msg = "Pipe reset."; render(); }
        });
      });
    }
    render();
  }

  // 17. signal-flow-anim (M4-L4)
  function signalFlowAnim(container) {
    let customHandler = false;
    let procState = "Running"; // Running | Stopped | Terminated | Caught!
    let lastSignal = "None";
    let note = "Target process is running normally (PID 4899). Toggle the custom signal handler and fire signals to see which bypass it!";

    function sendSig(sig) {
      if (procState === "Terminated" && sig !== "reset") {
        note = "Process already terminated! Click Reset to respawn PID 4899.";
        render();
        return;
      }
      lastSignal = sig;
      if (sig === "SIGINT (2, Ctrl-C)") {
        if (customHandler) { procState = "Caught!"; note = "Custom handler CAUGHT SIGINT (Ctrl-C): saved state instead of dying!"; }
        else { procState = "Terminated"; note = "Default disposition for SIGINT (Ctrl-C): process terminated immediately."; }
      } else if (sig === "SIGTSTP (20, Ctrl-Z)") {
        if (customHandler) { procState = "Caught!"; note = "Note: SIGTSTP (Ctrl-Z) CAN be caught by a custom handler (unlike SIGSTOP)!"; }
        else { procState = "Stopped"; note = "Process SUSPENDED (Stopped) by SIGTSTP. Resume it with `fg` (SIGCONT)!"; }
      } else if (sig === "SIGCONT (18, fg)") {
        procState = "Running";
        note = "SIGCONT resumed the stopped process back into Running state!";
      } else if (sig === "SIGTERM (15, kill)") {
        if (customHandler) { procState = "Caught!"; note = "Custom handler CAUGHT SIGTERM (default of `kill 4899`)—process performed graceful cleanup!"; }
        else { procState = "Terminated"; note = "Default disposition for SIGTERM (15): process terminated cleanly."; }
      } else if (sig === "SIGKILL (9, kill -9)") {
        procState = "Terminated";
        note = customHandler
          ? "BYPASSED HANDLER! SIGKILL (-9) CANNOT be caught, blocked, or ignored—the kernel killed PID 4899 unconditionally!"
          : "SIGKILL (-9) forced immediate kernel termination.";
      } else {
        procState = "Running";
        lastSignal = "None";
        note = "Respawned PID 4899 in Running state.";
      }
      render();
    }

    function render() {
      const stateCls = procState === "Running" ? "node-ok" : procState === "Stopped" ? "node-warn" : procState === "Caught!" ? "node-active" : "node-err";
      container.innerHTML = `
        ${makeHeader("Unix Signal Delivery & Handler Shield Animator", "Test Ctrl-C, Ctrl-Z, kill (SIGTERM), and uncatchable kill -9 (SIGKILL).", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${customHandler ? "active" : ""}" data-sig-handler="1">Custom Signal Handler: ${customHandler ? "ON (Catching)" : "OFF (Default)"}</button>
          <button type="button" class="btn-mini" data-sig="SIGINT (2, Ctrl-C)">Ctrl-C (SIGINT)</button>
          <button type="button" class="btn-mini" data-sig="SIGTSTP (20, Ctrl-Z)">Ctrl-Z (SIGTSTP)</button>
          <button type="button" class="btn-mini" data-sig="SIGCONT (18, fg)">fg (SIGCONT)</button>
          <button type="button" class="btn-mini" data-sig="SIGTERM (15, kill)">kill 4899 (SIGTERM)</button>
          <button type="button" class="btn-mini" data-sig="SIGKILL (9, kill -9)">kill -9 (SIGKILL)</button>
          <button type="button" class="btn-mini" data-sig="reset">Respawn</button>
        </div>
        <div class="anim-relay-track">
          <div class="relay-node active"><span class="relay-dot">Sender</span><span class="relay-lbl">Keyboard / kill</span></div>
          <span class="relay-arrow">&rarr;</span>
          <div class="relay-node ${lastSignal !== "None" ? "active" : ""}"><span class="relay-dot">Kernel</span><span class="relay-lbl">${esc(lastSignal)}</span></div>
          <span class="relay-arrow">&rarr;</span>
          <div class="relay-node ${customHandler ? "passed" : ""}"><span class="relay-dot">Shield</span><span class="relay-lbl">${customHandler ? "Handler Active" : "Default Action"}</span></div>
          <span class="relay-arrow">&rarr;</span>
          <div class="anim-node ${stateCls}" style="min-width:155px;"><div class="anim-node-title">PID 4899</div><div class="anim-node-sub">State: <strong>${esc(procState)}</strong></div></div>
        </div>
        <p class="widget-note ${procState === "Terminated" && customHandler ? "warn-note" : ""}">${esc(note)}</p>
      `;
      container.querySelector("[data-sig-handler]").addEventListener("click", () => { customHandler = !customHandler; render(); });
      container.querySelectorAll("[data-sig]").forEach((b) => b.addEventListener("click", () => sendSig(b.dataset.sig)));
    }
    render();
  }

  // 18. systemd-boot-anim (M7-L1)
  function systemdBootAnim(container) {
    let progress = 0; // 0..100
    let running = false;
    let timer = null;

    function stop() {
      running = false;
      if (timer) { clearInterval(timer); activeIntervals.delete(timer); timer = null; }
    }

    function startRace() {
      stop();
      progress = 0;
      running = true;
      render();
      timer = trackInterval(() => {
        progress = Math.min(100, progress + 10);
        render();
        if (progress >= 100) stop();
      }, 180);
    }

    function render() {
      const sysvServices = [
        { name: "S01rsyslog", start: 0, end: 25 },
        { name: "S02network", start: 25, end: 55 },
        { name: "S03cron", start: 55, end: 78 },
        { name: "S04sshd", start: 78, end: 100 }
      ];
      const systemdUnits = [
        { name: "systemd-journald.socket", start: 0, end: 15 },
        { name: "network.target", start: 5, end: 35 },
        { name: "cron.service (parallel!)", start: 10, end: 32 },
        { name: "ssh.service (After=network)", start: 35, end: 52 }
      ];
      const barPct = (s) => {
        if (progress <= s.start) return 0;
        if (progress >= s.end) return 100;
        return Math.round(((progress - s.start) / (s.end - s.start)) * 100);
      };

      container.innerHTML = `
        ${makeHeader("SysV Sequential vs. systemd Parallel Boot Race", "Click Race Boot Timelines to see why dependency + socket activation cuts boot time.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip active" data-race="start">${running ? "Racing..." : "▶ Race Boot Timelines"}</button>
          <button type="button" class="btn-mini" data-race="reset">Reset</button>
          <span class="muted">Timeline clock: <strong>${(progress * 0.04).toFixed(1)}s</strong></span>
        </div>
        <div class="widget-grid">
          <div class="widget-card">
            <div class="widget-label">System V (/etc/rc3.d — Strict Lexicographic)</div>
            ${sysvServices.map((s) => `
              <div class="race-row">
                <div class="race-meta"><code>${esc(s.name)}</code><span>${barPct(s) === 100 ? "UP" : barPct(s) > 0 ? "Starting..." : "Waiting"}</span></div>
                <div class="race-track"><div class="race-bar warn" style="width:${barPct(s)}%"></div></div>
              </div>
            `).join("")}
          </div>
          <div class="widget-card">
            <div class="widget-label">systemd (Dependency Graph + Socket Activation)</div>
            ${systemdUnits.map((s) => `
              <div class="race-row">
                <div class="race-meta"><code>${esc(s.name)}</code><span>${barPct(s) === 100 ? "ACTIVE" : barPct(s) > 0 ? "Parallel..." : "Queued"}</span></div>
                <div class="race-track"><div class="race-bar ok" style="width:${barPct(s)}%"></div></div>
              </div>
            `).join("")}
          </div>
        </div>
        <p class="widget-note">SysV waits sequentially (<code>S01</code> &rarr; <code>S02</code> &rarr; <code>S03</code> &rarr; <code>S04</code>). <code>systemd</code> pre-opens sockets and launches independent units concurrently, finishing around 2.1s instead of 4.0s.</p>
      `;
      container.querySelector('[data-race="start"]').addEventListener("click", startRace);
      container.querySelector('[data-race="reset"]').addEventListener("click", () => { stop(); progress = 0; render(); });
    }
    render();
  }

  // 19. vfs-mount-anim (M8-L2)
  function vfsMountAnim(container) {
    let mounted = false;
    let busyShell = false;
    let msg = "Unmounted state: `/mnt/usb` currently holds `old_note.txt` on the root `ext4` disk.";

    function render() {
      container.innerHTML = `
        ${makeHeader("VFS Unified Tree & mount/umount Animator", "Test how mounting hides existing mountpoint files and why open shells trigger 'target is busy'.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${!mounted ? "active" : ""}" data-vfs="mount" ${mounted ? "disabled" : ""}>mount /dev/sdb1 /mnt/usb</button>
          <button type="button" class="btn-mini ${busyShell ? "active" : ""}" data-vfs="busy" ${!mounted ? "disabled" : ""}>${busyShell ? "cd ~ (Leave /mnt/usb)" : "cd /mnt/usb (Busy Shell)"}</button>
          <button type="button" class="btn-mini" data-vfs="umount" ${!mounted ? "disabled" : ""}>umount /mnt/usb</button>
        </div>
        <div class="vfs-tree">
          <div class="vfs-node">/ <span class="muted">(ext4 root /dev/sda1)</span></div>
          <div class="vfs-node indent-1">├── /etc/fstab</div>
          <div class="vfs-node indent-1 ${mounted ? "node-active" : ""}">├── /mnt/usb ${mounted ? '<span class="badge badge-ok">MOUNTED: /dev/sdb1 (vfat)</span>' : '<span class="muted">(mountpoint dir)</span>'}</div>
          ${mounted ? `
            <div class="vfs-node indent-2 ok">├── photos/ (from USB /dev/sdb1)</div>
            <div class="vfs-node indent-2 ok">└── lab_backup.tar.gz (from USB /dev/sdb1)</div>
            <div class="vfs-node indent-2 hidden-by-mount">└── [HIDDEN while mounted] old_note.txt (still safely on /dev/sda1!)</div>
          ` : `
            <div class="vfs-node indent-2">└── old_note.txt <span class="muted">(visible on root ext4)</span></div>
          `}
        </div>
        <p class="widget-note ${busyShell ? "warn-note" : ""}">${esc(msg)}</p>
      `;
      container.querySelector('[data-vfs="mount"]').addEventListener("click", () => {
        mounted = true;
        msg = "Mounted `/dev/sdb1` (vfat) onto `/mnt/usb`! Notice `old_note.txt` is temporarily hidden (NOT deleted) until unmount.";
        render();
      });
      container.querySelector('[data-vfs="busy"]').addEventListener("click", () => {
        busyShell = !busyShell;
        msg = busyShell ? "A terminal shell's CWD is now `/mnt/usb`! Try clicking `umount /mnt/usb`." : "Shell left `/mnt/usb`. You can cleanly unmount now.";
        render();
      });
      container.querySelector('[data-vfs="umount"]').addEventListener("click", () => {
        if (busyShell) {
          msg = "umount: /mnt/usb: target is busy! (A running process/shell still holds an open reference inside `/mnt/usb`.)";
        } else {
          mounted = false;
          msg = "Unmounted `/mnt/usb` cleanly—`old_note.txt` on the underlying `ext4` root immediately reappears!";
        }
        render();
      });
    }
    render();
  }

  // 20. compilation-pipeline-anim (M9-L1)
  function compilationPipelineAnim(container) {
    let linkMode = "dynamic"; // "dynamic" | "static"
    let stage = 0;
    let playing = false;
    let timer = null;

    const stages = [
      { key: "cpp", title: "1. Preprocess (-E)", out: "main.i", cmd: "gcc -E main.c -o main.i", desc: "Expands `#include <stdio.h>` and `#define` macros into pure C source." },
      { key: "cc1", title: "2. Compile (-S)", out: "main.s", cmd: "gcc -S -Wall -O0 main.i -o main.s", desc: "Translates C syntax into CPU assembly instructions (`-O0` is GCC's actual default!)." },
      { key: "as", title: "3. Assemble (-c)", out: "main.o", cmd: "gcc -c main.s -o main.o", desc: "Assembles relocatable machine code (`.o`), leaving external symbols like `printf` unresolved." },
      { key: "ld", title: "4. Link (ld)", out: "a.out", cmd: () => linkMode === "static" ? "gcc -static main.o -lm -o app   # copies libm.a + libc.a inside app" : "gcc main.o -lm -o app           # records dynamic NEEDED libm.so", desc: () => linkMode === "static" ? "Linker copies `.a` archive object code directly into the executable (larger, standalone)." : "Linker embeds tiny PLT/GOT stubs referencing `libm.so` / `libc.so`." },
      { key: "exec", title: "5. Load & Run", out: "RAM Process", cmd: () => linkMode === "static" ? "./app   # kernel maps standalone ELF directly" : "ldd ./app && ./app   # ld-linux.so resolves .so via /etc/ld.so.cache", desc: () => linkMode === "static" ? "Zero external `.so` lookup needed at startup." : "Runtime dynamic linker (`ld-linux.so`) maps shared `.so` pages into virtual RAM." }
    ];

    function stop() {
      playing = false;
      if (timer) { clearInterval(timer); activeIntervals.delete(timer); timer = null; }
    }

    function togglePlay() {
      if (playing) { stop(); render(); return; }
      playing = true;
      if (stage >= stages.length - 1) stage = 0;
      render();
      timer = trackInterval(() => {
        if (stage < stages.length - 1) { stage++; render(); }
        else { stop(); render(); }
      }, 1250);
    }

    function render() {
      const s = stages[stage];
      const cmd = typeof s.cmd === "function" ? s.cmd() : s.cmd;
      const desc = typeof s.desc === "function" ? s.desc() : s.desc;
      container.innerHTML = `
        ${makeHeader("C Compilation & Linking Pipeline Animator", "Step through Preprocessing -> Compiling -> Assembling -> Linking -> Loading.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${linkMode === "dynamic" ? "active" : ""}" data-cmode="dynamic">Dynamic Linking (.so)</button>
          <button type="button" class="btn-chip ${linkMode === "static" ? "active" : ""}" data-cmode="static">Static Linking (.a)</button>
          <button type="button" class="btn-mini ${playing ? "active" : ""}" data-cplay="1">${playing ? "⏸ Pause" : "▶ Play Pipeline"}</button>
          <button type="button" class="btn-mini" data-cstep="1">Next Stage →</button>
        </div>
        <div class="anim-relay-track">
          ${stages.map((st, i) => `
            <div class="relay-node ${i === stage ? "active" : i < stage ? "passed" : ""}" data-cjump="${i}">
              <span class="relay-dot">${esc(st.out)}</span>
              <span class="relay-lbl">${esc(st.title.split(" ")[1])}</span>
            </div>
          `).join('<span class="relay-arrow">&rarr;</span>')}
        </div>
        <pre class="widget-pre">${esc(cmd)}</pre>
        <p class="widget-note">${esc(desc)}</p>
      `;
      container.querySelectorAll("[data-cmode]").forEach((b) => b.addEventListener("click", () => { linkMode = b.dataset.cmode; render(); }));
      container.querySelector("[data-cplay]").addEventListener("click", togglePlay);
      container.querySelector("[data-cstep]").addEventListener("click", () => { stop(); stage = (stage + 1) % stages.length; render(); });
      container.querySelectorAll("[data-cjump]").forEach((b) => b.addEventListener("click", () => { stop(); stage = Number(b.dataset.cjump); render(); }));
    }
    render();
  }

  // 21. network-encapsulation-anim (M10-L1)
  function networkEncapsulationAnim(container) {
    const steps = [
      { side: "Sender L7 (Application)", dod: "Application", layers: ["HTTP GET /"], note: "1. Browser generates HTTP request (`GET / HTTP/1.1`)." },
      { side: "Sender L4 (Transport)", dod: "Transport", layers: ["TCP [src:51234 dst:80]", "HTTP GET /"], note: "2. TCP adds source/destination ports and sequence numbers (Segment)." },
      { side: "Sender L3 (Network)", dod: "Internet", layers: ["IP [192.168.1.5 → 93.184.216.34]", "TCP", "HTTP GET /"], note: "3. IP adds logical source/destination IP addresses (Packet)." },
      { side: "Physical Wire (L1–L2)", dod: "Link / Network Access", layers: ["ETH [MAC Frame]", "IP", "TCP", "HTTP GET /", "FCS"], note: "4. Ethernet wraps IP packet into a LAN Frame and transmits bits across cables/Wi-Fi!" },
      { side: "Receiver Unwrap (L2 → L4)", dod: "Link -> Internet -> Transport", layers: ["TCP [reordered stream]", "HTTP GET /"], note: "5. Server strips Ethernet & IP headers, TCP checks sequence numbers & ACKs." },
      { side: "Receiver L7 (Web Server)", dod: "Application", layers: ["HTTP GET / delivered to nginx!"], note: "6. Web server reads clean HTTP request from its accepted socket FD." }
    ];
    let step = 0;
    let playing = false;
    let timer = null;

    function stop() {
      playing = false;
      if (timer) { clearInterval(timer); activeIntervals.delete(timer); timer = null; }
    }

    function togglePlay() {
      if (playing) { stop(); render(); return; }
      playing = true;
      if (step >= steps.length - 1) step = 0;
      render();
      timer = trackInterval(() => {
        if (step < steps.length - 1) { step++; render(); }
        else { stop(); render(); }
      }, 1250);
    }

    function render() {
      const cur = steps[step];
      container.innerHTML = `
        ${makeHeader("Protocol Encapsulation & Unwrapping Animator", "Watch headers wrap down the sender stack and peel off up the receiver stack.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${playing ? "active" : ""}" data-nplay="1">${playing ? "⏸ Pause" : "▶ Play Packet Journey"}</button>
          <button type="button" class="btn-mini" data-nstep="1">Step (${step + 1}/${steps.length}) →</button>
          <button type="button" class="btn-mini" data-nreset="1">Reset</button>
        </div>
        <div class="anim-stage">
          <div class="widget-kv"><strong>Active OSI Layer:</strong> <code>${esc(cur.side)}</code> &nbsp; <strong>DoD Model:</strong> <code>${esc(cur.dod)}</code></div>
          <div class="encap-stack">
            ${cur.layers.map((l, i) => `<span class="encap-layer tier-${i % 4}">${esc(l)}</span>`).join("")}
          </div>
        </div>
        <p class="widget-note">${esc(cur.note)}</p>
      `;
      container.querySelector("[data-nplay]").addEventListener("click", togglePlay);
      container.querySelector("[data-nstep]").addEventListener("click", () => { stop(); step = (step + 1) % steps.length; render(); });
      container.querySelector("[data-nreset]").addEventListener("click", () => { stop(); step = 0; render(); });
    }
    render();
  }

  // 22. git-branch-merge-anim (M11-L3)
  function gitBranchMergeAnim(container) {
    let commits = [{ id: "C1", branch: "main" }, { id: "C2", branch: "main" }];
    let mainIdx = 1;
    let featIdx = null;
    let head = "main";
    let mergedMode = null; // null | "ff" | "3way"
    let note = "HEAD points to `main` (at C2). Create a `feature` branch and try fast-forward vs 3-way merge!";

    function render() {
      container.innerHTML = `
        ${makeHeader("Git Branch, HEAD & Merge Animator", "See how fast-forward simply slides pointers while diverged branches create a 2-parent merge commit.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-mini" data-gb="branch" ${featIdx !== null ? "disabled" : ""}>git switch -c feature</button>
          <button type="button" class="btn-mini" data-gb="c-feat" ${featIdx === null || mergedMode ? "disabled" : ""}>Commit on feature</button>
          <button type="button" class="btn-mini" data-gb="c-main" ${mergedMode ? "disabled" : ""}>Commit on main</button>
          <button type="button" class="btn-chip active" data-gb="merge" ${featIdx === null || mergedMode ? "disabled" : ""}>Merge feature into main ▶</button>
          <button type="button" class="btn-mini" data-gb="reset">Reset</button>
        </div>
        <div class="anim-relay-track">
          ${commits.map((c, i) => {
            const tags = [];
            if (mainIdx === i) tags.push("main");
            if (featIdx === i) tags.push("feature");
            if ((head === "main" && mainIdx === i) || (head === "feature" && featIdx === i)) tags.push("HEAD");
            return `
              <div class="relay-node ${tags.length ? "active" : "passed"}">
                <span class="relay-dot">${esc(c.id)}</span>
                <span class="relay-lbl">${tags.length ? tags.join(" • ") : esc(c.branch)}</span>
              </div>
            `;
          }).join('<span class="relay-arrow">&rarr;</span>')}
        </div>
        <p class="widget-note">${esc(note)}</p>
      `;
      container.querySelectorAll("[data-gb]").forEach((b) => {
        b.addEventListener("click", () => {
          const op = b.dataset.gb;
          if (op === "branch") {
            featIdx = mainIdx;
            head = "feature";
            note = "$ git switch -c feature   # Created lightweight pointer `feature` at " + commits[featIdx].id + " and moved HEAD.";
          } else if (op === "c-feat") {
            commits.push({ id: "C" + (commits.length + 1), branch: "feature" });
            featIdx = commits.length - 1;
            head = "feature";
            note = "Added commit " + commits[featIdx].id + " on `feature`. Notice `main` is still at " + commits[mainIdx].id + ".";
          } else if (op === "c-main") {
            commits.push({ id: "C" + (commits.length + 1), branch: "main" });
            mainIdx = commits.length - 1;
            head = "main";
            note = "Added commit " + commits[mainIdx].id + " on `main`! Now `main` and `feature` have diverged.";
          } else if (op === "merge") {
            head = "main";
            const diverged = commits.slice(mainIdx > featIdx ? featIdx + 1 : 0).some((c) => c.branch === "main") && mainIdx > 1 && featIdx !== mainIdx;
            if (!diverged && featIdx > mainIdx) {
              mainIdx = featIdx;
              mergedMode = "ff";
              note = "FAST-FORWARD MERGE! Because `main` had zero extra commits, Git simply slid `main` forward to " + commits[mainIdx].id + "!";
            } else {
              commits.push({ id: "M" + (commits.length + 1), branch: "merge (2 parents)" });
              mainIdx = commits.length - 1;
              mergedMode = "3way";
              note = "3-WAY MERGE! Both branches had new commits, so Git created 2-parent merge commit " + commits[mainIdx].id + ".";
            }
          } else {
            commits = [{ id: "C1", branch: "main" }, { id: "C2", branch: "main" }];
            mainIdx = 1; featIdx = null; head = "main"; mergedMode = null;
            note = "Reset to clean `main` at C2.";
          }
          render();
        });
      });
    }
    render();
  }

  // 23. ssh-handshake-anim (M12-L1)
  function sshHandshakeAnim(container) {
    const steps = [
      { badge: "TCP Port 22", wire: "Client connects to sshd on TCP :22", note: "1. Client runs `ssh student@fmi.unibuc.ro`; TCP handshake opens encrypted channel negotiation on port 22." },
      { badge: "Server Challenge", wire: "Server checks ~/.ssh/authorized_keys & sends random challenge", note: "2. Server looks up student's `.pub` public key in `~/.ssh/authorized_keys` and sends a cryptographic challenge." },
      { badge: "Local Signature", wire: "Client signs challenge using local id_ed25519 (PRIVATE KEY STAYS ON CLIENT!)", note: "3. Crucial rule: your private key NEVER leaves your laptop—only the signed proof travels across the wire!" },
      { badge: "Encrypted Shell", wire: "🔒 Authenticated! Encrypted interactive shell / scp / sftp open", note: "4. Server verifies signature using the `.pub` key and opens an encrypted shell session (replacing insecure telnet)." }
    ];
    let step = 0;
    let playing = false;
    let timer = null;

    function stop() {
      playing = false;
      if (timer) { clearInterval(timer); activeIntervals.delete(timer); timer = null; }
    }

    function togglePlay() {
      if (playing) { stop(); render(); return; }
      playing = true;
      if (step >= steps.length - 1) step = 0;
      render();
      timer = trackInterval(() => {
        if (step < steps.length - 1) { step++; render(); }
        else { stop(); render(); }
      }, 1300);
    }

    function render() {
      const s = steps[step];
      container.innerHTML = `
        ${makeHeader("SSH Public-Key Challenge-Response Animator", "See why the server only holds .pub while your private key never crosses the network.", "Animated Lab")}
        <div class="widget-controls">
          <button type="button" class="btn-chip ${playing ? "active" : ""}" data-shplay="1">${playing ? "⏸ Pause" : "▶ Play SSH Handshake"}</button>
          <button type="button" class="btn-mini" data-shstep="1">Step (${step + 1}/4) →</button>
          <button type="button" class="btn-mini" data-shreset="1">Reset</button>
        </div>
        <div class="anim-row">
          <div class="anim-node ${step === 2 ? "node-active" : step === 3 ? "node-ok" : ""}">
            <div class="anim-node-title">Client Laptop</div>
            <div class="anim-node-sub"><code>~/.ssh/id_ed25519</code> (0600, NEVER SENT)</div>
          </div>
          <div class="anim-bus bus-live" style="margin-top:0;">
            <span class="badge">${esc(s.badge)}</span>
            <span class="anim-packet">${esc(s.wire)}</span>
          </div>
          <div class="anim-node ${step === 1 ? "node-active" : step === 3 ? "node-ok" : ""}">
            <div class="anim-node-title">Remote Server (sshd)</div>
            <div class="anim-node-sub"><code>~/.ssh/authorized_keys</code> (.pub only)</div>
          </div>
        </div>
        <p class="widget-note">${esc(s.note)}</p>
      `;
      container.querySelector("[data-shplay]").addEventListener("click", togglePlay);
      container.querySelector("[data-shstep]").addEventListener("click", () => { stop(); step = (step + 1) % 4; render(); });
      container.querySelector("[data-shreset]").addEventListener("click", () => { stop(); step = 0; render(); });
    }
    render();
  }

  window.TTCS_WIDGET_CLEANUP = clearWidgetTimers;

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
    "git-flow-lab": gitFlowLab,
    "cpu-bus-dma-anim": cpuBusDmaAnim,
    "login-cycle-anim": loginCycleAnim,
    "inode-links-anim": inodeLinksAnim,
    "ipc-pipe-anim": ipcPipeAnim,
    "signal-flow-anim": signalFlowAnim,
    "systemd-boot-anim": systemdBootAnim,
    "vfs-mount-anim": vfsMountAnim,
    "compilation-pipeline-anim": compilationPipelineAnim,
    "network-encapsulation-anim": networkEncapsulationAnim,
    "git-branch-merge-anim": gitBranchMergeAnim,
    "ssh-handshake-anim": sshHandshakeAnim
  };
})();
