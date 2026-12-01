// Usage: node scripts/build-current-carousel.cjs path/to/ffmpeg.exe
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const root = path.resolve(__dirname, "..");
const ffmpeg = process.argv[2] || "ffmpeg";
const source = path.join(root, "05-assets-selecionados/01-12 atualização");
const output = path.join(root, "public/assets/videos/carrossel-01-12-v4");
const temp = path.join(root, ".tools/carousel-current");
const clips = [
  ["Savana site.mp4", "savana"], ["MGH.mp4", "mgh"],
  ["Nádia.mp4", "nadia"], ["Angheline.mp4", "angheline"],
  ["Diego.mp4", "diego"], ["Carla.mp4", "carla"], ["Mateus.mp4", "mateus"],
];
function run(args) {
  const result = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args], { windowsHide: true, encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr);
}
async function main() {
  fs.mkdirSync(output, { recursive: true });
  fs.mkdirSync(temp, { recursive: true });
  const report = [];
  for (const [file, id] of clips) {
    const input = path.join(source, file);
    const target = path.join(output, `${id}.mp4`);
    run(["-i", input, "-map", "0:v:0", "-an", "-sn", "-dn",
      "-vf", "scale=720:1280:flags=lanczos,setsar=1,fps=30000/1001",
      "-c:v", "libx264", "-preset", "slow", "-crf", "23",
      "-maxrate", "1800k", "-bufsize", "3600k", "-pix_fmt", "yuv420p",
      "-profile:v", "high", "-level:v", "3.1", "-g", "60",
      "-video_track_timescale", "30000", "-map_metadata", "-1", "-movflags", "+faststart", target]);
    const poster = path.join(temp, `${id}.png`);
    run(["-i", target, "-frames:v", "1", poster]);
    await sharp(poster).webp({ quality: 82 }).toFile(path.join(output, `${id}.webp`));
    report.push({ id, originalBytes: fs.statSync(input).size, optimizedBytes: fs.statSync(target).size });
  }
  const list = path.join(temp, "concat.txt");
  fs.writeFileSync(list, clips.map(([, id]) => `file '${path.join(output, `${id}.mp4`).replaceAll("\\", "/").replaceAll("'", "'\\''")}'`).join("\n"));
  const mobile = path.join(output, "mobile.mp4");
  run(["-f", "concat", "-safe", "0", "-i", list, "-map", "0:v:0", "-c:v", "copy", "-an", "-movflags", "+faststart", mobile]);
  console.log(JSON.stringify({ clips: report, mobileBytes: fs.statSync(mobile).size }, null, 2));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
