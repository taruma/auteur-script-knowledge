-- _extensions/auteur/auteur.lua
-- Pandoc / Quarto Lua filter for rendering Auteur Script visual canvas

local counter = 0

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

-- Extract character names declared in INTENT or used as dialogue speakers
local function extract_character_names(staging_blocks, execution_lines)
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

  -- 1. Look for "@actor as NAME" in INTENT
  for _, sb in ipairs(staging_blocks) do
    if sb.name == "INTENT" then
      for _, line in ipairs(sb.lines) do
        for name in line:gmatch("@[%w_%-]+%s+[aA][sS]%s+([A-Za-z0-9_%-]+)") do
          add_name(name)
        end
      end
    end
  end

  -- 2. Look for dialogue speakers in execution lines: "NAME says" or "NAME (V.O) says"
  for _, line in ipairs(execution_lines) do
    for name in line:gmatch("([A-Za-z0-9_%-]+)%s*%(.-%)%s*says") do
      add_name(name)
    end
    for name in line:gmatch("([A-Za-z0-9_%-]+)%s+says") do
      add_name(name)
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
local function split_steps(line)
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
        if block_header == "EXECUTION" or block_header == "TIMELINE" then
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

function CodeBlock(cb)
  local is_auteur = false
  for _, c in ipairs(cb.classes) do
    if c == "auteur" or c:match("^auteur") then
      is_auteur = true
      break
    end
  end

  if not is_auteur then
    return cb
  end

  counter = counter + 1
  local block_id = "auteur-" .. counter

  local title = cb.attributes["title"] or cb.attributes.title
  local raw_script = cb.text
  local staging_blocks, execution_lines = parse_auteur_script(raw_script)
  local aesthetic_tokens = extract_aesthetic_tokens(staging_blocks)
  local character_names = extract_character_names(staging_blocks, execution_lines)

  local html = {}
  table.insert(html, '<div class="auteur-canvas-wrapper" id="' .. block_id .. '">')

  -- Hidden textarea for copy functionality
  table.insert(html, '  <textarea class="auteur-raw-script" style="display:none;">' .. escape_html(raw_script) .. '</textarea>')

  -- Floating Overlay Actions Group (Toggle View & Copy Script)
  table.insert(html, '  <div class="auteur-action-group">')
  table.insert(html, '    <button type="button" class="btn btn-sm auteur-action-btn auteur-toggle-btn" onclick="const w=this.closest(\'.auteur-canvas-wrapper\'); w.classList.toggle(\'plain-mode\'); const isPlain=w.classList.contains(\'plain-mode\'); this.title=isPlain?\'Switch to Visual Canvas\':\'Switch to Plain Script\'; this.setAttribute(\'aria-label\', this.title); const icon=this.querySelector(\'i\'); if(isPlain){ icon.className=\'bi bi-layout-text-window-reverse\'; } else { icon.className=\'bi bi-code-slash\'; }" title="Switch to Plain Script" aria-label="Switch to Plain Script">')
  table.insert(html, '      <i class="bi bi-code-slash"></i>')
  table.insert(html, '    </button>')
  table.insert(html, '    <button type="button" class="btn btn-sm auteur-action-btn auteur-copy-btn" onclick="navigator.clipboard.writeText(this.closest(\'.auteur-canvas-wrapper\').querySelector(\'.auteur-raw-script\').value); const btn=this; btn.innerHTML=\'<i class=&quot;bi bi-check-lg&quot;></i>\'; btn.classList.add(\'copied\'); setTimeout(() => { btn.innerHTML=\'<i class=&quot;bi bi-clipboard&quot;></i>\'; btn.classList.remove(\'copied\'); }, 2000);" title="Copy raw script" aria-label="Copy raw script">')
  table.insert(html, '      <i class="bi bi-clipboard"></i>')
  table.insert(html, '    </button>')
  table.insert(html, '  </div>')

  -- Centered Part / Title Header (if provided)
  if title and title ~= "" then
    table.insert(html, '  <div class="auteur-part-header">')
    table.insert(html, '    <span class="auteur-header-line"></span>')
    table.insert(html, '    <span class="auteur-header-title">' .. escape_html(title) .. '</span>')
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
      table.insert(html, '      <div class="modal-dialog modal-dialog-centered modal-lg">')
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

  -- Execution Cards
  if #execution_lines > 0 then
    table.insert(html, '    <div class="auteur-execution-container">')
    for _, line in ipairs(execution_lines) do
      local steps = split_steps(line)
      if #steps > 0 then
        table.insert(html, '      <div class="auteur-shot-card">')
        -- Root / Lead Step
        table.insert(html, '        <div class="auteur-waterfall-lead">' .. format_tags(steps[1], aesthetic_tokens, character_names) .. '</div>')
        -- Indented Waterfall Steps
        for s_idx = 2, #steps do
          table.insert(html, '        <div class="auteur-waterfall-step">')
          table.insert(html, '          <span class="auteur-arrow">-&gt;</span> <span class="auteur-step-content">' .. format_tags(steps[s_idx], aesthetic_tokens, character_names) .. '</span>')
          table.insert(html, '        </div>')
        end
        table.insert(html, '      </div>')
      end
    end
    table.insert(html, '    </div>')
  end

  table.insert(html, '  </div>') -- End auteur-visual-view
  table.insert(html, '</div>')   -- End auteur-canvas-wrapper

  return pandoc.RawBlock("html", table.concat(html, "\n"))
end
