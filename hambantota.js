(() => {
  /* [key, name, distance, minutes, mode]  icon: img/icons/<key>.jpg   popup: img/places/<key>/1.jpg to 4.jpg
     Order = left, right, left, right ... (same as the poster) */
  const LIST = [
    ["tangalle-beach", "Tangalle Beach", "100 m", 2, "walk"],
    ["fishnet", "Fishnet Pulling", "900 m", 11, "walk"],
    ["kayaking", "Lagoon Kayaking", "1.5 km", 4, "bike"],
    ["rekawa", "Rekawa Turtle Beach", "10.9 km", 19, "bike"],
    ["bataatha", "Bataatha Agro Farm", "16.1 km", 21, "bike"],
    ["kalametiya", "Kalametiya Bird Sanctuary", "21.1 km", 28, "bike"],
    ["ridiyagama", "Ridiyagama Safari", "47.2 km", 56, "taxi"],
    ["bird-park", "Hambantota Bird Park", "47.6 km", 57, "taxi"],
    ["udawalawe", "Udawalawe National Park", "75.0 km", 80, "taxi"],
    ["yala", "Yala Leopard Safari", "99.5 km", 90, "taxi"]
  ];
  const COLOMBO = [
    ["fishing-harbour", "Fishing Harbour", "300 m", 4, "walk"],
    ["parei-wella", "Parei Wella Beach", "600 m", 8, "walk"],
    ["navy-garden", "Navy Sea View Garden", "850 m", 11, "walk"],
    ["war-heroes", "War Heroes Monument", "1.3 km", 3, "bike"],
    ["fanda-beach", "Fanda Beach", "2.1 km", 5, "bike"],
    ["goyambokka", "Goyambokka Beach", "3.7 km", 7, "bike"],
    ["silent-beach", "Silent Beach Tangalle", "4.2 km", 8, "bike"],
    ["unakuruwa", "Unakuruwa Surf Point", "5.0 km", 8, "bike"],
    ["deep-sea-fishing", "Deep Sea Fishing Tour", "5.1 km", 8, "bike"],
    ["hummanaya", "Hummanaya Blow Hole", "12.0 km", 20, "bike"],
    ["blue-beach", "Blue Beach Island & Camping", "14.3 km", 23, "bike"],
    ["nilwella", "Nilwella Underwater Gallery", "14.4 km", 23, "bike"],
    ["hiriketiya", "Hiriketiya Surf Point", "15.5 km", 23, "bike"],
    ["whale-watching", "Whale Watching Mirissa", "51.0 km", 58, "taxi"]
  ];
  const MODE = { walk: ["🚶", "walk"], bike: ["🛵", "by bike"], taxi: ["🚕", "by taxi"] };

  const EXT = ["jpg", "jpeg", "png", "webp"];
  // vertical map: Colombo up, Hambantota down, Mulgirigala to the right
  const W = 360, CX = 180, FIRST = 180, STEP = 70;
  const CY = FIRST + (COLOMBO.length - 1) * STEP + 70;
  const H = CY + FIRST + (LIST.length - 1) * STEP + 90;

  const style = document.createElement("style");
  style.textContent = `
    main{justify-content:flex-start;padding-top:10px}
    .scene{width:min(440px,96vw)}
    .stop{cursor:pointer;outline:none}
    .stop text{text-anchor:middle;fill:#fff;font-size:10px;font-weight:700}
    .stop .min{fill:#f5c400;font-weight:600;font-size:9px}
    .stop .km{fill:#000;font-size:9px;font-weight:800}
    .stop .ring{fill:#1d1d1d;stroke:#f5c400;stroke-width:2}
    .stop:focus-visible .ring{stroke:#fff;stroke-width:3}
    .map .spot{position:absolute;left:${312 / W * 100}%;top:${CY / H * 100}%;width:27%;transform:translate(-50%,-34px);gap:6px;padding:0;z-index:1}
    .map .spot .name{font-size:.72rem}
    .thumb{width:68px;height:68px;border-radius:50%;border:3px solid transparent;background:linear-gradient(#000,#000) padding-box,linear-gradient(135deg,#ffe680,#e9b400,#9a6f00) border-box;padding:3px}
    .thumb img{border-radius:50%}`;
  document.head.appendChild(style);

  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, attrs, parent, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  };

  // redraw the whole map (keep only the gold gradient)
  const svg = document.querySelector(".map svg");
  svg.querySelectorAll(":scope > :not(defs)").forEach(n => n.remove());
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", "Roads from Ravan Tangalle");

  const hub = document.querySelector(".hub");
  hub.style.top = (CY / H * 100) + "%";
  hub.style.width = (140 / W * 100) + "%";
  document.querySelector(".map").appendChild(document.querySelector(".spot"));

  const road = d => ["r-out", "r-in", "r-mid"].forEach(c => make("path", { class: c, d }, svg));
  const sign = (x, y, w, title, sub) => {
    const h = sub ? 34 : 26;
    make("rect", { class: "plate", x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 8 }, svg);
    make("text", { class: "ptxt", x, y: sub ? y - 3 : y + 4 }, svg, title);
    if (sub) make("text", { class: "psub", x, y: y + 11 }, svg, sub);
  };

  function drawPlace([key, name, dist, min, mode], x, y, rx) {
    const [icon, how] = MODE[mode];
    PLACES[key] = {
      name,
      address: `${icon} ${dist}, ${min} min ${how}`,
      query: name + ", Sri Lanka",
      whatsapp: mode === "taxi" ? PLACES.ravan.whatsapp : "",
      video: "",
      photos: [1, 2, 3, 4].map(n => `img/places/${key}/${n}.jpg`),
      videos: [`video/${key}.mp4`]
    };
    const R = 22;
    const g = make("g", { class: "stop", tabindex: 0, role: "button", "aria-label": `${name}, ${dist}, ${min} minutes ${how}` }, svg);
    const stem = `M${rx} ${y} L${x} ${y}`;
    make("path", { d: stem, fill: "none", stroke: "#c99a00", "stroke-width": 7 }, g);
    make("path", { d: stem, fill: "none", stroke: "#000", "stroke-width": 3.5 }, g);
    make("circle", { class: "node", cx: rx, cy: y, r: 5 }, g);

    make("circle", { class: "ring", cx: x, cy: y, r: R }, g);
    make("text", { x, y: y + 5, style: "font-size:15px" }, g, icon);
    const clip = make("clipPath", { id: "c-" + key }, g);
    make("circle", { cx: x, cy: y, r: R - 1 }, clip);
    const img = make("image", { x: x - R + 1, y: y - R + 1, width: 2 * R - 2, height: 2 * R - 2, preserveAspectRatio: "xMidYMid slice", "clip-path": `url(#c-${key})` }, g);
    const tries = EXT.map(e => `img/icons/${key}.${e}`);
    const next = () => tries.length ? img.setAttribute("href", tries.shift()) : img.remove();
    img.addEventListener("error", next);
    next();

    // km on the side road
    const mx = x < rx ? (rx + x + R) / 2 : (rx + x - R) / 2;
    make("rect", { class: "plate", x: mx - 21, y: y - 6.5, width: 42, height: 13, rx: 6.5 }, g);
    make("text", { class: "km", x: mx, y: y + 3.2 }, g, dist);

    // name in short lines, then time
    const lines = [];
    name.split(" ").forEach(w => {
      const last = lines[lines.length - 1];
      if (last && (last + " " + w).length <= 14) lines[lines.length - 1] = last + " " + w;
      else lines.push(w);
    });
    lines.forEach((t, n) => make("text", { x, y: y + R + 12 + n * 11 }, g, t));
    make("text", { class: "min", x, y: y + R + 12 + lines.length * 11 }, g, `${icon} ${min} min`);

    g.addEventListener("click", () => openPlace(key));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPlace(key); } });
  }

  // dir -1: up (Colombo), 1: down (Hambantota)
  function drawRoad(list, dir) {
    const pts = list.map((_, i) => [CX + (i % 2 ? 7 : -7), CY + dir * (FIRST + i * STEP)]);
    let px = CX, py = CY + dir * 70, d = `M${px} ${py}`;
    pts.forEach(([x, y]) => {
      const k = (y - py) / 2;
      d += ` C${px} ${py + k} ${x} ${y - k} ${x} ${y}`;
      px = x; py = y;
    });
    road(d);
    // places alternate left and right of the road
    list.forEach((item, i) => drawPlace(item, CX + (i % 2 ? 76 : -76), pts[i][1], pts[i][0]));
  }

  road(`M${CX + 70} ${CY} L${312} ${CY}`);
  drawRoad(COLOMBO, -1);
  drawRoad(LIST, 1);

  make("circle", { cx: CX, cy: CY, r: 78, fill: "none", stroke: "#f5c400", "stroke-width": 1.2, opacity: .55 }, svg);
  make("circle", { cx: CX, cy: CY, r: 70, fill: "#000", stroke: "url(#gold)", "stroke-width": 4.5 }, svg);
  sign(CX, CY - 98, 112, "To Colombo ↑");
  sign(CX, CY + 98, 132, "To Hambantota ↓");
  sign(306, CY - 62, 104, "To Weeraketiya ›", "17.4 km · 26 min");

  // start with the logo in the middle of the screen
  requestAnimationFrame(() => hub.scrollIntoView({ block: "center" }));

  // one video per place, shown under the photos in the popup
  const vidStyle = document.createElement("style");
  vidStyle.textContent = ".xvid{display:block;width:100%;max-height:40vh;margin-top:12px;border-radius:12px;background:#000;object-fit:contain}";
  document.head.appendChild(vidStyle);

  const baseOpen = openPlace;
  let openToken = 0;
  const infoNote = text => {
    const p = document.createElement("p");
    p.className = "xvid";
    p.style.cssText = "margin:12px 0 0;padding:12px;border-radius:12px;background:#222;color:#f5c400;font-size:.8rem;word-break:break-all";
    p.textContent = text;
    return p;
  };
  openPlace = function (key) {
    baseOpen(key);
    document.querySelectorAll(".xvid").forEach(v => v.remove());
    const token = ++openToken, anchor = document.getElementById("gal");
    const srcs = PLACES[key].videos || [];
    if (!srcs.length) return;
    // load each video directly; only judge a file when the player itself fails
    let settled = 0, shown = 0;
    const done = ok => {
      settled++; shown += ok ? 1 : 0;
      if (settled === srcs.length && !shown && token === openToken)
        anchor.after(infoNote("No video found yet. Add " + srcs[0]));
    };
    srcs.slice().reverse().forEach(src => {
      const v = document.createElement("video");
      v.className = "xvid";
      v.controls = true;
      v.playsInline = true;
      v.preload = "metadata";
      v.addEventListener("loadedmetadata", () => done(true));
      v.addEventListener("error", () => {
        fetch(src).then(r => {
          const missing = r.status === 404;
          if (r.body) r.body.cancel();
          if (missing) { v.remove(); done(false); }
          else { v.replaceWith(infoNote("Can't play " + src + " (server says " + r.status + "). Convert it to H.264 .mp4 (HandBrake: Fast 720p30).")); done(true); }
        }).catch(() => { v.replaceWith(infoNote("Can't play " + src + ". Open the page from WebStorm's browser icon, not by double-clicking.")); done(true); });
      });
      v.src = src;
      anchor.after(v);
    });
  };
  new MutationObserver(() => {
    if (!overlay.classList.contains("open")) document.querySelectorAll(".xvid").forEach(v => { v.pause(); v.remove(); });
  }).observe(overlay, { attributes: true, attributeFilter: ["class"] });

  // Hide a popup photo that has not been added yet
  document.addEventListener("error", e => {
    const el = e.target;
    if (!el.matches("#gal img")) return;
    const src = el.getAttribute("src"), dot = src.lastIndexOf(".");
    const ext = EXT[EXT.indexOf(src.slice(dot + 1)) + 1];
    if (EXT.includes(src.slice(dot + 1)) && ext) el.src = src.slice(0, dot + 1) + ext;
    else el.style.display = "none";
  }, true);

  // larger screens: open the popup beside whatever was clicked, growing out of it
  const popStyle = document.createElement("style");
  popStyle.textContent = `
    @media (min-width:700px){
      .overlay{background:rgba(0,0,0,.35)}
      .sheet{position:fixed;width:340px;max-height:calc(100vh - 24px);border-radius:16px;border:1px solid #3a3000;padding:16px;box-shadow:0 14px 40px rgba(0,0,0,.7);animation:pop .24s cubic-bezier(.2,.8,.3,1)}
      .sheet .map-embed{height:170px}
      .sheet .gal img{height:100px}
      .sheet .vid{max-height:170px}
    }
    @keyframes pop{from{transform:scale(.2);opacity:0}to{transform:none;opacity:1}}
    @media (prefers-reduced-motion:reduce){.sheet{animation:none}}`;
  document.head.appendChild(popStyle);

  const placePopup = e => {
    const from = e.target.closest(".stop, [data-place], .slm");
    const sheet = document.querySelector(".sheet");
    if (!from || !overlay.classList.contains("open")) return;
    if (innerWidth < 700) { sheet.style.left = sheet.style.top = ""; return; }
    const r = (from.querySelector(".ring, .thumb") || from).getBoundingClientRect();
    const w = sheet.offsetWidth, h = sheet.offsetHeight, gap = 14;
    const clamp = (v, max) => Math.max(12, Math.min(v, max));
    let left = r.right + gap;
    if (left + w > innerWidth - 12) left = r.left - gap - w;
    left = clamp(left, innerWidth - w - 12);
    const top = clamp(r.top + r.height / 2 - h / 2, innerHeight - h - 12);
    sheet.style.left = left + "px";
    sheet.style.top = top + "px";
    sheet.style.transformOrigin = `${r.left + r.width / 2 - left}px ${r.top + r.height / 2 - top}px`;
  };
  window.__placePopup = placePopup;
  document.addEventListener("click", placePopup);
  document.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") placePopup(e); });

  document.querySelector(".hint").textContent = "Scroll up for Colombo, down for Hambantota. Tap a place for details";
})();