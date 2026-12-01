const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const baseURL = process.env.TEST_URL || "http://127.0.0.1:3000";
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function show(page, selector) {
  await page.locator(selector).evaluate(element =>
    window.scrollTo({ top: scrollY + element.getBoundingClientRect().top - 100, behavior: "instant" })
  );
  await delay(500);
}

async function mobileTest(browser, width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const requests = [];
  const errors = [];
  page.on("request", request => { if (request.url().endsWith(".mp4")) requests.push(request.url()); });
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(baseURL, { waitUntil: "networkidle" });

  assert.equal(await page.locator("[data-mobile-showcase]").count(), 1, "Mobile renders the single showcase asset");
  assert.equal(await page.locator("[data-video-carousel]").count(), 0, "Mobile does not mount the desktop carousel");
  assert.ok(requests.some(url => url.endsWith("/carrossel-01-12-v4/mobile.mp4")), "Mobile requests the updated montage");
  assert.ok(requests.every(url => url.endsWith("/carrossel-01-12-v4/mobile.mp4")), "Mobile requests only the combined video");

  const video = page.locator("[data-mobile-showcase] video");
  assert.equal(await video.evaluate(element => element.paused), true, "Video waits while far below the hero");
  assert.equal(await video.evaluate(element => element.currentTime), 0, "Video initially stays at the beginning");
  await show(page, "[data-mobile-showcase]");
  await page.waitForFunction(() => {
    const video = document.querySelector("[data-mobile-showcase] video");
    return video && !video.paused && video.currentTime > 0;
  });
  const initialTime = await video.evaluate(element => element.currentTime);
  await delay(500);
  const state = await video.evaluate(element => ({
    currentTime: element.currentTime,
    paused: element.paused,
    controls: element.controls,
    source: element.currentSrc,
    width: element.videoWidth,
    height: element.videoHeight,
    error: element.error?.message
  }));
  assert.ok(state.currentTime > initialTime + 0.2, "Mobile video plays when nearby");
  assert.equal(state.paused, false, "Mobile video is playing");
  assert.equal(state.controls, false, "No native playback controls");
  assert.ok(state.source.endsWith("/carrossel-01-12-v4/mobile.mp4"), "Correct mobile asset is active");
  assert.deepEqual([state.width, state.height], [720, 1280], "Original 720x1280 quality is preserved");
  assert.equal(state.error, undefined, "Video decodes without errors");

  await show(page, "[data-mobile-showcase]");
  const box = await video.boundingBox();
  assert.ok(box.width > width * 0.85 && Math.abs(box.height / box.width - 16 / 9) < 0.02, "Full 9:16 frame is reserved");
  const scrollBefore = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 250);
  await delay(200);
  assert.ok(await page.evaluate(() => scrollY) > scrollBefore + 80, "Vertical page scrolling remains available");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "No horizontal overflow");
  for (let visit = 0; visit < 2; visit++) {
    await video.evaluate(element => { element.currentTime = 8; });
    await page.locator("[data-mobile-showcase]").evaluate(element => {
      window.scrollTo({ top: scrollY + element.getBoundingClientRect().bottom + 160, behavior: "instant" });
    });
    await delay(400);
    await page.mouse.click(5, 200);
    await delay(1300);
    assert.deepEqual(await video.evaluate(element => ({ paused: element.paused, time: element.currentTime })), { paused: true, time: 0 }, "Leaving pauses and resets; gestures do not restart an offscreen video");
    await page.locator("[data-mobile-showcase]").evaluate(element => {
      window.scrollTo({ top: scrollY + element.getBoundingClientRect().top - innerHeight - 40, behavior: "instant" });
    });
    await delay(500);
    const resumed = await video.evaluate(element => ({ paused: element.paused, time: element.currentTime }));
    assert.equal(resumed.paused, false, "Approaching the video restarts playback");
    assert.ok(resumed.time > 0 && resumed.time < 2, "Every return starts from the beginning");
  }
  assert.deepEqual(errors, [], "No runtime errors");
  console.log(JSON.stringify({ width, passed: true, source: state.source }));
  await context.close();
}

async function desktopTest(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await page.goto(baseURL, { waitUntil: "networkidle" });
  assert.equal(await page.locator("[data-mobile-showcase]").count(), 0, "Desktop does not mount the mobile asset");
  assert.equal(await page.locator("[data-video-carousel]").count(), 1, "Desktop keeps the carousel");
  assert.equal(await page.locator("[data-video-carousel]").getAttribute("data-carousel-count"), "7", "Seven videos belong to the carousel");
  assert.equal(await page.locator("[data-video-carousel] video").count(), 10, "Seven videos plus three repeated to cover the entire loop seam");
  const track = page.locator("[data-video-carousel] > div");
  await show(page, "[data-video-carousel]");
  const start = await track.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41);
  await delay(500);
  const end = await track.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41);
  assert.ok(end < start - 5, "Desktop carousel keeps moving");
  const speed = await page.locator("[data-video-carousel]").evaluate(viewport => {
    const css = getComputedStyle(viewport);
    return parseFloat(css.getPropertyValue("--distance")) / parseFloat(css.getPropertyValue("--duration"));
  });
  const previousSpeed = await page.locator("[data-video-carousel]").evaluate(viewport => viewport.parentElement.clientWidth / 24 * 1.25);
  assert.ok(Math.abs(speed / previousSpeed - 2.44140625) < 0.001, "Desktop motion includes four successive 25% speed increases");
  const states = await page.locator("[data-video-carousel] video").evaluateAll(videos => videos.map(video => {
    const rect = video.getBoundingClientRect();
    const viewport = video.closest("[data-video-carousel]").getBoundingClientRect();
    return { source: video.currentSrc, paused: video.paused, visible: rect.right > Math.max(0, viewport.left) && rect.left < Math.min(innerWidth, viewport.right) && rect.bottom > 0 && rect.top < innerHeight };
  }));
  assert.deepEqual(states.map(video => video.source.split("/").pop()), ["savana.mp4", "mgh.mp4", "nadia.mp4", "angheline.mp4", "diego.mp4", "carla.mp4", "mateus.mp4", "savana.mp4", "mgh.mp4", "nadia.mp4"], "Desktop follows the requested order");
  assert.ok(states.filter(video => video.visible).every(video => !video.paused), "Visible desktop videos keep playing");
  assert.ok(states.some(video => video.paused), "Offscreen cards do not keep decoding video");
  await context.close();
  console.log("Desktop passed");
}

(async () => {
  const browser = await chromium.launch({ headless: true, channel: "chrome" });
  try {
    for (const width of [320, 390, 430]) await mobileTest(browser, width);
    await desktopTest(browser);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});


