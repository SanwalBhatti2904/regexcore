const RegexCoreUtilities = (() => {
  'use strict';

  const LIBRARY = {
    emails: {
      label: 'Email addresses',
      pattern: String.raw`[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}`,
      flags: 'g',
    },
    urls: {
      label: 'URLs (http/https)',
      pattern: String.raw`https?:\/\/[^\s"'<>)\]]+`,
      flags: 'g',
    },
    phones: {
      label: 'Phone numbers',
      pattern: String.raw`(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}`,
      flags: 'g',
    },
    ipv4: {
      label: 'IPv4 addresses',
      pattern: String.raw`\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b`,
      flags: 'g',
    },
    hexColor: {
      label: 'Hex color codes',
      pattern: String.raw`#(?:[0-9a-fA-F]{3}){1,2}\b`,
      flags: 'g',
    },
    slug: {
      label: 'URL slugs',
      pattern: String.raw`[a-z0-9]+(?:-[a-z0-9]+)*`,
      flags: 'g',
    },
    uuid: {
      label: 'UUIDs',
      pattern: String.raw`\b[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b`,
      flags: 'gi',
    },
    htmlTags: {
      label: 'HTML tags',
      pattern: String.raw`<\/?[a-zA-Z][^>]*>`,
      flags: 'g',
    },
    quoted: {
      label: 'Quoted strings',
      pattern: String.raw`"[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*'`,
      flags: 'g',
    },
    numbers: {
      label: 'Numbers (int + float)',
      pattern: String.raw`-?\b\d+(?:\.\d+)?\b`,
      flags: 'g',
    },
    whitespace: {
      label: 'Whitespace runs',
      pattern: String.raw`\s+`,
      flags: 'g',
    },
  };

  function getLibraryEntry(key) {
    return LIBRARY[key] || null;
  }

  function toSnakeCase(str) {
    return str
      .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
      .toLowerCase();
  }

  const UTILITIES = {
    urls: {
      run(text) {
        const found = text.match(new RegExp(LIBRARY.urls.pattern, 'g')) || [];
        if (!found.length) return { message: 'No URLs found in the input.' };
        return {
          newText: found.join('\n'),
          pattern: LIBRARY.urls.pattern,
          flags: 'g',
          message: `Extracted ${found.length} URL${found.length === 1 ? '' : 's'} — pattern loaded.`,
        };
      },
    },
    emails: {
      run(text) {
        const found = text.match(new RegExp(LIBRARY.emails.pattern, 'g')) || [];
        if (!found.length) return { message: 'No email addresses found in the input.' };
        return {
          newText: found.join('\n'),
          pattern: LIBRARY.emails.pattern,
          flags: 'g',
          message: `Extracted ${found.length} email${found.length === 1 ? '' : 's'} — pattern loaded.`,
        };
      },
    },
    'strip-html': {
      run(text) {
        const tags = text.match(/<[^>]*>/g) || [];
        if (!tags.length) return { message: 'No HTML tags found.' };
        return {
          newText: text.replace(/<[^>]*>/g, ''),
          message: `Stripped ${tags.length} HTML tag${tags.length === 1 ? '' : 's'}.`,
        };
      },
    },
    snake: {
      run(text) {
        const converted = toSnakeCase(text);
        if (converted === text) return { message: 'No camelCase identifiers detected.' };
        return { newText: converted, message: 'Converted camelCase → snake_case.' };
      },
    },
    dedupe: {
      run(text) {
        const lines = text.split('\n');
        const seen = new Set();
        const unique = lines.filter((line) => {
          if (seen.has(line)) return false;
          seen.add(line);
          return true;
        });
        const removed = lines.length - unique.length;
        if (removed === 0) return { message: 'No duplicate lines found.' };
        return {
          newText: unique.join('\n'),
          message: `Removed ${removed} duplicate line${removed === 1 ? '' : 's'}.`,
        };
      },
    },
    'sort-lines': {
      run(text) {
        const lines = text.split('\n');
        const sorted = [...lines].sort((a, b) => a.localeCompare(b));
        const changed = sorted.join('\n') !== text;
        if (!changed) return { message: 'Lines are already sorted.' };
        return { newText: sorted.join('\n'), message: 'Lines sorted alphabetically.' };
      },
    },
  };

  function runUtility(key, text) {
    const util = UTILITIES[key];
    if (!util) return { message: 'Unknown utility.' };
    return util.run(text);
  }

  return {
    LIBRARY,
    getLibraryEntry,
    runUtility,
  };
})();