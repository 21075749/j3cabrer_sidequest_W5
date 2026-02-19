class WorldLevel {
  constructor(levelJson) {
    this.name = levelJson.name ?? "Level";

    this.theme = Object.assign(
      { bg: "#F0F0F0", platform: "#C8C8C8", blob: "#1478FF" },
      levelJson.theme ?? {},
    );

    // Physics knobs
    this.gravity = levelJson.gravity ?? 0.65;
    this.jumpV = levelJson.jumpV ?? -11.0;

    // Camera knob (data-driven view state)
    this.camLerp = levelJson.camera?.lerp ?? 0.12;

    // World size + death line
    this.w = levelJson.world?.w ?? 2400;
    this.h = levelJson.world?.h ?? 360;
    this.deathY = levelJson.world?.deathY ?? this.h + 200;

    // stars in the sky
    this.stars = [];
    for (let i = 0; i < 200; i++) {
      this.stars.push({
        x: random(0, this.w),
        y: random(0, this.h * 0.8),
        size: random(1, 3),
        speed: random(0.05, 0.2),
      });
    }

    // hidden symbols
    this.symbols = [];
    for (let i = 0; i < 10; i++) {
      this.symbols.push({
        x: random(200, this.w - 200),
        y: random(100, this.h - 200),
        found: false,
      });
    }

    // Start
    this.start = Object.assign({ x: 80, y: 220, r: 26 }, levelJson.start ?? {});

    // Platforms
    this.platforms = (levelJson.platforms ?? []).map(
      (p) => new Platform(p.x, p.y, p.w, p.h),
    );
  }

  drawWorld() {
    background(this.theme.bg);

    // drifting stars

    noStroke();
    for (const s of this.stars) {
      fill(255, 255, 255, 180);
      circle(s.x, s.y, s.size);

      // downward driftt
      s.y += s.speed;

      // reset star to top if it drifts down
      if (s.y > this.h) {
        s.y = 0;
        s.x = random(0, this.w);
      }
    }
    push();
    rectMode(CORNER); // critical: undo any global rectMode(CENTER) [web:230]
    noStroke();
    fill(this.theme.platform);

    for (const p of this.platforms) rect(p.x, p.y, p.w, p.h); // x,y = top-left [web:234]
    pop();

    // hidden symbols
    for (const sym of this.symbols) {
      if (!sym.found) {
        drawingContext.shadowBlur = 25;
        drawingContext.shadowColor = "white";
        fill(255);
        circle(sym.x, sym.y, 8);
        drawingContext.shadowBlur = 0;
      }
    }
  }
}
