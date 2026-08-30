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

-- Highlight [TAG] tokens with <strong>
local function format_tags(text)
  local escaped = escape_html(text)
  -- Match bracketed coordinate tags like [CAM], [ACT], [CAM 01], [BLOCK], etc.
  local result = escaped:gsub("%[([%w%s_%-]+)%]", '<strong class="auteur-tag">[%1]</strong>')
  return result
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

-- Known macro-block descriptive labels
local BLOCK_LABELS = {
  INTENT = "Global Objective",
  LOGIC = "Physical Guardrails & Invariants",
  AESTHETIC = "Sensory Lookbook & Tokens",
  OPENING = "First-Frame Canvas (S0)",
  STAGING = "Static World Context"
}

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

  local html = {}
  table.insert(html, '<div class="auteur-canvas-wrapper" id="' .. block_id .. '">')

  -- Hidden textarea for copy functionality
  table.insert(html, '  <textarea class="auteur-raw-script" style="display:none;">' .. escape_html(raw_script) .. '</textarea>')

  -- Top Toolbar (Copy button)
  table.insert(html, '  <div class="auteur-canvas-toolbar">')
  table.insert(html, '    <button type="button" class="btn btn-sm auteur-copy-btn" onclick="navigator.clipboard.writeText(this.closest(\'.auteur-canvas-wrapper\').querySelector(\'.auteur-raw-script\').value); const btn=this; btn.innerHTML=\'<i class=&quot;bi bi-check2&quot;></i> Copied!\'; setTimeout(() => btn.innerHTML=\'<i class=&quot;bi bi-clipboard&quot;></i> Copy Script\', 2000);" title="Copy raw Auteur Script">')
  table.insert(html, '      <i class="bi bi-clipboard"></i> Copy Script')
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

  -- Staging Badges Bar
  if #staging_blocks > 0 then
    table.insert(html, '  <div class="auteur-pill-bar">')
    for idx, sb in ipairs(staging_blocks) do
      local modal_id = block_id .. "-modal-" .. idx
      table.insert(html, '    <button type="button" class="btn btn-sm auteur-pill" data-bs-toggle="modal" data-bs-target="#' .. modal_id .. '">')
      table.insert(html, '      <span class="auteur-pill-icon">ⓘ</span> ' .. escape_html(sb.name))
      table.insert(html, '    </button>')
    end
    table.insert(html, '  </div>')

    -- Modals for each Staging block
    for idx, sb in ipairs(staging_blocks) do
      local modal_id = block_id .. "-modal-" .. idx
      local label = BLOCK_LABELS[sb.name] or "Macro-Block Specification"
      local content_text = table.concat(sb.lines, "\n"):match("^%s*(.-)%s*$") or ""
      
      table.insert(html, '  <div class="modal fade auteur-modal" id="' .. modal_id .. '" tabindex="-1" aria-labelledby="' .. modal_id .. '-label">')
      table.insert(html, '    <div class="modal-dialog modal-dialog-centered modal-lg">')
      table.insert(html, '      <div class="modal-content">')
      table.insert(html, '        <div class="modal-header">')
      table.insert(html, '          <h5 class="modal-title" id="' .. modal_id .. '-label">')
      table.insert(html, '            <span class="auteur-modal-badge">[' .. escape_html(sb.name) .. ']</span> ' .. escape_html(label))
      table.insert(html, '          </h5>')
      table.insert(html, '          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>')
      table.insert(html, '        </div>')
      table.insert(html, '        <div class="modal-body">')
      table.insert(html, '          <pre class="auteur-modal-pre"><code>' .. escape_html(content_text) .. '</code></pre>')
      table.insert(html, '        </div>')
      table.insert(html, '        <div class="modal-footer">')
      table.insert(html, '          <button type="button" class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Close</button>')
      table.insert(html, '        </div>')
      table.insert(html, '      </div>')
      table.insert(html, '    </div>')
      table.insert(html, '  </div>')
    end
  end

  -- Execution Cards
  if #execution_lines > 0 then
    table.insert(html, '  <div class="auteur-execution-container">')
    for _, line in ipairs(execution_lines) do
      local steps = split_steps(line)
      if #steps > 0 then
        table.insert(html, '    <div class="auteur-shot-card">')
        -- Root / Lead Step
        table.insert(html, '      <div class="auteur-waterfall-lead">' .. format_tags(steps[1]) .. '</div>')
        -- Indented Waterfall Steps
        for s_idx = 2, #steps do
          table.insert(html, '      <div class="auteur-waterfall-step">')
          table.insert(html, '        <span class="auteur-arrow">→</span> <span class="auteur-step-content">' .. format_tags(steps[s_idx]) .. '</span>')
          table.insert(html, '      </div>')
        end
        table.insert(html, '    </div>')
      end
    end
    table.insert(html, '  </div>')
  end

  table.insert(html, '</div>')

  return pandoc.RawBlock("html", table.concat(html, "\n"))
end
