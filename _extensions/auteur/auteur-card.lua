-- _extensions/auteur/auteur-card.lua
-- Pandoc filter handling fenced ```{.auteur-card ...} blocks.
local dir = debug.getinfo(1, "S").source:sub(2):match("(.*[/\\])") or ""
local card = dofile(dir .. "card-core.lua")

function CodeBlock(cb)
  if not cb.classes:includes("auteur-card") then
    return cb
  end
  local opts = { raw = cb.text }
  for k, v in pairs(cb.attributes) do
    opts[k] = v
  end
  return card.render(opts)
end
