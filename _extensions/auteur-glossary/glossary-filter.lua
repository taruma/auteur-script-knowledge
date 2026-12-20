-- _extensions/glossary/glossary-filter.lua
-- Pandoc filter for native bracketed spans: [phrase]{term="key"} or [Term]{.term}

local glossary_store = nil
local popovers_enabled = false

local function is_truthy_meta(val)
  if val == nil then return false end
  if type(val) == "boolean" then return val end
  local s = pandoc.utils.stringify(val):lower()
  return s == "true" or s == "yes" or s == "1"
end

local function add_deps()
  -- Assets are statically registered in _quarto.yml to avoid duplicate injection
end

local function load_glossary_store(meta)
  if glossary_store then
    return glossary_store
  end

  local candidate_paths = {quarto.project.directory .. "/glossary/glossary.yml"}
  if meta and meta.glossary and meta.glossary.path then
    table.insert(candidate_paths, pandoc.utils.stringify(meta.glossary.path))
  end

  table.insert(candidate_paths, "glossary/glossary.yml")
  table.insert(candidate_paths, "../glossary/glossary.yml")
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
    glossary_store = { data = {}, rendered = {} }
    return glossary_store
  end

  local doc = pandoc.read("---\n" .. content .. "\n---\n", "markdown")
  glossary_store = { data = doc.meta or {}, rendered = {} }
  return glossary_store
end

local function escape_attr(str)
  if not str then return "" end
  return (str:gsub("&", "&amp;"):gsub('"', "&quot;"):gsub("<", "&lt;"):gsub(">", "&gt;"))
end

local function to_html(inlines)
  if not inlines then return "" end
  if type(inlines) == "string" then return inlines end
  local p = pandoc.Pandoc({pandoc.Plain(inlines)})
  local html = pandoc.write(p, "html")
  return html:gsub("^<p>", ""):gsub("</p>%s*$", ""):gsub("%s+$", ""):gsub("\n", " ")
end

local function get_rendered_entry(store, term_key, entry)
  local cached = store.rendered[term_key]
  if cached then
    return cached
  end

  local term_title = entry.term and pandoc.utils.stringify(entry.term) or term_key
  local symbol_html = entry.symbol and (" (" .. to_html(entry.symbol) .. ")") or ""

  local brief_html = entry.brief and to_html(entry.brief) or ""
  local detail_html = entry.detail and to_html(entry.detail) or ""
  local legacy_def = entry.def and to_html(entry.def) or ""

  local anchor_html = "/glossary/index.html#" .. term_key

  local rendered = {
    term_title = term_title,
    title_attr = escape_attr(term_title .. symbol_html),
    brief_attr = escape_attr(brief_html),
    detail_attr = escape_attr(detail_html),
    def_attr = escape_attr(legacy_def),
    anchor_attr = escape_attr(anchor_html)
  }
  store.rendered[term_key] = rendered
  return rendered
end

function Meta(meta)
  popovers_enabled = is_truthy_meta(meta["glossary-popovers"])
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

  local meta = PANDOC_DOCUMENT and PANDOC_DOCUMENT.meta or nil
  local active = popovers_enabled or (meta and is_truthy_meta(meta["glossary-popovers"]))

  -- Non-HTML output or book pages without glossary-popovers: true render plain text
  -- while keeping source tags available for Master Glossary trackbacks.
  if not quarto.doc.is_format("html") or not active then
    if #span.content > 0 then
      return span.content
    end
    local store = load_glossary_store(meta)
    local entry = store.data[term_key]
    if entry then
      return pandoc.Str(get_rendered_entry(store, term_key, entry).term_title)
    end
    return pandoc.Str(term_key)
  end

  local store = load_glossary_store(meta)
  local entry = store.data[term_key]

  if not entry then
    quarto.log.warning("Quarto Glossary: Term key not found in glossary.yml: " .. term_key)
    return span
  end

  local rendered = get_rendered_entry(store, term_key, entry)

  local open_tag = string.format(
    '<span class="glossary-term" tabindex="0" role="button" aria-expanded="false" data-glossary-key="%s" data-glossary-title="%s" data-glossary-brief="%s" data-glossary-detail="%s" data-glossary-def="%s" data-glossary-anchor="%s">',
    escape_attr(term_key),
    rendered.title_attr,
    rendered.brief_attr,
    rendered.detail_attr,
    rendered.def_attr,
    rendered.anchor_attr
  )

  local inlines = pandoc.List({pandoc.RawInline("html", open_tag)})
  if #span.content > 0 then
    inlines:extend(span.content)
  else
    inlines:insert(pandoc.Str(rendered.term_title))
  end
  inlines:insert(pandoc.RawInline("html", "</span>"))

  return inlines
end

return {
  { Meta = Meta },
  { Span = Span }
}
