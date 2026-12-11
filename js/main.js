// Shared header/footer injection, mobile nav, the moving block compositions,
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

const PALETTE = ["red", "yellow", "sky", "orange", "pink", "olive", "blue"];

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Shapes are placed in percentages of their box. Each entry:
// [x, y, w, h, colour, shape, tilt(deg), depth (parallax strength)]
const COMPOSITIONS = {
  hero: [
    [2, 0, 93, 15, "red", "rect", -0.4, 0.6],
    [5, 15.4, 23.5, 84, "yellow", "rect", 1.2, 0.9],
    [29.5, 15.4, 20, 41.5, "sky", "rect", 1.4, 1.2],
    [50.5, 15.4, 43.5, 41.8, "orange", "round", 0, 1.6],
    [26.5, 57.5, 62, 18.5, "pink", "rect", -1, 1.1],
    [24.5, 78.2, 44, 21.2, "olive", "dome", 0, 0.8],
    [70, 76.5, 24.5, 22.5, "blue", "rect", 1.6, 1.4],
  ],
  // small clusters for the inner page headers (box is 300 x 200)
  research: [
    [0, 0, 62, 24, "red", "rect", -2, 1],
    [64, 0, 36, 54, "orange", "round", 0, 1.5],
    [0, 26, 30, 74, "yellow", "rect", 2, 0.8],
    [32, 56, 50, 44, "sky", "dome", 0, 1.2],
  ],
  people: [
    [0, 0, 36, 54, "pink", "round", 0, 1.4],
    [38, 0, 62, 26, "yellow", "rect", 1.5, 1],
    [40, 30, 28, 70, "sky", "rect", -2, 0.8],
    [70, 52, 30, 48, "olive", "dome", 0, 1.2],
  ],
  publications: [
    [0, 0, 100, 20, "orange", "rect", -1, 0.8],
    [6, 24, 26, 76, "blue", "rect", 1.5, 1.1],
    [36, 24, 40, 60, "yellow", "round", 0, 1.5],
    [78, 50, 22, 50, "pink", "rect", -2, 1],
  ],
  news: [
    [0, 0, 30, 100, "yellow", "rect", 1.5, 0.8],
    [33, 0, 67, 22, "red", "rect", -1, 1],
    [33, 26, 34, 50, "sky", "round", 0, 1.4],
    [69, 40, 31, 60, "pink", "rect", 2, 1.2],
  ],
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
        <img src="assets/images/logo-cream.png" alt="" />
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

function spacedLine(text) {
  return `<p class="spaced" aria-hidden="true">${text
    .split(" ")
    .map((w) => `<span>${w}</span>`)
    .join("")}</p>`;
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
      ${spacedLine("Culture Society Personality Lab")}
      <p>고려대학교 심리학부 문화·사회·성격심리 전공 (CSP Lab) · 서울특별시 성북구 안암로 145 법학관(구관)</p>
      <p>&copy; ${year} CSP Lab. All rights reserved.</p>
    </div>
  `;
}

// Block compositions ---------------------------------------------------------

function buildBlocks(container, layout) {
  container.innerHTML = "";
  layout.forEach(([x, y, w, h, colour, shape, tilt, depth], i) => {
    const el = document.createElement("div");
    el.className = `block ${shape === "rect" ? "" : shape}`.trim();
    el.dataset.depth = depth;
    el.style.cssText = [
      `--x:${x}%`,
      `--y:${y}%`,
      `--w:${w}%`,
      `--h:${h}%`,
      `--c:var(--${colour})`,
      `--r:${tilt}deg`,
      `--i:${i}`,
      `--spin:${(i % 2 ? 1 : -1) * (6 + i * 2)}deg`,
      `--dur:${6 + (i % 4) * 1.5}s`,
      `--dx:${(i % 2 ? -1 : 1) * (2 + (i % 3))}px`,
      `--dy:${-3 - (i % 4)}px`,
      `--dr:${(i % 2 ? -1 : 1) * (0.6 + (i % 3) * 0.4)}deg`,
    ].join(";");
    el.appendChild(document.createElement("i"));
    container.appendChild(el);
  });
}

function stack(container) {
  if (REDUCED_MOTION) return;
  container.classList.remove("is-idle", "is-stacking");
  // force a reflow so the entrance animation can replay
  void container.offsetWidth;
  container.classList.add("is-stacking");
  const total = (container.children.length - 1) * 110 + 900;
  clearTimeout(container._idleTimer);
  container._idleTimer = setTimeout(() => {
    container.classList.remove("is-stacking");
    container.classList.add("is-idle");
  }, total);
}

function setupParallax(area, container) {
  if (REDUCED_MOTION || !window.matchMedia("(pointer: fine)").matches) return;
  const blocks = () => container.querySelectorAll(".block");
  area.addEventListener("pointermove", (e) => {
    const rect = area.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    blocks().forEach((b) => {
      const d = parseFloat(b.dataset.depth) || 1;
      b.style.setProperty("--px", `${(nx * 22 * d).toFixed(1)}px`);
      b.style.setProperty("--py", `${(ny * 16 * d).toFixed(1)}px`);
    });
  });
  area.addEventListener("pointerleave", () => {
    blocks().forEach((b) => {
      b.style.setProperty("--px", "0px");
      b.style.setProperty("--py", "0px");
    });
  });
}

function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setupHeroBlocks() {
  const container = document.querySelector(".blocks[data-blocks]");
  if (!container) return;
  const base = COMPOSITIONS[container.dataset.blocks];
  if (!base) return;

  buildBlocks(container, base);
  stack(container);
  setupParallax(container.closest(".hero") || container, container);

  // click / tap: shuffle the colours and let the blocks fall into place again
  const restack = () => {
    const colours = shuffled(base.map((b) => b[4]));
    buildBlocks(
      container,
      base.map((b, i) => [...b.slice(0, 4), colours[i], ...b.slice(5)])
    );
    stack(container);
  };
  container.addEventListener("click", restack);
  container.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      restack();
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

  const layout = COMPOSITIONS[page];
  if (!layout) return;
  const blocks = document.createElement("div");
  blocks.className = "header-blocks";
  blocks.setAttribute("aria-hidden", "true");
  header.appendChild(blocks);
  buildBlocks(blocks, layout);
  setupParallax(header, blocks);
}

// Colour blocks for topic grids ------------------------------------------------

function paintBlockGrids() {
  const cards = document.querySelectorAll(".blocks-grid > .card");
  const order = ["yellow", "sky", "orange", "pink", "red", "olive", "blue"];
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
  setupHeroBlocks();
  setupPageHeader();
  paintBlockGrids();
  setupReveal();
  setupLightbox();
});
