// Shared header/footer injection, mobile nav, the turning tile compositions,
// scroll reveal and the photo lightbox.
// Each page includes <div id="site-header"></div> / <div id="site-footer"></div>
// and sets <body data-page="..."> to highlight the active nav link.

const NAV_LINKS = [
  { href: "index.html", label: "홈", page: "home", en: "Home" },
  { href: "research.html", label: "연구분야", page: "research", en: "Research" },
  { href: "people.html", label: "구성원", page: "people", en: "People" },
  { href: "publications.html", label: "논문", page: "publications", en: "Publications" },
  { href: "news.html", label: "소식", page: "news", en: "News" },
];

const PALETTE = ["crimson", "mustard", "lavender", "coral", "mint", "teal", "navy"];

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Tile compositions. Each tile: [background, shape colour, shape, turns]
// shape: q = quarter circle, h = half circle, c = circle, t = triangle, f = flat
// turns: how many 90° steps the shape starts rotated by.
const TILE_LAYOUTS = {
  hero: {
    cols: 4,
    tiles: [
      ["navy", "mustard", "q", 0], ["coral", "tile-cream", "h", 2], ["tile-cream", "crimson", "c", 0], ["teal", "mint", "q", 1],
      ["mustard", "navy", "h", 1], ["crimson", "coral", "q", 2], ["lavender", "tile-cream", "t", 0], ["tile-cream", "navy", "q", 3],
      ["mint", "teal", "c", 0], ["tile-cream", "coral", "t", 1], ["navy", "lavender", "h", 0], ["coral", "mustard", "q", 1],
      ["crimson", "tile-cream", "q", 3], ["teal", "teal", "f", 0], ["mustard", "crimson", "q", 0], ["lavender", "navy", "c", 0],
    ],
  },
  // small clusters for the inner page headers (3 x 2)
  research: {
    cols: 3,
    tiles: [
      ["crimson", "mustard", "q", 0], ["tile-cream", "navy", "c", 0], ["teal", "mint", "h", 2],
      ["mustard", "coral", "t", 1], ["navy", "lavender", "q", 2], ["coral", "tile-cream", "h", 0],
    ],
  },
  people: {
    cols: 3,
    tiles: [
      ["mint", "teal", "c", 0], ["coral", "mustard", "q", 1], ["navy", "tile-cream", "h", 0],
      ["lavender", "crimson", "h", 2], ["tile-cream", "coral", "t", 0], ["mustard", "navy", "q", 3],
    ],
  },
  publications: {
    cols: 3,
    tiles: [
      ["navy", "mustard", "h", 1], ["crimson", "tile-cream", "q", 0], ["mint", "navy", "c", 0],
      ["tile-cream", "teal", "q", 2], ["coral", "lavender", "t", 3], ["teal", "mint", "h", 0],
    ],
  },
  news: {
    cols: 3,
    tiles: [
      ["mustard", "crimson", "c", 0], ["teal", "tile-cream", "t", 2], ["coral", "navy", "q", 1],
      ["navy", "coral", "q", 3], ["lavender", "mustard", "h", 0], ["tile-cream", "teal", "h", 2],
    ],
  },
};

function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;

  const currentPage = document.body.dataset.page || "";
  const links = NAV_LINKS.map(
    (link) =>
      `<a href="${link.href}"${link.page === currentPage ? ' class="active" aria-current="page"' : ""}>${link.label}</a>`
  ).join("");

  mount.innerHTML = `
    <div class="nav-bar">
      <a class="brand" href="index.html">
        <img src="assets/images/logo.png" alt="" />
        <span>CSP Lab</span>
      </a>
      <button class="nav-toggle" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="nav-links">☰</button>
      <nav class="nav-links" id="nav-links">${links}</nav>
    </div>
  `;

  const toggle = mount.querySelector(".nav-toggle");
  const navLinks = mount.querySelector("#nav-links");
  toggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;

  const flex = [5, 2, 3, 4, 2, 3, 2];
  const stripe = PALETTE.map(
    (c, i) => `<span style="--c: var(--${c}); --f: ${flex[i]}"></span>`
  ).join("");

  const year = new Date().getFullYear();
  mount.innerHTML = `
    <div class="footer-stripe" aria-hidden="true">${stripe}</div>
    <div class="container">
      <p class="footer-tagline">Culture · Society · Personality Lab</p>
      <p>고려대학교 심리학부 문화·사회·성격심리 전공 (CSP Lab) · 서울특별시 성북구 안암로 145 법학관(구관)</p>
      <p>&copy; ${year} CSP Lab. All rights reserved.</p>
    </div>
  `;
}

// Tile compositions -----------------------------------------------------------

function buildTiles(container, layout) {
  container.innerHTML = "";
  container.style.setProperty("--cols", layout.cols);
  layout.tiles.forEach(([bg, fg, shape, turns], i) => {
    const row = Math.floor(i / layout.cols);
    const col = i % layout.cols;
    const tile = document.createElement("div");
    tile.className = `tile ${shape}`;
    tile.dataset.turns = turns;
    tile.style.cssText = `--bg:var(--${bg});--fg:var(--${fg});--rot:${turns * 90}deg;--d:${row + col}`;
    tile.appendChild(document.createElement("i"));
    container.appendChild(tile);
  });
}

function turn(tile) {
  if (tile.classList.contains("f")) return;
  const turns = Number(tile.dataset.turns) + 1;
  tile.dataset.turns = turns;
  tile.style.setProperty("--rot", `${turns * 90}deg`);
}

function enter(container) {
  if (REDUCED_MOTION) return;
  container.classList.remove("is-entering");
  void container.offsetWidth; // restart the animation
  container.classList.add("is-entering");
}

// every so often one tile turns a quarter, so the grid keeps quietly moving
function startIdleTurns(container, every) {
  if (REDUCED_MOTION) return;
  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(container);
  }
  setInterval(() => {
    if (!visible || document.hidden) return;
    const tiles = container.querySelectorAll(".tile:not(.f)");
    if (tiles.length) turn(tiles[Math.floor(Math.random() * tiles.length)]);
  }, every);
}

function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setupHeroTiles() {
  const container = document.querySelector(".tiles[data-tiles]");
  if (!container) return;
  const layout = TILE_LAYOUTS[container.dataset.tiles];
  if (!layout) return;

  buildTiles(container, layout);
  enter(container);
  startIdleTurns(container, 1300);

  if (!REDUCED_MOTION) {
    // hovering a tile turns it
    container.addEventListener("pointerover", (e) => {
      const tile = e.target.closest(".tile");
      if (tile && e.pointerType === "mouse") turn(tile);
    });
  }

  // click / tap: deal the colours out again
  const reshuffle = () => {
    const pairs = shuffled(layout.tiles.map((t) => [t[0], t[1]]));
    buildTiles(container, {
      cols: layout.cols,
      tiles: layout.tiles.map((t, i) => [pairs[i][0], pairs[i][1], t[2], Math.floor(Math.random() * 4)]),
    });
    enter(container);
  };
  container.addEventListener("click", reshuffle);
  container.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      reshuffle();
    }
  });
}

function setupPageHeader() {
  const header = document.querySelector(".page-header");
  if (!header) return;
  const page = document.body.dataset.page;
  const link = NAV_LINKS.find((l) => l.page === page);

  const container = header.querySelector(".container");
  if (link && container && !container.querySelector(".eyebrow")) {
    const eyebrow = document.createElement("span");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = link.en;
    eyebrow.setAttribute("aria-hidden", "true");
    container.prepend(eyebrow);
  }

  const layout = TILE_LAYOUTS[page];
  if (!layout) return;
  const tiles = document.createElement("div");
  tiles.className = "tiles header-tiles";
  tiles.setAttribute("aria-hidden", "true");
  header.appendChild(tiles);
  buildTiles(tiles, layout);
  enter(tiles);
  startIdleTurns(tiles, 1800);
}

// Colour blocks for topic grids ------------------------------------------------

function paintBlockGrids() {
  const cards = document.querySelectorAll(".blocks-grid > .card");
  const order = ["mustard", "lavender", "coral", "mint", "crimson", "teal", "navy"];
  cards.forEach((card, i) => {
    card.classList.add(`c-${order[i % order.length]}`);
    card.dataset.num = String(i + 1).padStart(2, "0");
  });
}

// Scroll reveal ----------------------------------------------------------------

function setupReveal() {
  if (REDUCED_MOTION || !("IntersectionObserver" in window)) return;
  const targets = document.querySelectorAll(
    ".card, .news-card, .gallery-item, .pub-item, .news-item, .section-title, .pub-year, .map-embed"
  );
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-visible");
        observer.unobserve(el);
        // hand control back to the element's own transforms (hover tilt etc.)
        const done = () => {
          el.classList.remove("reveal", "is-visible");
          el.style.removeProperty("--reveal-delay");
          el.style.removeProperty("--reveal-r");
        };
        const onEnd = (e) => {
          if (e.target !== el) return;
          el.removeEventListener("transitionend", onEnd);
          done();
        };
        el.addEventListener("transitionend", onEnd);
        setTimeout(done, 1600);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    // leave whatever is already on screen alone
    if (rect.top < window.innerHeight * 0.92) return;
    const siblings = Array.from(el.parentElement.children);
    const index = siblings.indexOf(el);
    el.style.setProperty("--reveal-delay", `${(index % 4) * 0.07}s`);
    el.style.setProperty("--reveal-r", `${index % 2 ? 1.5 : -1.5}deg`);
    el.classList.add("reveal");
    observer.observe(el);
  });
}

// Lightbox ---------------------------------------------------------------------

function setupLightbox() {
  const targets = document.querySelectorAll(".gallery-item img, .news-card img");
  if (!targets.length) return;

  const overlay = document.createElement("div");
  overlay.className = "lightbox-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <button class="lightbox-close" type="button" aria-label="닫기">&times;</button>
    <img alt="" />
  `;
  document.body.appendChild(overlay);
  const overlayImg = overlay.querySelector("img");

  function open(src, alt) {
    overlayImg.src = src;
    overlayImg.alt = alt || "";
    overlay.hidden = false;
  }

  function close() {
    overlay.hidden = true;
    overlayImg.removeAttribute("src");
  }

  targets.forEach((img) => {
    img.addEventListener("click", () => open(img.currentSrc || img.src, img.alt));
  });

  overlay.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) close();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
  setupHeroTiles();
  setupPageHeader();
  paintBlockGrids();
  setupReveal();
  setupLightbox();
});
