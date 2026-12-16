(() => {
  /* ====== EDIT HERE ======
     [latitude, longitude] of every place.
     Tip: open the page with  #edit  at the end of the address (index.html#edit),
     drag the pins to the right spot, press "Copy coordinates" and paste them here.
     Ravan and the temple are exact; the others are estimates. */
  const COORDS = {
    "ravan": [6.0267957, 80.7969495],
    "temple": [6.1230472, 80.7363750],
    // Hambantota side
    "tangalle-beach": [6.0250, 80.7980],
    "fishnet": [6.0205, 80.8035],
    "kayaking": [6.0330, 80.8100],
    "rekawa": [6.0330, 80.8610],
    "bataatha": [6.1050, 80.8350],
    "kalametiya": [6.0770, 80.9500],
    "ridiyagama": [6.2330, 81.0050],
    "bird-park": [6.1400, 81.0750],
    "udawalawe": [6.4330, 80.8920],
    "yala": [6.3570, 81.5200],
    // Colombo side
    "fishing-harbour": [6.0255, 80.7945],
    "parei-wella": [6.0235, 80.7915],
    "navy-garden": [6.0205, 80.7900],
    "war-heroes": [6.0190, 80.7860],
    "fanda-beach": [6.0140, 80.7790],
    "goyambokka": [6.0090, 80.7600],
    "silent-beach": [6.0110, 80.7535],
    "unakuruwa": [6.0170, 80.7480],
    "deep-sea-fishing": [6.0155, 80.7455],
    "hummanaya": [5.9830, 80.6780],
    "blue-beach": [5.9740, 80.6730],
    "nilwella": [5.9620, 80.6440],
    "hiriketiya": [5.9660, 80.6880],
    "whale-watching": [5.9440, 80.4550]
  };

  const EDIT = location.hash === "#edit";
  const EXT = ["jpg", "jpeg", "png", "webp"];

  const style = document.createElement("style");
  style.textContent = `
    .slbtn{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:12px;z-index:8;border:0;border-radius:999px;padding:10px 16px;font-weight:800;font-size:.85rem;color:#000;cursor:pointer;background:linear-gradient(135deg,#ffe680,#e9b400,#9a6f00);box-shadow:0 4px 14px rgba(0,0,0,.6)}
    #slmap{position:fixed;inset:0;z-index:9;display:none;background:#0b0b0b}
    #slmap.open{display:block}
    #slmap-map{position:absolute;inset:0}
    .slclose{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;z-index:1000;border:0;border-radius:999px;padding:10px 16px;font-weight:800;font-size:.85rem;color:#000;cursor:pointer;background:linear-gradient(135deg,#ffe680,#e9b400,#9a6f00);box-shadow:0 4px 14px rgba(0,0,0,.6)}
    .slcopy{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);z-index:1000;border:0;border-radius:999px;padding:12px 18px;font-weight:800;color:#000;background:#fff;cursor:pointer}
    .sl-marker{background:none;border:0}
    .slm{width:100%;height:100%;border-radius:50%;border:2.5px solid #f5c400;background:#1d1d1d;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,.7);transition:transform .15s}
    .slm img{width:100%;height:100%;object-fit:cover;display:block}
    .slm.big{border-width:3.5px;background:#000;box-shadow:0 0 0 3px rgba(245,196,0,.35),0 2px 10px rgba(0,0,0,.8)}
    .slm.big img{object-fit:contain;mix-blend-mode:screen;transform:scale(1.35)}
    .sl-far .slm:not(.big){transform:scale(.45)}
    .sl-marker:hover .slm{transform:scale(1.15)}
    .leaflet-tooltip{background:#141414;color:#fff;border:1px solid #f5c400;font-weight:700}
    .leaflet-tooltip-top:before{border-top-color:#f5c400}`;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.className = "slbtn";
  btn.textContent = "🗺 Sri Lanka map";
  document.body.appendChild(btn);

  const box = document.createElement("div");
  box.id = "slmap";
  box.innerHTML = '<div id="slmap-map"></div><button class="slclose" aria-label="Close the map">✕ Close</button>';
  document.body.appendChild(box);

  let map = null;
  const loadLeaflet = () => new Promise((ok, fail) => {
    if (window.L) return ok();
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
    js.onload = ok;
    js.onerror = fail;
    document.head.appendChild(js);
  });

  function photo(key, fallback) {
    const wrap = document.createElement("span");
    wrap.textContent = fallback;
    const img = document.createElement("img");
    const tries = key === "ravan" ? ["img/logo.png"] : EXT.map(e => `img/icons/${key}.${e}`);
    const next = () => tries.length ? (img.src = tries.shift()) : img.remove();
    img.addEventListener("error", next);
    img.alt = "";
    next();
    wrap.appendChild(img);
    return wrap;
  }

  function build() {
    const sri = L.latLngBounds([[5.7, 79.4], [10.1, 82.1]]);
    map = L.map("slmap-map", { minZoom: 7, maxBounds: sri.pad(0.1), zoomSnap: 0.5 });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors"
    }).addTo(map);

    const keys = Object.keys(COORDS).filter(k => PLACES[k]);
    keys.forEach(k => {
      const p = PLACES[k], big = k === "ravan";
      const size = big ? 58 : 38;
      const emoji = big ? "R" : (p.address || "").split(" ")[0];
      const holder = document.createElement("div");
      holder.className = "slm" + (big ? " big" : "");
      holder.appendChild(photo(k, emoji));
      const m = L.marker(COORDS[k], {
        icon: L.divIcon({ className: "sl-marker", html: holder, iconSize: [size, size], iconAnchor: [size / 2, size / 2] }),
        title: p.name,
        draggable: EDIT,
        riseOnHover: true,
        zIndexOffset: big ? 1000 : 0
      }).addTo(map);
      m.bindTooltip(k === "ravan" || k === "temple" ? p.name : `${p.name} · ${(p.address || "").replace(/^\S+\s/, "")}`, { direction: "top", offset: [0, -size / 2] });
      m.on("click", () => {
        openPlace(k);
        if (window.__placePopup) window.__placePopup({ target: m.getElement().querySelector(".slm") });
      });
      m.on("dragend", () => { const c = m.getLatLng(); COORDS[k] = [+c.lat.toFixed(5), +c.lng.toFixed(5)]; });
    });

    map.fitBounds(L.latLngBounds(keys.map(k => COORDS[k])), { padding: [40, 40] });
    const far = () => map.getContainer().classList.toggle("sl-far", map.getZoom() < 12);
    map.on("zoomend", far);
    far();

    if (EDIT) {
      const c = document.createElement("button");
      c.className = "slcopy";
      c.textContent = "Copy coordinates";
      c.addEventListener("click", () => {
        const text = Object.keys(COORDS).map(k => `    "${k}": [${COORDS[k][0]}, ${COORDS[k][1]}]`).join(",\n");
        (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => { c.textContent = "Copied ✓"; }).catch(() => { prompt("Copy this:", text); });
      });
      box.appendChild(c);
    }
  }

  function open() {
    box.classList.add("open");
    btn.style.display = "none";
    loadLeaflet().then(() => {
      if (!map) build();
      setTimeout(() => map.invalidateSize(), 50);
    }).catch(() => {
      alert("The map could not load. Check the internet connection.");
      close();
    });
  }
  function close() {
    box.classList.remove("open");
    btn.style.display = "";
  }
  btn.addEventListener("click", open);
  box.querySelector(".slclose").addEventListener("click", close);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && box.classList.contains("open") && !document.getElementById("overlay").classList.contains("open")) close();
  });
})();