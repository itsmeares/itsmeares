import { asset, dataUri, esc, THEMES, PURPLE } from "./util.mjs";

// Rough text width as a share of the font size, enough to space the numbers evenly.
const NARROW = /[iljtfr.,1 ]/;
const textWidth = (t, size) => [...t].reduce((w, ch) => w + (NARROW.test(ch) ? 0.34 : /[A-Z]/.test(ch) ? 0.67 : 0.55), 0) * size;
const CSS = `text{font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}
.ot{font-family:OT,-apple-system,'Segoe UI',Arial,sans-serif;font-weight:700}`;

const ICONS = {
  star: `<path d="M8 1.5l1.9 4.1 4.4.5-3.3 3 .9 4.4L8 11.2l-3.9 2.3.9-4.4-3.3-3 4.4-.5z" fill="currentColor"/>`,
  fork: `<circle cx="4" cy="3" r="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="3" r="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="13" r="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4 4.6v1.4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V4.6M8 8v3.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`,
  pulls: `<path d="M8 2v8M4.8 7L8 10.2 11.2 7M3 13.2h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  release: `<path d="M2 8.2V2h6.2l6 6.2-6 6z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="5.2" cy="5.2" r="1" fill="currentColor"/>`,
  license: `<path d="M8 1.8l5.2 2v4.2c0 3-2.2 5.2-5.2 6.2-3-1-5.2-3.2-5.2-6.2V3.8z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
};

export function wrap(text, maxChars, maxLines = 2) {
  const lines = [];
  let line = "";
  for (const w of text.split(/\s+/)) {
    if ((line + " " + w).trim().length > maxChars && line) {
      lines.push(line);
      line = w;
    } else line = (line + " " + w).trim();
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = kept[maxLines - 1].replace(/[\s.,;:]*$/, "").slice(0, maxChars - 1) + "…";
  return kept;
}

export function renderProject({ theme, project, phone = false }) {
  const W = phone ? 340 : 860;
  const icon = phone ? 48 : 88;
  const TEXT_LEFT = phone ? 0 : 120;
  const c = THEMES[theme];
  const title = project.name.charAt(0).toUpperCase() + project.name.slice(1);
  const lines = wrap(project.description, phone ? 46 : 92);
  const items = [
    project.language && { dot: project.languageColor, text: project.language },
    { icon: "star", text: project.stars.toLocaleString("en-US") },
    { icon: "fork", text: project.forks.toLocaleString("en-US") },
    project.pulls && { icon: "pulls", text: `${project.pulls} pulls` },
    project.release && { icon: "release", text: project.release },
    project.license && { icon: "license", text: project.license },
  ].filter(Boolean);

  const linesY = phone ? 82 : 68;
  const statsTop = linesY - 6 + lines.length * 22 + (phone ? 6 : 14);
  let x = TEXT_LEFT, statsY = statsTop;
  let stats = "";
  for (const it of items) {
    const offset = it.dot ? 16 : 21;
    const w = offset + textWidth(it.text, 13);
    if (x + w > W) { x = TEXT_LEFT; statsY += 26; }
    stats += it.dot
      ? `<circle cx="${x + 5}" cy="${statsY + 8}" r="5" fill="${it.dot}"/>`
      : `<g transform="translate(${x.toFixed(1)} ${statsY})" color="${c.mu}">${ICONS[it.icon]}</g>`;
    stats += `<text x="${(x + offset).toFixed(1)}" y="${statsY + 13}" font-size="13" fill="${c.mu}">${esc(it.text)}</text>`;
    x += w + 22;
  }
  const H = statsY + (phone ? 20 : 24);
  const iconY = phone ? 0 : Math.round((H - icon) / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(project.name)}: ${esc(project.description)}">
<title>${esc(project.name)}</title>
<style>@font-face{font-family:OT;font-weight:700;src:url(${dataUri(asset("outfit-700-latin.woff2"), "font/woff2")}) format('woff2')}${CSS}</style>
<image x="0" y="${iconY}" width="${icon}" height="${icon}" href="${dataUri(asset("staaash-icon.png"), "image/png")}"/>
<text class="ot" x="${phone ? 60 : TEXT_LEFT}" y="${phone ? 34 : 38}" font-size="28" letter-spacing="-.6" fill="${c.title}">${esc(title)}<tspan fill="${PURPLE}" dx="8" font-size="20">↗</tspan></text>
${lines.map((l, i) => `<text x="${TEXT_LEFT}" y="${linesY + i * 22}" font-size="15" fill="${c.sub}">${esc(l)}</text>`).join("\n")}
${stats}
</svg>
`;
}
