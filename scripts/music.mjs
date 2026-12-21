import { asset, dataUri, esc, fitText, fitTitle, svgOpen, THEMES, PURPLE } from "./util.mjs";

const CX = 262, CY = 118, R = 100;

const CSS = `
text{font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif}
@keyframes e0{from{transform:scaleY(.3)}to{transform:scaleY(1)}}
@keyframes e1{from{transform:scaleY(1)}to{transform:scaleY(.35)}}
@keyframes e2{from{transform:scaleY(.5)}to{transform:scaleY(.9)}}
@keyframes disc{0%,8%{transform:rotate(0)}20%{transform:rotate(120deg);animation-timing-function:linear}92%{transform:rotate(2040deg);animation-timing-function:ease-out}100%{transform:rotate(2160deg)}}
@keyframes arm{0%,6%{transform:rotate(0);animation-timing-function:cubic-bezier(.5,0,.3,1)}18%{transform:rotate(25deg);animation-timing-function:linear}91%{transform:rotate(33deg);animation-timing-function:ease-in-out}100%{transform:rotate(0)}}
.arm{transform:rotate(28deg);animation:arm 14s infinite}
.disc{transform-box:fill-box;transform-origin:center;animation:disc 14s infinite}
.eq{transform-box:fill-box;transform-origin:bottom}
.eq0{animation:e0 1s ease-in-out infinite alternate}.eq1{animation:e1 1s ease-in-out infinite alternate}.eq2{animation:e2 1s ease-in-out infinite alternate}
.ot{font-family:OT,-apple-system,'Segoe UI',Arial,sans-serif;font-weight:700}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;

const eq = (x, y) =>
  [0, 1, 2].map((j) => `<rect class="eq eq${j}" x="${x + j * 7}" y="${y}" width="3.5" height="13" rx="1" fill="${PURPLE}"/>`).join("");

function wedge(a0, a1, r) {
  const p = (a) => [CX + r * Math.cos((a * Math.PI) / 180), CY + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${CX} ${CY} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
}

function coverSymbol(cover) {
  const inner = cover
    ? `<image width="100" height="100" preserveAspectRatio="xMidYMid slice" href="${dataUri(cover.buf, cover.mime)}"/>`
    : `<rect width="100" height="100" fill="#1c2230"/><circle cx="50" cy="50" r="30" fill="none" stroke="#3b2a78" stroke-width="6"/><circle cx="50" cy="50" r="6" fill="#3b2a78"/>`;
  return `<symbol id="cv" viewBox="0 0 100 100">${inner}</symbol>`;
}

// Drawn around its pivot and pointing straight down, which is the parked position.
function tonearm(theme, playing) {
  const m = theme === "dark"
    ? { edge: "#59616b", mid: "#aab2bc", hi: "#f0f3f6", base: "#20252d", rim: "#4a525d", well: "#12151a", head: "#d5dae0", body: "#2b313a" }
    : { edge: "#6b737d", mid: "#b4bbc4", hi: "#ffffff", base: "#e3e6ea", rim: "#a3abb5", well: "#c3c9d0", head: "#8d96a1", body: "#30363d" };
  const tube = "M0 0V84C0 95-2 101-6 108";
  return `<g transform="translate(394 44)">
<circle r="18" fill="${m.base}" stroke="${m.rim}"/><circle r="13" fill="${m.well}" stroke="${m.rim}" stroke-opacity=".6"/>
<g${playing ? ' class="arm"' : ""}>
<path d="${tube}" transform="translate(4 5)" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" filter="url(#as)"/>
<path d="M0 0V-20" stroke="${m.edge}" stroke-width="4"/>
<rect x="-8" y="-34" width="16" height="17" rx="2.5" fill="url(#mt)"/><path d="M-8-22H8M-8-19.5H8" stroke="${m.edge}" stroke-opacity=".7" stroke-width=".8"/>
<path d="${tube}" fill="none" stroke="${m.edge}" stroke-width="4.6"/><path d="${tube}" fill="none" stroke="${m.mid}" stroke-width="3.2"/><path d="${tube}" transform="translate(-.6 0)" fill="none" stroke="${m.hi}" stroke-width="1"/>
<g transform="translate(-6 107) rotate(27)"><path d="M4.5 9L10 6.5" stroke="${m.mid}" stroke-width="1.6" stroke-linecap="round"/><rect x="-4" y="6" width="8" height="17" rx="1.5" fill="${m.body}"/><path d="M-3-1H3L5 4V16A1.5 1.5 0 0 1 3.5 17.5H-3.5A1.5 1.5 0 0 1-5 16V4Z" fill="${m.head}" stroke="${m.edge}" stroke-width=".7"/><circle cy="6" r=".9" fill="${m.edge}"/><circle cy="12" r=".9" fill="${m.edge}"/><rect x="-2.5" y="20" width="5" height="3.5" rx=".8" fill="${PURPLE}"/></g>
<rect x="-6.5" y="-9" width="13" height="18" rx="3" fill="url(#mt)" stroke="${m.edge}" stroke-width=".6"/><circle r="3" fill="${m.well}" stroke="${m.edge}" stroke-width=".8"/>
</g></g>`;
}

const LAYOUT = {
  wide: { w: 860, h: 258, player: "scale(1)", x: 440, tw: 420, label: 22, title: 62, artist: 89, sub: 111, month: 151, covers: 163, size: 72, gap: 15 },
  phone: { w: 340, h: 432, player: "scale(.8)", x: 0, tw: 340, label: 220, title: 256, artist: 282, sub: 303, month: 345, covers: 357, size: 56, gap: 15 },
};

export function renderMusic({ theme, track, month, phone = false }) {
  const l = phone ? LAYOUT.phone : LAYOUT.wide;
  const c = THEMES[theme];
  const playing = track.nowPlaying;
  const grooves = Array.from({ length: 19 }, (_, i) => 96 - i * 3)
    .map((r, i) => `<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="#fff" stroke-opacity="${i % 2 ? 0.05 : 0.02}"/>`)
    .join("");
  const title = fitTitle(track.name, l.tw, phone ? 30 : 34, 20, 0.55);
  const artist = fitText(track.artist, l.tw, 17, 17, 0.5);
  const sub = fitText(playing ? track.album : [track.album, track.ago].filter(Boolean).join(", "), l.tw, 13, 13, 0.5);

  let s = `${svgOpen(l.w, l.h, ` aria-label="${esc(playing ? "Now playing" : "Last played")}: ${esc(track.name)} by ${esc(track.artist)}"`)}
<title>${esc(track.name)} by ${esc(track.artist)}</title>
<style>@font-face{font-family:OT;font-weight:700;src:url(${dataUri(asset("outfit-700-latin.woff2"), "font/woff2")}) format('woff2')}${CSS}</style>
<defs>
${coverSymbol(track.cover)}
<radialGradient id="dk" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#16181d"/><stop offset=".45" stop-color="#0c0d10"/><stop offset="1" stop-color="#050506"/></radialGradient>
<filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="ds" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#000" flood-opacity="${theme === "dark" ? 0.7 : 0.35}"/></filter>
<clipPath id="vinyl"><path clip-rule="evenodd" d="M162 118a100 100 0 1 0 200 0a100 100 0 1 0-200 0zM225 118a37 37 0 1 0 74 0a37 37 0 1 0-74 0z"/></clipPath>
<clipPath id="lbl"><circle cx="${CX}" cy="${CY}" r="36"/></clipPath>
<clipPath id="slv"><rect x="0" y="24" width="190" height="190" rx="12"/></clipPath>
<linearGradient id="mt"><stop stop-color="${theme === "dark" ? "#59616b" : "#7b848e"}"/><stop offset=".3" stop-color="${theme === "dark" ? "#dfe4e9" : "#eef0f3"}"/><stop offset="1" stop-color="${theme === "dark" ? "#4a525c" : "#79828d"}"/></linearGradient>
<filter id="as" x="-200%" y="-20%" width="500%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter>
<clipPath id="ac" clipPathUnits="objectBoundingBox"><rect width="1" height="1" rx=".07"/></clipPath>
</defs>
<g transform="${l.player}">
<g${playing ? ' class="disc"' : ""}><circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#dk)"/>${grooves}<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#fff" stroke-opacity=".12"/><g clip-path="url(#lbl)"><use href="#cv" x="${CX - 36}" y="${CY - 36}" width="72" height="72"/></g><circle cx="${CX}" cy="${CY}" r="36" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/><circle cx="${CX}" cy="${CY}" r="4.5" fill="${theme === "dark" ? "#0d1117" : "#fff"}"/></g>
<g clip-path="url(#vinyl)"><g filter="url(#bl)"><path d="${wedge(-50, -20, 94)}" fill="#fff" fill-opacity=".2"/><path d="${wedge(130, 160, 94)}" fill="#fff" fill-opacity=".2"/></g></g>
<rect x="0" y="24" width="190" height="190" rx="12" fill="#000" filter="url(#ds)"/>
<g clip-path="url(#slv)"><use href="#cv" x="0" y="24" width="190" height="190"/></g>
<rect x=".5" y="24.5" width="189" height="189" rx="12" fill="none" stroke="#fff" stroke-opacity=".1"/>
${tonearm(theme, playing)}
</g>
`;
  s += playing
    ? `${eq(l.x, l.label - 11)}<text x="${l.x + 27}" y="${l.label}" font-size="13" font-weight="600" fill="${theme === "dark" ? "#a78bfa" : "#6d3fd9"}">Now playing</text>`
    : `<text x="${l.x}" y="${l.label}" font-size="13" fill="${c.mu}">Last played</text>`;
  s += `<text class="ot" x="${l.x - 1}" y="${l.title}" font-size="${title.size}" letter-spacing="-.8" fill="${c.title}">${esc(title.text)}</text>`;
  s += `<text x="${l.x}" y="${l.artist}" font-size="${artist.size}" fill="${c.sub}">${esc(artist.text)}</text>`;
  if (sub.text) s += `<text x="${l.x}" y="${l.sub}" font-size="${sub.size}" fill="${c.mu}">${esc(sub.text)}</text>`;

  s += `<text x="${l.x}" y="${l.month}" font-size="13" fill="${c.mu}">Most played, last 30 days</text>`;
  s += `<text x="${l.x + l.tw}" y="${l.month}" text-anchor="end" font-size="13" fill="${c.mu}"><tspan font-weight="600" fill="${c.tx}">${month.plays.toLocaleString("en-US")}</tspan> plays</text>`;
  month.albums.forEach((a, i) => {
    const x = l.x + i * (l.size + l.gap);
    s += a.cover
      ? `<image x="${x}" y="${l.covers}" width="${l.size}" height="${l.size}" preserveAspectRatio="xMidYMid slice" clip-path="url(#ac)" href="${dataUri(a.cover.buf, a.cover.mime)}"/>`
      : `<rect x="${x}" y="${l.covers}" width="${l.size}" height="${l.size}" rx="5" fill="${c.cells[0]}"/>`;
    s += `<rect x="${x + 0.5}" y="${l.covers + 0.5}" width="${l.size - 1}" height="${l.size - 1}" rx="5" fill="none" stroke="${theme === "dark" ? "#fff" : "#000"}" stroke-opacity=".12"/>`;
    s += `<text x="${x}" y="${l.covers + l.size + 16}" font-size="12" fill="${c.mu}">${a.plays} plays</text>`;
  });
  return s + `\n</svg>\n`;
}
