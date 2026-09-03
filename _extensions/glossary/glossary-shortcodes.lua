-- _extensions/glossary/glossary-shortcodes.lua
-- Quarto shortcodes: {{< term key >}} and {{< glossary-table category="..." >}}

local glossary_cache = nil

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

local function to_markdown(inlines)
  if not inlines then return "" end
  if type(inlines) == "string" then return inlines end
  local p = pandoc.Pandoc({pandoc.Plain(inlines)})
  local md = pandoc.write(p, "markdown")
  return md:gsub("%s+$", ""):gsub("\n", " ")
end

local function to_html(inlines)
  if not inlines then return "" end
  if type(inlines) == "string" then return inlines end
  local p = pandoc.Pandoc({pandoc.Plain(inlines)})
  local html = pandoc.write(p, "html")
  return html:gsub("^<p>", ""):gsub("</p>%s*$", ""):gsub("%s+$", ""):gsub("\n", " ")
end

return {
  ["term"] = function(args, kwargs, meta)
    local raw_key = args[1] or kwargs.key
    local term_key = raw_key and pandoc.utils.stringify(raw_key) or ""
    local raw_disp = kwargs.display or args[2]
    local display_text = raw_disp and pandoc.utils.stringify(raw_disp) or nil

    if not term_key or term_key == "" then
      return pandoc.Null()
    end

    local data = load_glossary(meta)
    local entry = data[term_key]

    if not entry then
      quarto.log.warning("Quarto Glossary: Term key not found in glossary.yml: " .. term_key)
      return pandoc.Str(pandoc.utils.stringify(display_text or term_key))
    end

    local term_title = entry.term and pandoc.utils.stringify(entry.term) or term_key
    local symbol_html = entry.symbol and (" (" .. to_html(entry.symbol) .. ")") or ""
    local def_html = entry.def and to_html(entry.def) or ""

    local raw_anchor = entry.anchor and pandoc.utils.stringify(entry.anchor) or ("grammar/glossary.html#" .. term_key)
    local anchor_html = raw_anchor:gsub("%.qmd", ".html")
    if not anchor_html:match("^/") and not anchor_html:match("^https?://") then
      anchor_html = "/" .. anchor_html
    end

    local label = display_text or term_title
    label = pandoc.utils.stringify(label)

    if not quarto.doc.is_format("html") then
      return pandoc.Str(label)
    end

    local title_attr = escape_attr(term_title .. symbol_html)
    local def_attr = escape_attr(def_html)
    local anchor_attr = escape_attr(anchor_html)

    local raw_html = string.format(
      '<span class="glossary-term" tabindex="0" role="button" data-glossary-key="%s" data-glossary-title="%s" data-glossary-def="%s" data-glossary-anchor="%s">%s</span>',
      escape_attr(term_key),
      title_attr,
      def_attr,
      anchor_attr,
      escape_attr(label)
    )

    return pandoc.RawInline("html", raw_html)
  end,

  ["glossary-table"] = function(args, kwargs, meta)
    local target_cat = kwargs.category or (args[1] and pandoc.utils.stringify(args[1])) or nil
    local data = load_glossary(meta)

    local keys = {}
    for k, v in pairs(data) do
      if type(v) == "table" and not k:match("^_") then
        local cat = v.category and pandoc.utils.stringify(v.category) or nil
        if not target_cat or (cat and cat:lower() == target_cat:lower()) then
          table.insert(keys, k)
        end
      end
    end

    if #keys == 0 then
      return pandoc.Null()
    end

    -- Sort keys by order if present, else by term name
    table.sort(keys, function(a, b)
      local order_a = data[a].order and tonumber(pandoc.utils.stringify(data[a].order)) or 999
      local order_b = data[b].order and tonumber(pandoc.utils.stringify(data[b].order)) or 999
      if order_a ~= order_b then
        return order_a < order_b
      end
      local name_a = data[a].term and pandoc.utils.stringify(data[a].term) or a
      local name_b = data[b].term and pandoc.utils.stringify(data[b].term) or b
      return name_a:lower() < name_b:lower()
    end)

    local md_lines = {
      "| Term | Definition & Directorial Scope | Theoretical Anchor |",
      "|---|---|---|"
    }

    for _, k in ipairs(keys) do
      local entry = data[k]
      local term_str = entry.term and pandoc.utils.stringify(entry.term) or k
      local symbol_str = ""
      if entry.symbol then
        local sym_md = to_markdown(entry.symbol)
        symbol_str = " (" .. sym_md .. ")"
      end
      local term_cell = string.format('<span id="%s"></span>**%s**%s', k, term_str, symbol_str)

      local def_str = entry.def and to_markdown(entry.def) or ""
      local scope_str = entry.scope and (" *" .. to_markdown(entry.scope) .. "*") or ""
      local boundary_str = ""
      if entry.boundary then
        boundary_str = "<br><span class='glossary-boundary'><strong>Boundary:</strong> " .. to_markdown(entry.boundary) .. "</span>"
      end
      local def_cell = def_str .. scope_str .. boundary_str

      local anchor_url = entry.anchor and pandoc.utils.stringify(entry.anchor) or ""
      local anchor_label = entry.anchor_label and pandoc.utils.stringify(entry.anchor_label) or nil
      if not anchor_label and anchor_url ~= "" then
        anchor_label = anchor_url:match("([^/]+)$") or "Theory"
      end

      local anchor_cell = ""
      if anchor_url ~= "" and anchor_label then
        anchor_cell = string.format("[%s](%s)", anchor_label, anchor_url)
      end

      -- Clean pipes and newlines for markdown table
      term_cell = term_cell:gsub("\n", " "):gsub("|", "\\|")
      def_cell = def_cell:gsub("\n", " "):gsub("|", "\\|")
      anchor_cell = anchor_cell:gsub("\n", " "):gsub("|", "\\|")

      table.insert(md_lines, string.format("| %s | %s | %s |", term_cell, def_cell, anchor_cell))
    end

    local table_md = table.concat(md_lines, "\n") .. "\n"
    local parsed = pandoc.read(table_md, "markdown")
    return parsed.blocks
  end
}
