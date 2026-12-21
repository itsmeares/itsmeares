import { esc, svgOpen, THEMES } from "./util.mjs";

const RAMP = ["#8b5cf6", "#a78bfa", "#c4b5fd", "#6d4bc4", "#4c3a8f"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CSS = `
text{font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}
@keyframes in{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
.q{transform-box:fill-box;transform-origin:center;animation:in .4s ease-out calc(var(--d)*12ms) both}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;

export function monthLabels(weeks) {
  const out = [];
  let last = -1;
  weeks.forEach((w, i) => {
    const m = Number(w[0].date.slice(5, 7)) - 1;
    if (m !== last && i < weeks.length - 2) {
      if (out.length && i - out[out.length - 1].week < 3) out.pop();
      out.push({ week: i, name: MONTHS[m] });
      last = m;
    }
  });
  return out;
}

// Quarters of the active days, so one very busy day does not turn every other day pale.
export function levels(weeks) {
  const active = weeks.flat().map((d) => d.contributionCount).filter(Boolean).sort((a, b) => a - b);
  const cut = [0.25, 0.5, 0.75].map((q) => active[Math.floor(q * active.length)]);
  return (n) => (n === 0 ? 0 : 1 + cut.filter((v) => n >= v).length);
}

export function renderContributions({ theme, stats, phone = false }) {
  const c = THEMES[theme];
  const W = phone ? 340 : 860;
  const level = levels(stats.weeks);
  const weeks = phone ? stats.weeks.slice(-26) : stats.weeks;
  let s = `<text x="0" y="12" font-size="13" fill="${c.mu}">Last 12 months</text>`;

  const nums = [["Contributions", stats.contributions], ["Commits", stats.commits], ["Pull requests", stats.prs], ["Issues", stats.issues]];
  nums.forEach(([label, v], i) => {
    const x = phone ? [0, 97, 184, 284][i] : i * 140;
    s += `<text x="${x}" y="${phone ? 46 : 52}" font-size="${phone ? 24 : 30}" font-weight="700" letter-spacing="-.8" fill="${c.tx}">${v.toLocaleString("en-US")}</text><text x="${x}" y="${phone ? 65 : 73}" font-size="${phone ? 12 : 13}" fill="${c.mu}">${label}</text>`;
  });

  const bar = phone ? { x: 0, y: 86, w: 340 } : { x: 600, y: 38, w: 260 };
  s += `<clipPath id="lb"><rect x="${bar.x}" y="${bar.y}" width="${bar.w}" height="8" rx="4"/></clipPath><g clip-path="url(#lb)">`;
  let bx = bar.x;
  stats.langs.forEach((l, i) => {
    const w = Math.max(bar.w * l.share, 3);
    s += `<rect x="${bx.toFixed(1)}" y="${bar.y}" width="${(i === stats.langs.length - 1 ? bar.x + bar.w - bx : w).toFixed(1)}" height="8" fill="${RAMP[i]}"/>`;
    bx += w;
  });
  s += `</g>`;
  stats.langs.slice(0, 2).forEach((l, i) => {
    const x = bar.x + i * 130;
    s += `<circle cx="${x + 4}" cy="${bar.y + 31}" r="4" fill="${RAMP[i]}"/><text x="${x + 14}" y="${bar.y + 35}" font-size="13" fill="${c.mu}"><tspan fill="${c.tx}">${esc(l.name)}</tspan> ${Math.round(l.share * 100)}%</text>`;
  });

  const left = phone ? 0 : 36, top = phone ? 168 : 122;
  const pitch = (W - left + 3) / weeks.length, cell = pitch - 3;
  s += monthLabels(weeks).map((m) => `<text x="${(left + m.week * pitch).toFixed(1)}" y="${top - 9}" font-size="12" fill="${c.mu}">${m.name}</text>`).join("");
  if (!phone)
    [["Mon", 1], ["Wed", 3], ["Fri", 5]].forEach(([n, i]) => {
      s += `<text x="0" y="${(top + i * pitch + cell * 0.82).toFixed(1)}" font-size="12" fill="${c.mu}">${n}</text>`;
    });
  weeks.forEach((w, wi) =>
    w.forEach((d, di) => {
      s += `<rect class="q" style="--d:${wi}" x="${(left + wi * pitch).toFixed(1)}" y="${(top + di * pitch).toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="2.5" fill="${c.cells[level(d.contributionCount)]}"/>`;
    }),
  );
  const ly = top + 7 * pitch + 9;
  if (phone) s += `<text x="0" y="${(ly + 10).toFixed(1)}" font-size="12" fill="${c.mu}">Last 6 months</text>`;
  s += `<text x="${W - 106}" y="${(ly + 10).toFixed(1)}" text-anchor="end" font-size="12" fill="${c.mu}">Less</text>`;
  c.cells.forEach((col, i) => (s += `<rect x="${W - 100 + i * 14}" y="${ly.toFixed(1)}" width="11" height="11" rx="2" fill="${col}"/>`));
  s += `<text x="${W}" y="${(ly + 10).toFixed(1)}" text-anchor="end" font-size="12" fill="${c.mu}">More</text>`;
  return `${svgOpen(W, Math.round(ly + 16), ' aria-label="GitHub numbers and contributions"')}
<title>GitHub numbers and contributions</title>
<style>${CSS}</style>
${s}
</svg>
`;
}
