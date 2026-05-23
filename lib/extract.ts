import "server-only";

export type ExtractedSource = {
  url: string;
  title: string;
  description: string;
  text: string;
};

// Sized so the rendered prompt prefix clears Haiku 4.5's 4096-token caching
// minimum with margin. Roughly 4 chars/token in English → ~5K tokens of source.
const MAX_SOURCE_CHARS = 20_000;

export async function extractFromUrl(rawUrl: string): Promise<ExtractedSource> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("Invalid URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("URL must use http or https");
  }

  const res = await fetch(url.toString(), {
    headers: {
      "User-Agent":
        "BrandwaveBot/1.0 (+content extraction for AI summarization)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(15_000),
    redirect: "follow",
  });

  if (!res.ok) {
    throw new Error(`Source fetch failed: HTTP ${res.status}`);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("html") && !contentType.includes("text")) {
    throw new Error(`Unsupported content type: ${contentType}`);
  }

  const html = await res.text();
  return parseHtml(html, url);
}

function parseHtml(html: string, url: URL): ExtractedSource {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = decodeHtml((titleMatch?.[1] ?? "").trim()) || url.hostname;

  const ogTitleMatch = html.match(
    /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i,
  );
  const finalTitle = decodeHtml((ogTitleMatch?.[1] ?? title).trim());

  const descMatch =
    html.match(
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)/i,
    ) ??
    html.match(
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)/i,
    );
  const description = decodeHtml((descMatch?.[1] ?? "").trim());

  // Pull body content if present (skip nav/header chrome when possible).
  const bodyMatch = html.match(/<body[\s\S]*?<\/body>/i);
  let working = bodyMatch ? bodyMatch[0] : html;

  // Prefer <article> or <main> if present (typical blog content wrapper).
  const articleMatch =
    working.match(/<article[\s\S]*?<\/article>/i) ??
    working.match(/<main[\s\S]*?<\/main>/i);
  if (articleMatch) working = articleMatch[0];

  const text = stripHtml(working);

  return {
    url: url.toString(),
    title: finalTitle,
    description,
    text:
      text.length > MAX_SOURCE_CHARS ? text.slice(0, MAX_SOURCE_CHARS) : text,
  };
}

function stripHtml(html: string): string {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<\/(p|div|li|h[1-6]|br|tr)>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));
}
