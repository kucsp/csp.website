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

// Home hero: a field of turning tiles out of which "CSP" slowly rises ------------

const HERO_COLS = 11;
const HERO_ROWS = 9;
const HERO_TOP = 2; // the letters sit on rows 2-6

// 3 x 5 pixel letters; columns 0-2 C, 4-6 S, 8-10 P
const LETTERS = {
  C: "111100100100111",
  S: "111100111001111",
  P: "111101111100100",
};

function inLetter(r, c) {
  const lr = r - HERO_TOP;
  if (lr < 0 || lr > 4 || c % 4 === 3) return false;
  return LETTERS["CSP"[Math.floor(c / 4)]][lr * 3 + (c % 4)] === "1";
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Timeline (ms)
const HERO_SCATTERED = 3200; // pieces wander, turning
const HERO_STEP = 85; // gap between one piece setting off and the next
const HERO_MOVE = 1100; // how long one piece takes to slide into place
const HERO_HOLD = 3400; // the finished word stays up

function setupHeroTiles() {
  const container = document.querySelector(".tiles[data-tiles='hero']");
  if (!container) return;
  container.innerHTML = "";
  container.style.setProperty("--cols", HERO_COLS);

  // 1. a quiet board of pale tiles that never changes colour
  const board = document.createElement("div");
  board.className = "hero-board";
  for (let i = 0; i < HERO_COLS * HERO_ROWS; i++) {
    const el = document.createElement("div");
    el.className = `tile ${pick(["q", "h", "c", "t"])}`;
    el.dataset.turns = Math.floor(Math.random() * 4);
    el.style.cssText = `--bg:var(--tile-cream);--fg:var(--paper-deep);--rot:${el.dataset.turns * 90}deg`;
    el.appendChild(document.createElement("i"));
    board.appendChild(el);
  }
  container.appendChild(board);

  // 2. the coloured pieces, one for every cell of the word
  const slots = [];
  for (let r = 0; r < HERO_ROWS; r++) {
    for (let c = 0; c < HERO_COLS; c++) if (inLetter(r, c)) slots.push([r, c]);
  }
  // build the word letter by letter, left to right, top to bottom
  slots.sort((a, b) => Math.floor(a[1] / 4) - Math.floor(b[1] / 4) || a[0] - b[0] || a[1] - b[1]);

  const layer = document.createElement("div");
  layer.className = "hero-pieces";
  const pieces = slots.map(([r, c]) => {
    const bg = pick(PALETTE);
    const fg = pick(PALETTE.filter((x) => x !== bg));
    const el = document.createElement("div");
    el.className = `tile piece ${pick(["q", "q", "h", "c", "t"])}`;
    el.dataset.turns = Math.floor(Math.random() * 4);
    el.style.cssText = `--bg:var(--${bg});--fg:var(--${fg});--rot:${el.dataset.turns * 90}deg`;
    el.appendChild(document.createElement("i"));
    layer.appendChild(el);
    return { el, home: [r, c] };
  });
  container.appendChild(layer);

  const place = (piece, [r, c], delay) => {
    piece.el.style.transitionDelay = `${delay}ms`;
    piece.el.style.setProperty("--r", r);
    piece.el.style.setProperty("--c", c);
  };

  // scatter: every piece to its own random cell
  const scatter = (stagger) => {
    const cells = [];
    for (let r = 0; r < HERO_ROWS; r++) for (let c = 0; c < HERO_COLS; c++) cells.push([r, c]);
    const spots = shuffle(cells);
    shuffle(pieces).forEach((piece, i) => place(piece, spots[i], stagger ? i * 45 : 0));
  };
  const assemble = () => pieces.forEach((piece, i) => place(piece, piece.home, i * HERO_STEP));

  if (REDUCED_MOTION) {
    pieces.forEach((piece) => place(piece, piece.home, 0));
    return;
  }

  scatter(false);

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(container);
  }

  // pieces (and a few board tiles) keep turning the whole time
  const boardTiles = board.querySelectorAll(".tile");
  setInterval(() => {
    if (!visible || document.hidden) return;
    turn(pick(pieces).el);
    turn(pick(pieces).el);
    turn(pick(boardTiles));
  }, 320);

  container.addEventListener("pointerover", (e) => {
    const tile = e.target.closest(".tile");
    if (tile && e.pointerType === "mouse") turn(tile);
  });

  const assembleTime = (pieces.length - 1) * HERO_STEP + HERO_MOVE;
  const cycle = () => {
    assemble();
    setTimeout(() => {
      scatter(true);
      setTimeout(cycle, HERO_SCATTERED + pieces.length * 45);
    }, assembleTime + HERO_HOLD);
  };
  setTimeout(cycle, HERO_SCATTERED);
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
