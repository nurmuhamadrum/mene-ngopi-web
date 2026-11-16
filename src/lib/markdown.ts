/**
 * Utility to convert Markdown or hybrid Markdown/HTML into rich semantic HTML.
 * Supports:
 * - Headings: # (h1), ## (h2), ### (h3), #### (h4)
 * - Ordered Lists (Number List): 1. Item, 2. Item, or 1) Item, 2) Item
 * - Unordered Lists (Bullet List): - Item, * Item, + Item
 * - Blockquotes: > Quote text
 * - Bold: **text** or __text__
 * - Italic: *text* or _text_
 * - Strikethrough: ~~text~~
 * - Links: [Label](url)
 * - Inline Code: `code`
 * - Horizontal Rules: --- or ***
 */
export function markdownToHtml(md: string): string {
  if (!md) return "";

  // If already full clean HTML with existing ul/ol or p tags, check if lists are already native HTML
  const hasHtmlTags = /<(p|h[1-6]|ul|ol|li|blockquote|div)[\s\S]*>/i.test(md);

  // If it's already HTML and has no raw markdown lists, return sanitized
  if (hasHtmlTags && !/(^|\n)\s*(\d+[\.\)]|[-*+])\s+/m.test(md) && !/(^|\n)\s*#{1,4}\s+/m.test(md)) {
    return md;
  }

  // Pre-process inline formatting
  let text = md
    // Links: [text](url)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    // Bold + Italic: ***text***
    .replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>")
    // Bold: **text** or __text__
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    // Italic: *text* or _text_
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/_([^_]+)_/g, "<em>$1</em>")
    // Strikethrough: ~~text~~
    .replace(/~~([^~]+)~~/g, "<del>$1</del>")
    // Inline code: `code`
    .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-zinc-100 text-amber-800 text-xs font-mono">$1</code>')
    // Horizontal rule: --- or ***
    .replace(/^(?:---|[*]{3}|_{3})$/gm, '<hr class="my-6 border-zinc-200" />');

  // Convert headings
  text = text
    .replace(/^#### (.*$)/gim, '<h4 class="text-base font-bold font-display text-zinc-900 mt-5 mb-2">$1</h4>')
    .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold font-display text-zinc-900 mt-6 mb-3">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold font-display text-zinc-900 mt-8 mb-4">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-extrabold font-display text-zinc-900 mt-8 mb-4">$1</h1>')
    .replace(/^\> (.*$)/gim, '<blockquote class="border-l-4 border-mene-orange pl-4 py-1.5 italic my-3 bg-orange-50/50 rounded-r-xl text-zinc-800">$1</blockquote>');

  // Process line by line for Ordered Lists, Unordered Lists, Blockquotes, and Paragraphs
  const lines = text.split("\n");
  const result: string[] = [];
  let inUl = false;
  let inOl = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Empty line closes active lists
    if (!trimmed) {
      if (inUl) {
        result.push("</ul>");
        inUl = false;
      }
      if (inOl) {
        result.push("</ol>");
        inOl = false;
      }
      continue;
    }

    // Unordered List Match (- item, * item, + item)
    const ulMatch = trimmed.match(/^[-*+]\s+(.*)$/);
    if (ulMatch) {
      if (inOl) {
        result.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        result.push('<ul class="list-disc pl-6 my-3 space-y-1.5">');
        inUl = true;
      }
      result.push(`<li class="leading-relaxed">${ulMatch[1]}</li>`);
      continue;
    }

    // Ordered List Match (1. item, 2. item, 1) item, 2) item)
    const olMatch = trimmed.match(/^(\d+)[\.\)]\s+(.*)$/);
    if (olMatch) {
      if (inUl) {
        result.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        result.push('<ol class="list-decimal pl-6 my-3 space-y-1.5">');
        inOl = true;
      }
      result.push(`<li class="leading-relaxed">${olMatch[2]}</li>`);
      continue;
    }

    // If active in list but line is normal text, close list
    if (inUl) {
      result.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      result.push("</ol>");
      inOl = false;
    }

    // HTML elements like <h...>, <blockquote...>, <hr...>, <ul...>, <ol...>
    if (
      trimmed.startsWith("<h") ||
      trimmed.startsWith("<blockquote") ||
      trimmed.startsWith("<hr") ||
      trimmed.startsWith("<ul") ||
      trimmed.startsWith("<ol") ||
      trimmed.startsWith("<div")
    ) {
      result.push(trimmed);
    } else if (trimmed.startsWith("<p>") || trimmed.endsWith("</p>")) {
      result.push(trimmed);
    } else {
      result.push(`<p class="mb-3 leading-relaxed">${trimmed}</p>`);
    }
  }

  if (inUl) result.push("</ul>");
  if (inOl) result.push("</ol>");

  return result.join("\n");
}
