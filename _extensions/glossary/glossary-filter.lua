-- _extensions/glossary/glossary-filter.lua
-- Pandoc filter for native bracketed spans: [phrase]{term="key"} or [Term]{.term}

local glossary_cache = nil
local deps_included = false

local function add_deps()
  -- Assets are statically registered in _quarto.yml to avoid duplicate injection
end

local function load_glossary(meta)
  if glossary_cache then
    return glossary_cache
  end

  local candidate_paths = {}
  if meta and meta.glossary and meta.glossary.path then
    table.insert(candidate_paths, pandoc.utils.stringify(meta.glossary.path))
  end

  table.insert(candidate_paths, "grammar/glossary.yml")
  table.insert(candidate_paths, "../grammar/glossary.yml")
  table.insert(candidate_paths, "glossary.yml")
  table.insert(candidate_paths, "../glossary.yml")

  local content = nil
  for _, p in ipairs(candidate_paths) do
    local f = io.open(p, "r")
    if f then
      content = f:read("*all")
      f:close()
      break
    end
  end

  if not content then
    quarto.log.warning("Quarto Glossary: Could not locate glossary YAML file.")
    glossary_cache = {}
    return glossary_cache
  end

  local doc = pandoc.read("---\n" .. content .. "\n---\n", "markdown")
  glossary_cache = doc.meta or {}
  return glossary_cache
end

local function escape_attr(str)
  if not str then return "" end
  return str:gsub('"', "&quot;")
end

function Meta(meta)
  add_deps()
  return meta
end

function Span(span)
  local term_key = span.attributes["term"] or span.attributes["key"]
  
  if not term_key and span.classes:includes("term") then
    local content_text = pandoc.utils.stringify(span.content)
    if content_text and #content_text > 0 then
      term_key = content_text:lower():gsub("%s+", "_"):gsub("[^%w_]", "")
    end
  end

  if not term_key then
    return span
  end

  local data = load_glossary(PANDOC_DOCUMENT and PANDOC_DOCUMENT.meta)
  local entry = data[term_key]

  if not entry then
    quarto.log.warning("Quarto Glossary: Term key not found in glossary.yml: " .. term_key)
    return span
  end

  local term_title = entry.term and pandoc.utils.stringify(entry.term) or term_key
  local symbol = entry.symbol and (" " .. pandoc.utils.stringify(entry.symbol)) or ""
  local def_text = entry.def and pandoc.utils.stringify(entry.def) or ""
  local scope = entry.scope and ("<div class='glossary-popover-scope'><strong>Scope:</strong> " .. pandoc.utils.stringify(entry.scope) .. "</div>") or ""
  local boundary = entry.boundary and ("<div class='glossary-popover-boundary'><strong>Boundary:</strong> " .. pandoc.utils.stringify(entry.boundary) .. "</div>") or ""
  
  local raw_anchor = entry.anchor and pandoc.utils.stringify(entry.anchor) or ("grammar/glossary.html#" .. term_key)
  local anchor_html = raw_anchor:gsub("%.qmd", ".html")
  if not anchor_html:match("^/") and not anchor_html:match("^https?://") then
    anchor_html = "/" .. anchor_html
  end

  -- If non-HTML output, degrade gracefully
  if not quarto.doc.is_format("html") then
    if #span.content == 0 then
      return pandoc.Str(term_title)
    end
    return span
  end

  add_deps()

  local title_attr = escape_attr(term_title .. symbol)
  local def_attr = escape_attr(def_text)
  local anchor_attr = escape_attr(anchor_html)

  local open_tag = string.format(
    '<span class="glossary-term" tabindex="0" role="button" data-glossary-key="%s" data-glossary-title="%s" data-glossary-def="%s" data-glossary-anchor="%s">',
    escape_attr(term_key),
    title_attr,
    def_attr,
    anchor_attr
  )

  local inlines = pandoc.List({pandoc.RawInline("html", open_tag)})
  if #span.content > 0 then
    inlines:extend(span.content)
  else
    inlines:insert(pandoc.Str(term_title))
  end
  inlines:insert(pandoc.RawInline("html", "</span>"))

  return inlines
end
