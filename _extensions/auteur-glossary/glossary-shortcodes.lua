-- _extensions/glossary/glossary-shortcodes.lua
-- Quarto shortcodes: {{< term key >}} and {{< glossary-table category="..." >}}

local glossary_store = nil
local trackback_cache = nil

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

local function load_glossary(meta)
  return load_glossary_store(meta).data
end

local function escape_attr(str)
  if not str then return "" end
  return (str:gsub("&", "&amp;"):gsub('"', "&quot;"):gsub("<", "&lt;"):gsub(">", "&gt;"))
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

local function shorten_doc_title(title)
  if not title then return "" end
  if title:match("Blueprint") or title:match("Conceptual Model") then
    return "Blueprint"
  elseif title:match("Overview") then
    return "Overview"
  elseif title:match("Block Rules") then
    return "Block Rules"
  elseif title:match("Execution Director") then
    return "Execution Director"
  elseif title:match("Taxonomy") then
    return "Taxonomy"
  elseif title:match("Directorial Workflows") or title:match("Workflows") then
    return "Workflows"
  elseif title:match("Script Supervisor") or title:match("Supervisor") then
    return "Supervisor Audit"
  elseif title:match("Macro%-States and Sub%-States") then
    return "Macro-States"
  elseif title:match("Reading and editing") then
    return "Reading & editing"
  elseif title:match("Grocery Run") then
    return "Grocery Run"
  elseif title:match("Timing and timestamps") then
    return "Timing"
  elseif title:match("Document structure") then
    return "Document structure"
  elseif title:match("Reference scripts") then
    return "Reference scripts"
  else
    return title:gsub("^The%s+", "")
  end
end

-- Automated Trackback Discovery Engine:
-- Scans project articles for [phrase]{term="key"} and {{< term key >}}
local function build_trackbacks(meta)
  if trackback_cache then
    return trackback_cache
  end

  trackback_cache = {}

  -- Discover reader pages from the navigation manifest. Do not traverse private folders.
  local root = resolve_project_root() or "."
  local manifest = io.open(root .. "/_quarto.yml", "r")
  if not manifest then
    quarto.log.warning("Quarto Glossary: Could not locate _quarto.yml for trackbacks.")
    return trackback_cache
  end
  local candidate_files, seen = {}, {}
  for line in manifest:lines() do
    local path = line:match("href:%s+([%w_./%-]+%.q?md)%s*$")
    if path and not seen[path] and path ~= "glossary/index.qmd" then
      table.insert(candidate_files, path)
      seen[path] = true
    end
  end
  manifest:close()

  for _, rel_path in ipairs(candidate_files) do
    local f = assert(io.open(root .. "/" .. rel_path, "r"))
    local content = f:read("*all")
    f:close()
    if content then
      -- Extract doc title from frontmatter
      local doc_title = rel_path:match("([^/]+)$") or rel_path
      local fm_title = content:match("^%-%-%-.-title:%s*[\"']?([^\"'\r\n]+)[\"']?.-%-%-%-")
      if fm_title then
        doc_title = fm_title:gsub("^✅%s*", ""):gsub("%s*$", "")
      end

      local filename = rel_path:match("([^/]+)$")
      local html_rel = "../" .. rel_path:gsub("%.qmd$", ".html"):gsub("%.md$", ".html")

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
            current_section_id = nil -- Only explicit IDs are stable across edits.
          end
        end

        -- Look for term attributes or shortcodes
        local function register_mention(term_k)
          trackback_cache[term_k] = trackback_cache[term_k] or {}
          local sec_name = current_section_title or doc_title
          local anchor_target = html_rel .. (current_section_id and ("#" .. current_section_id) or "")
          local label = doc_title .. " (§ " .. sec_name .. ")"

          local short_doc = shorten_doc_title(doc_title)
          local compact_label = short_doc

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
              label = label,
              compact_label = compact_label,
              full_label = label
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

local function build_dictionary_block(target_cat, data, trackbacks)
  local target_str = nil
  if target_cat then
    if type(target_cat) == "string" then
      target_str = target_cat:lower()
    else
      target_str = pandoc.utils.stringify(target_cat):lower()
    end
    if target_str == "" then target_str = nil end
  end

  local keys = {}
  for k, v in pairs(data) do
    if type(v) == "table" and not k:match("^_") then
      local cat = v.category and pandoc.utils.stringify(v.category):lower() or nil
      if not target_str or (cat and cat == target_str) then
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

  local entry_divs = {}

  for _, k in ipairs(keys) do
    local entry = data[k]
    local term_inlines = entry.term or { pandoc.Str(k) }
    
    -- Headword: Clean serif term with hover-only '#' permalink and right-aligned ref status
    local term_link = pandoc.Link(
      term_inlines,
      "#" .. k,
      "",
      pandoc.Attr("", {"glossary-title-link"}, {{"aria-label", "Direct link to " .. k}})
    )

    local perm_hash = pandoc.Link(
      { pandoc.Str("#") },
      "#" .. k,
      "Direct link to this term",
      pandoc.Attr("", {"glossary-anchor-hash"}, {{"aria-hidden", "true"}, {"tabindex", "-1"}})
    )

    local title_group_inlines = { term_link }

    -- Simple Symbol (clean, baseline-aligned right beside the term)
    if entry.symbol then
      local sym_str = pandoc.utils.stringify(entry.symbol)
      local has_brackets = sym_str:match("^%[.-%]$") or sym_str:match("^%(.-%)$")
      local sym_inlines = {}
      if not has_brackets then
        table.insert(sym_inlines, pandoc.Str("("))
      end
      for _, inl in ipairs(entry.symbol) do
        table.insert(sym_inlines, inl)
      end
      if not has_brackets then
        table.insert(sym_inlines, pandoc.Str(")"))
      end

      table.insert(title_group_inlines, pandoc.Space())
      table.insert(title_group_inlines, pandoc.Span(sym_inlines, pandoc.Attr("", {"glossary-symbol-simple"})))
    end

    table.insert(title_group_inlines, pandoc.Space())
    table.insert(title_group_inlines, perm_hash)

    local tb_list = trackbacks[k]
    local ref_count = tb_list and #tb_list or 0
    local is_referenced = ref_count > 0
    local status_label = is_referenced and (ref_count == 1 and "1 ref" or (tostring(ref_count) .. " refs")) or "unreferenced"
    local status_class = is_referenced and "glossary-ref-status is-ref" or "glossary-ref-status is-unref"

    local header_main = pandoc.Span(title_group_inlines, pandoc.Attr("", {"glossary-header-main"}))
    local status_span = pandoc.Span({ pandoc.Str(status_label) }, pandoc.Attr("", {status_class}))

    local header_div = pandoc.Div(
      { pandoc.Plain({ header_main, status_span }) },
      pandoc.Attr("", {"glossary-card-header"})
    )

    -- Body: Compact Brief and Detail text
    local body_children = {}

    if entry.brief then
      local brief_div = pandoc.Div({ pandoc.Plain(entry.brief) }, pandoc.Attr("", {"glossary-card-brief"}))
      table.insert(body_children, brief_div)
    end

    local detail_content = entry.detail or entry.def
    if detail_content then
      local detail_div = pandoc.Div({ pandoc.Plain(detail_content) }, pandoc.Attr("", {"glossary-card-detail"}))
      table.insert(body_children, detail_div)
    end

    local body_div = pandoc.Div(body_children, pandoc.Attr("", {"glossary-card-body"}))

    -- Footer: Compact horizontal wrapping trackback row (no <br> inside flex)
    local footer_div = nil
    if is_referenced then
      local links = {}
      for _, tb in ipairs(tb_list) do
        table.insert(links, pandoc.Link(
          {pandoc.Str("↗"), pandoc.Space(), pandoc.Str(tb.compact_label)},
          tb.url, tb.full_label, pandoc.Attr("", {"glossary-card-trackback"})))
      end
      footer_div = pandoc.Div({pandoc.Plain(links)}, pandoc.Attr("", {"glossary-card-footer"}))
    end

    local card_children = { header_div, body_div }
    if footer_div then
      table.insert(card_children, footer_div)
    end

    local state_class = is_referenced and "is-referenced" or "is-unreferenced"
    local card_div = pandoc.Div(
      card_children,
      pandoc.Attr(k, {"glossary-card", state_class}, {{"data-ref-count", tostring(ref_count)}})
    )
    table.insert(entry_divs, card_div)
  end

  local dict_div = pandoc.Div(entry_divs, pandoc.Attr("", {"glossary-dictionary"}))
  return { dict_div }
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

local function is_truthy_meta(val)
  if val == nil then return false end
  if type(val) == "boolean" then return val end
  local s = pandoc.utils.stringify(val):lower()
  return s == "true" or s == "yes" or s == "1"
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

    local store = load_glossary_store(meta)
    local entry = store.data[term_key]

    if not entry then
      quarto.log.warning("Quarto Glossary: Term key not found in glossary.yml: " .. term_key)
      return pandoc.Str(pandoc.utils.stringify(display_text or term_key))
    end

    local rendered = get_rendered_entry(store, term_key, entry)

    local label = display_text or rendered.term_title
    label = pandoc.utils.stringify(label)

    local active = meta and is_truthy_meta(meta["glossary-popovers"])
    if not quarto.doc.is_format("html") then
      return pandoc.Str(label)
    end

    if not active then
      local summary = entry.brief and pandoc.utils.stringify(entry.brief) or (entry.detail and pandoc.utils.stringify(entry.detail) or "")
      local tip = summary ~= ""
        and ("Defined in Glossary — " .. rendered.term_title .. ": " .. summary)
        or ("Defined in Glossary: " .. rendered.term_title)
      local ref_html = string.format(
        '<span class="glossary-ref" data-glossary-key="%s" title="%s">%s</span>',
        escape_attr(term_key),
        escape_attr(tip),
        escape_attr(label)
      )
      return pandoc.RawInline("html", ref_html)
    end

    local raw_html = string.format(
      '<span class="glossary-term" tabindex="0" role="button" aria-expanded="false" data-glossary-key="%s" data-glossary-title="%s" data-glossary-brief="%s" data-glossary-detail="%s" data-glossary-def="%s" data-glossary-anchor="%s">%s</span>',
      escape_attr(term_key),
      rendered.title_attr,
      rendered.brief_attr,
      rendered.detail_attr,
      rendered.def_attr,
      rendered.anchor_attr,
      escape_attr(label)
    )

    return pandoc.RawInline("html", raw_html)
  end,

  ["glossary-table"] = function(args, kwargs, meta)
    local raw_cat = kwargs.category or args[1]
    local target_cat = raw_cat and pandoc.utils.stringify(raw_cat) or nil
    local data = load_glossary(meta)
    local trackbacks = build_trackbacks(meta)
    return build_dictionary_block(target_cat, data, trackbacks)
  end,

  ["glossary-entries"] = function(args, kwargs, meta)
    local raw_cat = kwargs.category or args[1]
    local target_cat = raw_cat and pandoc.utils.stringify(raw_cat) or nil
    local data = load_glossary(meta)
    local trackbacks = build_trackbacks(meta)
    return build_dictionary_block(target_cat, data, trackbacks)
  end,

  ["glossary-dictionary"] = function(args, kwargs, meta)
    local raw_cat = kwargs.category or args[1]
    local target_cat = raw_cat and pandoc.utils.stringify(raw_cat) or nil
    local data = load_glossary(meta)
    local trackbacks = build_trackbacks(meta)
    return build_dictionary_block(target_cat, data, trackbacks)
  end
}
