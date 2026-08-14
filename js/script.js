(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const els = {
    patternInput: $("patternInput"),
    patternShell: $("patternShell"),
    patternError: $("patternError"),
    flagG: $("flagG"),
    flagI: $("flagI"),
    flagM: $("flagM"),
    flagS: $("flagS"),
    flagU: $("flagU"),
    librarySelect: $("librarySelect"),
    testText: $("testText"),
    outputScroll: $("outputScroll"),
    outputView: $("outputView"),
    emptyHint: $("emptyHint"),
    paneOutput: $("paneOutput"),
    matchBadge: $("matchBadge"),
    charCount: $("charCount"),
    statusChip: $("statusChip"),
    statusLabel: $("statusLabel"),
    regexSummary: $("regexSummary"),
    statChars: $("statChars"),
    statLines: $("statLines"),
    statMatches: $("statMatches"),
    copyBtn: $("copyBtn"),
    clearBtn: $("clearBtn"),
    sampleBtn: $("sampleBtn"),
    toast: $("toast"),
    historyBtn: $("historyBtn"),
    historyDrawer: $("historyDrawer"),
    historyList: $("historyList"),
    drawerBackdrop: $("drawerBackdrop"),
    closeDrawerBtn: $("closeDrawerBtn"),
    clearHistoryBtn: $("clearHistoryBtn"),
    exportBtn: $("exportBtn"),
    importBtn: $("importBtn"),
    importFile: $("importFile"),
    shortcutsBtn: $("shortcutsBtn"),
    shortcutsModal: $("shortcutsModal"),
    tabs: document.querySelectorAll(".tab"),
    paneHighlight: $("paneHighlight"),
    paneReplace: $("paneReplace"),
    paneGroups: $("paneGroups"),
    replaceInput: $("replaceInput"),
    replaceView: $("replaceView"),
    replaceCount: $("replaceCount"),
    applyReplaceBtn: $("applyReplaceBtn"),
    copyReplaceBtn: $("copyReplaceBtn"),
    groupsView: $("groupsView"),
    groupCount: $("groupCount"),
    copyGroupsBtn: $("copyGroupsBtn"),
    emptyGroupsHint: $("emptyGroupsHint"),
  };

  const FLAG_LIST = [
    { box: els.flagG, key: "g" },
    { box: els.flagI, key: "i" },
    { box: els.flagM, key: "m" },
    { box: els.flagS, key: "s" },
    { box: els.flagU, key: "u" },
  ];

  let currentMode = "highlight";
  let lastMatches = [];
  let lastRegex = null;
  let renderFrame = 0;
  let toastTimer = 0;
  let historyDebounce = 0;

  const SAMPLE_TEXT = `// INBOX SNAPSHOT — paste anything, RegexCore highlights in real time.

From: Ada Lovelace <ada@analytical.engine.uk>
To: team@regexcore.dev
Subject: v2.1 release notes

Deploy log
  [ok] build pipeline finished in 42s
  [ok] assets pushed to https://cdn.regexcore.dev/v2.1/core.min.js
  [ok] docs mirrored at https://docs.regexcore.dev/guide/quick-start

Raw payload (before cleanup)
  <div class="card"><a href="https://regexcore.dev">RegexCore</a> — match faster.</div>
  <p>Ping <strong>support@regexcore.dev</strong> if <code>parseEngine</code> throws.</p>

API field names
  userId, firstName, lastLoginAt, httpStatus, maxRetryCount

IP addresses
  192.168.1.1, 10.0.0.255, 172.16.0.1

Colors
  #fff, #3de0ff, #ffe057, #ff5471

UUID
  550e8400-e29b-41d4-a716-446655440000`;

  const pluralize = (n, word) =>
    `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

  function currentFlags() {
    return FLAG_LIST.filter((f) => f.box.checked)
      .map((f) => f.key)
      .join("");
  }

  function setFlags(flagString) {
    FLAG_LIST.forEach((f) => {
      f.box.checked = flagString.includes(f.key);
    });
  }

  function scheduleRender() {
    cancelAnimationFrame(renderFrame);
    renderFrame = requestAnimationFrame(render);
  }

  function render() {
    const text = els.testText.value;
    const pattern = els.patternInput.value;
    const flags = currentFlags();

    updateTextStats(text);
    updateSummary(pattern, flags);
    els.patternShell.classList.remove("invalid");
    els.patternError.hidden = true;

    if (pattern === "") {
      renderPlain(text);
      setBadge(0, false);
      setStatus("idle", "NO PATTERN");
      els.emptyHint.hidden = true;
      els.emptyGroupsHint.hidden = true;
      lastMatches = [];
      lastRegex = null;
      renderReplaceMode(text, null);
      renderGroupsMode([]);
      return;
    }

    const { regex, error } = RegexCoreEngine.compileRegex(pattern, flags);

    if (error) {
      els.patternShell.classList.add("invalid");
      els.patternError.textContent = `Invalid pattern — ${error}`;
      els.patternError.hidden = false;
      renderPlain(text);
      els.emptyHint.hidden = true;
      els.matchBadge.textContent = "—";
      els.matchBadge.classList.add("zero");
      els.statMatches.textContent = "—";
      setStatus("err", "SYNTAX ERROR");
      lastMatches = [];
      lastRegex = null;
      renderReplaceMode(text, null);
      renderGroupsMode([]);
      return;
    }

    const { list, truncated } = RegexCoreEngine.collectMatches(text, regex);
    lastMatches = list;
    lastRegex = regex;

    if (list.length) {
      els.outputView.innerHTML = RegexCoreEngine.renderHighlighted(text, list);
    } else {
      renderPlain(text);
    }

    els.emptyHint.hidden = !(list.length === 0);
    setBadge(list.length, truncated);
    setStatus(
      list.length ? "ok" : "warn",
      list.length
        ? `LIVE · ${list.length} HIT${list.length === 1 ? "" : "S"}`
        : "VALID · 0 HITS",
    );

    renderReplaceMode(text, regex);
    renderGroupsMode(list);

    clearTimeout(historyDebounce);
    historyDebounce = setTimeout(() => {
      RegexCoreStorage.pushHistory(pattern, flags);
    }, 1500);
  }

  function renderPlain(text) {
    els.outputView.textContent = text;
  }

  function renderReplaceMode(text, regex) {
    if (!regex) {
      els.replaceView.textContent = text;
      els.replaceCount.textContent = "0 substitutions";
      return;
    }
    const { result, count } = RegexCoreEngine.renderReplace(
      text,
      regex,
      els.replaceInput.value,
    );
    els.replaceView.textContent = result;
    els.replaceCount.textContent = `${count} substitution${count === 1 ? "" : "s"}`;
  }

  function renderGroupsMode(matches) {
    const withGroups = matches.filter((m) => m.groups.length > 0);
    els.groupCount.textContent = `${withGroups.length} match${withGroups.length === 1 ? "" : "es"} with groups`;
    els.emptyGroupsHint.hidden = withGroups.length > 0;

    if (withGroups.length) {
      els.groupsView.innerHTML = RegexCoreEngine.renderGroupsHTML(withGroups);
    } else {
      els.groupsView.innerHTML = "";
    }
  }

  function setBadge(count, truncated) {
    els.matchBadge.textContent = truncated
      ? `${RegexCoreEngine.MAX_MATCHES.toLocaleString()}+ matches`
      : pluralize(count, "match");
    els.matchBadge.classList.toggle("zero", count === 0);
    els.statMatches.textContent = truncated
      ? `${RegexCoreEngine.MAX_MATCHES.toLocaleString()}+ matches`
      : pluralize(count, "match");

    els.matchBadge.classList.remove("pop");
    void els.matchBadge.offsetWidth;
    els.matchBadge.classList.add("pop");
  }

  function setStatus(state, label) {
    els.statusChip.dataset.state = state;
    els.statusLabel.textContent = label;
  }

  function updateSummary(pattern, flags) {
    els.regexSummary.textContent = pattern
      ? `/${pattern}/${flags}`
      : "// awaiting pattern";
  }

  function updateTextStats(text) {
    const chars = text.length;
    const lines = text === "" ? 0 : text.split("\n").length;
    els.charCount.textContent = `${chars.toLocaleString()} chars`;
    els.statChars.textContent = `${chars.toLocaleString()} chars`;
    els.statLines.textContent = `${lines} line${lines === 1 ? "" : "s"}`;
  }

  function setMode(mode) {
    currentMode = mode;
    els.tabs.forEach((tab) => {
      const isActive = tab.dataset.mode === mode;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", isActive);
    });
    els.paneHighlight.hidden = mode !== "highlight";
    els.paneReplace.hidden = mode !== "replace";
    els.paneGroups.hidden = mode !== "groups";
    RegexCoreStorage.saveSettings({ lastMode: mode });
  }

  function runUtility(key) {
    const result = RegexCoreUtilities.runUtility(key, els.testText.value);

    if (result.newText !== undefined) {
      els.testText.value = result.newText;
      if (result.pattern) {
        els.patternInput.value = result.pattern;
        setFlags(result.flags);
      }
      render();
    }
    showToast(result.message);
  }

  function applyLibraryEntry(key) {
    const entry = RegexCoreUtilities.getLibraryEntry(key);
    if (!entry) return;
    els.patternInput.value = entry.pattern;
    setFlags(entry.flags);
    render();
    showToast(`Loaded: ${entry.label}`);
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2400);
  }

  function flashButton(btn, label) {
    const original = btn.textContent;
    btn.textContent = label;
    btn.classList.add("ok");
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove("ok");
    }, 1400);
  }

  async function copyText(text, successLabel = "✓ Copied", btn = null) {
    if (!text.trim()) {
      showToast("Nothing to copy.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      fallbackCopy(text);
    }
    showToast("Copied to clipboard.");
    if (btn) flashButton(btn, successLabel);
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      /* noop */
    }
    document.body.removeChild(ta);
  }

  function openDrawer() {
    renderHistoryList();
    els.historyDrawer.classList.add("open");
    els.historyDrawer.setAttribute("aria-hidden", "false");
    els.drawerBackdrop.hidden = false;
  }

  function closeDrawer() {
    els.historyDrawer.classList.remove("open");
    els.historyDrawer.setAttribute("aria-hidden", "true");
    els.drawerBackdrop.hidden = true;
  }

  function renderHistoryList() {
    const history = RegexCoreStorage.getHistory();
    if (!history.length) {
      els.historyList.innerHTML =
        '<li class="history-empty">No patterns yet. Start typing!</li>';
      return;
    }
    els.historyList.innerHTML = history
      .map(
        (h, i) => `
        <li class="history-item" data-index="${i}">
          <span class="history-pattern">/${RegexCoreEngine.escapeHtml(h.pattern)}/</span>
          <span class="history-flags">${RegexCoreEngine.escapeHtml(h.flags)}</span>
        </li>`,
      )
      .join("");
  }

  function loadHistoryEntry(index) {
    const history = RegexCoreStorage.getHistory();
    const entry = history[index];
    if (!entry) return;
    els.patternInput.value = entry.pattern;
    setFlags(entry.flags);
    render();
    closeDrawer();
    showToast("Pattern loaded from history.");
  }

  function exportHistory() {
    const json = RegexCoreStorage.exportHistory();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `regexcore-history-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("History exported.");
  }

  function importHistory() {
    els.importFile.click();
  }

  function handleImportFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const count = RegexCoreStorage.importHistory(e.target.result);
        renderHistoryList();
        showToast(`Imported ${count} pattern${count === 1 ? "" : "s"}.`);
      } catch (err) {
        showToast(`Import failed: ${err.message}`);
      }
    };
    reader.readAsText(file);
  }

  function openModal() {
    els.shortcutsModal.hidden = false;
  }

  function closeModal() {
    els.shortcutsModal.hidden = true;
  }

  function syncScroll() {
    const src = els.testText;
    const dst = els.outputScroll;
    const range = src.scrollHeight - src.clientHeight;
    const ratio = range > 0 ? src.scrollTop / range : 0;
    dst.scrollTop = ratio * (dst.scrollHeight - dst.clientHeight);
  }

  function wireEvents() {
    els.patternInput.addEventListener("input", scheduleRender);
    els.testText.addEventListener("input", scheduleRender);
    FLAG_LIST.forEach((f) => f.box.addEventListener("change", scheduleRender));
    els.replaceInput.addEventListener("input", scheduleRender);

    els.librarySelect.addEventListener("change", (e) => {
      if (e.target.value) {
        applyLibraryEntry(e.target.value);
        e.target.value = "";
      }
    });

    els.testText.addEventListener("scroll", syncScroll);

    els.testText.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      target.value =
        target.value.slice(0, start) + "  " + target.value.slice(end);
      target.selectionStart = target.selectionEnd = start + 2;
      scheduleRender();
    });

    document.querySelectorAll(".tool[data-utility]").forEach((btn) => {
      btn.addEventListener("click", () => runUtility(btn.dataset.utility));
    });

    els.copyBtn.addEventListener("click", () =>
      copyText(els.outputView.innerText, "✓ Copied", els.copyBtn),
    );
    els.copyReplaceBtn.addEventListener("click", () =>
      copyText(els.replaceView.textContent, "✓ Copied", els.copyReplaceBtn),
    );
    els.copyGroupsBtn.addEventListener("click", () => {
      const json = RegexCoreEngine.groupsToJSON(
        lastMatches.filter((m) => m.groups.length > 0),
      );
      copyText(json, "✓ Copied", els.copyGroupsBtn);
    });

    els.applyReplaceBtn.addEventListener("click", () => {
      if (!lastRegex) {
        showToast("No valid pattern to apply.");
        return;
      }
      const { result, count } = RegexCoreEngine.renderReplace(
        els.testText.value,
        lastRegex,
        els.replaceInput.value,
      );
      els.testText.value = result;
      render();
      showToast(`Applied ${count} substitution${count === 1 ? "" : "s"}.`);
    });

    els.clearBtn.addEventListener("click", () => {
      els.testText.value = "";
      render();
      els.testText.focus();
      showToast("Input cleared.");
    });

    els.sampleBtn.addEventListener("click", () => {
      els.testText.value = SAMPLE_TEXT;
      render();
      showToast("Sample text loaded.");
    });

    els.tabs.forEach((tab) => {
      tab.addEventListener("click", () => setMode(tab.dataset.mode));
    });

    els.historyBtn.addEventListener("click", openDrawer);
    els.closeDrawerBtn.addEventListener("click", closeDrawer);
    els.drawerBackdrop.addEventListener("click", closeDrawer);
    els.clearHistoryBtn.addEventListener("click", () => {
      RegexCoreStorage.clearHistory();
      renderHistoryList();
      showToast("History cleared.");
    });
    els.exportBtn.addEventListener("click", exportHistory);
    els.importBtn.addEventListener("click", importHistory);
    els.importFile.addEventListener("change", (e) => {
      if (e.target.files[0]) handleImportFile(e.target.files[0]);
      e.target.value = "";
    });
    els.historyList.addEventListener("click", (e) => {
      const item = e.target.closest(".history-item");
      if (item) loadHistoryEntry(Number(item.dataset.index));
    });

    els.shortcutsBtn.addEventListener("click", openModal);
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (e) => {
      const isInput = e.target.matches("input, textarea, select");

      if (e.key === "Escape") {
        if (!els.shortcutsModal.hidden) {
          closeModal();
          return;
        }
        if (els.historyDrawer.classList.contains("open")) {
          closeDrawer();
          return;
        }
      }

      if (e.key === "?" && !isInput) {
        e.preventDefault();
        openModal();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        render();
        showToast("Pattern re-evaluated.");
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "h") {
        e.preventDefault();
        openDrawer();
        return;
      }

      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "c"
      ) {
        e.preventDefault();
        if (currentMode === "highlight") copyText(els.outputView.innerText);
        else if (currentMode === "replace")
          copyText(els.replaceView.textContent);
        else if (currentMode === "groups")
          copyText(RegexCoreEngine.groupsToJSON(lastMatches));
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
        e.preventDefault();
        els.testText.value = "";
        render();
        showToast("Input cleared.");
        return;
      }

      if (e.altKey && ["1", "2", "3"].includes(e.key)) {
        e.preventDefault();
        const modes = ["highlight", "replace", "groups"];
        setMode(modes[Number(e.key) - 1]);
        return;
      }
    });
  }

  function init() {
    els.testText.value = SAMPLE_TEXT;
    els.patternInput.value = RegexCoreUtilities.LIBRARY.emails.pattern;
    setFlags("g");

    const settings = RegexCoreStorage.getSettings();
    setMode(settings.lastMode || "highlight");

    wireEvents();
    render();
  }

  init();
})();
