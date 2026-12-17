-- The gallery and script pages share the sources in scripts/_metadata.yml.
local function attr(value)
  return (pandoc.utils.stringify(value):gsub("&", "&amp;"):gsub('"', "&quot;")
    :gsub("<", "&lt;"):gsub(">", "&gt;"))
end

return {
  footage = function(args, kwargs, meta)
    local id = pandoc.utils.stringify(args[1])
    local clip = assert(meta.footage and meta.footage[id], "Unknown footage: " .. id)
    local title = attr(clip.title)
    local player, caption
    if clip.youtube then
      local seconds = pandoc.utils.stringify(kwargs.start or "")
      assert(seconds:match("^%d*$"), "Expected a start time in seconds for " .. id)
      local start = tonumber(seconds) or 0
      local time = string.format("%02d:%02d", start // 60, start % 60)
      caption = title .. (seconds ~= "" and " · " .. time or "")
      player = string.format(
        '<iframe title="%s" src="https://www.youtube-nocookie.com/embed/%s?start=%d&amp;playsinline=1" ' ..
        'loading="lazy" referrerpolicy="strict-origin-when-cross-origin" ' ..
        'allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>',
        caption, attr(clip.youtube), start)
    else
      player = string.format(
        '<video aria-label="%s" controls playsinline preload="none" poster="posters/%s.webp" src="%s"></video>',
        title, attr(id), attr(clip.src))
    end
    local class = clip.portrait and "reference-player portrait" or "reference-player"
    return pandoc.RawBlock("html", '<div class="' .. class .. '">' .. player ..
      (caption and '<small>' .. caption .. '</small>' or '') .. '</div>')
  end
}
