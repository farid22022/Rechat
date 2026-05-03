const urlPattern = /https?:\/\/[^\s<>"']+/i;
const maxHtmlBytes = 512 * 1024;

const decodeEntities = (value = "") =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();

const pickMeta = (html, names) => {
  for (const name of names) {
    const property = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]+content=["']([^"']+)["'][^>]*>`, "i");
    const contentFirst = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${name}["'][^>]*>`, "i");
    const match = html.match(property) || html.match(contentFirst);
    if (match?.[1]) return decodeEntities(match[1]);
  }
  return "";
};

const pickTitle = (html) => {
  const ogTitle = pickMeta(html, ["og:title", "twitter:title"]);
  if (ogTitle) return ogTitle;
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match?.[1] ? decodeEntities(match[1]) : "";
};

const absoluteUrl = (value, base) => {
  if (!value) return "";
  try {
    return new URL(value, base).toString();
  } catch {
    return "";
  }
};

export const extractFirstUrl = (text = "") => {
  const match = text.match(urlPattern);
  if (!match) return "";
  try {
    const url = new URL(match[0]);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    return url.toString();
  } catch {
    return "";
  }
};

export const fetchLinkPreview = async (text = "") => {
  const url = extractFirstUrl(text);
  if (!url) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "accept": "text/html,application/xhtml+xml",
        "user-agent": "PulseChatLinkPreview/1.0"
      }
    });

    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || !contentType.includes("text/html")) return { url };

    const reader = response.body?.getReader();
    if (!reader) return { url };

    const chunks = [];
    let received = 0;
    while (received < maxHtmlBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
    }
    await reader.cancel().catch(() => {});

    const html = new TextDecoder().decode(Buffer.concat(chunks));
    const finalUrl = response.url || url;
    const image = absoluteUrl(pickMeta(html, ["og:image", "twitter:image"]), finalUrl);

    return {
      url: finalUrl,
      title: pickTitle(html).slice(0, 160),
      description: pickMeta(html, ["og:description", "description", "twitter:description"]).slice(0, 240),
      image,
      siteName: pickMeta(html, ["og:site_name"]).slice(0, 80)
    };
  } catch {
    return { url };
  } finally {
    clearTimeout(timer);
  }
};
