/* ============================================================
   HOLLY IONG — PORTFOLIO INTERACTIONS
   Vanilla JS, zero dependencies, no build step.
   Modules:
   1. Nav scroll state + mobile menu
   2. Scroll reveal (IntersectionObserver)
   3. Project filter
   4. Project modal + photo carousel
   5. Video lightbox (reel + case videos)
   6. Email copy-to-clipboard + toast
   7. Footer year
   ============================================================ */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ----------------------------------------------------------
     1. NAV: frosted background on scroll + mobile menu
     ---------------------------------------------------------- */
  const nav = $("#nav");
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");

  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  // Close the mobile menu after choosing a link
  $$("#navLinks a").forEach((link) =>
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    })
  );

  /* ----------------------------------------------------------
     2. SCROLL REVEAL
     ---------------------------------------------------------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ----------------------------------------------------------
     3. FILTERABLE PROJECT GRID
     ---------------------------------------------------------- */
  const filterBtns = $$(".filter");
  const cards = $$("#projectGrid .card");
  const gridEmpty = $("#gridEmpty");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      const filter = btn.dataset.filter;
      let visible = 0;

      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        if (match) {
          card.classList.remove("is-hidden");
          // re-trigger the fade/scale transition
          requestAnimationFrame(() => card.classList.remove("is-filtering"));
          visible += 1;
        } else {
          card.classList.add("is-filtering");
          window.setTimeout(() => card.classList.add("is-hidden"), 180);
        }
      });

      gridEmpty.hidden = visible !== 0;
    });
  });

  /* ----------------------------------------------------------
     4. PROJECT MODAL + CAROUSEL
     ---------------------------------------------------------- */
  const projectModal = $("#projectModal");
  const modalContent = $("#modalContent");
  const modalClose = $(".modal__close", projectModal);
  let lastFocused = null;

  function openProject(card) {
    const detail = $(".case-detail", card);
    const title = $(".card__title", card).textContent.trim();
    if (!detail) return;

    modalContent.innerHTML =
      '<h2 class="case__title" id="modalTitle"></h2>' + detail.innerHTML;
    $("#modalTitle", modalContent).textContent = title;

    initCarousel(modalContent);
    projectModal.hidden = false;
    document.body.style.overflow = "hidden";
    lastFocused = document.activeElement;
    modalClose.focus();
  }

  function closeProject() {
    projectModal.hidden = true;
    modalContent.innerHTML = "";
    if (!videoModalOpen) document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  // Card activation: click + keyboard
  cards.forEach((card) => {
    card.addEventListener("click", () => openProject(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProject(card);
      }
    });
  });

  // Close on backdrop / close button
  $$("[data-close]", projectModal).forEach((el) =>
    el.addEventListener("click", closeProject)
  );

  /* ---- Carousel ---- */
  function initCarousel(root) {
    const carousel = $("[data-carousel]", root);
    if (!carousel) return;

    const track = $(".carousel__track", carousel);
    const slides = $$(".slide", carousel);
    const prev = $(".car-btn--prev", carousel);
    const next = $(".car-btn--next", carousel);
    const dotsWrap = $(".car-dots", carousel);
    let index = 0;

    if (!slides.length) return;

    dotsWrap.innerHTML = slides
      .map((_, i) => `<button type="button" aria-label="Go to photo ${i + 1}"></button>`)
      .join("");
    const dots = $$("button", dotsWrap);

    function render() {
      // Track width = n slides; one slide = 100/n % of the track.
      track.style.transform = `translateX(-${(index * 100) / slides.length}%)`;
      dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
    }
    function go(i) {
      index = (i + slides.length) % slides.length;
      render();
    }

    prev.addEventListener("click", (e) => {
      e.stopPropagation();
      go(index - 1);
    });
    next.addEventListener("click", (e) => {
      e.stopPropagation();
      go(index + 1);
    });
    dots.forEach((dot, i) =>
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        go(i);
      })
    );

    // Touch swipe
    let startX = null;
    track.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX;
      },
      { passive: true }
    );
    track.addEventListener(
      "touchend",
      (e) => {
        if (startX === null) return;
        const delta = e.changedTouches[0].clientX - startX;
        if (Math.abs(delta) > 48) go(delta < 0 ? index + 1 : index - 1);
        startX = null;
      },
      { passive: true }
    );

    render();
  }

  /* ----------------------------------------------------------
     5. VIDEO LIGHTBOX (reel cards + case videos)
     ---------------------------------------------------------- */
  const videoModal = $("#videoModal");
  const videoPlayer = $("#videoPlayer");
  let videoModalOpen = false;

  function openVideo(src) {
    if (!src) return;
    videoPlayer.src = src;
    videoModal.hidden = false;
    videoModalOpen = true;
    document.body.style.overflow = "hidden";
    videoPlayer.play().catch(() => {
      /* autoplay may be blocked; user can press play */
    });
  }

  function closeVideo() {
    videoPlayer.pause();
    videoPlayer.removeAttribute("src");
    videoPlayer.load();
    videoModal.hidden = true;
    videoModalOpen = false;
    if (projectModal.hidden) document.body.style.overflow = "";
  }

  // Event delegation: covers static reel cards AND video blocks cloned
  // into the project modal at runtime.
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-video]");
    if (!trigger) return;
    e.stopPropagation();
    openVideo(trigger.dataset.video);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const trigger = e.target.closest("[data-video]");
    if (!trigger) return;
    e.preventDefault();
    openVideo(trigger.dataset.video);
  });

  $$("[data-video-close]", videoModal).forEach((el) =>
    el.addEventListener("click", closeVideo)
  );

  // Reel horizontal arrows
  const reelTrack = $("#reelTrack");
  $("#reelPrev").addEventListener("click", () =>
    reelTrack.scrollBy({ left: -380, behavior: "smooth" })
  );
  $("#reelNext").addEventListener("click", () =>
    reelTrack.scrollBy({ left: 380, behavior: "smooth" })
  );

  /* ----------------------------------------------------------
     Global keyboard: Esc closes topmost modal; simple focus trap
     ---------------------------------------------------------- */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!videoModal.hidden) closeVideo();
    else if (!projectModal.hidden) closeProject();
  });

  [projectModal, videoModal].forEach((modal) => {
    modal.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const focusables = $$(
        'button, [href], video[controls], [tabindex]:not([tabindex="-1"])',
        modal
      ).filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  });

  /* ----------------------------------------------------------
     6. EMAIL COPY + TOAST
     ---------------------------------------------------------- */
  const copyBtn = $("#copyEmail");
  const toast = $("#toast");
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback for non-secure contexts (e.g. file:// or old browsers)
    return new Promise((resolve, reject) => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        const ok = document.execCommand("copy");
        if (ok) resolve();
        else reject(new Error("execCommand copy failed"));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try {
      await copyText(email);
      showToast("Email copied");
    } catch (err) {
      showToast("Copy failed — please copy manually");
    }
  });

  /* ----------------------------------------------------------
     7. FOOTER YEAR
     ---------------------------------------------------------- */
  $("#year").textContent = new Date().getFullYear();
})();
