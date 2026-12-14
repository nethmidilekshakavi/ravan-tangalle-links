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
  const MODE = { walk: ["🚶", "walk"], bike: ["🛵", "by bike"], taxi: ["🚕", "by taxi"] };

  // wide screen: diagonal road to the bottom right. Phone: two rows.
  const wideQuery = matchMedia("(min-width: 800px) and (orientation: landscape)");
  const WIDE = wideQuery.matches;
  wideQuery.addEventListener("change", () => location.reload());

  const style = document.createElement("style");
  style.textContent = `
    main{padding-top:10px;padding-bottom:10px}
    .scene{width:min(460px,94vw,max(300px,calc((100dvh - 180px) * 340 / 730)))}
    .thumb{width:74px;height:74px;border-radius:50%;border:3px solid transparent;background:linear-gradient(#000,#000) padding-box,linear-gradient(135deg,#ffe680,#e9b400,#9a6f00) border-box;padding:3px;box-shadow:0 0 0 3px #000,0 0 0 4px rgba(245,196,0,.55);margin:4px 0}
    .thumb img{border-radius:50%}
    .hint{margin-top:4px}
    .stop{cursor:pointer;outline:none}
    .stop text{text-anchor:middle;fill:#fff;font-size:9.5px;font-weight:700}
    .stop .min{fill:#f5c400;font-weight:600;font-size:8.5px}
    .stop .km{fill:#000;font-size:8.5px;font-weight:800}
    .stop .ring{fill:#1d1d1d;stroke:#f5c400;stroke-width:2}
    .stop:focus-visible .ring{stroke:#fff;stroke-width:3}` + (WIDE ? `
    .scene{width:min(96vw,calc((100dvh - 180px) * 1780 / 880))}
    .stop text{font-size:14px}
    .stop .min{font-size:12.5px}
    .stop .km{font-size:12px}` : "");
  document.head.appendChild(style);

  const EXT = ["jpg", "jpeg", "png", "webp"];
  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, attrs, parent, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  };

  const svg = document.querySelector(".map svg");
  const H = WIDE ? 880 : 730;
  svg.setAttribute("viewBox", WIDE ? "-720 0 1780 " + H : "0 0 340 " + H);
  if (WIDE) document.querySelector(".hub").style.width = (152 / 1780 * 100) + "%";
  document.querySelector(".hub").style.top = (190 / H * 100) + "%";
  svg.querySelectorAll("circle.node").forEach(c => c.remove());

  // short roads under the logo, signs as close to it as the Weeraketiya one
  [["M126 252", "M126 252 C112 270 100 280 90 296"], ["M214 252", "M214 252 C228 270 240 280 250 296"]]
    .forEach(([from, to]) => svg.querySelectorAll(`path[d^="${from}"]`).forEach(p => p.setAttribute("d", to)));
  [["Colombo", 90], ["Hambantota", 250]].forEach(([town, cx]) => {
    const s = [...svg.querySelectorAll("g")].find(g => g.textContent.includes(town));
    const r = s.querySelector("rect"), t = s.querySelector("text");
    r.setAttribute("x", cx - 56); r.setAttribute("y", 296);
    t.setAttribute("x", cx); t.setAttribute("y", 316);
  });

  let pts, d;
  if (WIDE) {
    pts = LIST.map((_, i) => [300 + i * 76, 320 + i * 54]);
    d = "M214 252 C236 278 266 296 300 320";
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], b = i % 2 ? 9 : -9;
      d += ` C${x0 + 25 + b} ${y0 + 18 - b} ${x1 - 25 + b} ${y1 - 18 - b} ${x1} ${y1}`;
    }
  } else {
    // two rows running across the page: first leftwards, then back to the right
  pts = LIST.map((_, i) => i < 5 ? [308 - i * 62, 435] : [60 + (i - 5) * 62, 630]);
  d = "M250 296 C262 345 340 330 340 390 C340 425 328 435 308 435";
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (y0 !== y1) d += ` C-6 ${y0} -6 ${y1} ${x1} ${y1}`;
    else {
      const bend = i % 2 ? 9 : -9, step = (x1 - x0) / 3;
      d += ` C${x0 + step} ${y0 + bend} ${x1 - step} ${y1 + bend} ${x1} ${y1}`;
    }
  }
  }
  const sign = [...svg.querySelectorAll("g")].find(g => g.textContent.includes("Hambantota"));
  if (WIDE) {
    svg.querySelectorAll('path[d^="M214 252"]').forEach(p => p.remove());
    svg.querySelectorAll('path[d^="M126 252"]').forEach(p => p.setAttribute("d", "M126 252 L70 292"));
    [["Colombo", 10], ["Hambantota", 330]].forEach(([town, cx]) => {
      const g = [...svg.querySelectorAll("g")].find(g => g.textContent.includes(town));
      const r = g.querySelector("rect"), t = g.querySelector("text");
      r.setAttribute("x", cx - 56); r.setAttribute("y", 222);
      t.setAttribute("x", cx); t.setAttribute("y", 242);
    });
  }
  ["r-out", "r-in", "r-mid"].forEach(c => svg.insertBefore(make("path", { class: c, d }), sign));

  LIST.forEach(([key, name, dist, min, mode], i) => {
    const [icon, how] = MODE[mode];
    PLACES[key] = {
      name,
      address: `${icon} ${dist}, ${min} min ${how}`,
      query: name + ", Sri Lanka",
      whatsapp: mode === "taxi" ? PLACES.ravan.whatsapp : "",
      video: "",
      photos: [1, 2, 3, 4].map(n => `img/places/${key}/${n}.jpg`)
    };

    const [rx, ry] = pts[i];
    // dir 1: below the road, -1: above
    const dir = WIDE ? (i % 2 ? -1 : 1) : (i < 5 ? i % 2 === 0 : i % 2 === 1) ? 1 : -1;
    const x = WIDE ? rx - dir * 32 : rx;
    const y = ry + dir * (WIDE ? 46 : 40);
    const R = WIDE ? 26 : 20;
    const g = make("g", { class: "stop", tabindex: 0, role: "button", "aria-label": `${name}, ${dist}, ${min} minutes ${how}` }, svg);

    // side road
    const side = `M${rx} ${ry} L${x} ${y}`;
    make("path", { d: side, fill: "none", stroke: "#c99a00", "stroke-width": 7 }, g);
    make("path", { d: side, fill: "none", stroke: "#000", "stroke-width": 3.5 }, g);
    make("circle", { class: "node", cx: rx, cy: ry, r: 5 }, g);

    // round photo
    make("circle", { class: "ring", cx: x, cy: y, r: R }, g);
    make("text", { x, y: y + 5, style: "font-size:15px" }, g, icon);
    const clip = make("clipPath", { id: "c-" + key }, g);
    make("circle", { cx: x, cy: y, r: R - 1 }, clip);
    const img = make("image", { x: x - R + 1, y: y - R + 1, width: 2 * R - 2, height: 2 * R - 2, preserveAspectRatio: "xMidYMid slice", "clip-path": `url(#c-${key})` }, g);
    const tries = EXT.map(e => `img/icons/${key}.${e}`);
    const next = () => tries.length ? img.setAttribute("href", tries.shift()) : img.remove();
    img.addEventListener("error", next);
    next();

    // km tag on the side road
    const kx = WIDE ? (rx + x) / 2 : x;
    const ky = WIDE ? ry + dir * 15 : ry + dir * 14;
    const kw = WIDE ? 56 : 42, kh = WIDE ? 17 : 12;
    make("rect", { class: "plate", x: kx - kw / 2, y: ky - kh / 2, width: kw, height: kh, rx: kh / 2 }, g);
    make("text", { class: "km", x: kx, y: ky + (WIDE ? 4 : 3) }, g, dist);

    // name and time, on the far side of the photo from the road
    const words = name.split(" ");
    const cut = name.length > 11 ? Math.ceil(words.length / 2) : words.length;
    const lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")].filter(Boolean);
    const lh = WIDE ? 15 : 10;
    const top = dir > 0 ? y + R + (WIDE ? 16 : 11) : y - R - 6 - lines.length * lh;
    lines.forEach((t, n) => make("text", { x, y: top + n * lh }, g, t));
    make("text", { class: "min", x, y: top + lines.length * lh }, g, `${icon} ${min} min`);

    g.addEventListener("click", () => openPlace(key));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPlace(key); } });
  });
  svg.setAttribute("role", "group");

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
    const from = e.target.closest(".stop, [data-place]");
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
  document.addEventListener("click", placePopup);
  document.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") placePopup(e); });

  document.querySelector(".hint").textContent = "Tap the logo, the temple or any place for details";
})();