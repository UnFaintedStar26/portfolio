/* Animated hero banner (Casper 12-18: "clouds moving and some birds flying by"). The banner picture is split once, in
   the browser, into its skyline, its lit windows and its clouds, then redrawn every frame on a canvas laid over the
   picture: the clouds drift, a few birds cross now and then, a lit window goes dark for a moment, stars twinkle.
   No extra image files. Off: reduced motion (the still picture stays), the page's Pause motion button, and while the
   banner is off screen. ?tune=1 adds sliders with a Copy values button; paste the values into content.js hero.motion. */
(() => {
  "use strict";

  const banner = document.getElementById("banner");
  const img = document.getElementById("banner-img");
  const pause = document.getElementById("spot-pause");
  if (!banner || !img) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const M = Object.assign(
    { cloudSpeed: 14, birdCount: 4, birdEvery: 9, stars: 46, windowEvery: 3.5 },
    (window.SITE && window.SITE.hero && window.SITE.hero.motion) || {}
  );
  const W = 1920, H = 1080;
  const rand = (a, b) => a + Math.random() * (b - a);

  function split(source) {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(source, 0, 0, W, H);
    const data = g.getImageData(0, 0, W, H).data;
    const at = (x, y) => (y * W + x) * 4;
    // The skyline's top: the highest reddish pixel. Everything above it is sky and clouds on black.
    let sky = H;
    for (let y = 0; y < H && sky === H; y++) for (let x = 0; x < W; x += 2) {
      const i = at(x, y);
      if (data[i] > 60 && data[i] > data[i + 1] * 1.6 && data[i] > data[i + 2] * 1.6) { sky = y; break }
    }
    sky = Math.max(0, sky - 3);
    const lit = (x, y) => { const i = at(x, y); return data[i] + data[i + 1] + data[i + 2] > 36 };
    // The sky's own colour (near black), averaged over its unlit pixels.
    const skyRgb = [0, 0, 0];
    let skyN = 0;
    for (let y = 0; y < sky; y += 7) for (let x = 0; x < W; x += 7) {
      if (lit(x, y)) continue;
      const i = at(x, y);
      skyRgb[0] += data[i]; skyRgb[1] += data[i + 1]; skyRgb[2] += data[i + 2]; skyN++;
    }
    for (let k = 0; k < 3; k++) skyRgb[k] = Math.round(skyRgb[k] / Math.max(1, skyN));
    const skyMax = Math.max(...skyRgb);
    // Clouds: connected non-black areas above the skyline, each cut out as its own sprite.
    const seen = new Uint8Array(W * sky), clouds = [];
    for (let y = 0; y < sky; y++) for (let x = 0; x < W; x++) {
      if (seen[y * W + x] || !lit(x, y)) continue;
      let x0 = x, x1 = x, y0 = y, y1 = y, n = 0, sum = 0, top = 0;
      const stack = [y * W + x];
      seen[y * W + x] = 1;
      while (stack.length) {
        const p = stack.pop(), px = p % W, py = (p - px) / W;
        const q = at(px, py);
        n++; sum += data[q]; top = Math.max(top, data[q], data[q + 1], data[q + 2]);
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        for (const [qx, qy] of [[px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]]) {
          if (qx < 0 || qx >= W || qy < 0 || qy >= sky || seen[qy * W + qx] || !lit(qx, qy)) continue;
          seen[qy * W + qx] = 1;
          stack.push(qy * W + qx);
        }
      }
      if (n < 400) continue;
      x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(sky - 1, y1 + 2);
      // A cloud the picture's edge cuts off is completed with its own mirror image on the cut side, which starts off
      // screen, so it never shows a straight edge once it drifts in.
      const w = x1 - x0 + 1, h = y1 - y0 + 1, cutLeft = x0 === 0, cutRight = x1 === W - 1;
      // The cloud alone on transparency: each pixel's mix with the sky is undone (the edges stay smooth, and the box
      // around it never shows).
      const cut = document.createElement("canvas");
      cut.width = w; cut.height = h;
      const pix = new ImageData(w, h);
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
        const i = at(x0 + xx, y0 + yy), o = (yy * w + xx) * 4;
        const a = Math.min(1, Math.max(0, (Math.max(data[i], data[i + 1], data[i + 2]) - skyMax - 2) / (top - skyMax - 2)));
        if (!a) continue;
        for (let k = 0; k < 3; k++) pix.data[o + k] = Math.min(255, Math.max(0, skyRgb[k] + (data[i + k] - skyRgb[k]) / a));
        pix.data[o + 3] = Math.round(a * 255);
      }
      cut.getContext("2d").putImageData(pix, 0, 0);
      const s = document.createElement("canvas");
      s.width = cutLeft || cutRight ? 2 * w : w; s.height = h;
      const sg = s.getContext("2d");
      const at0 = cutLeft ? w : 0;
      sg.drawImage(cut, at0, 0);
      if (cutLeft || cutRight) {
        sg.save();
        sg.translate(cutLeft ? w : 2 * w, 0);
        sg.scale(-1, 1);
        sg.drawImage(cut, 0, 0);
        sg.restore();
      }
      // brighter clouds read as nearer: they drift faster
      clouds.push({ sprite: s, x: x0 - at0, y: y0, depth: sum / n / 255 });
    }
    // Lit windows: light grey blocks below the skyline, each with the wall colour beside it.
    const wseen = new Uint8Array(W * H), windows = [];
    const pale = (x, y) => { const i = at(x, y); return data[i] > 150 && data[i + 1] > 150 && data[i + 2] > 150 };
    for (let y = sky; y < H; y++) for (let x = 0; x < W; x++) {
      if (wseen[y * W + x] || !pale(x, y)) continue;
      let x0 = x, x1 = x, y0 = y, y1 = y, n = 0;
      const stack = [y * W + x];
      wseen[y * W + x] = 1;
      while (stack.length) {
        const p = stack.pop(), px = p % W, py = (p - px) / W;
        n++;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        for (const [qx, qy] of [[px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]]) {
          if (qx < 0 || qx >= W || qy < sky || qy >= H || wseen[qy * W + qx] || !pale(qx, qy)) continue;
          wseen[qy * W + qx] = 1;
          stack.push(qy * W + qx);
        }
      }
      if (n < 30 || n > 2000) continue;
      const wx = Math.max(0, x0 - 3), i = at(wx, (y0 + y1) >> 1);
      windows.push({ x: x0 - 1, y: y0 - 1, w: x1 - x0 + 3, h: y1 - y0 + 3, wall: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})` });
    }
    // The still skyline with the sky painted out, so the clouds can move over it.
    g.fillStyle = `rgb(${skyRgb.join(",")})`;
    g.fillRect(0, 0, W, sky);
    return { base: c, sky, clouds, windows };
  }

  function start() {
    if (start.done) return;
    start.done = true;
    const scene = split(img);
    const canvas = document.createElement("canvas");
    canvas.className = "banner-anim";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.objectPosition = img.style.objectPosition;
    img.after(canvas);
    const ctx = canvas.getContext("2d");
    let scale = 1;
    function size() {
      scale = Math.min(1, Math.max(0.5, (banner.clientWidth * Math.min(2, devicePixelRatio)) / W));
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);
    }
    size();
    addEventListener("resize", size);

    const stars = [];
    function makeStars() {
      stars.length = 0;
      for (let i = 0; i < M.stars; i++) stars.push({ x: rand(0, W), y: rand(10, scene.sky - 40), r: rand(0.8, 1.7), phase: rand(0, 7), rate: rand(0.3, 0.9) });
    }
    makeStars();
    const birds = [];
    let nextFlock = rand(1.5, 3), nextWindow = M.windowEvery;
    const dark = [];

    function flock() {
      const dir = Math.random() < 0.5 ? 1 : -1, y = rand(90, scene.sky - 120), speed = rand(90, 150);
      const count = Math.max(1, Math.round(rand(Math.max(1, M.birdCount - 2), M.birdCount)));
      for (let i = 0; i < count; i++) {
        birds.push({ x: dir > 0 ? -40 - i * rand(30, 60) : W + 40 + i * rand(30, 60), y: y + rand(-35, 35) + (i % 2 ? 18 : -6) * Math.min(i, 3),
          v: dir * speed * rand(0.92, 1.08), size: rand(9, 15), flap: rand(6, 9), phase: rand(0, 6.3) });
      }
    }

    function drawBird(b, t) {
      const lift = Math.sin(t * b.flap + b.phase) * b.size * 0.55;
      ctx.beginPath();
      ctx.moveTo(b.x - b.size, b.y - lift);
      ctx.quadraticCurveTo(b.x - b.size * 0.45, b.y - lift * 0.2 - b.size * 0.25, b.x, b.y);
      ctx.quadraticCurveTo(b.x + b.size * 0.45, b.y - lift * 0.2 - b.size * 0.25, b.x + b.size, b.y - lift);
      ctx.stroke();
    }

    let running = false, visible = true, last = 0, t = 0;
    const paused = () => !!pause && pause.getAttribute("aria-pressed") === "true";
    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.1, last ? (now - last) / 1000 : 0);
      last = now; t += dt;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(scene.base, 0, 0);
      // stars, then clouds over them
      for (const s of stars) {
        ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.rate * 2 + s.phase)) ** 3;
        ctx.fillStyle = "#fff";
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      ctx.globalAlpha = 1;
      for (const c of scene.clouds) {
        c.x += M.cloudSpeed * (0.55 + 0.9 * c.depth) * dt;
        // off the right edge, it comes back in from the left
        if (c.x > W) c.x = -c.sprite.width;
        ctx.drawImage(c.sprite, c.x, c.y);
      }
      // a lit window goes dark for a moment, now and then
      nextWindow -= dt;
      if (nextWindow <= 0 && scene.windows.length) {
        dark.push({ win: scene.windows[(Math.random() * scene.windows.length) | 0], left: rand(0.4, 2.6) });
        nextWindow = M.windowEvery * rand(0.5, 1.5);
      }
      for (let i = dark.length - 1; i >= 0; i--) {
        const d = dark[i];
        d.left -= dt;
        if (d.left <= 0) { dark.splice(i, 1); continue }
        ctx.fillStyle = d.win.wall;
        ctx.fillRect(d.win.x, d.win.y, d.win.w, d.win.h);
      }
      // birds
      nextFlock -= dt;
      if (nextFlock <= 0 && M.birdCount > 0) { flock(); nextFlock = M.birdEvery * rand(0.6, 1.4) }
      ctx.strokeStyle = "#d9d9d9";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      for (let i = birds.length - 1; i >= 0; i--) {
        const b = birds[i];
        b.x += b.v * dt;
        if (b.x < -200 || b.x > W + 200) { birds.splice(i, 1); continue }
        drawBird(b, t);
      }
      requestAnimationFrame(frame);
    }
    function update() {
      const run = visible && !paused() && !reduced.matches && !document.hidden;
      if (run === running) return;
      running = run;
      canvas.hidden = reduced.matches;
      if (run) { last = 0; requestAnimationFrame(frame) }
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; update() }).observe(banner);
    if (pause) new MutationObserver(update).observe(pause, { attributes: true, attributeFilter: ["aria-pressed"] });
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    if (new URLSearchParams(location.search).get("tune") === "1") tuner(makeStars);
  }

  // ?tune=1: live sliders for the motion values, with a Copy values button for content.js hero.motion.
  function tuner(onStars) {
    const rows = [["cloudSpeed", "Cloud speed", 0, 60, 1], ["birdCount", "Birds per flock", 0, 9, 1], ["birdEvery", "Seconds between flocks", 2, 40, 1],
      ["windowEvery", "Seconds between window flickers", 1, 20, 0.5], ["stars", "Stars", 0, 150, 1]];
    const panel = document.createElement("div");
    panel.className = "hero-tune";
    for (const [key, label, min, max, step] of rows) {
      const row = document.createElement("label");
      row.className = "label";
      const out = document.createElement("output");
      const input = Object.assign(document.createElement("input"), { type: "range", min, max, step, value: M[key] });
      out.textContent = M[key];
      input.addEventListener("input", () => {
        M[key] = +input.value;
        out.textContent = input.value;
        if (key === "stars") onStars();
      });
      row.append(label + " ", out, input);
      panel.append(row);
    }
    const copy = Object.assign(document.createElement("button"), { type: "button", className: "label", textContent: "Copy values" });
    copy.addEventListener("click", () => {
      const text = `motion: ${JSON.stringify(M)},`;
      navigator.clipboard.writeText(text).then(() => { copy.textContent = "Copied" }, () => { copy.textContent = text });
    });
    panel.append(copy);
    document.body.append(panel);
  }

  if (reduced.matches) return;
  if (img.complete && img.naturalWidth) start();
  else img.addEventListener("load", start, { once: true });
})();
