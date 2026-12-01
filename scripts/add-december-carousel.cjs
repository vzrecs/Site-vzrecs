// Usage: node scripts/add-december-carousel.cjs path/to/ffmpeg.exe
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const root = path.resolve(__dirname, "..");
const ffmpeg = path.resolve(process.argv[2]);
const source = path.join(root, "05-assets-selecionados/01-12 atualização");
const output = path.join(root, "public/assets/videos/conteudo-novos");
const temporary = path.join(root, ".tools/december-carousel");
const additions = [["Angheline.mp4", "angheline"], ["Nádia.mp4", "nadia"], ["Savana site.mp4", "savana"]];
function run(args) {
  const result = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args], { windowsHide: true, encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr);
}
async function main() {
  fs.mkdirSync(temporary, { recursive: true });
  for (const [file, id] of additions) {
    const original = path.join(source, file);
    // Preserve the original desktop video stream; remove unused timecode tracks.
    run(["-i", original, "-map", "0:v:0", "-c:v", "copy", "-an", "-map_metadata", "-1", "-movflags", "+faststart", path.join(output, `${id}-hq.mp4`)]);
    const poster = path.join(temporary, `${id}.png`);
    run(["-i", original, "-frames:v", "1", poster]);
    await sharp(poster).resize({ width: 720 }).webp({ quality: 85 }).toFile(path.join(output, `${id}.webp`));
    run(["-i", original, "-map", "0:v:0", "-an", "-vf", "scale=720:1280:flags=lanczos,setsar=1,fps=30000/1001", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high", "-video_track_timescale", "30000", "-map_metadata", "-1", "-movflags", "+faststart", path.join(temporary, `${id}-mobile.mp4`)]);
  }
  // Split at the five original clip boundaries, not at internal camera cuts.
  const boundaries = [0, 95, 190, 271, 352, 492];
  for (let i = 0; i < boundaries.length - 1; i++) {
    run(["-i", path.join(output, "o-video-mobile.mp4"), "-an",
      "-vf", `trim=start_frame=${boundaries[i]}:end_frame=${boundaries[i + 1]},setpts=PTS-STARTPTS`,
      "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
      "-profile:v", "high", "-video_track_timescale", "30000", "-map_metadata", "-1",
      "-movflags", "+faststart", path.join(temporary, `original-${i + 1}.mp4`)]);
  }
  // Fixed shuffled order, with Savana opening every mobile loop.
  const inputs = [
    path.join(temporary, "savana-mobile.mp4"),
    path.join(temporary, "original-4.mp4"),
    path.join(temporary, "angheline-mobile.mp4"),
    path.join(temporary, "original-2.mp4"),
    path.join(temporary, "original-5.mp4"),
    path.join(temporary, "nadia-mobile.mp4"),
    path.join(temporary, "original-1.mp4"),
    path.join(temporary, "original-3.mp4"),
  ];
  const list = path.join(temporary, "concat.txt");
  fs.writeFileSync(list, inputs.map(file => `file '${file.replaceAll("\\", "/").replaceAll("'", "'\\''")}'`).join("\n"));
  run(["-f", "concat", "-safe", "0", "-i", list, "-map", "0:v:0", "-c:v", "copy", "-an", "-movflags", "+faststart", path.join(output, "o-video-mobile-20261201-v3.mp4")]);
  console.log("Mobile order: Savana, original 4, Angheline, original 2, original 5, Nadia, original 1, original 3.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
