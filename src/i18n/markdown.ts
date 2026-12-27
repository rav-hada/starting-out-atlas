/**
 * The little markdown the credits page uses: headings, paragraphs, lists, bold, links, a trailing "\\" as a line break and
 * <details>/<summary> passed through. English is drawn from CREDITS.md by the site builder; a translation is drawn here.
 */
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const inline = (text: string) =>
  text
    .split(/(\[(?:[^\]])+\]\((?:<[^>]+>|[^)]+)\))/)
    .map((part) => {
      const link = part.match(/^\[([^\]]+)\]\((?:<([^>]+)>|([^)]+))\)$/);
      return link ? `<a href="${escape(link[2] ?? link[3])}">${escape(link[1])}</a>` : escape(part);
    })
    .join("")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

export function markdown(source: string): string {
  return source
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .flatMap((block) => block.split(/\n(?=<\/?details>|<summary>)|(?<=<\/?details>)\n|(?<=<\/summary>)\n/))
    .map((block) => {
      const text = block.trim();
      if (!text) return "";
      if (/^<\/?details>$/.test(text)) return text;
      const summary = text.match(/^<summary><strong>(.*)<\/strong><\/summary>$/);
      if (summary) return `<summary><strong>${escape(summary[1])}</strong></summary>`;
      const heading = text.match(/^(#{1,3}) (.*)$/);
      if (heading) return `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
      const lines = (s: string) => inline(s).replace(/\\\n/g, "<br>\n");
      if (text.startsWith("- ")) return `<ul>${text.split(/\n(?=- )/).map((item) => `<li>${lines(item.slice(2).replace(/\n {2}/g, "\n"))}</li>`).join("")}</ul>`;
      return `<p>${lines(text)}</p>`;
    })
    .join("\n");
}
