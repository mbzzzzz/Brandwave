// One-shot fetcher for Stitch project assets.
// Calls Stitch MCP over plain HTTP, then downloads screenshot + code for each screen.

import { writeFile, mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";

const API_KEY = process.env.STITCH_API_KEY;
if (!API_KEY) {
  console.error("STITCH_API_KEY is not set. Add it to .env.local or export it.");
  process.exit(1);
}
const MCP_URL = "https://stitch.googleapis.com/mcp";
const PROJECT_ID = "18245457433308458656";

const screens = [
  { slug: "01-design-system",      id: "asset-stub-assets-c7ad169c10d14758a644c8049bb3f79d-1779481601511" },
  { slug: "02-brandwave-logo",     id: "893a66523a974b4c8493cf5616b54bdc" },
  { slug: "03-content-studio",     id: "5f7cbbf240924406af7b12f1ab8a62c9" },
  { slug: "04-content-calendar",   id: "b30f8081b5514044a93dc34f75f1e3ad" },
  { slug: "05-platform-connections", id: "d4787ab54632436bbb5c5f166a320aac" },
  { slug: "06-podcast-builder",    id: "87bd37f2e46449f394605dfc1f89d603" },
  { slug: "07-brand-voice-trainer", id: "4c8fb3a103d949698da6eaedab59a90c" },
];

const DESIGN_DIR  = path.resolve("brandwave/design");
const SCREENS_DIR = path.join(DESIGN_DIR, "screens");
const CODE_DIR    = path.join(DESIGN_DIR, "code");
const RAW_DIR     = path.join(DESIGN_DIR, "raw");

await mkdir(SCREENS_DIR, { recursive: true });
await mkdir(CODE_DIR,    { recursive: true });
await mkdir(RAW_DIR,     { recursive: true });

async function rpc(id, method, params) {
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json, text/event-stream",
      "X-Goog-Api-Key": API_KEY,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });
  if (!res.ok) throw new Error(`MCP ${method} ${res.status}: ${await res.text()}`);
  return res.json();
}

async function download(url, outPath) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`download ${res.status} ${url}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(outPath));
}

const extFromMime = (mime) => {
  if (!mime) return "txt";
  if (mime.includes("svg")) return "svg";
  if (mime.includes("png")) return "png";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "jpg";
  if (mime.includes("html")) return "html";
  if (mime.includes("zip")) return "zip";
  return mime.split("/").pop().replace("+xml", "");
};

const summary = [];

for (const [i, s] of screens.entries()) {
  const tag = `[${i + 1}/${screens.length}] ${s.slug}`;
  try {
    console.log(`${tag} fetching metadata…`);
    const resp = await rpc(
      100 + i,
      "tools/call",
      {
        name: "get_screen",
        arguments: { name: `projects/${PROJECT_ID}/screens/${s.id}` },
      }
    );
    await writeFile(path.join(RAW_DIR, `${s.slug}.json`), JSON.stringify(resp, null, 2));

    if (resp.error) {
      console.log(`${tag} ERROR: ${JSON.stringify(resp.error).slice(0, 200)}`);
      summary.push({ slug: s.slug, status: "error", error: resp.error.message || resp.error.code });
      continue;
    }

    const sc = resp.result?.structuredContent;
    if (!sc) {
      console.log(`${tag} no structuredContent`);
      summary.push({ slug: s.slug, status: "no-content" });
      continue;
    }

    const row = { slug: s.slug, title: sc.title, status: "ok" };

    if (sc.screenshot?.downloadUrl) {
      const ext = extFromMime(sc.screenshot.mimeType);
      const out = path.join(SCREENS_DIR, `${s.slug}.${ext}`);
      console.log(`${tag} screenshot → ${path.basename(out)}`);
      await download(sc.screenshot.downloadUrl, out);
      row.screenshot = path.relative(DESIGN_DIR, out);
    }

    if (sc.htmlCode?.downloadUrl) {
      const ext = extFromMime(sc.htmlCode.mimeType);
      const out = path.join(CODE_DIR, `${s.slug}.${ext}`);
      console.log(`${tag} code → ${path.basename(out)}`);
      await download(sc.htmlCode.downloadUrl, out);
      row.code = path.relative(DESIGN_DIR, out);
    }

    summary.push(row);
  } catch (err) {
    console.log(`${tag} threw: ${err.message}`);
    summary.push({ slug: s.slug, status: "throw", error: err.message });
  }
}

await writeFile(path.join(DESIGN_DIR, "manifest.json"), JSON.stringify(summary, null, 2));
console.log("\nDone. Manifest:");
console.log(JSON.stringify(summary, null, 2));
