import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fetchSky } from "./weather.mjs";
import { fetchKoito, fetchTopAlbums } from "./koito.mjs";
import { fetchGithub, fetchProject } from "./github.mjs";
import { renderBanner } from "./banner.mjs";
import { renderMusic } from "./music.mjs";
import { renderContributions } from "./contributions.mjs";
import { renderProject } from "./project.mjs";

const out = process.argv[2] ?? "dist";
const user = process.env.PROFILE_USER ?? "itsmeares";
mkdirSync(out, { recursive: true });

const [sky, track, month, gh, project] = await Promise.allSettled([
  fetchSky(),
  fetchKoito(),
  fetchTopAlbums(),
  fetchGithub(user, process.env.GITHUB_TOKEN ?? ""),
  fetchProject(user, "staaash", process.env.GITHUB_TOKEN ?? ""),
]);

let written = 0;
const put = (name, svg) => {
  writeFileSync(join(out, name), svg);
  written++;
  console.log(`wrote ${name} (${svg.length} bytes)`);
};
const skip = (what, r) => console.warn(`skipped ${what}: ${r.reason?.message ?? r.reason}`);

// Every card has a wide file and a phone file, and the README picks one by screen width.
const putAll = (name, render) => {
  for (const phone of [false, true])
    for (const theme of ["dark", "light"]) put(`${name}-${theme}${phone ? "-phone" : ""}.svg`, render({ theme, phone }));
};

if (sky.status === "fulfilled") {
  put("banner.svg", renderBanner(sky.value));
  put("banner-phone.svg", renderBanner({ ...sky.value, phone: true }));
} else skip("banner", sky);

if (project.status === "fulfilled") putAll("project-card", (o) => renderProject({ ...o, project: project.value }));
else skip("project", project);

if (track.status === "fulfilled" && month.status === "fulfilled")
  putAll("music", (o) => renderMusic({ ...o, track: track.value, month: month.value }));
else skip("music", track.status === "rejected" ? track : month);

if (gh.status === "fulfilled") putAll("contributions", (o) => renderContributions({ ...o, stats: gh.value }));
else skip("contributions", gh);

if (written === 0) process.exit(1);
