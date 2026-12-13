// Senja di Danau — Sari's Last Cast.
// Bu Lastri's warung opens at dusk. Sari has one afternoon, her grandfather's
// bamboo rod, and a lake that remembers every fish she has ever released.
// Catch Rp150.000 worth of fish before the sun touches the water.
(function () {
  "use strict";
  const W = 1280, H = 800, WATER_Y = 430;
  const params = new URLSearchParams(location.search);
  const seed = parseInt(params.get("seed") || "9", 10);
  const rand = RNG.mulberry32(seed);
  const shot = params.get("shot");

  const G = {
    state: "title", t: 0, dayLeft: 180, target: 150000, earned: 0,
    baitIdx: 0, charge: 0, charging: false,
    bobber: null, castAnim: 0, waitT: 0, biteAt: 0, biteWindow: 0, nibbles: 0,
    fish: null, tension: 0.4, fishDist: 0, fishRun: 0, reelHeld: false,
    basket: [], msg: "", msgT: 0, lastCatch: null, ripples: [], shadows: [],
    weather: "cerah", weatherT: 45, casts: 0, hooked: 0, escaped: 0,
    over: false, won: false, shake: 0,
  };
  for (let i = 0; i < 9; i++) G.shadows.push(newShadow(true));
  function newShadow(anywhere) {
    const sp = FISH.SPECIES[Math.floor(rand() * 6)];
    return { sp, x: anywhere ? 420 + rand() * 820 : 1300, depth: sp.depth[0] + rand() * (sp.depth[1] - sp.depth[0]),
             dir: rand() < 0.5 ? -1 : 1, speed: 14 + rand() * 30, phase: rand() * 6.28, size: 0.7 + rand() * 0.9 };
  }
  function say(m, dur) { G.msg = m; G.msgT = dur || 3.2; }
  function bait() { return FISH.BAITS[G.baitIdx]; }

  function startCast() {
    if (G.state !== "aim" || G.over) return;
    G.state = "charging"; G.charge = 0; G.charging = true;
  }
  function releaseCast() {
    if (G.state !== "charging") return;
    G.charging = false; G.casts++;
    const power = 0.25 + 0.75 * G.charge;
    const tx = 430 + power * 760, ty = WATER_Y + 14 + power * 300;
    G.bobber = { x: 300, y: 300, tx, ty, t: 0, depth: Math.min(1, (ty - WATER_Y) / 330) };
    G.state = "flying"; SND.cast();
  }
  function landBobber() {
    const b = G.bobber; b.x = b.tx; b.y = b.ty;
    G.ripples.push({ x: b.x, y: b.y, r: 4, a: 0.8 });
    SND.plop();
    G.state = "waiting"; G.waitT = 0; G.nibbles = 0;
    const baitBonus = G.weather === "hujan" ? 0.7 : 1;
    G.biteAt = (2.2 + rand() * 5.5) * baitBonus;
    G.biteWindow = 0;
    say("Tunggu… danau sedang berpikir.", 2.4);
  }
  function tryHook() {
    if (G.state === "waiting" && G.biteWindow > 0) {
      const sp = FISH.pickSpecies(rand, G.bobber.depth, bait().id);
      const kg = sp.kg[0] + rand() * (sp.kg[1] - sp.kg[0]);
      G.fish = { sp, kg, stamina: 0.55 + sp.fight * 0.9 + kg * 0.08, mood: 0, moodT: 0 };
      G.tension = 0.45; G.fishDist = 0.55 + G.bobber.depth * 0.4; G.hooked++;
      G.state = "fight"; G.shake = 6; SND.hook(); SND.splash();
      say("Kena! Jaga jarum tetap di zona hijau!", 2.6);
    } else if (G.state === "waiting") {
      say("Terlalu cepat — ikan kaget dan pergi.", 2.2);
      G.bobber = null; G.state = "aim";
    }
  }
  function landFish() {
    const f = G.fish, value = Math.round(f.sp.price * Math.max(0.4, f.kg));
    G.lastCatch = { sp: f.sp, kg: f.kg, value };
    if (f.sp.id === "koi") { G.state = "koiChoice"; SND.caught(true); return; }
    keepFish(value);
  }
  function keepFish(value) {
    const c = G.lastCatch;
    G.basket.push(c); G.earned += value;
    G.state = "caught"; G.fish = null; G.bobber = null;
    SND.caught(c.sp.rarity <= 2);
    if (G.earned >= G.target && !G.won) { G.won = true; }
  }
  function releaseKoi() {
    G.lastCatch = { sp: G.fish.sp, kg: G.fish.kg, value: 0, released: true };
    G.basket.push(G.lastCatch); G.fish = null; G.bobber = null; G.state = "caught";
    say("Koi emas dilepas. Danau akan mengingat kebaikanmu.", 4);
    G.dayLeft += 20; // the lake gives back a little light
  }
  function loseFish(reason) {
    G.escaped++; G.fish = null; G.bobber = null; G.state = "aim";
    if (reason === "snap") { SND.snap(); say("Senar putus! Terlalu tegang saat ikan lari.", 3); }
    else say("Ikan lepas… kail terlalu kendur.", 3);
  }

  function update(dt) {
    G.t += dt;
    if (G.msgT > 0) G.msgT -= dt;
    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 14);
    for (const r of G.ripples) { r.r += dt * 46; r.a -= dt * 0.55; }
    G.ripples = G.ripples.filter((r) => r.a > 0);
    for (const s of G.shadows) {
      s.x += s.dir * s.speed * dt; s.phase += dt * 3;
      if (s.x < 400) s.dir = 1; if (s.x > 1260) s.dir = -1;
      if (G.bobber && G.state === "waiting" && Math.abs(s.x - G.bobber.x) < 190 && rand() < dt * 0.25)
        s.dir = s.x < G.bobber.x ? 1 : -1;
    }
    if (G.state !== "title" && !G.over && !shot) {
      G.dayLeft -= dt;
      G.weatherT -= dt;
      if (G.weatherT <= 0) {
        G.weatherT = 40 + rand() * 30;
        G.weather = G.weather === "cerah" ? (rand() < 0.5 ? "mendung" : "hujan") : "cerah";
        say(G.weather === "hujan" ? "Hujan rintik — ikan naik, gigitan lebih cepat!" :
            G.weather === "mendung" ? "Mendung menggantung di atas danau." : "Langit cerah lagi.", 3);
      }
      if (G.dayLeft <= 0) { G.dayLeft = 0; G.over = true; G.state = "over"; SND.dusk(); }
    }
    switch (G.state) {
      case "charging":
        G.charge = Math.min(1, G.charge + dt * 0.85);
        break;
      case "flying": {
        const b = G.bobber; b.t += dt * 1.7;
        const k = Math.min(1, b.t);
        b.x = 300 + (b.tx - 300) * k;
        b.y = 300 + (b.ty - 300) * k - Math.sin(k * Math.PI) * 190;
        if (k >= 1) landBobber();
        break;
      }
      case "waiting": {
        G.waitT += dt;
        if (G.biteWindow > 0) {
          G.biteWindow -= dt;
          if (G.biteWindow <= 0) { say("Gigitan lewat… umpan habis dimakan diam-diam.", 2.6); G.bobber = null; G.state = "aim"; }
        } else if (G.waitT >= G.biteAt) {
          G.biteWindow = 0.85; SND.bite();
          G.ripples.push({ x: G.bobber.x, y: G.bobber.y, r: 6, a: 0.95 });
          say("SEKARANG! Tap untuk menyentak!", 0.9);
        } else if (rand() < dt * 0.5 && G.waitT > 0.8) {
          G.nibbles++; SND.nibble();
          G.ripples.push({ x: G.bobber.x, y: G.bobber.y, r: 3, a: 0.6 });
        }
        break;
      }
      case "fight": {
        const f = G.fish;
        f.moodT -= dt;
        if (f.moodT <= 0) { f.mood = rand(); f.moodT = 0.7 + rand() * 1.1; }
        const running = f.mood > 0.62;
        const pull = f.sp.fight * (running ? 0.85 : 0.28) * (0.7 + f.kg * 0.18);
        if (G.reelHeld) {
          G.tension += dt * (0.55 + pull);
          G.fishDist -= dt * (running ? 0.015 : 0.085);
          f.stamina -= dt * (running ? 0.02 : 0.10);
          if (rand() < dt * 9) SND.reel();
        } else {
          G.tension -= dt * 0.75;
          G.fishDist += dt * (running ? 0.055 : 0.012);
          f.stamina += dt * 0.012;
        }
        G.tension = Math.max(0, Math.min(1.15, G.tension));
        if (G.tension >= 1.08) return loseFish("snap");
        if (G.tension <= 0.02 && f.stamina > 0.25) return loseFish("slack");
        if (f.stamina <= 0 || G.fishDist <= 0.03) return landFish();
        if (G.fishDist > 1.05) return loseFish("slack");
        break;
      }
    }
  }

  // ---- input ----
  let pressT = 0;
  function press() {
    if (G.state === "title") { G.state = "aim"; say("Tahan untuk mengisi tenaga lemparan, lepas untuk melempar.", 3.4); return; }
    if (G.state === "caught") { G.state = G.over ? "over" : "aim"; return; }
    if (G.state === "koiChoice") return;
    if (G.state === "over") return;
    if (G.state === "aim") startCast();
    else if (G.state === "waiting") tryHook();
    else if (G.state === "fight") G.reelHeld = true;
    pressT = performance.now();
  }
  function release() {
    if (G.state === "charging") releaseCast();
    if (G.state === "fight") G.reelHeld = false;
  }
  const canvas = document.getElementById("game");
  canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); press(); });
  window.addEventListener("pointerup", release);
  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (e.code === "Space") { e.preventDefault(); press(); }
    if (e.key === "1" || e.key === "2" || e.key === "3") {
      G.baitIdx = parseInt(e.key, 10) - 1;
      say("Umpan: " + bait().name, 1.6);
    }
    if (G.state === "koiChoice") {
      if (e.key.toLowerCase() === "r") releaseKoi();
      if (e.key.toLowerCase() === "k") keepFish(Math.round(G.fish.sp.price * Math.max(0.4, G.fish.kg)));
    }
  });
  window.addEventListener("keyup", (e) => { if (e.code === "Space") release(); });
  canvas.addEventListener("click", (e) => {
    if (G.state !== "koiChoice") return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    if (x < W / 2) releaseKoi();
    else keepFish(Math.round(G.fish.sp.price * Math.max(0.4, G.fish.kg)));
  });

  // ---- screenshot scenes (deterministic, seeded) ----
  function setupShot(name) {
    G.dayLeft = 132; G.earned = 64000;
    G.basket = [
      { sp: FISH.SPECIES[1], kg: 0.82, value: 13120 },
      { sp: FISH.SPECIES[2], kg: 1.64, value: 62320 },
    ];
    if (name === "title") { G.state = "title"; }
    if (name === "cast") { G.state = "charging"; G.charge = 0.72; }
    if (name === "bite") {
      G.state = "waiting"; G.bobber = { x: 920, y: WATER_Y + 170, tx: 920, ty: WATER_Y + 170, depth: 0.52 };
      G.biteWindow = 0.8; G.msg = "SEKARANG! Tap untuk menyentak!"; G.msgT = 5;
      G.ripples.push({ x: 920, y: WATER_Y + 170, r: 26, a: 0.9 }, { x: 920, y: WATER_Y + 170, r: 48, a: 0.6 });
    }
    if (name === "fight") {
      G.state = "fight"; G.bobber = { x: 900, y: WATER_Y + 210, tx: 900, ty: WATER_Y + 210, depth: 0.64 };
      G.fish = { sp: FISH.SPECIES[4], kg: 2.9, stamina: 0.62, mood: 0.8, moodT: 1 };
      G.tension = 0.78; G.fishDist = 0.48; G.reelHeld = true;
      G.msg = "Patin besar lari! Lepas gulungan sebentar!"; G.msgT = 5;
    }
    if (name === "caught") {
      G.state = "caught";
      G.lastCatch = { sp: FISH.SPECIES[2], kg: 1.64, value: 62320 };
    }
    if (name === "koi") {
      G.state = "koiChoice";
      G.fish = { sp: FISH.SPECIES[5], kg: 1.21, stamina: 0, mood: 0, moodT: 0 };
      G.lastCatch = { sp: FISH.SPECIES[5], kg: 1.21, value: 181500 };
    }
  }
  if (shot) setupShot(shot);

  // headless self-test hook: simulate perfect play, report outcomes
  window.__selftest = function (rounds) {
    let caught = 0, lost = 0, totalValue = 0;
    for (let i = 0; i < rounds; i++) {
      G.state = "aim"; G.over = false; G.dayLeft = 9999;
      startCast(); G.charge = 0.3 + rand() * 0.7; releaseCast();
      for (let s = 0; s < 400 && G.state === "flying"; s++) update(1 / 60);
      for (let s = 0; s < 1200 && G.state === "waiting"; s++) {
        update(1 / 60);
        if (G.biteWindow > 0) { tryHook(); break; }
      }
      for (let s = 0; s < 3600 && G.state === "fight"; s++) {
        G.reelHeld = G.tension < 0.72;
        update(1 / 60);
      }
      if (G.state === "koiChoice") releaseKoi();
      if (G.state === "caught") { caught++; totalValue += G.lastCatch.value; G.state = "aim"; }
      else lost++;
    }
    return { rounds, caught, lost, totalValue, casts: G.casts, escaped: G.escaped };
  };

  const ctx = canvas.getContext("2d");
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!shot) update(dt); else { G.t += dt; }
    RENDER.draw(ctx, G, W, H, WATER_Y);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__game = G;
})();
