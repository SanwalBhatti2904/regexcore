const RegexCoreEngine = (() => {
  "use strict";

  const MAX_MATCHES = 10000;

  const HTML_ESCAPES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
  }

  function compileRegex(pattern, flags) {
    try {
      return { regex: new RegExp(pattern, flags), error: null };
    } catch (err) {
      return { regex: null, error: err.message };
    }
  }

  function collectMatches(text, regex) {
    const list = [];

    if (!regex.global) {
      const m = regex.exec(text);
      if (m && m[0].length > 0) {
        list.push(buildMatchEntry(m));
      }
      return { list, truncated: false };
    }

    regex.lastIndex = 0;
    let m;
    let truncated = false;

    while ((m = regex.exec(text)) !== null) {
      if (m[0].length === 0) {
        regex.lastIndex = m.index + 1;
        continue;
      }
      list.push(buildMatchEntry(m));
      if (list.length >= MAX_MATCHES) {
        truncated = true;
        break;
      }
    }
    return { list, truncated };
  }

  function buildMatchEntry(matchArray) {
    const groups = [];
    for (let i = 1; i < matchArray.length; i++) {
      groups.push({
        index: i,
        name: matchArray.groups
          ? Object.keys(matchArray.groups).find(
              (k) => matchArray.groups[k] === matchArray[i],
            )
          : null,
        value: matchArray[i],
      });
    }
    return {
      index: matchArray.index,
      value: matchArray[0],
      groups,
    };
  }

  function renderHighlighted(text, matches) {
    const parts = [];
    let cursor = 0;

    matches.forEach((match, i) => {
      parts.push(escapeHtml(text.slice(cursor, match.index)));
      parts.push(
        `<mark class="hl ${i % 2 === 0 ? "hl-a" : "hl-b"}">${escapeHtml(match.value)}</mark>`,
      );
      cursor = match.index + match.value.length;
    });
    parts.push(escapeHtml(text.slice(cursor)));

    return parts.join("");
  }

  function renderReplace(text, regex, replacement) {
    if (!regex) return { result: text, count: 0 };

    let count = 0;
    let result;

    if (regex.global) {
      result = text.replace(regex, () => {
        count++;
        return replacement;
      });
    } else {
      result = text.replace(regex, () => {
        count++;
        return replacement;
      });
    }

    return { result, count };
  }

  function renderGroupsHTML(matches) {
    if (!matches.length) return "";

    return matches
      .map((m, i) => {
        const groupsHTML = m.groups.length
          ? m.groups
              .map(
                (g) => `
              <div class="group-item">
                <span class="group-label">${g.name ? `$${g.name}` : `$${g.index}`}</span>
                <span class="group-value ${g.value === undefined ? "empty" : ""}">${
                  g.value === undefined
                    ? "(undefined)"
                    : escapeHtml(g.value || "(empty)")
                }</span>
              </div>`,
              )
              .join("")
          : '<div class="group-item"><span class="group-value empty">No capture groups</span></div>';

        return `
          <div class="group-match">
            <div class="group-match-head">
              <span class="group-match-index">Match ${i + 1} @ ${m.index}</span>
              <span class="group-match-full">${escapeHtml(m.value)}</span>
            </div>
            <div class="group-list">${groupsHTML}</div>
          </div>`;
      })
      .join("");
  }

  function groupsToJSON(matches) {
    return JSON.stringify(
      matches.map((m) => ({
        index: m.index,
        match: m.value,
        groups: m.groups.map((g) => ({
          index: g.index,
          name: g.name,
          value: g.value,
        })),
      })),
      null,
      2,
    );
  }

  return {
    MAX_MATCHES,
    escapeHtml,
    compileRegex,
    collectMatches,
    renderHighlighted,
    renderReplace,
    renderGroupsHTML,
    groupsToJSON,
  };
})();
