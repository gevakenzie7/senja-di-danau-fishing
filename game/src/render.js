// Canvas painting: a Javanese lake at golden hour. Sun sinks as dayLeft
// drains; rain and cloud change the light. Sari sits on the jetty with her
// grandfather's bamboo rod; fish shadows drift under the surface.
(function (global) {
  "use strict";
  function lerp(a, b, k) { return a + (b - a) * k; }
  function mix(c1, c2, k) {
    return "rgb(" + c1.map((v, i) => Math.round(lerp(v, c2[i], k))).join(",") + ")";
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function drawFishShape(ctx, x, y, size, sp, dir, wiggle, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * size, size);
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    const w = Math.sin(wiggle) * 6;
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-8, -15, 22, -7);
    ctx.quadraticCurveTo(36, 0, 22, 7); ctx.quadraticCurveTo(-8, 15, -34, 0);
    ctx.fill();
    ctx.beginPath(); // tail
    ctx.moveTo(-32, 0); ctx.lineTo(-50, -13 + w); ctx.lineTo(-46, 0); ctx.lineTo(-50, 13 + w);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = sp.belly;
    ctx.beginPath(); ctx.ellipse(2, 6, 24, 6, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#22303c";
    ctx.beginPath(); ctx.arc(24, -3, 3.2, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "rgba(34,48,60,.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(12, 0, 10, -1.1, 1.1); ctx.stroke();
    if (sp.id === "lele") { // whiskers
      ctx.strokeStyle = sp.color; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(32, 2); ctx.quadraticCurveTo(48, 6, 56, 14 + w * 0.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32, -2); ctx.quadraticCurveTo(48, -8, 54, -16 + w * 0.4); ctx.stroke();
    }
    if (sp.id === "koi") {
      ctx.fillStyle = "#fff3d6";
      ctx.beginPath(); ctx.ellipse(-6, -6, 12, 6, 0.4, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(14, 4, 8, 4.5, -0.3, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  }
  function draw(ctx, G, W, H, WATER_Y) {
    const dayK = Math.max(0, Math.min(1, G.dayLeft / 180)); // 1 noon-ish -> 0 dusk
    const dusk = 1 - dayK;
    ctx.save();
    if (G.shake > 0) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
    sky.addColorStop(0, mix([116, 172, 214], [58, 52, 96], dusk));
    sky.addColorStop(0.7, mix([196, 222, 232], [214, 120, 84], dusk));
    sky.addColorStop(1, mix([248, 226, 178], [246, 158, 92], dusk));
    ctx.fillStyle = sky; ctx.fillRect(-10, -10, W + 20, WATER_Y + 10);
    // sun
    const sunX = 980, sunY = lerp(120, WATER_Y - 26, dusk);
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
    glow.addColorStop(0, "rgba(255,214,140,.95)"); glow.addColorStop(1, "rgba(255,180,110,0)");
    ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
    ctx.fillStyle = mix([255, 236, 180], [255, 170, 96], dusk);
    ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, 6.29); ctx.fill();
    // mountains + far shore
    ctx.fillStyle = mix([96, 128, 140], [52, 54, 84], dusk);
    ctx.beginPath(); ctx.moveTo(0, WATER_Y);
    ctx.lineTo(180, WATER_Y - 120); ctx.lineTo(360, WATER_Y - 60); ctx.lineTo(560, WATER_Y - 150);
    ctx.lineTo(760, WATER_Y - 70); ctx.lineTo(1010, WATER_Y - 130); ctx.lineTo(1280, WATER_Y - 55);
    ctx.lineTo(1280, WATER_Y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mix([74, 116, 92], [40, 58, 62], dusk);
    ctx.fillRect(0, WATER_Y - 26, W, 26);
    // warung silhouette on far shore
    ctx.fillStyle = mix([88, 66, 52], [44, 38, 52], dusk);
    ctx.fillRect(1086, WATER_Y - 74, 92, 48);
    ctx.beginPath(); ctx.moveTo(1076, WATER_Y - 74); ctx.lineTo(1132, WATER_Y - 104);
    ctx.lineTo(1188, WATER_Y - 74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dusk > 0.35 ? "#ffd98a" : "#cfe0e8";
    ctx.fillRect(1104, WATER_Y - 60, 16, 18); ctx.fillRect(1140, WATER_Y - 60, 16, 18);
    // water
    const wat = ctx.createLinearGradient(0, WATER_Y, 0, H);
    wat.addColorStop(0, mix([94, 158, 178], [70, 78, 116], dusk));
    wat.addColorStop(1, mix([38, 92, 116], [26, 34, 62], dusk));
    ctx.fillStyle = wat; ctx.fillRect(-10, WATER_Y, W + 20, H - WATER_Y + 10);
    // sun glitter path
    ctx.fillStyle = "rgba(255,205,130," + (0.10 + dusk * 0.22) + ")";
    for (let i = 0; i < 26; i++) {
      const yy = WATER_Y + 12 + i * 13, ww = 30 + i * 7 + Math.sin(G.t * 2 + i) * 16;
      ctx.fillRect(sunX - ww / 2 + Math.sin(G.t * 1.3 + i * 2.1) * 12, yy, ww, 3);
    }
    // depth bands hint (where species live)
    ctx.fillStyle = "rgba(255,255,255,.045)";
    ctx.fillRect(400, WATER_Y + 90, 880, 90); ctx.fillRect(400, WATER_Y + 240, 880, 110);
    // fish shadows
    for (const s of G.shadows) {
      const y = WATER_Y + 30 + s.depth * 310 + Math.sin(s.phase) * 5;
      drawFishShape(ctx, s.x, y, s.size, s.sp, s.dir, s.phase * 2, 0.34);
    }
    // lily pads + reeds
    ctx.fillStyle = mix([70, 140, 96], [44, 84, 70], dusk);
    [[520, WATER_Y + 44, 30], [640, WATER_Y + 70, 22], [1180, WATER_Y + 52, 34], [1090, WATER_Y + 96, 20]]
      .forEach(([x, y, r]) => { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.4, 5.9); ctx.fill(); });
    ctx.strokeStyle = mix([66, 128, 88], [40, 76, 64], dusk); ctx.lineWidth = 4;
    for (let i = 0; i < 14; i++) {
      const x = 396 + i * 9, sway = Math.sin(G.t * 1.4 + i) * 5;
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 60); ctx.quadraticCurveTo(x + sway, WATER_Y - 10, x + sway * 2, WATER_Y - 52 - (i % 4) * 12); ctx.stroke();
    }
    // jetty
    ctx.fillStyle = "#6e4f36"; ctx.fillRect(0, WATER_Y + 96, 330, 18);
    ctx.fillStyle = "#5a4030";
    for (let i = 0; i < 6; i++) ctx.fillRect(8 + i * 56, WATER_Y + 96, 10, 120);
    ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.fillRect(0, WATER_Y + 96, 330, 4);
    // basket on jetty
    ctx.fillStyle = "#a9805a"; ctx.beginPath();
    ctx.moveTo(52, WATER_Y + 96); ctx.lineTo(62, WATER_Y + 58); ctx.lineTo(128, WATER_Y + 58); ctx.lineTo(138, WATER_Y + 96);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#7d5f3f"; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(58, WATER_Y + 66 + i * 9); ctx.lineTo(132, WATER_Y + 66 + i * 9); ctx.stroke(); }
    G.basket.slice(-3).forEach((c, i) => {
      if (c.sp.id !== "sepatu") drawFishShape(ctx, 82 + i * 16, WATER_Y + 56 - i * 5, 0.62, c.sp, i % 2 ? -1 : 1, G.t * 2 + i, 1);
    });
    // Sari + rod
    const sx = 238, sy = WATER_Y + 96;
    const bend = G.state === "fight" ? G.tension * 46 : G.state === "charging" ? -G.charge * 30 : 6;
    ctx.strokeStyle = "#3c4a63"; ctx.lineWidth = 13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx, sy - 58); ctx.lineTo(sx + 8, sy - 4); ctx.stroke(); // legs seated
    ctx.beginPath(); ctx.moveTo(sx + 8, sy - 4); ctx.lineTo(sx + 44, sy - 2); ctx.stroke();
    ctx.strokeStyle = "#c8553d"; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(sx - 4, sy - 118); ctx.lineTo(sx, sy - 58); ctx.stroke(); // torso
    ctx.fillStyle = "#e8b08a"; ctx.beginPath(); ctx.arc(sx - 6, sy - 140, 17, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#2e2a33"; ctx.beginPath(); ctx.arc(sx - 10, sy - 146, 17, 3.4, 6.6); ctx.fill(); // hair
    ctx.beginPath(); ctx.arc(sx - 22, sy - 128, 7, 0, 6.29); ctx.fill(); // bun
    ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.ellipse(sx - 6, sy - 156, 30, 7, -0.12, 0, 6.29); ctx.fill(); // caping hat
    ctx.strokeStyle = "#e8b08a"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(sx - 2, sy - 108); ctx.lineTo(sx + 40, sy - 92); ctx.stroke(); // arm to rod
    const gripX = sx + 40, gripY = sy - 92;
    const tipX = gripX + 168, tipY = gripY - 118 + bend;
    ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(gripX - 26, gripY + 16);
    ctx.quadraticCurveTo(gripX + 90, gripY - 84 + bend * 0.4, tipX, tipY); ctx.stroke();
    // line + bobber
    if (G.bobber) {
      const b = G.bobber;
      const dip = G.state === "waiting" && G.biteWindow > 0 ? 12 : Math.sin(G.t * 3) * 2.5;
      ctx.strokeStyle = "rgba(245,248,250,.85)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo((tipX + b.x) / 2, Math.min(tipY, b.y) + 60, b.x, b.y + dip - 6); ctx.stroke();
      if (G.state !== "flying") {
        ctx.fillStyle = "#e2483d"; ctx.beginPath(); ctx.arc(b.x, b.y + dip - 6, 8, Math.PI, 6.29); ctx.fill();
        ctx.fillStyle = "#f7f3e8"; ctx.beginPath(); ctx.arc(b.x, b.y + dip - 6, 8, 0, Math.PI); ctx.fill();
      } else {
        ctx.fillStyle = "#e2483d"; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, 6.29); ctx.fill();
      }
      if (G.state === "fight" && G.fish) {
        const fx = lerp(tipX + 60, 1180, G.fishDist), fy = WATER_Y + 40 + G.bobber.depth * 280;
        drawFishShape(ctx, fx, fy, 1.15 + G.fish.kg * 0.22, G.fish.sp, -1, G.t * 9, 0.92);
        ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(fx, WATER_Y + 16, 56 + Math.sin(G.t * 7) * 12, 10, 0, 0, 6.29); ctx.stroke();
      }
    }
    for (const r of G.ripples) {
      ctx.strokeStyle = "rgba(255,255,255," + Math.max(0, r.a) + ")"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, 6.29); ctx.stroke();
    }
    if (G.weather === "hujan") {
      ctx.strokeStyle = "rgba(210,230,245,.55)"; ctx.lineWidth = 2;
      for (let i = 0; i < 90; i++) {
        const x = (i * 149 + G.t * 620) % (W + 60) - 30, y = (i * 97 + G.t * 880) % H;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20); ctx.stroke();
      }
    }
    if (G.weather === "mendung") { ctx.fillStyle = "rgba(70,80,100,.20)"; ctx.fillRect(-10, -10, W + 20, H + 20); }
    ctx.restore();
    drawHud(ctx, G, W, H, WATER_Y, dayK);
  }
  function fmtRp(n) { return "Rp" + n.toLocaleString("id-ID"); }
  function drawHud(ctx, G, W, H, WATER_Y, dayK) {
    ctx.fillStyle = "rgba(24,32,48,.72)"; rr(ctx, 18, 16, 470, 96, 12); ctx.fill();
    ctx.fillStyle = "#f3e9d2"; ctx.font = "bold 25px Georgia"; ctx.textAlign = "left";
    ctx.fillText("Warung Bu Lastri — target " + fmtRp(G.target), 36, 50);
    ctx.fillStyle = "#ffd98a"; ctx.font = "bold 30px Georgia";
    ctx.fillText(fmtRp(G.earned), 36, 88);
    ctx.fillStyle = "rgba(255,255,255,.18)"; rr(ctx, 220, 66, 248, 16, 8); ctx.fill();
    ctx.fillStyle = "#8fd18b"; rr(ctx, 220, 66, 248 * Math.min(1, G.earned / G.target), 16, 8); ctx.fill();
    // sun clock
    ctx.fillStyle = "rgba(24,32,48,.72)"; rr(ctx, W - 268, 16, 250, 96, 12); ctx.fill();
    ctx.fillStyle = "#f3e9d2"; ctx.font = "bold 21px Georgia";
    ctx.fillText(G.weather === "hujan" ? "Hujan rintik" : G.weather === "mendung" ? "Mendung" : "Cerah", W - 248, 48);
    const mins = Math.floor(G.dayLeft / 60), secs = Math.floor(G.dayLeft % 60);
    ctx.fillStyle = G.dayLeft < 30 ? "#ff9d8a" : "#ffd98a"; ctx.font = "bold 32px Georgia";
    ctx.fillText("Senja " + mins + ":" + String(secs).padStart(2, "0"), W - 248, 90);
    // bait selector
    ctx.font = "bold 19px Georgia";
    FISH.BAITS.forEach((b, i) => {
      const x = 18 + i * 196, y = H - 56;
      ctx.fillStyle = i === G.baitIdx ? "rgba(255,205,120,.92)" : "rgba(24,32,48,.72)";
      rr(ctx, x, y, 184, 40, 10); ctx.fill();
      ctx.fillStyle = i === G.baitIdx ? "#3a2c18" : "#e8e2d2";
      ctx.fillText(b.key + " · " + b.name, x + 14, y + 27);
    });
    ctx.fillStyle = "rgba(24,32,48,.72)"; rr(ctx, W - 330, H - 56, 312, 40, 10); ctx.fill();
    ctx.fillStyle = "#e8e2d2"; ctx.font = "bold 19px Georgia";
    ctx.fillText("Keranjang: " + G.basket.length + " ikan", W - 312, H - 29);
    if (G.msgT > 0 && G.msg) {
      ctx.font = "bold 27px Georgia"; ctx.textAlign = "center";
      const w = ctx.measureText(G.msg).width + 44;
      ctx.fillStyle = "rgba(24,32,48,.78)"; rr(ctx, W / 2 - w / 2, 128, w, 48, 12); ctx.fill();
      ctx.fillStyle = "#ffe9bd"; ctx.fillText(G.msg, W / 2, 161); ctx.textAlign = "left";
    }
    if (G.state === "charging") {
      ctx.fillStyle = "rgba(24,32,48,.8)"; rr(ctx, W / 2 - 210, H - 150, 420, 44, 12); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.18)"; rr(ctx, W / 2 - 192, H - 136, 384, 16, 8); ctx.fill();
      const grad = ctx.createLinearGradient(W / 2 - 192, 0, W / 2 + 192, 0);
      grad.addColorStop(0, "#8fd18b"); grad.addColorStop(0.75, "#ffd98a"); grad.addColorStop(1, "#ff8a6b");
      ctx.fillStyle = grad; rr(ctx, W / 2 - 192, H - 136, 384 * G.charge, 16, 8); ctx.fill();
      ctx.fillStyle = "#f3e9d2"; ctx.font = "bold 18px Georgia"; ctx.textAlign = "center";
      ctx.fillText("Lepas untuk melempar — makin penuh, makin dalam", W / 2, H - 158); ctx.textAlign = "left";
    }
    if (G.state === "fight" && G.fish) {
      const x = W / 2 - 260, y = H - 158;
      ctx.fillStyle = "rgba(24,32,48,.85)"; rr(ctx, x - 18, y - 44, 556, 104, 14); ctx.fill();
      ctx.fillStyle = "#f3e9d2"; ctx.font = "bold 21px Georgia";
      ctx.fillText(G.fish.sp.name + " " + G.fish.kg.toFixed(2) + " kg — " +
        (G.fish.mood > 0.62 ? "sedang LARI!" : "mulai lelah…"), x, y - 14);
      ctx.fillStyle = "#5b7a99"; rr(ctx, x, y, 520, 22, 10); ctx.fill();
      ctx.fillStyle = "#8fd18b"; rr(ctx, x + 520 * 0.18, y, 520 * 0.54, 22, 10); ctx.fill();
      ctx.fillStyle = "#ff8a6b"; rr(ctx, x + 520 * 0.86, y, 520 * 0.14, 22, 10); ctx.fill();
      const nx = x + 520 * Math.min(1, G.tension);
      ctx.fillStyle = "#fff"; ctx.beginPath();
      ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 24); ctx.lineTo(nx + 9, y - 24); ctx.closePath(); ctx.fill();
      ctx.fillRect(nx - 2.5, y - 8, 5, 38);
      ctx.fillStyle = "#cfd8e6"; ctx.font = "17px Georgia";
      ctx.fillText("Tahan = gulung · lepas saat ikan lari · kendur = lepas", x, y + 48);
      // stamina
      ctx.fillStyle = "rgba(255,255,255,.18)"; rr(ctx, x, y + 54, 520, 8, 4); ctx.fill();
      ctx.fillStyle = "#ffd98a"; rr(ctx, x, y + 54, 520 * Math.max(0, Math.min(1, G.fish.stamina)), 8, 4); ctx.fill();
    }
    if (G.state === "title") panel(ctx, W, H, [
      ["Senja di Danau", 58, "#ffd98a", true],
      ["Sari's Last Cast", 30, "#f3e9d2", false],
      ["Warung ibu buka saat senja. Kumpulkan " + fmtRp(G.target) + " ikan", 24, "#e8e2d2", false],
      ["sebelum matahari menyentuh air — 3 menit, satu joran bambu warisan kakek.", 24, "#e8e2d2", false],
      ["Tahan SPACE / sentuh: isi tenaga · lepas: lempar", 23, "#bcd2e8", false],
      ["Pelampung tenggelam & berbunyi: TAP untuk menyentak", 23, "#bcd2e8", false],
      ["Tahan untuk menggulung, lepas saat ikan lari. Umpan: tombol 1/2/3", 23, "#bcd2e8", false],
      ["Klik / tekan SPACE untuk mulai", 26, "#8fd18b", true],
    ]);
    if (G.state === "caught" && G.lastCatch) {
      const c = G.lastCatch;
      panel(ctx, W, H, [
        [c.released ? "Dilepaskan dengan hormat" : "Dapat!", 44, "#ffd98a", true],
        [c.sp.name + " — " + c.kg.toFixed(2) + " kg", 34, "#f3e9d2", true],
        [c.sp.latin, 21, "#bcd2e8", false],
        [c.sp.note, 24, "#e8e2d2", false],
        [c.released ? "Danau memberi +20 detik cahaya." : "+" + fmtRp(c.value) + " untuk warung", 28, "#8fd18b", true],
        ["Klik / SPACE untuk melempar lagi", 22, "#cfd8e6", false],
      ], c.sp);
    }
    if (G.state === "koiChoice" && G.fish) {
      panel(ctx, W, H, [
        ["Koi Emas Senja!", 48, "#ffd98a", true],
        ["Legenda danau, " + G.fish.kg.toFixed(2) + " kg, berkilau di tanganmu.", 26, "#f3e9d2", false],
        ["Dijual: " + fmtRp(Math.round(G.fish.sp.price * Math.max(0.4, G.fish.kg))) + " — target langsung tercapai.", 24, "#e8e2d2", false],
        ["Dilepas: danau memberi +20 detik cahaya, dan mengingatmu.", 24, "#e8e2d2", false],
        ["Klik KIRI / tombol R: lepaskan      Klik KANAN / tombol K: bawa pulang", 23, "#8fd18b", true],
      ], G.fish.sp);
    }
    if (G.state === "over") {
      const win = G.earned >= G.target;
      panel(ctx, W, H, [
        [win ? "Warung buka dengan bangga!" : "Senja tiba…", 46, win ? "#8fd18b" : "#ffd98a", true],
        ["Hasil sore ini: " + fmtRp(G.earned) + " dari target " + fmtRp(G.target), 28, "#f3e9d2", true],
        [G.basket.length + " ikan di keranjang · " + G.casts + " lemparan · " + G.escaped + " lepas", 24, "#e8e2d2", false],
        [win ? "Bu Lastri tersenyum: \"Anakku memang nelayan.\"" :
               "Bu Lastri tetap menyalakan kompor. Besok sore, coba lagi, Nak.", 24, "#e8e2d2", false],
        ["Muat ulang halaman untuk sore berikutnya", 22, "#cfd8e6", false],
      ]);
    }
  }
  function panel(ctx, W, H, lines, sp) {
    ctx.fillStyle = "rgba(18,24,40,.62)"; ctx.fillRect(0, 0, W, H);
    const pw = 860, ph = 120 + lines.length * 52 + (sp ? 90 : 0);
    const x = W / 2 - pw / 2, y = H / 2 - ph / 2;
    ctx.fillStyle = "rgba(28,38,58,.94)"; rr(ctx, x, y, pw, ph, 20); ctx.fill();
    ctx.strokeStyle = "rgba(255,217,138,.55)"; ctx.lineWidth = 2.5; rr(ctx, x, y, pw, ph, 20); ctx.stroke();
    let cy = y + 66;
    if (sp) { drawFishShape(ctx, W / 2, cy + 6, 1.9, sp, 1, 1.2, 1); cy += 92; }
    ctx.textAlign = "center";
    for (const [text, size, color, bold] of lines) {
      ctx.font = (bold ? "bold " : "") + size + "px Georgia";
      ctx.fillStyle = color; ctx.fillText(text, W / 2, cy);
      cy += size + 20;
    }
    ctx.textAlign = "left";
  }
  global.RENDER = { draw, drawFishShape };
})(typeof window !== "undefined" ? window : globalThis);
