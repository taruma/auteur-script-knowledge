-- _extensions/auteur/auteur.lua
-- Pandoc / Quarto Lua filter for rendering Auteur Script visual canvas

local counter = 0
local excerpt_counter = 0

local function escape_html(str)
  if not str then return "" end
  local map = {
    ["&"] = "&amp;",
    ["<"] = "&lt;",
    [">"] = "&gt;",
    ['"'] = "&quot;",
    ["'"] = "&#39;"
  }
  return (str:gsub("[&<>\"']", map))
end

-- Extract tokens declared in AESTHETIC block
local function extract_aesthetic_tokens(staging_blocks)
  local tokens = {}
  local seen = {}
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
  -- Sort tokens by descending length to prevent partial matches
  table.sort(tokens, function(a, b) return #a > #b end)
  return tokens
end

-- Extract character labels explicitly defined as "@ref as label" across staging blocks
local function extract_character_names(staging_blocks)
  local names = {}
  local seen = {}
  local stop_words = {
    ["BOTH"] = true, ["ALL"] = true, ["THE"] = true, ["AND"] = true,
    ["WITH"] = true, ["FOR"] = true, ["FROM"] = true, ["INTO"] = true,
    ["UNDER"] = true, ["NEAR"] = true, ["SCENE"] = true, ["PART"] = true
  }

  local function add_name(raw)
    if not raw then return end
    local clean = raw:match("^%s*(.-)%s*$")
    if clean and #clean >= 2 and not stop_words[clean:upper()] then
      local upper = clean:upper()
      local title = clean:sub(1,1):upper() .. clean:sub(2):lower()
      if not seen[upper] then
        seen[upper] = true
        table.insert(names, upper)
      end
      if not seen[title] then
        seen[title] = true
        table.insert(names, title)
      end
    end
  end

  -- Look strictly for "@ref as LABEL" (e.g. @actor1 as Arthur, @image1 as Robert) across all staging blocks
  for _, sb in ipairs(staging_blocks) do
    for _, line in ipairs(sb.lines) do
      for name in line:gmatch("@[%w_%-]+%s+[aA][sS]%s+([A-Za-z0-9_%-]+)") do
        add_name(name)
      end
    end
  end

  -- Sort by descending length
  table.sort(names, function(a, b) return #a > #b end)
  return names
end

-- Highlight [TAG] tokens, @ref tokens, aesthetic tokens, and character names
local function format_tags(text, aesthetic_tokens, character_names)
  local escaped = escape_html(text)
  -- 1. Match bracketed coordinate tags like [CAM], [ACT], [CAM 01], [BLOCK], etc.
  local result = escaped:gsub("%[([%w%s_%-]+)%]", '<strong class="auteur-tag">[%1]</strong>')
  -- 2. Match multimodal entity reference tokens like @actor1, @actor2, @prop_gun, etc.
  result = result:gsub("(@[%w_%-]+)", '<strong class="auteur-ref">%1</strong>')
  -- 3. Match declared aesthetic tokens using word boundaries (%f[%w] and %f[%W])
  if aesthetic_tokens and #aesthetic_tokens > 0 then
    for _, tok in ipairs(aesthetic_tokens) do
      local esc_tok = escape_html(tok)
      result = result:gsub("(%f[%w]" .. esc_tok .. "%f[%W])", '<strong class="auteur-token">%1</strong>')
    end
  end
  -- 4. Match character names using word boundaries (%f[%a] and %f[%A])
  if character_names and #character_names > 0 then
    for _, name in ipairs(character_names) do
      local esc_name = escape_html(name)
      result = result:gsub("(%f[%a]" .. esc_name .. "%f[%A])", '<strong class="auteur-char">%1</strong>')
    end
  end
  return result
end

-- Format staging block content (with specialized rules for AESTHETIC and character highlighting)
local function format_staging_content(block_name, lines, aesthetic_tokens, character_names)
  local formatted_lines = {}
  
  if block_name == "AESTHETIC" then
    for _, line in ipairs(lines) do
      local trimmed = line:match("^%s*(.-)%s*$")
      if trimmed ~= "" then
        local escaped = escape_html(trimmed)
        
        -- 1. Format Key: at the beginning of the line (e.g. Medium:, Palette:, Location Mapping:, Wardrobe:)
        local key, rest = escaped:match("^([%w%s_%-]+:)(.*)$")
        if key and rest then
          escaped = '<strong class="auteur-key">' .. key .. '</strong>' .. rest
        end
        
        -- 2. Format tokenization mapping labels (e.g. -> LOC01, -> EV01)
        escaped = escaped:gsub("(%-%&gt;%s*)([%w_%-]+)", '%1<strong class="auteur-token">%2</strong>')
        escaped = escaped:gsub("(%-%>%s*)([%w_%-]+)", '%1<strong class="auteur-token">%2</strong>')
        
        -- 3. Format bracketed tags, @ref tokens, and character names
        escaped = escaped:gsub("%[([%w%s_%-]+)%]", '<strong class="auteur-tag">[%1]</strong>')
        escaped = escaped:gsub("(@[%w_%-]+)", '<strong class="auteur-ref">%1</strong>')
        if character_names and #character_names > 0 then
          for _, name in ipairs(character_names) do
            local esc_name = escape_html(name)
            escaped = escaped:gsub("(%f[%a]" .. esc_name .. "%f[%A])", '<strong class="auteur-char">%1</strong>')
          end
        end
        
        table.insert(formatted_lines, escaped)
      end
    end
  else
    for _, line in ipairs(lines) do
      local trimmed = line:match("^%s*(.-)%s*$")
      if trimmed ~= "" then
        table.insert(formatted_lines, format_tags(trimmed, aesthetic_tokens, character_names))
      end
    end
  end
  
  return table.concat(formatted_lines, "\n")
end

-- Split text by lines
local function split_lines(str)
  local lines = {}
  for line in (str .. "\n"):gmatch("(.-)\r?\n") do
    table.insert(lines, line)
  end
  return lines
end

-- Split line by "->" or "→"
local function split_cues(line)
  local steps = {}
  -- Replace unicode arrow with standard delimiter for uniform splitting
  local normalized = line:gsub("→", "->")
  local start = 1
  while true do
    local s, e = normalized:find("%s*%->%s*", start)
    if not s then
      local remaining = normalized:sub(start)
      local trimmed = remaining:match("^%s*(.-)%s*$")
      if trimmed and trimmed ~= "" then
        table.insert(steps, trimmed)
      end
      break
    else
      local segment = normalized:sub(start, s - 1)
      local trimmed = segment:match("^%s*(.-)%s*$")
      if trimmed and trimmed ~= "" then
        table.insert(steps, trimmed)
      end
      start = e + 1
    end
  end
  return steps
end

-- Parse raw Auteur Script into staging blocks and execution lines
local function parse_auteur_script(text)
  local lines = split_lines(text)
  local staging_blocks = {}
  local execution_lines = {}
  local in_execution = false
  local current_block = nil

  for _, line in ipairs(lines) do
    local trimmed = line:match("^%s*(.-)%s*$")
    
    if not in_execution then
      -- Check if line is a macro-block header: [BLOCK_NAME]
      local block_header = trimmed:match("^%[([A-Z0-9 _%-]+)%]$")
      if block_header then
        block_header = block_header:match("^%s*(.-)%s*$")
        if block_header == "EXECUTION" or block_header == "TIMELINE"
            or block_header == "BEATS" or block_header == "SHOTLIST" then
          in_execution = true
          current_block = nil
        else
          current_block = {
            name = block_header,
            lines = {}
          }
          table.insert(staging_blocks, current_block)
        end
      elseif current_block then
        if trimmed ~= "" or #current_block.lines > 0 then
          table.insert(current_block.lines, line)
        end
      end
    else
      -- In execution phase: every non-empty line is a macro-state
      if trimmed ~= "" then
        table.insert(execution_lines, trimmed)
      end
    end
  end

  return staging_blocks, execution_lines
end

-- A prefix is part of its cue. A standalone time marker has its own address.
local function format_cue(text, tokens, names)
  local prefix = ""
  local bracket, body = text:match("^(%[[^%]]+%])%s*(.*)$")
  if bracket and (bracket:match("%d:%d") or bracket:match("%d[sS]%]$")) then
    prefix = '<span class="auteur-time">' .. escape_html(bracket) .. '</span> '
    text = body
  end
  local kind
  if text:match("^<[^<>]+>$") then kind = "foley"
  elseif text:match("^%([^()]+%)$") then kind = "score"
  elseif text:match("^【.+】$") then kind = "inscription"
  elseif text:match("^[%w _%-]+%s+says[%s,].-{[^}]+}$") or
         text:match("^[%w _%-]+%s+sings[%s,].-{[^}]+}$") or
         text:match("^[%w _%-]+%s+raps[%s,].-{[^}]+}$") then kind = "voice" end
  if kind then
    return prefix .. '<span class="auteur-' .. kind .. '">' .. escape_html(text) .. '</span>'
  end
  return prefix .. format_tags(text, tokens, names)
end

-- One Execution line or part of one. Supports unified .auteur excerpts/patterns
-- plus legacy .macro-state and .text (with source-id + cue) aliases.
local function state_excerpt(cb)
  local cue = cb.attributes.cue
  local start_attr = cb.attributes.start
  local has_newline = cb.text:find("[\r\n]") ~= nil
  local trimmed = cb.text:match("^%s*(.-)%s*$") or ""
  local is_header_only = trimmed:match("^%[([A-Z0-9 _%-]+)%]$") ~= nil
  local view_attr = cb.attributes.view
  local mode = cb.attributes.mode

  local is_legacy_excerpt = cb.classes:includes("macro-state")
    or (cb.classes:includes("text") and cb.attributes["source-id"] and cue)

  -- Unified .auteur class handles full scripts, single-line catalog excerpts (cue=, non-timeline),
  -- and single-line syntax patterns (no standalone [HEADER] and no source-id, or mode="excerpt"/"pattern").
  local is_auteur_excerpt = cb.classes:includes("auteur") and (
    mode == "excerpt" or mode == "pattern"
    or (cue ~= nil and view_attr ~= "timeline")
    or (not has_newline and not is_header_only and not cb.attributes["source-id"] and trimmed ~= "")
  )

  if not (is_legacy_excerpt or is_auteur_excerpt) then
    return nil
  end
  assert(not has_newline, "A Macro-State excerpt must occupy one line")
  -- start= overrides the displayed starting address (e.g. start="S5" or start="S5.3") for non-catalog examples;
  -- cue= stays the provenance address checked against ScriptFlow.
  local addr = start_attr or cue
  local state_num = addr and addr:match("^S?(%d+)")
  local state = state_num and ("S" .. state_num) or "S1"
  local first = tonumber((addr or ""):match("^S?%d+%.(%d+)")) or 1
  local indices = {}
  -- A reading copy can skip cues, including an initial camera hold.
  if cb.attributes["cue-map"] then
    for n in cb.attributes["cue-map"]:gmatch("%d+") do
      table.insert(indices, tonumber(n))
    end
    assert(#indices == #split_cues(cb.text), "Check the cue-map for " .. state)
  end
  local views = {tagless = "Tagless", ["omit-vfx"] = "Without VFX", ["only-vfx"] = "VFX only"}
  local label = cue and cue:gsub("%-(%d+)$", "–" .. state .. ".%1") or ""
  local view = views[view_attr]
  if view then label = label .. " · " .. view end
  return {state = state, first = first, indices = indices, label = label}
end

function CodeBlock(cb)
  local excerpt = state_excerpt(cb)
  if not excerpt and not cb.classes:includes("auteur") then return cb end

  local title = cb.attributes.title
  local raw_script = cb.text
  local block_id, staging_blocks, execution_lines
  if excerpt then
    excerpt_counter = excerpt_counter + 1
    block_id = "auteur-excerpt-" .. excerpt_counter
    staging_blocks, execution_lines = {}, {raw_script}
  else
    counter = counter + 1
    block_id = "auteur-" .. counter
    staging_blocks, execution_lines = parse_auteur_script(raw_script)
  end
  local aesthetic_tokens = extract_aesthetic_tokens(staging_blocks)
  local character_names = extract_character_names(staging_blocks)

  local html = {}
  local wrapper = excerpt and "auteur-canvas-wrapper auteur-excerpt" or "auteur-canvas-wrapper"
  table.insert(html, '<div class="' .. wrapper .. '" id="' .. block_id .. '">')

  -- Hidden textarea for copy functionality
  table.insert(html, '  <textarea class="auteur-raw-script" style="display:none;">' .. escape_html(raw_script) .. '</textarea>')

  -- Unified action controls (toggle plain/visual & copy) for all script-only forms
  local actions = [[
    <div class="auteur-action-group">
      <button type="button" class="btn btn-sm auteur-action-btn auteur-toggle-btn" title="Switch to plain text" aria-label="Switch to plain text" aria-pressed="false"><i class="bi bi-code-slash" aria-hidden="true"></i></button>
      <button type="button" class="btn btn-sm auteur-action-btn auteur-copy-btn" title="Copy script" aria-label="Copy script"><i class="bi bi-clipboard" aria-hidden="true"></i></button>
      <span class="visually-hidden" role="status"></span>
    </div>]]
  if excerpt then actions = actions:gsub("Copy script", "Copy excerpt") end
  table.insert(html, actions)

  -- Unified centered header rule (── TITLE ── or ── TITLE · CUE ──) across all script-only forms
  local header_title = title and title ~= "" and title or (excerpt and "Macro-State" or "")
  local header_cue = excerpt and excerpt.label or ""
  if header_title ~= "" or header_cue ~= "" then
    table.insert(html, '  <div class="auteur-part-header">')
    table.insert(html, '    <span class="auteur-header-line"></span>')
    table.insert(html, '    <span class="auteur-header-title">')
    if header_title ~= "" then
      table.insert(html, escape_html(header_title))
    end
    if header_cue ~= "" then
      if header_title ~= "" then
        table.insert(html, '<span class="auteur-header-cue"> · ' .. escape_html(header_cue) .. '</span>')
      else
        table.insert(html, escape_html(header_cue))
      end
    end
    table.insert(html, '</span>')
    table.insert(html, '    <span class="auteur-header-line"></span>')
    table.insert(html, '  </div>')
  end

  -- Plain Script View Container (shown when in plain-mode)
  table.insert(html, '  <div class="auteur-plain-view">')
  table.insert(html, '    <pre class="auteur-plain-pre"><code>' .. escape_html(raw_script) .. '</code></pre>')
  table.insert(html, '  </div>')

  -- Visual Canvas Container (shown by default, hidden when in plain-mode)
  table.insert(html, '  <div class="auteur-visual-view">')

  -- Staging Badges Bar
  if #staging_blocks > 0 then
    table.insert(html, '    <div class="auteur-pill-bar">')
    for idx, sb in ipairs(staging_blocks) do
      local modal_id = block_id .. "-modal-" .. idx
      table.insert(html, '      <button type="button" class="btn btn-sm auteur-pill" data-bs-toggle="modal" data-bs-target="#' .. modal_id .. '">')
      table.insert(html, '        <span class="auteur-pill-icon">ⓘ</span> ' .. escape_html(sb.name))
      table.insert(html, '      </button>')
    end
    table.insert(html, '    </div>')

    -- Modals for each Staging block
    for idx, sb in ipairs(staging_blocks) do
      local modal_id = block_id .. "-modal-" .. idx
      local content_text = table.concat(sb.lines, "\n"):match("^%s*(.-)%s*$") or ""
      
      table.insert(html, '    <div class="modal auteur-modal" id="' .. modal_id .. '" tabindex="-1" aria-labelledby="' .. modal_id .. '-label">')
      table.insert(html, '      <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">')
      table.insert(html, '        <div class="modal-content">')
      table.insert(html, '          <div class="modal-header">')
      table.insert(html, '            <h5 class="modal-title" id="' .. modal_id .. '-label">STAGING: ' .. escape_html(sb.name) .. '</h5>')
      table.insert(html, '            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>')
      table.insert(html, '          </div>')
      table.insert(html, '          <div class="modal-body auteur-modal-body">')
      table.insert(html, '            <div class="auteur-modal-text">' .. format_staging_content(sb.name, sb.lines, aesthetic_tokens, character_names) .. '</div>')
      table.insert(html, '          </div>')
      table.insert(html, '          <div class="modal-footer">')
      table.insert(html, '            <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Close</button>')
      table.insert(html, '          </div>')
      table.insert(html, '        </div>')
      table.insert(html, '      </div>')
      table.insert(html, '    </div>')
    end
  end

  -- Addresses belong to the displayed text and never enter the copy buffer.
  if #execution_lines > 0 then
    local start_attr = cb.attributes.start
    local start_state = start_attr and tonumber(start_attr:match("^S?(%d+)")) or 1
    local start_cue = start_attr and tonumber(start_attr:match("^S?%d+%.(%d+)")) or 1
    table.insert(html, '    <div class="auteur-execution-container">')
    for line_number, line in ipairs(execution_lines) do
      local address = excerpt and excerpt.state or "S" .. (start_state + line_number - 1)
      table.insert(html, '<div class="auteur-shot-card" id="' .. block_id .. '-' .. address .. '">')
      for index, cue in ipairs(split_cues(line)) do
        local position = excerpt and (excerpt.indices[index] or excerpt.first + index - 1)
          or ((line_number == 1 and start_cue or 1) + index - 1)
        local id = address .. "." .. position
        local anchor = block_id .. "-" .. id
        local class = index == 1 and "auteur-waterfall-lead" or "auteur-waterfall-step"
        table.insert(html, '<div class="' .. class .. '" id="' .. anchor .. '">')
        table.insert(html, '<a class="auteur-address" href="#' .. anchor .. '">' .. id .. '</a>')
        if index > 1 then table.insert(html, '<span class="auteur-arrow">-&gt;</span>') end
        table.insert(html, '<span class="auteur-step-content">' .. format_cue(cue, aesthetic_tokens, character_names) .. '</span></div>')
      end
      table.insert(html, '</div>')
    end
    table.insert(html, '    </div>')
  end

  table.insert(html, '  </div>') -- End auteur-visual-view
  table.insert(html, '</div>')   -- End auteur-canvas-wrapper

  return pandoc.RawBlock("html", table.concat(html, "\n"))
end
