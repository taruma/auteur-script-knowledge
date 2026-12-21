-- _extensions/auteur/card-core.lua
-- Shared renderer for {{< auteur-card ... >}} and ```{.auteur-card ...} blocks.

local M = {}

local shared_cache = nil
if package and package.loaded then
  shared_cache = package.loaded["__auteur_card_data_cache"]
  if not shared_cache then
    shared_cache = {}
    package.loaded["__auteur_card_data_cache"] = shared_cache
  end
else
  shared_cache = {}
end
local card_counter = 0

local EXECUTION_HEADERS = {
  EXECUTION = true,
  TIMELINE = true,
  BEATS = true,
  SHOTLIST = true
}

local function escape_html(str)
  if not str then return "" end
  local map = {
    ["&"] = "&amp;",
    ["<"] = "&lt;",
    [">"] = "&gt;",
    ['"'] = "&quot;",
    ["'"] = "&#39;"
  }
  return (tostring(str):gsub("[&<>\"']", map))
end

local function trim(str)
  if not str then return "" end
  return (str:match("^%s*(.-)%s*$") or "")
end

local function is_false_flag(val)
  if val == nil then return false end
  local low = trim(tostring(val)):lower()
  return low == "false" or low == "none" or low == "off" or low == "hide" or low == "hidden"
end

local function inline_html(raw)
  if not raw or trim(raw) == "" then return "" end
  local doc = pandoc.read(raw, "markdown")
  if not doc.blocks or #doc.blocks == 0 then return "" end
  local html = pandoc.write(doc, "html")
  return (html:gsub("^%s*<p>", ""):gsub("</p>%s*$", ""):gsub("%s+$", ""))
end

local function project_dir()
  if quarto and quarto.project and quarto.project.directory then
    return quarto.project.directory
  end
  return "."
end

local function resolve_root(rel)
  local offset = (quarto and quarto.project and quarto.project.offset) or "."
  if offset == "." or offset == "" then
    return rel
  end
  return offset .. "/" .. rel
end

local function get_project_cache()
  local root = project_dir()
  local entry = shared_cache[root]
  if not entry then
    entry = { meta = nil, files = {}, parsed_by_path = {}, footage_cues = {} }
    shared_cache[root] = entry
  end
  return entry
end

local function read_file(path)
  local f = io.open(path, "r")
  if not f then return nil end
  local content = f:read("*all")
  f:close()
  return (content:gsub("\r\n", "\n"):gsub("\r", "\n"):gsub("\n$", ""))
end

local function read_file_cached(path)
  local pc = get_project_cache()
  local cached = pc.files[path]
  if cached ~= nil then
    return cached or nil
  end
  local content = read_file(path)
  pc.files[path] = content ~= nil and content or false
  return content
end

local function load_site_meta()
  local pc = get_project_cache()
  if pc.meta then return pc.meta end
  local content = read_file_cached(project_dir() .. "/scripts/_metadata.yml")
  if not content then
    pc.meta = { footage = {}, scripts = {} }
    return pc.meta
  end
  local doc = pandoc.read("---\n" .. content .. "\n---\n", "markdown")
  local m = doc.meta or {}
  pc.meta = {
    footage = m.footage or {},
    scripts = m.scripts or {}
  }
  return pc.meta
end

M.load_site_meta = load_site_meta

local function meta_str(entry, key)
  if not entry or entry[key] == nil then return nil end
  return pandoc.utils.stringify(entry[key])
end

-- Extract aesthetic tokens declared in AESTHETIC block
local function extract_aesthetic_tokens(staging_blocks)
  local tokens, seen = {}, {}
  for _, sb in ipairs(staging_blocks) do
    if sb.name == "AESTHETIC" then
      for _, line in ipairs(sb.lines) do
        for tok in line:gmatch("%-%>%s*([%w_%-]+)") do
          if not seen[tok] then
            seen[tok] = true
            table.insert(tokens, tok)
          end
        end
        for tok in line:gmatch("→%s*([%w_%-]+)") do
          if not seen[tok] then
            seen[tok] = true
            table.insert(tokens, tok)
          end
        end
      end
    end
  end
  table.sort(tokens, function(a, b) return #a > #b end)
  return tokens
end

-- Extract character labels declared as "@ref as LABEL"
local function extract_character_names(staging_blocks)
  local names, seen = {}, {}
  local stop = {
    BOTH = true, ALL = true, THE = true, AND = true, WITH = true,
    FOR = true, FROM = true, INTO = true, UNDER = true, NEAR = true,
    SCENE = true, PART = true
  }
  local function add_name(raw)
    local clean = trim(raw)
    if #clean >= 2 and not stop[clean:upper()] then
      local upper = clean:upper()
      local title = clean:sub(1, 1):upper() .. clean:sub(2):lower()
      if not seen[upper] then seen[upper] = true; table.insert(names, upper) end
      if not seen[title] then seen[title] = true; table.insert(names, title) end
    end
  end
  for _, sb in ipairs(staging_blocks) do
    for _, line in ipairs(sb.lines) do
      for name in line:gmatch("@[%w_%-]+%s+[aA][sS]%s+([A-Za-z0-9_%-]+)") do
        add_name(name)
      end
    end
  end
  table.sort(names, function(a, b) return #a > #b end)
  return names
end

local function tag_variant(inner)
  local up = trim(inner):upper()
  if up:match("^CAM") or up == "FOCUS" or up == "AXIS" then
    return "cam"
  elseif up == "VFX" or up == "ENV" or up == "LIGHT" or up == "SPEED" or up == "TRANS" then
    return "fx"
  elseif up == "STATE IN" or up == "STATE OUT" then
    return "bound"
  end
  return "act"
end

local function format_tags(text, tokens, names)
  local result = escape_html(text)
  result = result:gsub("%[([%w%s_%-]+)%]", function(inner)
    return '<span class="auteur-tag-chip auteur-tag-' .. tag_variant(inner) .. '">[' .. inner .. ']</span>'
  end)
  result = result:gsub("(@[%w_%-]+)", '<strong class="auteur-ref">%1</strong>')
  for _, tok in ipairs(tokens) do
    local esc_tok = escape_html(tok)
    result = result:gsub("(%f[%w]" .. esc_tok .. "%f[%W])", '<strong class="auteur-token">%1</strong>')
  end
  for _, name in ipairs(names) do
    local esc_name = escape_html(name)
    result = result:gsub("(%f[A-Za-z]" .. esc_name .. "%f[^A-Za-z])", '<strong class="auteur-char">%1</strong>')
  end
  return result
end

local function format_staging_content(block_name, lines, tokens, names)
  local out = {}
  if block_name == "AESTHETIC" then
    for _, line in ipairs(lines) do
      local t = trim(line)
      if t ~= "" then
        local escaped = escape_html(t)
        local key, rest = escaped:match("^([%w%s_%-]+:)(.*)$")
        if key and rest then
          escaped = '<strong class="auteur-key">' .. key .. '</strong>' .. rest
        end
        escaped = escaped:gsub("(%-%&gt;%s*)([%w_%-]+)", '%1<strong class="auteur-token">%2</strong>')
        escaped = escaped:gsub("(%-%>%s*)([%w_%-]+)", '%1<strong class="auteur-token">%2</strong>')
        escaped = escaped:gsub("%[([%w%s_%-]+)%]", '<strong class="auteur-tag">[%1]</strong>')
        escaped = escaped:gsub("(@[%w_%-]+)", '<strong class="auteur-ref">%1</strong>')
        for _, name in ipairs(names) do
          local esc_name = escape_html(name)
          escaped = escaped:gsub("(%f[A-Za-z]" .. esc_name .. "%f[^A-Za-z])", '<strong class="auteur-char">%1</strong>')
        end
        table.insert(out, escaped)
      end
    end
  else
    for _, line in ipairs(lines) do
      local t = trim(line)
      if t ~= "" then
        table.insert(out, format_tags(t, tokens, names))
      end
    end
  end
  return table.concat(out, "\n")
end

-- Structured AESTHETIC key/value renderer for the Full Script modal
local function format_aesthetic_grid(lines, names)
  local rows = {}
  local has_kv = false
  for _, line in ipairs(lines) do
    local t = trim(line)
    if t ~= "" then
      local key, val = t:match("^([%w%s_%-]+):%s*(.+)$")
      if key and val then
        has_kv = true
        local esc_val = escape_html(val)
        esc_val = esc_val:gsub("(%-%&gt;%s*)([%w_%-]+)", '%1<strong class="auteur-token">%2</strong>')
        esc_val = esc_val:gsub("(%-%>%s*)([%w_%-]+)", '%1<strong class="auteur-token">%2</strong>')
        esc_val = esc_val:gsub("%[([%w%s_%-]+)%]", function(inner)
          return '<span class="auteur-tag-chip auteur-tag-' .. tag_variant(inner) .. '">[' .. inner .. ']</span>'
        end)
        esc_val = esc_val:gsub("(@[%w_%-]+)", '<strong class="auteur-ref">%1</strong>')
        for _, name in ipairs(names) do
          local esc_name = escape_html(name)
          esc_val = esc_val:gsub("(%f[A-Za-z]" .. esc_name .. "%f[^A-Za-z])", '<strong class="auteur-char">%1</strong>')
        end
        table.insert(rows, '<div class="auteur-aes-row"><dt>' .. escape_html(trim(key)) .. '</dt><dd>' .. esc_val .. '</dd></div>')
      end
    end
  end
  if has_kv and #rows > 0 then
    return '<dl class="auteur-aes-grid">' .. table.concat(rows, "\n") .. '</dl>'
  end
  return nil
end

local function split_lines(str)
  local lines = {}
  for line in (str .. "\n"):gmatch("(.-)\r?\n") do
    table.insert(lines, line)
  end
  return lines
end

local function split_cues(line)
  local steps = {}
  local normalized = line:gsub("→", "->")
  local start = 1
  while true do
    local s, e = normalized:find("%s*%->%s*", start)
    if not s then
      local tail = trim(normalized:sub(start))
      if tail ~= "" then table.insert(steps, tail) end
      break
    end
    local seg = trim(normalized:sub(start, s - 1))
    if seg ~= "" then table.insert(steps, seg) end
    start = e + 1
  end
  return steps
end

local function format_dialogue(text)
  local speaker, verb, rest, words
  for _, v in ipairs({"says", "sings", "raps"}) do
    local sp, r, w = text:match("^([%w _%-]+)%s+" .. v .. "%s*(.-)%s*{([^}]+)}$")
    if sp then
      speaker, verb, rest, words = sp, v, r, w
      break
    end
  end
  if not speaker then return nil end
  speaker = trim(speaker)
  rest = trim(rest or "")
  local delivery = rest:match("(%b())") or ""
  local lang = trim((rest:gsub("%b()", "")))
  local parts = {
    '<span class="auteur-dlg">',
    '<span class="auteur-dlg-head">',
    '<strong class="auteur-dlg-speaker">' .. escape_html(speaker) .. '</strong>',
    ' <span class="auteur-dlg-meta">' .. escape_html(verb .. (lang ~= "" and (" " .. lang) or "")) .. '</span>'
  }
  if delivery ~= "" then
    table.insert(parts, ' <span class="auteur-dlg-delivery">' .. escape_html(delivery) .. '</span>')
  end
  table.insert(parts, '</span>')
  table.insert(parts, '<span class="auteur-dlg-line">“' .. escape_html(words) .. '”</span>')
  table.insert(parts, '</span>')
  return table.concat(parts)
end

local function format_cue(text, tokens, names)
  local prefix = ""
  local bracket, body = text:match("^(%[[^%]]+%])%s*(.*)$")
  if bracket and (bracket:match("%d:%d") or bracket:match("%d[sS]%]$")) then
    prefix = '<span class="auteur-time">' .. escape_html(bracket) .. '</span> '
    text = body
  end
  if text:match("^<[^<>]+>$") then
    return prefix .. '<span class="auteur-foley-chip">' .. escape_html(text) .. '</span>'
  elseif text:match("^%([^()]+%)$") then
    return prefix .. '<span class="auteur-score-chip">' .. escape_html(text) .. '</span>'
  elseif text:match("^【.+】$") then
    return prefix .. '<span class="auteur-inscription-chip">' .. escape_html(text) .. '</span>'
  elseif text:match("^[%w _%-]+%s+says[%s,].-{[^}]+}$") or
         text:match("^[%w _%-]+%s+sings[%s,].-{[^}]+}$") or
         text:match("^[%w _%-]+%s+raps[%s,].-{[^}]+}$") then
    local structured = format_dialogue(text)
    if structured then
      return prefix .. structured
    end
    return prefix .. '<span class="auteur-voice">' .. escape_html(text) .. '</span>'
  end
  return prefix .. format_tags(text, tokens, names)
end

local function json_str(s)
  local escaped = tostring(s or "")
    :gsub('\\', '\\\\')
    :gsub('"', '\\"')
    :gsub('\b', '\\b')
    :gsub('\f', '\\f')
    :gsub('\n', '\\n')
    :gsub('\r', '\\r')
    :gsub('\t', '\\t')
  return '"' .. escaped .. '"'
end

local function parse_clock_seconds(raw)
  if not raw then return nil end
  local h, m, s = raw:match("^(%d+):(%d+):(%d+%.?%d*)$")
  if h then
    return tonumber(h) * 3600 + tonumber(m) * 60 + tonumber(s)
  end
  m, s = raw:match("^(%d+):(%d+%.?%d*)$")
  if m then
    return tonumber(m) * 60 + tonumber(s)
  end
  return nil
end

local function parse_timestamp_bracket(bracket)
  if not bracket then return nil end
  local inner = trim(bracket:match("^%[(.+)%]$") or "")
  if inner == "" then return nil end
  local upper = inner:upper()
  -- [START AT 00:02] or [AT 00:02] or [START AT 00:02.5]
  local clock = upper:match("^START%s+AT%s+(%d+:%d+[:%d%.]*)$")
    or upper:match("^AT%s+(%d+:%d+[:%d%.]*)$")
    or upper:match("^(%d+:%d+[:%d%.]*)$")
  if clock then
    return parse_clock_seconds(clock)
  end
  -- [00:00.0 - 00:02.0] interval
  local start_clock = upper:match("^(%d+:%d+[:%d%.]*)%s*[%-%–]%s*%d+:%d+[:%d%.]*$")
  if start_clock then
    return parse_clock_seconds(start_clock)
  end
  -- [0.0s:2.0s] or [2.5s]
  local sec = upper:match("^(%d+%.?%d*)S%s*:%s*%d+%.?%d*S$")
    or upper:match("^(%d+%.?%d*)S$")
    or upper:match("^START%s+AT%s+(%d+%.?%d*)S$")
    or upper:match("^AT%s+(%d+%.?%d*)S$")
  if sec then
    return tonumber(sec)
  end
  return nil
end

local function snippet_preview(text)
  local s = trim((text or ""):gsub("%s+", " "))
  if #s > 58 then
    s = trim(s:sub(1, 55)) .. "…"
  end
  return s
end

-- Parse explicit shortcode cues="S5@11-15, S8@22-28" or "S8@00:22" without touching the script.
local function parse_time_token(tok)
  tok = trim(tok or "")
  if tok == "" then return nil end
  local clock = parse_clock_seconds(tok)
  if clock ~= nil then return clock end
  local num = tok:match("^(%d+%.?%d*)[sS]?$")
  return num and tonumber(num) or nil
end

local function parse_explicit_cues_json(raw)
  raw = trim(raw or "")
  if raw == "" then return nil end
  local items = {}
  for entry in raw:gmatch("[^,]+") do
    local seg = trim(entry)
    if seg ~= "" then
      local label, spec = seg:match("^(.-)%s*@%s*(.+)$")
      assert(label and spec, "auteur-card: invalid cue '" .. seg .. "' (expected e.g. S8@22 or S8@22-28)")
      label = trim(label)
      spec = trim(spec)
      local start_tok, end_tok = spec:match("^([^%-%–]+)%s*[%-%–]%s*([^%-%–]+)$")
      local t_start, t_end
      if start_tok and end_tok then
        t_start = parse_time_token(start_tok)
        t_end = parse_time_token(end_tok)
        assert(t_start and t_end and t_end > t_start,
          "auteur-card: invalid cue range '" .. seg .. "' (expected end > start)")
      else
        t_start = parse_time_token(spec)
        assert(t_start, "auteur-card: invalid cue time '" .. seg .. "'")
      end
      if t_end then
        table.insert(items, string.format(
          '{"t":%s,"end":%s,"label":%s,"text":""}',
          tostring(t_start), tostring(t_end), json_str(label)
        ))
      else
        table.insert(items, string.format(
          '{"t":%s,"label":%s,"text":""}',
          tostring(t_start), json_str(label)
        ))
      end
    end
  end
  if #items == 0 then return nil end
  return "[" .. table.concat(items, ",") .. "]"
end

local function extract_cues_json(execution_lines)
  if not execution_lines or #execution_lines == 0 then return nil end
  local items = {}
  for s_idx, line in ipairs(execution_lines) do
    local cues = split_cues(line)
    for c_idx, cue in ipairs(cues) do
      local bracket, body = trim(cue):match("^(%[[^%]]+%])%s*(.*)$")
      local sec = parse_timestamp_bracket(bracket)
      if sec ~= nil then
        local label = (c_idx == 1) and ("S" .. s_idx) or ("S" .. s_idx .. "." .. c_idx)
        local text = snippet_preview(body ~= "" and body or cue)
        table.insert(items, string.format(
          '{"t":%s,"label":%s,"text":%s}',
          tostring(sec), json_str(label), json_str(text)
        ))
      end
    end
  end
  if #items == 0 then return nil end
  return "[" .. table.concat(items, ",") .. "]"
end

local function has_macro_header(text)
  for _, line in ipairs(split_lines(text)) do
    local t = trim(line)
    if t ~= "" then
      local hdr = t:match("^%[([A-Z0-9 _%-]+)%]$")
      if hdr then return true end
    end
  end
  return false
end

local function parse_script(text)
  local lines = split_lines(text)
  local staging_blocks = {}
  local execution_lines = {}
  local exec_header = "EXECUTION"
  local in_execution = false
  local current_block = nil

  for _, line in ipairs(lines) do
    local t = trim(line)
    if not in_execution then
      local hdr = t:match("^%[([A-Z0-9 _%-]+)%]$")
      if hdr then
        hdr = trim(hdr)
        if EXECUTION_HEADERS[hdr] then
          in_execution = true
          exec_header = hdr
          current_block = nil
        else
          current_block = { name = hdr, lines = {} }
          table.insert(staging_blocks, current_block)
        end
      elseif current_block then
        if t ~= "" or #current_block.lines > 0 then
          table.insert(current_block.lines, line)
        end
      end
    else
      if t ~= "" then
        table.insert(execution_lines, t)
      end
    end
  end

  return staging_blocks, execution_lines, exec_header
end

local function get_parsed_script(path, raw_text)
  if path then
    local pc = get_project_cache()
    local cached = pc.parsed_by_path[path]
    if cached then return cached end
    local staging, execution, exec_header = parse_script(raw_text)
    cached = {
      staging = staging,
      execution = execution,
      exec_header = exec_header,
      tokens = nil,
      names = nil,
      cues_json = nil,
      cues_computed = false,
      raw_line_count = nil
    }
    pc.parsed_by_path[path] = cached
    return cached
  end
  local staging, execution, exec_header = parse_script(raw_text)
  return {
    staging = staging,
    execution = execution,
    exec_header = exec_header,
    tokens = nil,
    names = nil,
    cues_json = nil,
    cues_computed = false,
    raw_line_count = nil
  }
end

-- Split comma-separated tokens without breaking commas inside [...]
local function split_top_commas(str)
  local out, buf, depth = {}, {}, 0
  for i = 1, #str do
    local ch = str:sub(i, i)
    if ch == "[" then depth = depth + 1; table.insert(buf, ch)
    elseif ch == "]" then depth = math.max(0, depth - 1); table.insert(buf, ch)
    elseif ch == "," and depth == 0 then
      local tok = trim(table.concat(buf))
      if tok ~= "" then table.insert(out, tok) end
      buf = {}
    else
      table.insert(buf, ch)
    end
  end
  local tail = trim(table.concat(buf))
  if tail ~= "" then table.insert(out, tail) end
  return out
end

-- Parse an execution item list like "1,3,5", "1-3,8-12", "2.7-9", "S4.3-7"
-- Returns ordered map: line_num -> { whole = bool, cues = {idx->true} }
local function parse_exec_items(items_str, exec_map, total_lines, execution_lines)
  for _, raw_item in ipairs(split_top_commas(items_str)) do
    local item = trim(raw_item):gsub("^[sS]", "")
    -- Case 1: Sub-state range within one line: "4.3-7" or "4.3-4.7" or "4.3–4.7"
    local ln_s, c1_s, ln2_s, c2_s = item:match("^(%d+)%.(%d+)%s*[%-%–]%s*(%d+)%.(%d+)$")
    if ln_s then
      local l1, c1, l2, c2 = tonumber(ln_s), tonumber(c1_s), tonumber(ln2_s), tonumber(c2_s)
      assert(l1 == l2, "auteur-card: cross-line sub-state ranges not supported in '" .. raw_item .. "'")
      assert(l1 >= 1 and l1 <= total_lines, "auteur-card: line S" .. l1 .. " out of range (1-" .. total_lines .. ")")
      local max_c = #split_cues(execution_lines[l1])
      assert(c1 >= 1 and c2 >= c1 and c2 <= max_c, "auteur-card: cue range " .. raw_item .. " out of range (1-" .. max_c .. ")")
      exec_map[l1] = exec_map[l1] or { whole = false, cues = {} }
      for c = c1, c2 do exec_map[l1].cues[c] = true end
    else
      local ln_a, ca_s, cb_s = item:match("^(%d+)%.(%d+)%s*[%-%–]%s*(%d+)$")
      if ln_a then
        local l1, c1, c2 = tonumber(ln_a), tonumber(ca_s), tonumber(cb_s)
        assert(l1 >= 1 and l1 <= total_lines, "auteur-card: line S" .. l1 .. " out of range (1-" .. total_lines .. ")")
        local max_c = #split_cues(execution_lines[l1])
        assert(c1 >= 1 and c2 >= c1 and c2 <= max_c, "auteur-card: cue range " .. raw_item .. " out of range (1-" .. max_c .. ")")
        exec_map[l1] = exec_map[l1] or { whole = false, cues = {} }
        for c = c1, c2 do exec_map[l1].cues[c] = true end
      else
        local ln_b, c_single = item:match("^(%d+)%.(%d+)$")
        if ln_b then
          local l1, c1 = tonumber(ln_b), tonumber(c_single)
          assert(l1 >= 1 and l1 <= total_lines, "auteur-card: line S" .. l1 .. " out of range (1-" .. total_lines .. ")")
          local max_c = #split_cues(execution_lines[l1])
          assert(c1 >= 1 and c1 <= max_c, "auteur-card: cue " .. raw_item .. " out of range (1-" .. max_c .. ")")
          exec_map[l1] = exec_map[l1] or { whole = false, cues = {} }
          exec_map[l1].cues[c1] = true
        else
          local r1_s, r2_s = item:match("^(%d+)%s*[%-%–]%s*(%d+)$")
          if r1_s then
            local r1, r2 = tonumber(r1_s), tonumber(r2_s)
            assert(r1 >= 1 and r2 >= r1 and r2 <= total_lines, "auteur-card: line range " .. raw_item .. " out of range (1-" .. total_lines .. ")")
            for l = r1, r2 do exec_map[l] = { whole = true, cues = {} } end
          else
            local single = item:match("^(%d+)$")
            assert(single, "auteur-card: invalid selector token '" .. raw_item .. "'")
            local l1 = tonumber(single)
            assert(l1 >= 1 and l1 <= total_lines, "auteur-card: line S" .. l1 .. " out of range (1-" .. total_lines .. ")")
            exec_map[l1] = { whole = true, cues = {} }
          end
        end
      end
    end
  end
end

-- Apply select="..." to parsed staging_blocks & execution_lines
local function apply_selector(select_str, staging_blocks, execution_lines)
  local sel = trim(select_str or "")
  if sel == "" then
    local full_lines = {}
    for i, line in ipairs(execution_lines) do
      local cues = split_cues(line)
      local picked = {}
      for c_i, c_txt in ipairs(cues) do table.insert(picked, { index = c_i, text = c_txt }) end
      table.insert(full_lines, {
        line_num = i,
        total_cues = #cues,
        cues = picked,
        omitted_before = false,
        omitted_after = false
      })
    end
    return {
      staging = staging_blocks,
      staging_partial = false,
      exec_lines = full_lines,
      omitted_before = false,
      omitted_after = false,
      label = ""
    }
  end

  local tokens = split_top_commas(sel)
  local chosen_staging_names = {}
  local want_all_staging = false
  local exec_map = {}
  local want_exec = false
  local want_all_exec = false

  for _, tok in ipairs(tokens) do
    local up = tok:upper()
    local block_name, bracket_body = tok:match("^([A-Za-z0-9 _%-]+)%[(.-)%]$")
    if block_name then
      local b_up = trim(block_name):upper()
      assert(EXECUTION_HEADERS[b_up], "auteur-card: indexed selector only supported on EXECUTION (got " .. b_up .. ")")
      want_exec = true
      parse_exec_items(bracket_body, exec_map, #execution_lines, execution_lines)
    elseif up == "STAGING" then
      want_all_staging = true
    elseif EXECUTION_HEADERS[up] then
      want_exec = true
      want_all_exec = true
    elseif tok:match("^[sS]?%d") then
      -- Shorthand like S2.7-9, S4, 1-3
      want_exec = true
      parse_exec_items(tok, exec_map, #execution_lines, execution_lines)
    else
      chosen_staging_names[up] = true
    end
  end

  local selected_staging = {}
  for _, sb in ipairs(staging_blocks) do
    if want_all_staging or chosen_staging_names[sb.name:upper()] then
      table.insert(selected_staging, sb)
    end
  end
  local staging_partial = (#selected_staging > 0) and (#selected_staging < #staging_blocks)

  local selected_exec = {}
  local omitted_before, omitted_after = false, false

  if want_all_exec then
    for i, line in ipairs(execution_lines) do
      local cues = split_cues(line)
      local picked = {}
      for c_i, c_txt in ipairs(cues) do table.insert(picked, { index = c_i, text = c_txt }) end
      table.insert(selected_exec, {
        line_num = i,
        total_cues = #cues,
        cues = picked,
        omitted_before = false,
        omitted_after = false
      })
    end
  elseif want_exec then
    local line_nums = {}
    for ln in pairs(exec_map) do table.insert(line_nums, ln) end
    table.sort(line_nums)
    for _, ln in ipairs(line_nums) do
      local spec = exec_map[ln]
      local all_cues = split_cues(execution_lines[ln])
      local picked = {}
      if spec.whole then
        for c_i, c_txt in ipairs(all_cues) do
          table.insert(picked, { index = c_i, text = c_txt })
        end
      else
        local idxs = {}
        for c_i in pairs(spec.cues) do table.insert(idxs, c_i) end
        table.sort(idxs)
        for _, c_i in ipairs(idxs) do
          table.insert(picked, { index = c_i, text = all_cues[c_i] })
        end
      end
      table.insert(selected_exec, {
        line_num = ln,
        total_cues = #all_cues,
        cues = picked,
        omitted_before = (#picked > 0 and picked[1].index > 1),
        omitted_after = (#picked > 0 and picked[#picked].index < #all_cues)
      })
    end
    if #selected_exec > 0 then
      local first = selected_exec[1]
      local last = selected_exec[#selected_exec]
      omitted_before = first.line_num > 1 or first.omitted_before
      omitted_after = last.line_num < #execution_lines or last.omitted_after
    end
  end

  local display_label = sel:gsub("(%d)%-(%d)", "%1–%2")
  return {
    staging = selected_staging,
    staging_partial = staging_partial,
    exec_lines = selected_exec,
    omitted_before = omitted_before,
    omitted_after = omitted_after,
    label = display_label
  }
end

local function build_plain_text(selection, exec_header)
  local copy_blocks, view_blocks = {}, {}

  for _, sb in ipairs(selection.staging) do
    local body = trim(table.concat(sb.lines, "\n"))
    local block_txt = "[" .. sb.name .. "]\n" .. body
    table.insert(copy_blocks, block_txt)
    table.insert(view_blocks, block_txt)
  end

  if #selection.exec_lines > 0 then
    local exec_copy, exec_view = {}, {}
    if #selection.staging > 0 then
      table.insert(exec_copy, "[" .. exec_header .. "]")
      table.insert(exec_view, "[" .. exec_header .. "]")
    end
    if selection.omitted_before then
      table.insert(exec_view, "…")
    end
    local prev_ln = nil
    for _, item in ipairs(selection.exec_lines) do
      if prev_ln and item.line_num > prev_ln + 1 then
        table.insert(exec_view, "…")
      end
      local raw_cues = {}
      for _, c in ipairs(item.cues) do table.insert(raw_cues, c.text) end
      local line_txt = table.concat(raw_cues, " -> ")
      table.insert(exec_copy, line_txt)
      local view_line = line_txt
      if item.omitted_before and item.line_num ~= selection.exec_lines[1].line_num then
        view_line = "… " .. view_line
      end
      if item.omitted_after and item.line_num ~= selection.exec_lines[#selection.exec_lines].line_num then
        view_line = view_line .. " …"
      end
      table.insert(exec_view, view_line)
      prev_ln = item.line_num
    end
    if selection.omitted_after then
      table.insert(exec_view, "…")
    end
    table.insert(copy_blocks, table.concat(exec_copy, "\n"))
    table.insert(view_blocks, table.concat(exec_view, "\n"))
  end

  return table.concat(copy_blocks, "\n\n"), table.concat(view_blocks, "\n\n")
end

local function format_gap_label(a, b, prefix)
  if b == a then
    return prefix .. a .. " omitted"
  end
  return prefix .. a .. "–" .. b .. " omitted"
end

local function omission_dots_html(label)
  local text = label and ('<span class="auteur-card-dots-label">' .. escape_html(label) .. '</span>') or ""
  return '<div class="auteur-card-dots" aria-hidden="true">'
    .. '<span class="auteur-card-dots-rule"></span>'
    .. '<span class="auteur-card-dots-mark">• • •' .. text .. '</span>'
    .. '<span class="auteur-card-dots-rule"></span>'
    .. '</div>'
end

local function format_mmss(seconds)
  local s = tonumber(seconds) or 0
  return string.format("%02d:%02d", s // 60, s % 60)
end

-- Main render function shared by shortcode and fenced block filter.
-- opts keys: id, file, raw, footage, part, select, block, title, subtitle, caption,
--            badge, page, anchor, video, script, start, cues, select-label
function M.render(opts)
  local meta = load_site_meta()
  local id = trim(opts.id or "")
  local part = trim(opts.part or "")
  local lookup_id = id
  if part ~= "" and id ~= "" and not meta.scripts[id] then
    lookup_id = id .. "-part-" .. part
  end
  local script_entry = (lookup_id ~= "" and meta.scripts[lookup_id]) or nil

  -- Resolve script text (file > metadata entry > inline raw)
  local raw_text = nil
  local source_path = nil
  local is_inline = false
  local has_script_source = false

  if opts.file and trim(opts.file) ~= "" then
    local fpath = trim(opts.file)
    local proj_path = project_dir() .. "/" .. fpath
    local content = read_file_cached(proj_path)
    if content then
      source_path = proj_path
    else
      content = read_file_cached(fpath)
      source_path = content and fpath or nil
    end
    assert(content, "auteur-card: could not read script file '" .. fpath .. "'")
    raw_text = content
    has_script_source = true
  elseif script_entry and meta_str(script_entry, "file") then
    local fpath = meta_str(script_entry, "file")
    local proj_path = project_dir() .. "/" .. fpath
    local content = read_file_cached(proj_path)
    assert(content, "auteur-card: could not read script file '" .. fpath .. "'")
    raw_text = content
    source_path = proj_path
    has_script_source = true
  elseif opts.raw and trim(opts.raw) ~= "" then
    raw_text = opts.raw
    is_inline = true
    has_script_source = true
  end

  -- Header guardrail for inline snippets
  if is_inline then
    if not has_macro_header(raw_text) then
      local fallback_block = trim(opts.block or "")
      if fallback_block ~= "" then
        local clean_hdr = fallback_block:upper():gsub("^%[", ""):gsub("%]$", "")
        raw_text = "[" .. clean_hdr .. "]\n" .. raw_text
      else
        error("auteur-card: inline script must include a standalone [MACRO-BLOCK] header (such as [EXECUTION]) or declare block=\"EXECUTION\".")
      end
    end
  end

  -- Resolve footage entry
  local footage_key = trim(opts.footage or "")
  if footage_key == "" and script_entry then
    footage_key = meta_str(script_entry, "footage") or ""
  end
  if footage_key == "" and id ~= "" and meta.footage[id] then
    footage_key = id
  end
  local clip = (footage_key ~= "" and meta.footage[footage_key]) or nil
  local has_video = clip ~= nil

  -- Resolve start time
  local start_raw = trim(opts.start or "")
  if start_raw == "" and script_entry then
    local entry_start = meta_str(script_entry, "start")
    if entry_start then start_raw = entry_start end
  end
  assert(start_raw:match("^%d*$"), "auteur-card: expected numeric start time in seconds (got '" .. start_raw .. "')")

  -- Visibility states: open | collapsed | hidden
  local video_opt = trim(opts.video or ""):lower()
  if video_opt == "" then
    video_opt = has_video and "open" or "hidden"
  elseif not has_video then
    video_opt = "hidden"
  end

  local script_opt = trim(opts.script or ""):lower()
  if script_opt == "" then
    if not has_script_source then
      script_opt = "hidden"
    elseif video_opt == "hidden" or video_opt == "collapsed" then
      script_opt = "open"
    else
      script_opt = "collapsed"
    end
  elseif not has_script_source then
    script_opt = "hidden"
  end

  -- Resolve title, subtitle, caption, badge/page
  local default_title = (script_entry and meta_str(script_entry, "title"))
    or (clip and meta_str(clip, "title"))
    or ""
  local title = ""
  if opts.title ~= nil then
    if not is_false_flag(opts.title) then
      title = trim(opts.title)
    end
  else
    title = default_title
  end

  local subtitle = ""
  if opts.subtitle ~= nil and not is_false_flag(opts.subtitle) then
    subtitle = trim(opts.subtitle)
  end

  local caption = ""
  if opts.caption ~= nil and not is_false_flag(opts.caption) then
    caption = trim(opts.caption)
  end

  local page_path = trim(opts.page or "")
  if page_path == "" and script_entry then
    page_path = meta_str(script_entry, "page") or ""
  end
  if page_path == "" and clip then
    page_path = meta_str(clip, "page") or ""
  end

  local anchor = trim(opts.anchor or "")
  if anchor == "" and script_entry then
    anchor = meta_str(script_entry, "anchor") or ""
  end

  local badge_text = ""
  if opts.badge ~= nil then
    if not is_false_flag(opts.badge) then
      badge_text = trim(opts.badge)
    end
  elseif page_path ~= "" then
    local base_label = (script_entry and meta_str(script_entry, "title"))
      or (clip and meta_str(clip, "title"))
      or "Full script"
    if not has_video then
      badge_text = "Script only · " .. base_label
    else
      badge_text = base_label
    end
  end

  -- Parse & select script content (reuse one parse across preview, cues, and full modal)
  local parsed_cache = nil
  local function get_parsed()
    if not parsed_cache then
      parsed_cache = get_parsed_script(source_path, raw_text)
    end
    return parsed_cache
  end
  local function get_tokens()
    local p = get_parsed()
    if not p.tokens then
      p.tokens = extract_aesthetic_tokens(p.staging)
    end
    return p.tokens
  end
  local function get_names()
    local p = get_parsed()
    if not p.names then
      p.names = extract_character_names(p.staging)
    end
    return p.names
  end
  local function get_cues_json()
    local p = get_parsed()
    if not p.cues_computed then
      p.cues_json = extract_cues_json(p.execution)
      p.cues_computed = true
    end
    return p.cues_json
  end
  local function get_raw_line_count()
    local p = get_parsed()
    if not p.raw_line_count then
      p.raw_line_count = #split_lines(raw_text)
    end
    return p.raw_line_count
  end

  local staging_all, execution_all, exec_header = {}, {}, "EXECUTION"
  local selection = {
    staging = {}, staging_partial = false, exec_lines = {},
    omitted_before = false, omitted_after = false, label = ""
  }
  local copy_text, view_plain_text = "", ""
  local tokens, names = {}, {}

  if has_script_source and script_opt ~= "hidden" then
    local p = get_parsed()
    staging_all, execution_all, exec_header = p.staging, p.execution, p.exec_header
    tokens = get_tokens()
    names = get_names()
    selection = apply_selector(opts.select, staging_all, execution_all)
    copy_text, view_plain_text = build_plain_text(selection, exec_header)
  end

  local cues_json = nil
  if video_opt ~= "hidden" and not (clip and clip.youtube) then
    if opts.cues and trim(opts.cues) ~= "" then
      cues_json = parse_explicit_cues_json(opts.cues)
    elseif has_script_source then
      cues_json = get_cues_json()
    end
  end

  local select_chip = ""
  if opts["select-label"] ~= nil then
    if not is_false_flag(opts["select-label"]) then
      select_chip = trim(opts["select-label"])
    end
  elseif selection.label ~= "" then
    select_chip = selection.label
  end

  -- Increment unique ID
  card_counter = card_counter + 1
  local card_id = "auteur-card-" .. card_counter

  local size_opt = trim(opts.size or ""):lower()
  if size_opt == "" or size_opt == "default" or size_opt == "normal" then
    size_opt = "body"
  elseif size_opt == "sm" or size_opt == "small" then
    size_opt = "compact"
  elseif size_opt == "lg" or size_opt == "large" then
    size_opt = "wide"
  end
  assert(
    size_opt == "compact" or size_opt == "body" or size_opt == "wide",
    "auteur-card: expected size=\"compact\", \"body\", or \"wide\" (got '" .. size_opt .. "')"
  )

  local classes = { "auteur-card" }
  if clip and clip.portrait then table.insert(classes, "is-portrait") end
  if size_opt ~= "body" then table.insert(classes, "is-size-" .. size_opt) end
  if script_opt == "collapsed" then table.insert(classes, "script-collapsed") end
  if video_opt == "collapsed" then table.insert(classes, "video-collapsed") end

  local html = {}
  table.insert(html, '<figure class="' .. table.concat(classes, " ") .. '" id="' .. card_id .. '">')

  -- 1. Optional Header Bar (auto-collapses if empty)
  local show_header = (title ~= "" or subtitle ~= "" or select_chip ~= "" or (badge_text ~= "" and page_path ~= ""))
  if show_header then
    table.insert(html, '  <div class="auteur-card-header">')
    table.insert(html, '    <div class="auteur-card-headings">')
    if title ~= "" or select_chip ~= "" then
      table.insert(html, '      <div class="auteur-card-title-row">')
      if title ~= "" then
        table.insert(html, '        <span class="auteur-card-title">' .. escape_html(title) .. '</span>')
      end
      if select_chip ~= "" then
        table.insert(html, '        <span class="auteur-card-select">' .. escape_html(select_chip) .. '</span>')
      end
      table.insert(html, '      </div>')
    end
    if subtitle ~= "" then
      table.insert(html, '      <div class="auteur-card-subtitle">' .. escape_html(subtitle) .. '</div>')
    end
    table.insert(html, '    </div>')
    if badge_text ~= "" and page_path ~= "" then
      local href = resolve_root(page_path)
      if anchor ~= "" then href = href .. "#" .. anchor:gsub("^#", "") end
      table.insert(html, '    <a class="auteur-card-badge" href="' .. escape_html(href) .. '" target="_blank" rel="noopener noreferrer" title="Open full formatted script in a new tab">' .. escape_html(badge_text) .. ' ↗</a>')
    end
    table.insert(html, '  </div>')
  end

  -- 2. Optional Video Area
  if video_opt ~= "hidden" then
    local player_html
    if clip.youtube then
      local start_num = tonumber(start_raw) or 0
      local yt_title = escape_html(meta_str(clip, "title") or title)
      if start_raw ~= "" then yt_title = yt_title .. " · " .. format_mmss(start_num) end
      player_html = string.format(
        '<iframe title="%s" src="https://www.youtube-nocookie.com/embed/%s?start=%d&amp;playsinline=1" ' ..
        'loading="lazy" referrerpolicy="strict-origin-when-cross-origin" ' ..
        'allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>',
        yt_title, escape_html(meta_str(clip, "youtube")), start_num)
    else
      local poster = resolve_root("scripts/posters/" .. escape_html(footage_key) .. ".webp")
      local src = escape_html(meta_str(clip, "src")) .. (start_raw ~= "" and ("#t=" .. start_raw) or "")
      local cues_attr = cues_json and (' data-as-cues="' .. escape_html(cues_json) .. '"') or ""
      player_html = string.format(
        '<video aria-label="%s" controls playsinline preload="none" poster="%s" src="%s"%s></video>',
        escape_html(meta_str(clip, "title") or title), escape_html(poster), src, cues_attr)
    end
    table.insert(html, '  <div class="auteur-card-media-wrap">')
    table.insert(html, '    <div class="auteur-card-player">' .. player_html .. '</div>')
    if caption ~= "" then
      local time_badge = start_raw ~= "" and ('<span class="auteur-card-time">' .. format_mmss(start_raw) .. '</span> ') or ""
      table.insert(html, '    <figcaption class="auteur-card-caption">' .. time_badge .. inline_html(caption) .. '</figcaption>')
    end
    table.insert(html, '  </div>')
  elseif caption ~= "" then
    table.insert(html, '  <figcaption class="auteur-card-caption auteur-card-caption-solo">' .. inline_html(caption) .. '</figcaption>')
  end

  -- Inline Plain/Copy tools are opt-in (off by default); Full script modal holds them instead.
  local show_tools = trim(opts.tools or ""):lower() == "true"
  local show_full_btn = has_script_source and not is_false_flag(opts["full-script"])
  local full_modal_id = card_id .. "-full-modal"

  -- 3. Optional Control Bar (only rendered if at least one control applies)
  local show_script_toggle = (script_opt ~= "hidden")
  local show_video_toggle = (video_opt ~= "hidden")
  if show_script_toggle or show_video_toggle or show_full_btn then
    table.insert(html, '  <div class="auteur-card-controls">')
    table.insert(html, '    <div class="auteur-card-controls-left">')
    if show_script_toggle then
      local s_expanded = (script_opt == "open")
      table.insert(html, '      <button type="button" class="auteur-card-btn auteur-card-script-toggle" aria-expanded="' .. tostring(s_expanded) .. '">')
      table.insert(html, '        <span class="auteur-card-caret" aria-hidden="true">' .. (s_expanded and "▾" or "▸") .. '</span>')
      table.insert(html, '        <span class="auteur-card-btn-label">' .. (s_expanded and "Hide script" or "Show script") .. '</span>')
      table.insert(html, '      </button>')
    end
    if show_video_toggle then
      local v_expanded = (video_opt == "open")
      table.insert(html, '      <button type="button" class="auteur-card-btn auteur-card-btn-muted auteur-card-video-toggle" aria-expanded="' .. tostring(v_expanded) .. '">')
      table.insert(html, '        <span class="auteur-card-btn-label">' .. (v_expanded and "Hide video" or "Show video") .. '</span>')
      table.insert(html, '      </button>')
    end
    table.insert(html, '    </div>')
    table.insert(html, '    <div class="auteur-card-controls-right">')
    if show_tools and show_script_toggle then
      table.insert(html, '      <button type="button" class="auteur-card-btn auteur-card-btn-muted auteur-card-view-toggle" aria-pressed="false">Plain</button>')
      table.insert(html, '      <button type="button" class="auteur-card-btn auteur-card-btn-muted auteur-card-copy-btn">Copy</button>')
      table.insert(html, '      <span class="visually-hidden" role="status"></span>')
    end
    if show_full_btn then
      table.insert(html, '      <button type="button" class="auteur-card-btn auteur-card-full-btn" data-bs-toggle="modal" data-bs-target="#' .. full_modal_id .. '">Full script</button>')
    end
    table.insert(html, '    </div>')
    table.insert(html, '  </div>')
  end

  -- 4. Optional Script Panel
  if script_opt ~= "hidden" then
    table.insert(html, '  <textarea class="auteur-raw-script" style="display:none;">' .. escape_html(copy_text) .. '</textarea>')
    table.insert(html, '  <div class="auteur-card-script-panel">')

    -- Plain view
    table.insert(html, '    <div class="auteur-card-plain-view">')
    table.insert(html, '      <pre class="auteur-card-plain-pre"><code>' .. escape_html(view_plain_text) .. '</code></pre>')
    table.insert(html, '    </div>')

    -- Visual view
    table.insert(html, '    <div class="auteur-card-visual-view">')

    -- Staging pills + modals
    if #selection.staging > 0 then
      table.insert(html, '      <div class="auteur-pill-bar auteur-card-pills">')
      if selection.staging_partial then
        table.insert(html, '        <span class="auteur-card-staging-dots" title="Some Staging blocks omitted" aria-label="Some Staging blocks omitted">•••</span>')
      end
      for idx, sb in ipairs(selection.staging) do
        local modal_id = card_id .. "-modal-" .. idx
        table.insert(html, '        <button type="button" class="btn btn-sm auteur-pill" data-bs-toggle="modal" data-bs-target="#' .. modal_id .. '">')
        table.insert(html, '          <span class="auteur-pill-icon">ⓘ</span> ' .. escape_html(sb.name))
        table.insert(html, '        </button>')
      end
      table.insert(html, '      </div>')

      for idx, sb in ipairs(selection.staging) do
        local modal_id = card_id .. "-modal-" .. idx
        table.insert(html, '      <div class="modal auteur-modal" id="' .. modal_id .. '" tabindex="-1" aria-labelledby="' .. modal_id .. '-label">')
        table.insert(html, '        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">')
        table.insert(html, '          <div class="modal-content">')
        table.insert(html, '            <div class="modal-header">')
        table.insert(html, '              <h5 class="modal-title" id="' .. modal_id .. '-label">STAGING: ' .. escape_html(sb.name) .. '</h5>')
        table.insert(html, '              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>')
        table.insert(html, '            </div>')
        table.insert(html, '            <div class="modal-body auteur-modal-body">')
        table.insert(html, '              <div class="auteur-modal-text">' .. format_staging_content(sb.name, sb.lines, tokens, names) .. '</div>')
        table.insert(html, '            </div>')
        table.insert(html, '            <div class="modal-footer">')
        table.insert(html, '              <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Close</button>')
        table.insert(html, '            </div>')
        table.insert(html, '          </div>')
        table.insert(html, '        </div>')
        table.insert(html, '      </div>')
      end
    end

    -- Execution cues with omission dots
    if #selection.exec_lines > 0 then
      if selection.omitted_before then
        table.insert(html, omission_dots_html("earlier cues"))
      end
      local prev_ln = nil
      for _, item in ipairs(selection.exec_lines) do
        if prev_ln and item.line_num > prev_ln + 1 then
          table.insert(html, omission_dots_html(format_gap_label(prev_ln + 1, item.line_num - 1, "S")))
        end
        table.insert(html, '      <div class="auteur-card-line-group">')
        local prev_c = nil
        for i, cue in ipairs(item.cues) do
          if prev_c and cue.index > prev_c + 1 then
            table.insert(html, omission_dots_html(format_gap_label(prev_c + 1, cue.index - 1, "S" .. item.line_num .. ".")))
          end
          local addr = "S" .. item.line_num .. "." .. cue.index
          local arrow = (i > 1 or (prev_c and cue.index > prev_c + 1)) and '<span class="auteur-arrow">-&gt;</span>' or '<span class="auteur-arrow auteur-arrow-spacer">-&gt;</span>'
          local row_class = i == 1 and "auteur-card-cue" or "auteur-card-cue auteur-card-cue-step"
          table.insert(html, '        <div class="' .. row_class .. '">')
          table.insert(html, '          <span class="auteur-card-addr">' .. arrow .. '<span>' .. addr .. '</span></span>')
          table.insert(html, '          <span class="auteur-step-content">' .. format_cue(cue.text, tokens, names) .. '</span>')
          table.insert(html, '        </div>')
          prev_c = cue.index
        end
        table.insert(html, '      </div>')
        prev_ln = item.line_num
      end
      if selection.omitted_after then
        table.insert(html, omission_dots_html("continues"))
      end
    end

    table.insert(html, '    </div>') -- visual view
    table.insert(html, '  </div>')   -- script panel
  end

  -- 5. Dedicated Full Script Modal (complete formatted Auteur Script with Staging + Plain/Copy)
  if show_full_btn then
    local p = get_parsed()
    local full_staging, full_exec = p.staging, p.execution
    local full_tokens = get_tokens()
    local full_names = get_names()
    local modal_title = title ~= "" and title or default_title
    if modal_title == "" then modal_title = "Full Script" end

    table.insert(html, '  <div class="modal fade auteur-modal auteur-full-modal" id="' .. full_modal_id .. '" tabindex="-1" aria-labelledby="' .. full_modal_id .. '-label">')
    table.insert(html, '    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-xl">')
    table.insert(html, '      <div class="modal-content">')
    table.insert(html, '        <div class="modal-header">')
    table.insert(html, '          <div class="auteur-full-modal-heading">')
    table.insert(html, '            <h5 class="modal-title" id="' .. full_modal_id .. '-label">' .. escape_html(modal_title) .. '</h5>')
    table.insert(html, '            <span class="auteur-full-modal-sub">Complete Auteur Script</span>')
    table.insert(html, '          </div>')
    table.insert(html, '          <div class="auteur-full-modal-actions">')
    table.insert(html, '            <div class="auteur-seg-toggle" role="group" aria-label="View mode">')
    table.insert(html, '              <button type="button" class="auteur-seg-btn is-active" data-mode="visual" aria-pressed="true">Formatted</button>')
    table.insert(html, '              <button type="button" class="auteur-seg-btn" data-mode="plain" aria-pressed="false">Raw</button>')
    table.insert(html, '            </div>')
    table.insert(html, '            <button type="button" class="auteur-card-btn auteur-card-btn-muted auteur-full-copy-btn">Copy</button>')
    if page_path ~= "" then
      local page_href = resolve_root(page_path)
      if anchor ~= "" then page_href = page_href .. "#" .. anchor:gsub("^#", "") end
      table.insert(html, '            <a class="auteur-card-btn auteur-card-btn-muted" href="' .. escape_html(page_href) .. '" target="_blank" rel="noopener noreferrer">Page ↗</a>')
    end
    table.insert(html, '            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>')
    table.insert(html, '          </div>')
    table.insert(html, '        </div>')
    table.insert(html, '        <div class="modal-body auteur-full-modal-body">')
    table.insert(html, '          <textarea class="auteur-full-raw" style="display:none;">' .. escape_html(raw_text) .. '</textarea>')
    table.insert(html, '          <span class="visually-hidden auteur-full-status" role="status"></span>')
    table.insert(html, '          <div class="auteur-full-plain-view">')
    local raw_line_count = get_raw_line_count()
    table.insert(html, '            <div class="auteur-raw-meta"><span>Plain text · Auteur Script</span><span>' .. raw_line_count .. ' lines</span></div>')
    table.insert(html, '            <pre class="auteur-card-plain-pre auteur-full-raw-pre"><code>' .. escape_html(raw_text) .. '</code></pre>')
    table.insert(html, '          </div>')
    table.insert(html, '          <div class="auteur-full-visual-view">')
    if #full_staging > 0 then
      table.insert(html, '            <section class="auteur-full-section auteur-full-staging-section">')
      table.insert(html, '              <div class="auteur-stage-bar">')
      table.insert(html, '                <span class="auteur-stage-kicker">Staging</span>')
      table.insert(html, '                <div class="auteur-stage-tabs" role="group" aria-label="Toggle Staging sections">')
      for idx, sb in ipairs(full_staging) do
        local panel_id = full_modal_id .. "-stage-" .. idx
        if idx > 1 then
          table.insert(html, '                  <span class="auteur-stage-sep" aria-hidden="true">|</span>')
        end
        table.insert(html, '                  <button type="button" class="auteur-stage-tab" data-stage-target="' .. panel_id .. '" aria-expanded="false" aria-controls="' .. panel_id .. '">' .. escape_html(sb.name) .. '</button>')
      end
      table.insert(html, '                </div>')
      table.insert(html, '                <button type="button" class="auteur-stage-all-btn" data-all-expanded="false">Show all</button>')
      table.insert(html, '              </div>')
      table.insert(html, '              <div class="auteur-stage-panels">')
      for idx, sb in ipairs(full_staging) do
        local panel_id = full_modal_id .. "-stage-" .. idx
        local body_html
        if sb.name == "AESTHETIC" then
          body_html = format_aesthetic_grid(sb.lines, full_names)
        end
        if not body_html then
          body_html = '<div class="auteur-stage-body">' .. format_staging_content(sb.name, sb.lines, full_tokens, full_names) .. '</div>'
        end
        table.insert(html, '                <article class="auteur-stage-panel" id="' .. panel_id .. '" hidden>')
        table.insert(html, '                  <header class="auteur-stage-head"><span class="auteur-stage-label">' .. escape_html(sb.name) .. '</span><button type="button" class="auteur-stage-close" data-stage-target="' .. panel_id .. '" aria-label="Hide ' .. escape_html(sb.name) .. '">×</button></header>')
        table.insert(html, '                  ' .. body_html)
        table.insert(html, '                </article>')
      end
      table.insert(html, '              </div>')
      table.insert(html, '            </section>')
    end
    if #full_exec > 0 then
      table.insert(html, '            <section class="auteur-full-section">')
      table.insert(html, '              <div class="auteur-phase-kicker"><strong>Execution</strong><span class="auteur-phase-count">' .. #full_exec .. ' Macro-States</span></div>')
      table.insert(html, '              <div class="auteur-full-exec">')
      for ln, line in ipairs(full_exec) do
        table.insert(html, '                <div class="auteur-beat-block">')
        table.insert(html, '                  <div class="auteur-beat-label"><span class="auteur-beat-id">S' .. ln .. '</span></div>')
        table.insert(html, '                  <div class="auteur-card-line-group">')
        for ci, cue in ipairs(split_cues(line)) do
          local addr = "S" .. ln .. "." .. ci
          local arrow = ci > 1 and '<span class="auteur-arrow">-&gt;</span>' or '<span class="auteur-arrow auteur-arrow-spacer">-&gt;</span>'
          local rc = ci == 1 and "auteur-card-cue" or "auteur-card-cue auteur-card-cue-step"
          table.insert(html, '                    <div class="' .. rc .. '">')
          table.insert(html, '                      <span class="auteur-card-addr">' .. arrow .. '<span>' .. addr .. '</span></span>')
          table.insert(html, '                      <span class="auteur-step-content">' .. format_cue(cue, full_tokens, full_names) .. '</span>')
          table.insert(html, '                    </div>')
        end
        table.insert(html, '                  </div>')
        table.insert(html, '                </div>')
      end
      table.insert(html, '              </div>')
      table.insert(html, '            </section>')
    end
    table.insert(html, '          </div>')
    table.insert(html, '        </div>')
    table.insert(html, '      </div>')
    table.insert(html, '    </div>')
    table.insert(html, '  </div>')
  end

  table.insert(html, '</figure>')
  return pandoc.RawBlock("html", table.concat(html, "\n"))
end

function M.extract_cues_json_for_footage(footage_id)
  if not footage_id or footage_id == "" then return nil end
  local pc = get_project_cache()
  local cached = pc.footage_cues[footage_id]
  if cached ~= nil then
    return cached or nil
  end
  local site_meta = load_site_meta()
  local matched = nil
  local count = 0
  for _, entry in pairs(site_meta.scripts or {}) do
    if meta_str(entry, "footage") == footage_id and meta_str(entry, "start") == nil then
      matched = entry
      count = count + 1
    end
  end
  if count ~= 1 or not matched then
    pc.footage_cues[footage_id] = false
    return nil
  end
  local rel = meta_str(matched, "file")
  if not rel then
    pc.footage_cues[footage_id] = false
    return nil
  end
  local full_path = project_dir() .. "/" .. rel
  local raw = read_file_cached(full_path)
  if not raw then
    pc.footage_cues[footage_id] = false
    return nil
  end
  local p = get_parsed_script(full_path, raw)
  if not p.cues_computed then
    p.cues_json = extract_cues_json(p.execution)
    p.cues_computed = true
  end
  pc.footage_cues[footage_id] = p.cues_json ~= nil and p.cues_json or false
  return p.cues_json
end

return M
