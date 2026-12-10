// Downloads the latin subsets of Cinzel + Lora so the build never needs Google Fonts.
import fs from "node:fs/promises";

const jobs = [
  { query: "family=Cinzel:wght@400;500;600;700", prefix: "cinzel" },
  { query: "family=Lora:ital,wght@0,400;0,500;0,600;1,400", prefix: "lora" },
];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

await fs.mkdir("public/fonts", { recursive: true });

for (const job of jobs) {
  const css = await fetch(`https://fonts.googleapis.com/css2?${job.query}&display=swap`, {
    headers: { "User-Agent": UA },
  }).then((r) => r.text());

  const faces = css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g);
  const seen = new Set();

  for (const [, subset, body] of faces) {
    if (subset !== "latin") continue;
    const weight = body.match(/font-weight:\s*(\d+)/)?.[1] ?? "400";
    const style = body.match(/font-style:\s*(\w+)/)?.[1] ?? "normal";
    const url = body.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
    if (!url) continue;
    const name = `${job.prefix}-${weight}${style === "italic" ? "-italic" : ""}.woff2`;
    if (seen.has(name)) continue;
    seen.add(name);
    const buffer = Buffer.from(await fetch(url).then((r) => r.arrayBuffer()));
    await fs.writeFile(`public/fonts/${name}`, buffer);
    console.log(name, buffer.length);
  }
}
