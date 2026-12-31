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

local function resolve_project_root()
  if quarto and quarto.project and quarto.project.directory and quarto.project.directory ~= "" then
    return quarto.project.directory
  end
  if quarto and quarto.project and quarto.project.offset and quarto.project.offset ~= "" and quarto.project.offset ~= "." then
    return quarto.project.offset
  end
  if PANDOC_SCRIPT_FILE then
    local normalized = PANDOC_SCRIPT_FILE:gsub("\\", "/")
    local root = normalized:match("^(.*)/_extensions/auteur%-glossary/[^/]+$")
    if root and root ~= "" then
      return root
    end
  end
  return nil
end

local function load_glossary_store(meta)
  if glossary_store then
    return glossary_store
  end

  local candidate_paths = {}
  local root = resolve_project_root()
  if root then
    table.insert(candidate_paths, root .. "/glossary/glossary.yml")
  end
  if meta and meta.glossary and meta.glossary.path then
    table.insert(candidate_paths, pandoc.utils.stringify(meta.glossary.path))
  end

  table.insert(candidate_paths, "glossary/glossary.yml")
  table.insert(candidate_paths, "../glossary/glossary.yml")
  table.insert(candidate_paths, "../../glossary/glossary.yml")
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

local function plain_brief(entry)
  if entry.brief then
    return pandoc.utils.stringify(entry.brief)
  end
  if entry.detail then
    return pandoc.utils.stringify(entry.detail)
  end
  return ""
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

  -- Non-HTML output degrades to plain text
  if not quarto.doc.is_format("html") then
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

  -- Book / learning pages (glossary-popovers not enabled): calm non-clickable
  -- visual marker with native hover hint, distinct from clickable prose links.
  if not active then
    local summary = plain_brief(entry)
    local tip = summary ~= ""
      and ("Defined in Glossary — " .. rendered.term_title .. ": " .. summary)
      or ("Defined in Glossary: " .. rendered.term_title)
    local open_ref = string.format(
      '<span class="glossary-ref" data-glossary-key="%s" title="%s">',
      escape_attr(term_key),
      escape_attr(tip)
    )
    local out = pandoc.List({pandoc.RawInline("html", open_ref)})
    if #span.content > 0 then
      out:extend(span.content)
    else
      out:insert(pandoc.Str(rendered.term_title))
    end
    out:insert(pandoc.RawInline("html", "</span>"))
    return out
  end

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
