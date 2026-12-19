-- _extensions/auteur/auteur-card-shortcode.lua
-- Quarto shortcode handling {{< auteur-card id ... >}}.
local dir = debug.getinfo(1, "S").source:sub(2):match("(.*[/\\])") or ""
local card = dofile(dir .. "card-core.lua")

return {
  ["auteur-card"] = function(args, kwargs)
    local opts = {}
    if args and #args >= 1 then
      opts.id = pandoc.utils.stringify(args[1])
    end
    if kwargs then
      for k, v in pairs(kwargs) do
        opts[k] = pandoc.utils.stringify(v)
      end
    end
    return card.render(opts)
  end
}
