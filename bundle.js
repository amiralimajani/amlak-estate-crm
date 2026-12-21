(() => {
  // utils/dom.js
  var $2 = (sel, root = document) => root.querySelector(sel);
  var $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  function toPersian(n) {
    return n.toLocaleString("fa-IR");
  }
  function showToast(msg) {
    const t = $2("#toast");
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("is-show"), 3200);
  }

  // services/store.js
  var stored = JSON.parse(localStorage.getItem("fav") || "[]");
  var state = {
    favorites: new Set(stored),
    filters: { deal: "all", type: "all", region: "all", beds: "all", min: "", max: "" },
    testiIndex: 0
  };
  function persistFavorites() {
    localStorage.setItem("fav", JSON.stringify([...state.favorites]));
  }

  // services/propertyService.js
  var PROPERTIES = [
    {
      id: 1,
      title: "\u0648\u06CC\u0644\u0627\u06CC \u0645\u062F\u0631\u0646 \u062F\u0631 \u0646\u06CC\u0627\u0648\u0631\u0627\u0646",
      location: "\u062A\u0647\u0631\u0627\u0646\u060C \u0646\u06CC\u0627\u0648\u0631\u0627\u0646",
      type: "villa",
      deal: "buy",
      price: "\u06F8\u06F5 \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F \u062A\u0648\u0645\u0627\u0646",
      priceNum: 85,
      area: 450,
      beds: 4,
      baths: 4,
      parking: 3,
      status: "\u0641\u0631\u0648\u0634 \u0641\u0648\u0631\u06CC",
      region: "niavaran",
      img: "../assets/p1.webp",
      gallery: [
        "../assets/p1.webp",
        "../assets/p1.webp",
        "../assets/p1.webp"
      ],
      desc: "\u0648\u06CC\u0644\u0627\u06CC\u06CC \u06F4\u06F5\u06F0 \u0645\u062A\u0631\u06CC \u0628\u0627 \u0645\u0639\u0645\u0627\u0631\u06CC \u0645\u0639\u0627\u0635\u0631\u060C \u0627\u0633\u062A\u062E\u0631 \u0627\u062E\u062A\u0635\u0627\u0635\u06CC\u060C \u0628\u0627\u063A \u062E\u0635\u0648\u0635\u06CC \u0648 \u0646\u0645\u0627\u06CC \u067E\u0627\u0646\u0648\u0631\u0627\u0645\u0627. \u0645\u062A\u0631\u06CC\u0627\u0644\u200C\u0647\u0627\u06CC \u0627\u06CC\u062A\u0627\u0644\u06CC\u0627\u06CC\u06CC \u0648 \u0633\u06CC\u0633\u062A\u0645 \u0647\u0648\u0634\u0645\u0646\u062F."
    },
    {
      id: 2,
      title: "\u067E\u0646\u062A\u200C\u0647\u0627\u0648\u0633 \u0632\u0639\u0641\u0631\u0627\u0646\u06CC\u0647",
      location: "\u062A\u0647\u0631\u0627\u0646\u060C \u0632\u0639\u0641\u0631\u0627\u0646\u06CC\u0647",
      type: "penthouse",
      deal: "buy",
      price: "\u06F1\u06F8\u06F0 \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F \u062A\u0648\u0645\u0627\u0646",
      priceNum: 180,
      area: 620,
      beds: 5,
      baths: 6,
      parking: 3,
      status: "\u067E\u06CC\u0634\u200C\u0641\u0631\u0648\u0634",
      region: "zafaranieh",
      img: "../assets/p2.webp",
      gallery: [
        "../assets/p1.webp",
        "../assets/p1.webp"
      ],
      desc: "\u067E\u0646\u062A\u200C\u0647\u0627\u0648\u0633 \u06F6\u06F2\u06F0 \u0645\u062A\u0631\u06CC \u0628\u0627 \u062A\u0631\u0627\u0633\u200C\u0647\u0627\u06CC \u067E\u0627\u0646\u0648\u0631\u0627\u0645\u0627\u060C \u0627\u0633\u062A\u062E\u0631 \u0627\u062E\u062A\u0635\u0627\u0635\u06CC \u0648 \u0645\u0646\u0638\u0631\u0647 \u06F3\u06F6\u06F0 \u062F\u0631\u062C\u0647 \u0634\u0647\u0631. \u0645\u0639\u0645\u0627\u0631\u06CC \u0645\u06CC\u0646\u06CC\u0645\u0627\u0644 \u0648 \u0645\u062A\u0631\u06CC\u0627\u0644 \u0627\u06CC\u062A\u0627\u0644\u06CC\u0627\u06CC\u06CC."
    },
    {
      id: 3,
      title: "\u0622\u067E\u0627\u0631\u062A\u0645\u0627\u0646 \u0644\u0648\u06A9\u0633 \u0648\u0646\u06A9",
      location: "\u062A\u0647\u0631\u0627\u0646\u060C \u0648\u0646\u06A9",
      type: "apartment",
      deal: "rent",
      price: "\u06F1\u06F2\u06F0 \u0645\u06CC\u0644\u06CC\u0648\u0646 / \u0645\u0627\u0647",
      priceNum: 0.12,
      area: 220,
      beds: 3,
      baths: 2,
      parking: 2,
      status: "\u0627\u062C\u0627\u0631\u0647 \u0641\u0648\u0631\u06CC",
      region: "vanak",
      img: "../assets/p3.webp",
      gallery: ["../assets/p1.webp"],
      desc: "\u0622\u067E\u0627\u0631\u062A\u0645\u0627\u0646 \u06F2\u06F2\u06F0 \u0645\u062A\u0631\u06CC \u0628\u0627 \u062F\u06CC\u062F \u06A9\u0627\u0645\u0644 \u0634\u0647\u0631\u060C \u0644\u0627\u0628\u06CC \u0647\u062A\u0644\u06CC\u0646\u06AF \u0648 \u0627\u0645\u06A9\u0627\u0646\u0627\u062A \u06A9\u0627\u0645\u0644. \u0645\u0646\u0627\u0633\u0628 \u062E\u0627\u0646\u0648\u0627\u062F\u0647\u200C\u0647\u0627\u06CC \u062E\u0627\u0635."
    },
    {
      id: 4,
      title: "\u0648\u06CC\u0644\u0627\u06CC \u0628\u0627\u063A \u062F\u0631 \u0644\u0648\u0627\u0633\u0627\u0646",
      location: "\u0644\u0648\u0627\u0633\u0627\u0646\u060C \u0631\u0648\u062F\u0628\u0627\u0631 \u0642\u0635\u0631\u0627\u0646",
      type: "villa",
      deal: "buy",
      price: "\u06F6\u06F5 \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F \u062A\u0648\u0645\u0627\u0646",
      priceNum: 65,
      area: 1200,
      beds: 6,
      baths: 5,
      parking: 4,
      status: "\u0641\u0631\u0648\u0634",
      region: "lavasan",
      img: "../assets/p4.webp",
      gallery: ["../assets/p1.webp"],
      desc: "\u0648\u06CC\u0644\u0627\u06CC\u06CC \u0628\u0627\u063A\u06CC \u06F1\u06F2\u06F0\u06F0 \u0645\u062A\u0631\u06CC \u0628\u0627 \u0686\u0634\u0645\u200C\u0627\u0646\u062F\u0627\u0632 \u06A9\u0648\u0647\u0633\u062A\u0627\u0646\u060C \u0627\u0633\u062A\u062E\u0631\u060C \u0632\u0645\u06CC\u0646 \u062A\u0646\u06CC\u0633 \u0648 \u0628\u0627\u063A \u0645\u06CC\u0648\u0647. \u062D\u0631\u06CC\u0645 \u06A9\u0627\u0645\u0644."
    },
    {
      id: 5,
      title: "\u0648\u0627\u062D\u062F \u062A\u062C\u0627\u0631\u06CC \u067E\u0627\u0633\u062F\u0627\u0631\u0627\u0646",
      location: "\u062A\u0647\u0631\u0627\u0646\u060C \u067E\u0627\u0633\u062F\u0627\u0631\u0627\u0646",
      type: "commercial",
      deal: "buy",
      price: "\u06F4\u06F2 \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F \u062A\u0648\u0645\u0627\u0646",
      priceNum: 42,
      area: 380,
      beds: 0,
      baths: 2,
      parking: 6,
      status: "\u0641\u0631\u0648\u0634",
      region: "pasdaran",
      img: "../assets/p5.webp",
      gallery: ["../assets/p1.webp"],
      desc: "\u0648\u0627\u062D\u062F \u062A\u062C\u0627\u0631\u06CC \u06F3\u06F8\u06F0 \u0645\u062A\u0631\u06CC \u0628\u0627 \u0646\u0645\u0627\u06CC \u0634\u06CC\u0634\u0647\u200C\u0627\u06CC\u060C \u067E\u0627\u0631\u06A9\u06CC\u0646\u06AF \u0627\u062E\u062A\u0635\u0627\u0635\u06CC \u0648 \u0645\u0648\u0642\u0639\u06CC\u062A \u0639\u0627\u0644\u06CC \u0628\u0631\u0627\u06CC \u0628\u0631\u0646\u062F\u06CC\u0646\u06AF."
    },
    {
      id: 6,
      title: "\u0632\u0645\u06CC\u0646 \u0633\u0631\u0645\u0627\u06CC\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC \u0644\u0648\u0627\u0633\u0627\u0646",
      location: "\u0644\u0648\u0627\u0633\u0627\u0646",
      type: "land",
      deal: "buy",
      price: "\u06F2\u06F8 \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F \u062A\u0648\u0645\u0627\u0646",
      priceNum: 28,
      area: 2e3,
      beds: 0,
      baths: 0,
      parking: 0,
      status: "\u0641\u0631\u0635\u062A",
      region: "lavasan",
      img: "../assets/p6.webp",
      gallery: ["../assets/p1.webp"],
      desc: "\u0632\u0645\u06CC\u0646 \u06F2\u06F0\u06F0\u06F0 \u0645\u062A\u0631\u06CC \u0628\u0627 \u0633\u0646\u062F \u062A\u06A9\u200C\u0628\u0631\u06AF\u060C \u0686\u0634\u0645\u200C\u0627\u0646\u062F\u0627\u0632 \u062F\u0631\u0647 \u0648 \u062F\u0633\u062A\u0631\u0633\u06CC \u0622\u0633\u0627\u0646 \u0628\u0647 \u062C\u0627\u062F\u0647. \u0645\u0646\u0627\u0633\u0628 \u0648\u06CC\u0644\u0627\u0633\u0627\u0632\u06CC."
    },
    {
      id: 7,
      title: "\u0622\u067E\u0627\u0631\u062A\u0645\u0627\u0646 \u067E\u0627\u0633\u062F\u0627\u0631\u0627\u0646",
      location: "\u062A\u0647\u0631\u0627\u0646\u060C \u067E\u0627\u0633\u062F\u0627\u0631\u0627\u0646",
      type: "apartment",
      deal: "buy",
      price: "\u06F3\u06F8 \u0645\u06CC\u0644\u06CC\u0627\u0631\u062F \u062A\u0648\u0645\u0627\u0646",
      priceNum: 38,
      area: 195,
      beds: 3,
      baths: 2,
      parking: 1,
      status: "\u0641\u0631\u0648\u0634",
      region: "pasdaran",
      img: "../assets/p8.webp",
      gallery: ["../assets/p1.webp"],
      desc: "\u0622\u067E\u0627\u0631\u062A\u0645\u0627\u0646 \u06F1\u06F9\u06F5 \u0645\u062A\u0631\u06CC \u0646\u0648\u0633\u0627\u0632 \u0628\u0627 \u062A\u0631\u0627\u0633 \u0628\u0632\u0631\u06AF \u0648 \u06A9\u06CC\u0641\u06CC\u062A \u0633\u0627\u062E\u062A \u0628\u0627\u0644\u0627."
    },
    {
      id: 8,
      title: "\u0648\u06CC\u0644\u0627\u06CC \u0645\u062F\u0631\u0646 \u0632\u0639\u0641\u0631\u0627\u0646\u06CC\u0647",
      location: "\u062A\u0647\u0631\u0627\u0646\u060C \u0632\u0639\u0641\u0631\u0627\u0646\u06CC\u0647",
      type: "villa",
      deal: "rent",
      price: "\u06F2\u06F5\u06F0 \u0645\u06CC\u0644\u06CC\u0648\u0646 / \u0645\u0627\u0647",
      priceNum: 0.25,
      area: 520,
      beds: 4,
      baths: 4,
      parking: 2,
      status: "\u0627\u062C\u0627\u0631\u0647",
      region: "zafaranieh",
      img: "../assets/p1.webp",
      gallery: ["../assets/p1.webp"],
      desc: "\u0648\u06CC\u0644\u0627\u06CC \u0645\u062F\u0631\u0646 \u06F5\u06F2\u06F0 \u0645\u062A\u0631\u06CC \u0628\u0627 \u0627\u0633\u062A\u062E\u0631 \u0633\u0631\u067E\u0648\u0634\u06CC\u062F\u0647 \u0648 \u062D\u06CC\u0627\u0637 \u0628\u0632\u0631\u06AF. \u0627\u062C\u0627\u0631\u0647 \u0628\u0644\u0646\u062F\u0645\u062F\u062A."
    }
  ];
  var TYPE_LABELS = {
    apartment: "\u0622\u067E\u0627\u0631\u062A\u0645\u0627\u0646",
    villa: "\u0648\u06CC\u0644\u0627",
    land: "\u0632\u0645\u06CC\u0646",
    commercial: "\u062A\u062C\u0627\u0631\u06CC",
    penthouse: "\u067E\u0646\u062A\u200C\u0647\u0627\u0648\u0633"
  };
  var DEAL_LABELS = { buy: "\u062E\u0631\u06CC\u062F", rent: "\u0627\u062C\u0627\u0631\u0647" };
  function applyFilters() {
    const f = state.filters;
    return PROPERTIES.filter((p) => {
      if (f.deal !== "all" && p.deal !== f.deal) return false;
      if (f.type !== "all" && p.type !== f.type) return false;
      if (f.region !== "all" && p.region !== f.region) return false;
      if (f.beds !== "all") {
        const b = parseInt(f.beds);
        if (b === 4) {
          if (p.beds < 4) return false;
        } else if (p.beds !== b) return false;
      }
      if (f.min && p.priceNum < parseFloat(f.min)) return false;
      if (f.max && p.priceNum > parseFloat(f.max)) return false;
      return true;
    });
  }

  // services/testimonialService.js
  var TESTIMONIALS = [
    {
      name: "\u062F\u06A9\u062A\u0631 \u06A9\u0627\u0645\u0631\u0627\u0646 \u0631\u0636\u0627\u06CC\u06CC",
      role: "\u0633\u0631\u0645\u0627\u06CC\u0647\u200C\u06AF\u0630\u0627\u0631",
      rating: 5,
      avatar: "../assets/p1.webp",
      quote: "\u0628\u0627 \u0622\u0631\u06CC\u0627\u0646\u0627 \u0627\u0633\u062A\u06CC\u062A \u067E\u0646\u062A\u200C\u0647\u0627\u0648\u0633 \u0631\u0648\u06CC\u0627\u06CC\u06CC\u200C\u0627\u0645 \u0631\u0627 \u067E\u06CC\u062F\u0627 \u06A9\u0631\u062F\u0645. \u0634\u0641\u0627\u0641\u06CC\u062A \u062F\u0631 \u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0648 \u0647\u0645\u0631\u0627\u0647\u06CC \u062A\u0627 \u062A\u062D\u0648\u06CC\u0644 \u06A9\u0644\u06CC\u062F\u060C \u062A\u062C\u0631\u0628\u0647\u200C\u0627\u06CC \u0628\u06CC\u200C\u0646\u0638\u06CC\u0631 \u0628\u0648\u062F."
    },
    {
      name: "\u062E\u0627\u0646\u0645 \u0646\u06AF\u0627\u0631 \u0627\u062D\u0645\u062F\u06CC",
      role: "\u0645\u062F\u06CC\u0631\u0639\u0627\u0645\u0644",
      rating: 5,
      avatar: "../assets/p1.webp",
      quote: "\u0641\u0627\u06CC\u0644\u200C\u0647\u0627\u06CC \u0627\u062E\u062A\u0635\u0627\u0635\u06CC \u0622\u0646\u200C\u0647\u0627 \u0627\u0645\u0644\u0627\u06A9\u06CC \u0631\u0627 \u0646\u0634\u0627\u0646\u0645 \u062F\u0627\u062F \u06A9\u0647 \u0647\u0631\u06AF\u0632 \u062F\u0631 \u0628\u0627\u0632\u0627\u0631 \u0646\u0628\u0648\u062F. \u062D\u0631\u0641\u0647\u200C\u0627\u06CC \u0648 \u0642\u0627\u0628\u0644 \u0627\u0639\u062A\u0645\u0627\u062F."
    },
    {
      name: "\u0645\u0647\u0646\u062F\u0633 \u0633\u06CC\u0646\u0627 \u0645\u0631\u0627\u062F\u06CC",
      role: "\u06A9\u0627\u0631\u0622\u0641\u0631\u06CC\u0646",
      rating: 5,
      avatar: "../assets/p1.webp",
      quote: "\u06A9\u0627\u0631\u0634\u0646\u0627\u0633\u06CC \u062F\u0642\u06CC\u0642 \u0642\u06CC\u0645\u062A \u0628\u0627\u0639\u062B \u0634\u062F \u0628\u0627 \u0627\u0637\u0645\u06CC\u0646\u0627\u0646 \u062E\u0631\u06CC\u062F \u06A9\u0646\u0645. \u062A\u06CC\u0645\u06CC \u0648\u0627\u0642\u0639\u0627\u064B \u0645\u062A\u062E\u0635\u0635."
    },
    {
      name: "\u062E\u0627\u0646\u0645 \u0645\u0631\u06CC\u0645 \u062D\u0633\u06CC\u0646\u06CC",
      role: "\u067E\u0632\u0634\u06A9",
      rating: 4,
      avatar: "../assets/p1.webp",
      quote: "\u0627\u0632 \u0627\u0648\u0644\u06CC\u0646 \u062A\u0645\u0627\u0633 \u062A\u0627 \u062A\u062D\u0648\u06CC\u0644 \u0633\u0646\u062F\u060C \u0647\u0645\u0647 \u0686\u06CC\u0632 \u0628\u06CC\u200C\u0646\u0642\u0635 \u0628\u0648\u062F. \u062A\u0648\u0635\u06CC\u0647 \u0645\u06CC\u200C\u06A9\u0646\u0645."
    }
  ];

  // components/layout/Preloader.js
  window.addEventListener("load", () => {
    setTimeout(() => $2("#preloader").classList.add("is-hidden"), 900);
  });

  // components/layout/Header.js
  var header = $2("#header");
  window.addEventListener("scroll", () => {
    header.classList.toggle("is-scrolled", window.scrollY > 60);
    const bg = $2("#heroBg");
    if (bg) bg.style.transform = `translateY(${window.scrollY * 0.35}px)`;
  }, { passive: true });

  // components/navigation/MobileMenu.js
  var menuToggle = $2("#menuToggle");
  var mobileMenu = $2("#mobileMenu");
  menuToggle.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$(".mobile-menu__link, .mobile-menu__cta").forEach((a) => {
    a.addEventListener("click", () => {
      mobileMenu.classList.remove("is-open");
      menuToggle.classList.remove("is-open");
      document.body.style.overflow = "";
    });
  });

  // utils/scroll.js
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id === "#") return;
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  // components/common/Reveal.js
  var revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("is-visible");
        revealObserver.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
  $$("[data-reveal]").forEach((el) => revealObserver.observe(el));

  // utils/magnetic.js
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  // components/property/PropertyCard.js
  function renderPropertyCard(p) {
    const fav = state.favorites.has(p.id);
    return `
    <article class="property-card" data-id="${p.id}">
      <div class="property-card__media">
        <img class="property-card__img" src="${p.img}" srcset="${p.img.replace(".webp", "-400w.webp")} 400w, ${p.img.replace(".webp", "-800w.webp")} 800w, ${p.img.replace(".webp", "-1200w.webp")} 1200w" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" alt="${p.title}" loading="lazy" decoding="async" />
        <span class="property-card__badge">${p.status}</span>
        <button class="property-card__fav ${fav ? "is-fav" : ""}" data-fav="${p.id}" aria-label="\u0639\u0644\u0627\u0642\u0647\u200C\u0645\u0646\u062F\u06CC">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
      </div>
      <div class="property-card__body">
        <div class="property-card__meta">
          <span>${TYPE_LABELS[p.type]}</span>
          <span>\xB7</span>
          <span>${DEAL_LABELS[p.deal]}</span>
        </div>
        <h3 class="property-card__title">${p.title}</h3>
        <div class="property-card__loc">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          ${p.location}
        </div>
        <div class="property-card__specs">
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>${toPersian(p.area)} \u0645\xB2</span>
          ${p.beds ? `<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 16h20M6 8v8"/></svg>${toPersian(p.beds)} \u062E\u0648\u0627\u0628</span>` : ""}
          ${p.baths ? `<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-4zM6 12V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6"/></svg>${toPersian(p.baths)} \u0633\u0631\u0648\u06CC\u0633</span>` : ""}
        </div>
        <div class="property-card__foot">
          <div class="property-card__price">${p.price}<span></span></div>
          <button class="property-card__cta" data-open="${p.id}">
            \u062C\u0632\u0626\u06CC\u0627\u062A
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
        </div>
      </div>
    </article>
  `;
  }

  // components/property/PropertyGrid.js
  function renderProperties() {
    const grid = $2("#propertiesGrid");
    const empty = $2("#propertiesEmpty");
    const list = applyFilters();
    if (list.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.innerHTML = list.map(renderPropertyCard).join("");
      $$(".property-card").forEach((c, i) => {
        c.style.opacity = 0;
        c.style.transform = "translateY(20px)";
        setTimeout(() => {
          c.style.transition = "opacity 0.6s var(--ease-out), transform 0.6s var(--ease-out)";
          c.style.opacity = 1;
          c.style.transform = "translateY(0)";
        }, i * 80);
      });
    }
  }

  // components/property/Favorites.js
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fav]");
    if (!btn) return;
    e.stopPropagation();
    const id = parseInt(btn.dataset.fav);
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    persistFavorites();
    renderProperties();
    showToast(state.favorites.has(id) ? "\u0628\u0647 \u0639\u0644\u0627\u0642\u0647\u200C\u0645\u0646\u062F\u06CC\u200C\u0647\u0627 \u0627\u0636\u0627\u0641\u0647 \u0634\u062F" : "\u0627\u0632 \u0639\u0644\u0627\u0642\u0647\u200C\u0645\u0646\u062F\u06CC\u200C\u0647\u0627 \u062D\u0630\u0641 \u0634\u062F");
  });

  // components/property/PropertyModal.js
  var modal = $2("#propertyModal");
  function openModal(id) {
    const p = PROPERTIES.find((x) => x.id === id);
    if (!p) return;
    $2("#modalTag").textContent = `${TYPE_LABELS[p.type]} \xB7 ${DEAL_LABELS[p.deal]}`;
    $2("#modalTitle").textContent = p.title;
    $2("#modalLocation").innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> ${p.location}`;
    $2("#modalPrice").textContent = p.price;
    $2("#modalSpecs").innerHTML = `
    <div><strong>${toPersian(p.area)}</strong><span>\u0645\u062A\u0631 \u0645\u0631\u0628\u0639</span></div>
    ${p.beds ? `<div><strong>${toPersian(p.beds)}</strong><span>\u0627\u062A\u0627\u0642 \u062E\u0648\u0627\u0628</span></div>` : ""}
    ${p.baths ? `<div><strong>${toPersian(p.baths)}</strong><span>\u0633\u0631\u0648\u06CC\u0633</span></div>` : ""}
    ${p.parking ? `<div><strong>${toPersian(p.parking)}</strong><span>\u067E\u0627\u0631\u06A9\u06CC\u0646\u06AF</span></div>` : ""}
  `;
    $2("#modalDesc").textContent = p.desc;
    const main = $2("#modalMainImg");
    const thumbs = $2("#modalThumbs");
    main.style.backgroundImage = `url('${p.gallery[0]}')`;
    thumbs.innerHTML = p.gallery.map((g, i) => `<div class="modal__thumb ${i === 0 ? "is-active" : ""}" style="background-image:url('${g}')" data-img="${g}"></div>`).join("");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  $2("#modalClose").addEventListener("click", closeModal);
  $2("#modalBackdrop").addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open]");
    if (btn) openModal(parseInt(btn.dataset.open));
    const thumb = e.target.closest(".modal__thumb");
    if (thumb) {
      $$(".modal__thumb").forEach((t) => t.classList.remove("is-active"));
      thumb.classList.add("is-active");
      $2("#modalMainImg").style.backgroundImage = `url('${thumb.dataset.img}')`;
    }
    const cta = e.target.closest("#modalCta");
    if (cta) closeModal();
  });

  // components/property/SearchPanel.js
  $2("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.filters.deal = $2("#dealType").value;
    state.filters.type = $2("#propertyType").value;
    state.filters.region = $2("#location").value;
    state.filters.beds = $2("#bedrooms").value;
    state.filters.min = $2("#minPrice").value;
    state.filters.max = $2("#maxPrice").value;
    renderProperties();
    document.querySelector("#properties").scrollIntoView({ behavior: "smooth" });
    showToast("\u0646\u062A\u0627\u06CC\u062C \u062C\u0633\u062A\u062C\u0648 \u0628\u0647\u200C\u0631\u0648\u0632 \u0634\u062F");
  });
  $$(".cat").forEach((c) => {
    c.addEventListener("click", (e) => {
      const cat = c.dataset.cat;
      if (cat) {
        state.filters.type = cat;
        $2("#propertyType").value = cat;
        state.filters.deal = "all";
        state.filters.region = "all";
        state.filters.beds = "all";
        state.filters.min = "";
        state.filters.max = "";
        renderProperties();
      }
    });
  });

  // components/ui/Stat.js
  function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || "";
    const numEl = el.querySelector(".stat__num");
    const duration = 1800;
    const start = performance.now();
    function step(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.floor(eased * target);
      numEl.textContent = toPersian(val) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else numEl.textContent = toPersian(target) + suffix;
    }
    requestAnimationFrame(step);
  }
  var counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        animateCounter(en.target);
        counterObserver.unobserve(en.target);
      }
    });
  }, { threshold: 0.4 });
  $$("[data-counter]").forEach((el) => counterObserver.observe(el));

  // components/ui/TestimonialSlider.js
  var testiTrack = $2("#testiTrack");
  function renderTestimonials() {
    testiTrack.innerHTML = TESTIMONIALS.map((t, i) => `
    <div class="testi-card" data-index="${i}">
      <div class="testi-card__avatar">${t.name.charAt(0)}</div>
      <div>
        <div class="testi-card__stars">${"\u2605".repeat(t.rating)}${"\u2606".repeat(5 - t.rating)}</div>
        <p class="testi-card__quote">\xAB${t.quote}\xBB</p>
        <div class="testi-card__author">${t.name}</div>
        <div class="testi-card__role">${t.role}</div>
      </div>
    </div>
  `).join("");
    const dots = $2("#testiDots");
    dots.innerHTML = TESTIMONIALS.map((_, i) => `<button class="testi-dot ${i === 0 ? "is-active" : ""}" data-i="${i}" aria-label="\u0627\u0633\u0644\u0627\u06CC\u062F ${i + 1}"></button>`).join("");
  }
  renderTestimonials();
  function goToTesti(i) {
    state.testiIndex = (i + TESTIMONIALS.length) % TESTIMONIALS.length;
    const cards = $$(".testi-card");
    cards.forEach((c, idx) => {
      c.style.display = idx === state.testiIndex ? "grid" : "none";
    });
    $$(".testi-dot").forEach((d, idx) => d.classList.toggle("is-active", idx === state.testiIndex));
  }
  goToTesti(0);
  $2("#testiNext").addEventListener("click", () => goToTesti(state.testiIndex + 1));
  $2("#testiPrev").addEventListener("click", () => goToTesti(state.testiIndex - 1));
  document.addEventListener("click", (e) => {
    const d = e.target.closest(".testi-dot");
    if (d) goToTesti(parseInt(d.dataset.i));
  });
  setInterval(() => goToTesti(state.testiIndex + 1), 6e3);

  // utils/validation.js
  function validateForm(form) {
    let ok = true;
    const name = form.querySelector("#name");
    const phone = form.querySelector("#phone");
    const email = form.querySelector("#email");
    const message = form.querySelector("#message");
    const setError = (field, msg) => {
      const span = form.querySelector(`[data-error="${field}"]`);
      if (span) span.textContent = msg;
    };
    ["name", "phone", "email", "message"].forEach((f) => setError(f, ""));
    if (!name.value.trim() || name.value.trim().length < 3) {
      setError("name", "\u0646\u0627\u0645 \u0628\u0627\u06CC\u062F \u062D\u062F\u0627\u0642\u0644 \u06F3 \u06A9\u0627\u0631\u0627\u06A9\u062A\u0631 \u0628\u0627\u0634\u062F");
      ok = false;
    }
    const phoneVal = phone.value.replace(/\s/g, "");
    if (!/^09\d{9}$/.test(phoneVal)) {
      setError("phone", "\u0634\u0645\u0627\u0631\u0647 \u062A\u0645\u0627\u0633 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A (\u06F0\u06F9xxxxxxxxx)");
      ok = false;
    }
    if (email.value && !isValidEmail(email.value)) {
      setError("email", "\u0627\u06CC\u0645\u06CC\u0644 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A");
      ok = false;
    }
    if (!message.value.trim() || message.value.trim().length < 10) {
      setError("message", "\u067E\u06CC\u0627\u0645 \u0628\u0627\u06CC\u062F \u062D\u062F\u0627\u0642\u0644 \u06F1\u06F0 \u06A9\u0627\u0631\u0627\u06A9\u062A\u0631 \u0628\u0627\u0634\u062F");
      ok = false;
    }
    return ok;
  }
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // components/forms/ContactForm.js
  $2("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!validateForm(form)) return;
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = "\u062F\u0631 \u062D\u0627\u0644 \u0627\u0631\u0633\u0627\u0644\u2026";
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = "\u0627\u0631\u0633\u0627\u0644 \u062F\u0631\u062E\u0648\u0627\u0633\u062A";
      form.reset();
      $2("#formSuccess").hidden = false;
      showToast("\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0634\u0645\u0627 \u062B\u0628\u062A \u0634\u062F");
      setTimeout(() => {
        $2("#formSuccess").hidden = true;
      }, 5e3);
    }, 1200);
  });

  // components/forms/NewsletterForm.js
  $("#newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = e.target.querySelector("input");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      showToast("\u0627\u06CC\u0645\u06CC\u0644 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A");
      return;
    }
    input.value = "";
    showToast("\u0639\u0636\u0648\u06CC\u062A \u0634\u0645\u0627 \u0628\u0627 \u0645\u0648\u0641\u0642\u06CC\u062A \u062B\u0628\u062A \u0634\u062F");
  });

  // hooks/bootstrap.js
  renderProperties();
})();
