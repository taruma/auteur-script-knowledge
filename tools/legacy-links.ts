// Quarto runs this with its bundled Deno. The manifest keeps old URLs independent of source paths.
const manifest = JSON.parse(await Deno.readTextFile(new URL("./legacy-links.json", import.meta.url))) as {
  routes: Record<string, string>;
  fragments: Record<string, Record<string, string>>;
  anchors: Record<string, string[]>;
  assets: Record<string, string>;
};
const check = Deno.args[0] === "--check";
const output = (check ? Deno.args[1] : Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR")) || "_site";
const fullRender = !check && Deno.env.get("QUARTO_PROJECT_RENDER_ALL") === "1";
const html = new Map<string, string>();
const failures: string[] = [];

async function readPage(path: string) {
  if (!html.has(path)) {
    try {
      html.set(path, await Deno.readTextFile(output + "/" + path));
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) throw error;
    }
  }
  return html.get(path);
}

function relativeTarget(from: string, to: string) {
  const sourceDirs = from.split("/").slice(0, -1);
  const target = to.split("/");
  while (sourceDirs.length && sourceDirs[0] === target[0]) {
    sourceDirs.shift();
    target.shift();
  }
  return "../".repeat(sourceDirs.length) + target.join("/");
}

function redirectPage(from: string, to: string) {
  const target = relativeTarget(from, to);
  const fragments = Object.fromEntries(
    Object.entries(manifest.fragments[from] || {}).map(([fragment, destination]) => [
      fragment,
      relativeTarget(from, destination),
    ]),
  );
  const literal = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c");
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Guide moved</title>
<link rel="canonical" href="${target}">
<noscript><meta http-equiv="refresh" content="0; url=${target}"></noscript>
<script>
  const fragments = ${literal(fragments)};
  let fragment = location.hash.slice(1);
  try { fragment = decodeURIComponent(fragment); } catch {}
  const mapped = Object.hasOwn(fragments, fragment);
  const next = new URL(mapped ? fragments[fragment] : ${literal(target)}, location.href);
  if (!mapped) next.hash = location.hash;
  next.search = location.search;
  location.replace(next.href);
</script>
<p>This guide has moved. <a href="${target}">Continue to the current guide</a>.</p>
</html>
`;
}

for (const [from, to] of Object.entries(manifest.routes)) {
  if (Object.hasOwn(manifest.routes, to)) {
    failures.push(`${from} redirects through another legacy URL`);
    continue;
  }
  if (await readPage(to) === undefined) {
    if (fullRender || check) failures.push(`${from} has no target at ${to}`);
    continue; // A partial render may not include the destination yet.
  }
  const expected = redirectPage(from, to);
  if (check) {
    if (await readPage(from) !== expected) failures.push(`${from} has a missing or outdated redirect`);
  } else {
    const path = output + "/" + from;
    await Deno.mkdir(path.slice(0, path.lastIndexOf("/")), { recursive: true });
    await Deno.writeTextFile(path, expected);
  }
}

for (const [from, to] of Object.entries(manifest.assets)) {
  const oldPath = output + "/" + from;
  const newPath = output + "/" + to;
  try {
    if (check) {
      const [oldBytes, newBytes] = await Promise.all([Deno.readFile(oldPath), Deno.readFile(newPath)]);
      if (oldBytes.length !== newBytes.length || !oldBytes.every((byte, i) => byte === newBytes[i])) {
        failures.push(`${from} does not match ${to}`);
      }
    } else {
      await Deno.stat(newPath);
      await Deno.mkdir(oldPath.slice(0, oldPath.lastIndexOf("/")), { recursive: true });
      await Deno.copyFile(newPath, oldPath);
    }
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) throw error;
    if (fullRender || check) failures.push(`${from} or its source ${to} is missing`);
  }
}

if (check || fullRender) {
  let count = 0;
  for (const [from, anchors] of Object.entries(manifest.anchors)) {
    for (const anchor of anchors) {
      const destination = manifest.fragments[from]?.[anchor] ?? `${manifest.routes[from] ?? from}#${anchor}`;
      const [page, fragment] = destination.split("#");
      const contents = await readPage(page);
      if (!contents || (fragment && !contents.includes(` id="${fragment}"`))) {
        failures.push(`${from}#${anchor} has no destination at ${destination}`);
      }
      count++;
    }
  }
  if (failures.length) throw new Error(failures.join("\n"));
  console.log(`Checked ${Object.keys(manifest.routes).length} redirects and ${count} historical anchors.`);
}
