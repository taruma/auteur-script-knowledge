// Quarto runs this post-render script with its bundled Deno.
// Slims _site/search.json by removing duplicate/hidden Auteur script copies & UI chrome
// and expands glossary/index.html into individual term entries.

interface SearchEntry {
  objectID: string;
  href: string;
  title: string;
  section: string;
  text: string;
  crumbs?: string[];
}

const checkMode = Deno.args[0] === "--check";
const output = (checkMode ? Deno.args[1] : Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR")) || "_site";
const searchPath = `${output}/search.json`;

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

const SKIP_TAGS = new Set([
  "script", "style", "svg", "noscript", "template",
  "textarea", "button", "video", "audio", "select", "option",
]);

const SKIP_CLASSES = new Set([
  "auteur-full-modal",
  "auteur-modal",
  "auteur-card-plain-view",
  "auteur-plain-view",
  "auteur-card-controls",
  "auteur-action-group",
  "auteur-card-pills",
  "auteur-card-player",
  "auteur-stage-close",
  "auteur-full-modal-actions",
  "auteur-card-caret",
  "auteur-seg-toggle",
  "auteur-copy-btn",
  "auteur-toggle-btn",
  "anchorjs-link",
  "as-video-controls",
  "glossary-card-footer",
  "glossary-anchor-hash",
  "glossary-ref-status",
  "quarto-title-meta",
  "quarto-title-breadcrumbs",
  "quarto-secondary-nav",
  "page-navigation",
  "as-edge-reopen",
  "as-edge-close",
]);

const BLOCK_TAGS = new Set([
  "p", "div", "section", "article", "header", "footer", "aside", "nav", "main",
  "h1", "h2", "h3", "h4", "h5", "h6", "li", "dt", "dd", "tr", "td", "th",
  "pre", "blockquote", "figcaption", "figure", "br", "hr", "table", "ul", "ol",
]);

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  hellip: "…",
  rarr: "→",
  larr: "←",
  nearr: "↗",
  middot: "·",
  deg: "°",
  times: "×",
  minus: "−",
};

function decodeEntities(raw: string): string {
  return raw
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&([a-zA-Z]+);/g, (full, name) => NAMED_ENTITIES[name] ?? full);
}

function getAttr(attrs: string, name: string): string | undefined {
  const re = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = re.exec(attrs);
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
}

function hasSkippedClass(attrs: string): boolean {
  const cls = getAttr(attrs, "class");
  if (!cls) return false;
  for (const token of cls.split(/\s+/)) {
    if (SKIP_CLASSES.has(token)) return true;
  }
  return false;
}

const TOKEN_RE = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)(\s[^>]*?)?\/?>|([^<]+)/g;

function extractCleanText(html: string, skipSectionIds?: Set<string>): string {
  const parts: string[] = [];
  const skipStack: string[] = [];
  TOKEN_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(html)) !== null) {
    const full = match[0];
    if (full.startsWith("<!--")) continue;

    const rawTag = match[1];
    if (!rawTag) {
      if (skipStack.length === 0) {
        parts.push(match[3]);
      }
      continue;
    }

    const tag = rawTag.toLowerCase();
    const isClosing = full.startsWith("</");
    const selfClosing = full.endsWith("/>") || VOID_TAGS.has(tag);

    if (isClosing) {
      if (skipStack.length > 0 && skipStack[skipStack.length - 1] === tag) {
        skipStack.pop();
      } else if (skipStack.length === 0 && BLOCK_TAGS.has(tag)) {
        parts.push(" ");
      }
      continue;
    }

    const attrs = match[2] ?? "";
    if (skipStack.length > 0) {
      if (!selfClosing && skipStack[skipStack.length - 1] === tag) {
        // Track nested identical tag depth by pushing same tag name
        skipStack.push(tag);
      }
      continue;
    }

    const secId = tag === "section" ? getAttr(attrs, "id") : undefined;
    const shouldSkip =
      SKIP_TAGS.has(tag) ||
      hasSkippedClass(attrs) ||
      (secId !== undefined && skipSectionIds?.has(secId) === true);

    if (shouldSkip) {
      if (!selfClosing) skipStack.push(tag);
      continue;
    }

    if (BLOCK_TAGS.has(tag)) {
      parts.push(" ");
    }
  }

  return decodeEntities(parts.join(""))
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findElementInnerHtml(
  html: string,
  predicate: (tag: string, attrs: string) => boolean,
): { start: number; end: number; inner: string; tag: string; attrs: string } | null {
  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(html)) !== null) {
    const full = match[0];
    if (full.startsWith("<!--") || full.startsWith("</") || !match[1]) continue;
    const tag = match[1].toLowerCase();
    const attrs = match[2] ?? "";
    if (!predicate(tag, attrs)) continue;

    const innerStart = match.index + full.length;
    if (full.endsWith("/>") || VOID_TAGS.has(tag)) {
      return { start: match.index, end: innerStart, inner: "", tag, attrs };
    }

    let depth = 1;
    let scan: RegExpExecArray | null;
    while ((scan = TOKEN_RE.exec(html)) !== null) {
      const sfull = scan[0];
      if (sfull.startsWith("<!--") || !scan[1]) continue;
      const stag = scan[1].toLowerCase();
      if (stag !== tag) continue;
      if (sfull.startsWith("</")) {
        depth--;
        if (depth === 0) {
          return {
            start: match.index,
            end: scan.index + sfull.length,
            inner: html.slice(innerStart, scan.index),
            tag,
            attrs,
          };
        }
      } else if (!sfull.endsWith("/>") && !VOID_TAGS.has(stag)) {
        depth++;
      }
    }
  }
  return null;
}

function expandGlossaryEntries(glossaryHtml: string, introEntry: SearchEntry): SearchEntry[] {
  const results: SearchEntry[] = [introEntry];
  const sectionMatches = [
    ...glossaryHtml.matchAll(/<section\s+id="(sec-glossary-[^"]+)"[^>]*>/g),
  ];

  for (let i = 0; i < sectionMatches.length; i++) {
    const secId = sectionMatches[i][1];
    const secEl = findElementInnerHtml(
      glossaryHtml,
      (tag, attrs) => tag === "section" && getAttr(attrs, "id") === secId,
    );
    if (!secEl) continue;

    const h2Match = secEl.inner.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
    const rawCat = h2Match ? extractCleanText(h2Match[1]) : secId;
    const categoryLabel = rawCat.replace(/^\d+\.\s*/, "").trim();

    const cardStarts = [
      ...secEl.inner.matchAll(/<div\s+id="([a-z0-9_]+)"\s+class="glossary-card[^"]*"[^>]*>/g),
    ];
    for (const cm of cardStarts) {
      const termId = cm[1];
      const cardEl = findElementInnerHtml(
        secEl.inner,
        (tag, attrs) => tag === "div" && getAttr(attrs, "id") === termId,
      );
      if (!cardEl) continue;

      const titleEl = findElementInnerHtml(
        cardEl.inner,
        (tag, attrs) => tag === "a" && (getAttr(attrs, "class") ?? "").includes("glossary-title-link"),
      );
      const symbolEl = findElementInnerHtml(
        cardEl.inner,
        (tag, attrs) => (getAttr(attrs, "class") ?? "").includes("glossary-card-symbol"),
      );
      const briefEl = findElementInnerHtml(
        cardEl.inner,
        (tag, attrs) => (getAttr(attrs, "class") ?? "").includes("glossary-card-brief"),
      );
      const detailEl = findElementInnerHtml(
        cardEl.inner,
        (tag, attrs) => (getAttr(attrs, "class") ?? "").includes("glossary-card-detail"),
      );

      const termTitle = titleEl ? extractCleanText(titleEl.inner) : termId;
      const symbolText = symbolEl ? extractCleanText(symbolEl.inner) : "";
      const bodyParts = [
        briefEl ? extractCleanText(briefEl.inner) : "",
        detailEl ? extractCleanText(detailEl.inner) : "",
      ].filter(Boolean);

      results.push({
        objectID: `glossary/index.html#${termId}`,
        href: `glossary/index.html#${termId}`,
        title: termTitle,
        section: symbolText ? `${categoryLabel} · ${symbolText}` : categoryLabel,
        text: bodyParts.join(" "),
        crumbs: ["Glossary", categoryLabel],
      });
    }
  }

  return results;
}

function normalizeCrumbs(page: string, crumbs?: string[]): string[] | undefined {
  if (!crumbs || crumbs.length === 0) return crumbs;
  const isStartPage = page === "index.html" || page.startsWith("start/");
  if (crumbs[0] === "Start here" && crumbs.length > 1 && !isStartPage) {
    return crumbs.slice(1);
  }
  return crumbs;
}

const rawJson = await Deno.readTextFile(searchPath);
const entries = JSON.parse(rawJson) as SearchEntry[];

if (checkMode) {
  const glossaryCount = entries.filter((e) => e.objectID.startsWith("glossary/index.html#")).length;
  const bogusStart = entries.filter((e) => {
    const page = e.objectID.split("#")[0];
    const isStartPage = page === "index.html" || page.startsWith("start/");
    return !isStartPage && e.crumbs?.[0] === "Start here";
  });
  const badHits = entries.filter(
    (e) =>
      e.text.includes("auteur-card-controls") ||
      e.text.includes("Show script Full script") ||
      e.text.includes("Show script Hide video Full script"),
  );
  if (glossaryCount < 20) {
    throw new Error(`Expected individual glossary term entries in ${searchPath}, found ${glossaryCount}.`);
  }
  if (bogusStart.length > 0) {
    throw new Error(`Found ${bogusStart.length} entries with bogus leading "Start here" crumb.`);
  }
  if (badHits.length > 0) {
    throw new Error(`Found ${badHits.length} unoptimized search entries containing card UI chrome.`);
  }
  console.log(
    `Checked search.json: ${entries.length} entries (${glossaryCount} glossary terms), ${(rawJson.length / 1024).toFixed(1)} KB.`,
  );
  Deno.exit(0);
}

const NEEDS_CLEAN_RE =
  /auteur-full-modal|auteur-card-plain-view|auteur-plain-view|auteur-card-controls|auteur-action-group|auteur-raw-script/;

const pageHtmlCache = new Map<string, string | null>();
async function loadPage(page: string): Promise<string | null> {
  if (!pageHtmlCache.has(page)) {
    try {
      pageHtmlCache.set(page, await Deno.readTextFile(`${output}/${page}`));
    } catch (err) {
      if (err instanceof Deno.errors.NotFound) {
        pageHtmlCache.set(page, null);
      } else {
        throw err;
      }
    }
  }
  return pageHtmlCache.get(page)!;
}

// Group section IDs by page so intro / parent entries skip child indexed sections
const pageSectionIds = new Map<string, Set<string>>();
for (const entry of entries) {
  const [page, fragment] = entry.objectID.split("#");
  if (!pageSectionIds.has(page)) pageSectionIds.set(page, new Set());
  if (fragment) pageSectionIds.get(page)!.add(fragment);
}

const nextEntries: SearchEntry[] = [];
let glossaryHandled = false;
let cleanedCount = 0;

for (const entry of entries) {
  const [page, fragment] = entry.objectID.split("#");

  if (page === "glossary/index.html") {
    if (!glossaryHandled) {
      glossaryHandled = true;
      const gHtml = await loadPage(page);
      if (gHtml) {
        const rawIntro = entries.find((e) => e.objectID === "glossary/index.html") ?? entry;
        const introEntry = { ...rawIntro, crumbs: normalizeCrumbs(page, rawIntro.crumbs) };
        nextEntries.push(...expandGlossaryEntries(gHtml, introEntry));
        continue;
      }
    } else {
      continue;
    }
  }

  const pageHtml = await loadPage(page);
  if (pageHtml && NEEDS_CLEAN_RE.test(pageHtml)) {
    const allIds = pageSectionIds.get(page) ?? new Set<string>();
    const skipIds = new Set<string>();
    for (const id of allIds) {
      if (id !== fragment) skipIds.add(id);
    }

    const container = fragment
      ? findElementInnerHtml(pageHtml, (tag, attrs) => tag === "section" && getAttr(attrs, "id") === fragment)
      : findElementInnerHtml(pageHtml, (tag, attrs) => tag === "main" && getAttr(attrs, "id") === "quarto-document-content");

    if (container) {
      let cleanText = extractCleanText(container.inner, skipIds);
      if (!fragment) {
        const titleHeader = findElementInnerHtml(
          container.inner,
          (tag, attrs) => tag === "header" && getAttr(attrs, "id") === "title-block-header",
        );
        if (titleHeader) {
          const headerText = extractCleanText(titleHeader.inner);
          if (headerText && cleanText.startsWith(headerText)) {
            cleanText = cleanText.slice(headerText.length).trim();
          }
        }
      }
      if (cleanText.length < entry.text.length) cleanedCount++;
      nextEntries.push({ ...entry, crumbs: normalizeCrumbs(page, entry.crumbs), text: cleanText });
      continue;
    }
  }

  nextEntries.push({
    ...entry,
    crumbs: normalizeCrumbs(page, entry.crumbs),
    text: entry.text.replace(/\s+/g, " ").trim(),
  });
}

const outJson = JSON.stringify(nextEntries);
await Deno.writeTextFile(searchPath, outJson);
const pct = (((rawJson.length - outJson.length) / rawJson.length) * 100).toFixed(1);
console.log(
  `Optimized search.json: ${entries.length} -> ${nextEntries.length} entries (${cleanedCount} sections cleaned), ${(rawJson.length / 1024).toFixed(1)} KB -> ${(outJson.length / 1024).toFixed(1)} KB (-${pct}%).`,
);
