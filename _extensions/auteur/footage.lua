-- The gallery, script pages and guides share the sources in scripts/_metadata.yml.
local dir = debug.getinfo(1, "S").source:sub(2):match("(.*[/\\])") or ""
local card_core = dofile(dir .. "card-core.lua")
local cached_footage = nil

local function attr(value)
  return (pandoc.utils.stringify(value):gsub("&", "&amp;"):gsub('"', "&quot;")
    :gsub("<", "&lt;"):gsub(">", "&gt;"))
end

local function load_footage(meta)
  if meta and meta.footage then
    return meta.footage
  end
  if cached_footage then
    return cached_footage
  end
  local path = quarto.project.directory .. "/scripts/_metadata.yml"
  local f = io.open(path, "r")
  if not f then
    return {}
  end
  local content = f:read("*all")
  f:close()
  local doc = pandoc.read("---\n" .. content .. "\n---\n", "markdown")
  cached_footage = (doc.meta and doc.meta.footage) or {}
  return cached_footage
end

local function resolve_root(rel)
  local offset = quarto.project.offset or "."
  if offset == "." or offset == "" then
    return rel
  end
  return offset .. "/" .. rel
end

local function inline_html(raw)
  local doc = pandoc.read(raw, "markdown")
  if not doc.blocks or #doc.blocks == 0 then
    return ""
  end
  local html = pandoc.write(doc, "html")
  return (html:gsub("^%s*<p>", ""):gsub("</p>%s*$", ""):gsub("%s+$", ""))
end

local function kwarg(kwargs, name)
  if not kwargs or not kwargs[name] then
    return ""
  end
  return pandoc.utils.stringify(kwargs[name])
end

return {
  footage = function(args, kwargs, meta)
    local id = pandoc.utils.stringify(args[1])
    local sources = load_footage(meta)
    local clip = assert(sources[id], "Unknown footage: " .. id)
    local title = attr(clip.title)
    local custom_caption = kwarg(kwargs, "caption")
    local anchor = kwarg(kwargs, "anchor")
    local link_label = kwarg(kwargs, "link-label")
    local is_inline = custom_caption ~= "" or kwarg(kwargs, "inline") == "true"

    local player, default_caption
    if clip.youtube then
      local seconds = kwarg(kwargs, "start")
      assert(seconds:match("^%d*$"), "Expected a start time in seconds for " .. id)
      local start = tonumber(seconds) or 0
      local time = string.format("%02d:%02d", start // 60, start % 60)
      default_caption = title .. (seconds ~= "" and " · " .. time or "")
      player = string.format(
        '<iframe title="%s" src="https://www.youtube-nocookie.com/embed/%s?start=%d&amp;playsinline=1" ' ..
        'loading="lazy" referrerpolicy="strict-origin-when-cross-origin" ' ..
        'allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>',
        default_caption, attr(clip.youtube), start)
    else
      local poster = resolve_root("scripts/posters/" .. attr(id) .. ".webp")
      local seconds = kwarg(kwargs, "start")
      assert(seconds:match("^%d*$"), "Expected a start time in seconds for " .. id)
      local src = attr(clip.src) .. (seconds ~= "" and ("#t=" .. seconds) or "")
      local cues_json = card_core.extract_cues_json_for_footage(id)
      local cues_attr = cues_json and (' data-as-cues="' .. attr(cues_json) .. '"') or ""
      player = string.format(
        '<video aria-label="%s" controls playsinline preload="none" poster="%s" src="%s"%s></video>',
        title, attr(poster), src, cues_attr)
    end

    local classes = { "reference-player" }
    if clip.portrait then
      table.insert(classes, "portrait")
    end
    if is_inline then
      table.insert(classes, "reference-inline")
    end
    local class = table.concat(classes, " ")

    if custom_caption ~= "" then
      local parts = {}
      local time_str = kwarg(kwargs, "start")
      if time_str ~= "" then
        local start = tonumber(time_str) or 0
        local formatted = string.format("%02d:%02d", start // 60, start % 60)
        table.insert(parts, '<span class="reference-meta">' .. formatted .. '</span> ')
      end
      table.insert(parts, inline_html(custom_caption))
      if clip.page then
        local href = resolve_root(pandoc.utils.stringify(clip.page))
        if anchor ~= "" then
          href = href .. "#" .. anchor:gsub("^#", "")
        end
        local text = link_label ~= "" and link_label or "Open script"
        table.insert(parts, string.format(
          ' <a class="reference-script-link" href="%s">%s →</a>',
          attr(href), attr(text)))
      end
      return pandoc.RawBlock("html",
        '<figure class="' .. class .. '">' .. player ..
        '<figcaption class="reference-caption">' .. table.concat(parts) .. '</figcaption></figure>')
    end

    return pandoc.RawBlock("html", '<div class="' .. class .. '">' .. player ..
      (default_caption and '<small>' .. default_caption .. '</small>' or '') .. '</div>')
  end
}
