-- _extensions/glossary/glossary-shortcodes.lua
-- Quarto shortcodes: {{< term key >}} and {{< glossary-table category="..." >}}

local glossary_cache = nil
local trackback_cache = nil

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

-- Automated Trackback Discovery Engine:
-- Scans project articles for [phrase]{term="key"} and {{< term key >}}
local function build_trackbacks(meta)
  if trackback_cache then
    return trackback_cache
  end

  trackback_cache = {}

  local candidate_files = {
    "grammar/conceptual_model.qmd",
    "grammar/overview.qmd",
    "grammar/block_rules.md",
    "grammar/execution_director.md",
    "grammar/tag_taxonomy.md",
    "grammar/directorial_workflows.md",
    "grammar/script_supervisor_audit.md"
  }

  for _, rel_path in ipairs(candidate_files) do
    local content = nil
    local prefixes = {"", "../", "../../"}
    for _, pref in ipairs(prefixes) do
      local test_path = pref .. rel_path
      local f = io.open(test_path, "r")
      if f then
        content = f:read("*all")
        f:close()
        break
      end
    end

    if content then
      -- Extract doc title from frontmatter
      local doc_title = rel_path:match("([^/]+)$") or rel_path
      local fm_title = content:match("^%-%-%-.-title:%s*[\"']?([^\"'\r\n]+)[\"']?.-%-%-%-")
      if fm_title then
        doc_title = fm_title:gsub("^✅%s*", ""):gsub("%s*$", "")
      end

      local html_rel = "/" .. rel_path:gsub("%.qmd$", ".html"):gsub("%.md$", ".html")

      local current_section_title = nil
      local current_section_id = nil

      for line in content:gmatch("[^\r\n]+") do
        -- Heading detection (track main ## and ### sections only, ignoring nested callouts or cards)
        local hashes, h_content = line:match("^(#+)%s+(.-)%s*$")
        if hashes and h_content and #hashes <= 3 and not h_content:match("View Full") then
          local title_part, id_part = h_content:match("^(.-)%s*{#([^}]+)}%s*$")
          if title_part and id_part then
            current_section_title = title_part:gsub("{[^}]+}", ""):gsub("^%*+", ""):gsub("%*+$", ""):gsub("%s*$", "")
            current_section_id = id_part
          else
            local clean_h = h_content:gsub("{[^}]+}", ""):gsub("^%*+", ""):gsub("%*+$", ""):gsub("%s*$", "")
            current_section_title = clean_h
            current_section_id = clean_h:lower():gsub("%s+", "-"):gsub("[^%w%-]", "")
          end
        end

        -- Look for term attributes or shortcodes
        local function register_mention(term_k)
          trackback_cache[term_k] = trackback_cache[term_k] or {}
          local sec_name = current_section_title or doc_title
          local anchor_target = html_rel .. (current_section_id and ("#" .. current_section_id) or "")
          local label = doc_title .. " (§ " .. sec_name .. ")"

          local exists = false
          for _, tb in ipairs(trackback_cache[term_k]) do
            if tb.url == anchor_target then
              exists = true
              break
            end
          end
          if not exists then
            table.insert(trackback_cache[term_k], {
              url = anchor_target,
              label = label
            })
          end
        end

        for term_k in line:gmatch('term=["\']([%w_]+)["\']') do
          register_mention(term_k)
        end
        for term_k in line:gmatch('key=["\']([%w_]+)["\']') do
          register_mention(term_k)
        end
        for term_k in line:gmatch('{{<%s*term%s+([%w_]+)') do
          register_mention(term_k)
        end
      end
    end
  end

  return trackback_cache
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
    
    local brief_html = entry.brief and to_html(entry.brief) or ""
    local detail_html = entry.detail and to_html(entry.detail) or ""
    local legacy_def = entry.def and to_html(entry.def) or ""

    local anchor_html = "/grammar/glossary.html#" .. term_key

    local label = display_text or term_title
    label = pandoc.utils.stringify(label)

    if not quarto.doc.is_format("html") then
      return pandoc.Str(label)
    end

    local title_attr = escape_attr(term_title .. symbol_html)
    local brief_attr = escape_attr(brief_html)
    local detail_attr = escape_attr(detail_html)
    local def_attr = escape_attr(legacy_def)
    local anchor_attr = escape_attr(anchor_html)

    local raw_html = string.format(
      '<span class="glossary-term" tabindex="0" role="button" data-glossary-key="%s" data-glossary-title="%s" data-glossary-brief="%s" data-glossary-detail="%s" data-glossary-def="%s" data-glossary-anchor="%s">%s</span>',
      escape_attr(term_key),
      title_attr,
      brief_attr,
      detail_attr,
      def_attr,
      anchor_attr,
      escape_attr(label)
    )

    return pandoc.RawInline("html", raw_html)
  end,

  ["glossary-table"] = function(args, kwargs, meta)
    local target_cat = kwargs.category or (args[1] and pandoc.utils.stringify(args[1])) or nil
    local data = load_glossary(meta)
    local trackbacks = build_trackbacks(meta)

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

    -- Sort keys alphabetically by term name
    table.sort(keys, function(a, b)
      local name_a = data[a].term and pandoc.utils.stringify(data[a].term) or a
      local name_b = data[b].term and pandoc.utils.stringify(data[b].term) or b
      return name_a:lower() < name_b:lower()
    end)

    local md_lines = {
      "| Term | Definition & Directorial Context | Trackback Source |",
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

      -- 2-part definition: brief (bold lead) + detail
      local def_parts = {}
      if entry.brief then
        table.insert(def_parts, "**" .. to_markdown(entry.brief) .. "**")
      end
      if entry.detail then
        table.insert(def_parts, "<br><span class='glossary-table-detail'>" .. to_markdown(entry.detail) .. "</span>")
      end
      if #def_parts == 0 and entry.def then
        table.insert(def_parts, to_markdown(entry.def))
      end
      local def_cell = table.concat(def_parts, " ")

      -- Automated Trackback Lookup
      local tb_list = trackbacks[k]
      local anchor_cell = ""
      if tb_list and #tb_list > 0 then
        local links = {}
        for _, tb in ipairs(tb_list) do
          table.insert(links, string.format("[%s](%s)", tb.label, tb.url))
        end
        anchor_cell = table.concat(links, "<br>")
      else
        anchor_cell = "<span class='glossary-uncited'>Uncited in active chapters</span>"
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
