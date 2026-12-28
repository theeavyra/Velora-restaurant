/* ==========================================================================
   VELORA — main.js
   Behaviour shared by every page:
     1. Preloader
     2. Navbar (turns solid on scroll) and mobile menu
     3. Smooth page transitions between pages
     4. Scroll-reveal animations
     5. Gentle parallax on hero images
     6. Back-to-top button
   ========================================================================== */

(function () {

  const body = document.body;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. PRELOADER ----------
     The golden VELORA intro plays only on the first page of a visit.
     After that it is skipped, so moving between pages is never slowed down. */
  const preloader = document.getElementById("preloader");

  function hasSeenIntro() {
    try { return sessionStorage.getItem("velora_intro_seen") === "yes"; }
    catch (error) { return false; }
  }

  function markIntroSeen() {
    try { sessionStorage.setItem("velora_intro_seen", "yes"); }
    catch (error) { /* ignore */ }
  }

  function finishPreloader() {
    body.classList.add("is-ready");        // starts the hero text animation
    if (!preloader) return;
    preloader.classList.add("is-done");    // fades the preloader away
    setTimeout(() => preloader.remove(), 900);
  }

  if (!preloader || hasSeenIntro() || prefersReducedMotion) {
    if (preloader) preloader.remove();
    body.classList.add("is-ready");
  } else {
    markIntroSeen();
    const minimumTime = new Promise((resolve) => setTimeout(resolve, 1400));
    const pageLoaded = new Promise((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", resolve);
    });
    Promise.all([minimumTime, pageLoaded]).then(finishPreloader);
    setTimeout(finishPreloader, 4500);     // safety: never get stuck
  }

  /* ---------- 2. NAVBAR + MOBILE MENU ---------- */
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function updateHeaderState() {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  }

  function openMobileMenu() {
    body.classList.add("menu-open", "no-scroll");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
  }

  function closeMobileMenu() {
    body.classList.remove("menu-open", "no-scroll");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  menuToggle.addEventListener("click", () => {
    if (body.classList.contains("menu-open")) closeMobileMenu();
    else openMobileMenu();
  });

  // Close the menu after choosing a page
  mobileMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMobileMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && body.classList.contains("menu-open")) closeMobileMenu();
  });

  // If the window becomes wide while the menu is open, close it
  window.addEventListener("resize", () => {
    if (window.innerWidth > 992 && body.classList.contains("menu-open")) closeMobileMenu();
  });

  /* ---------- 3. PAGE TRANSITIONS ----------
     When an internal link is clicked, we fade out for a split second and then
     go to the page. The new page fades in with a CSS animation. */
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;

    const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    const opensNewTab = link.target === "_blank" || link.hasAttribute("download");
    const isSameSite = link.protocol === location.protocol && link.host === location.host;
    const isHashOnly = link.pathname === location.pathname && link.hash !== "";
    const isMail = link.protocol === "mailto:" || link.protocol === "tel:";

    if (event.defaultPrevented || isModifiedClick || opensNewTab || !isSameSite || isHashOnly || isMail) return;
    if (link.href === location.href) return;
    if (prefersReducedMotion) return;

    event.preventDefault();
    body.classList.add("is-leaving");
    setTimeout(() => { window.location.href = link.href; }, 260);
  });

  // When the browser's Back button restores a page from memory, undo the fade
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) body.classList.remove("is-leaving");
  });

  /* ---------- 4. SCROLL REVEAL ----------
     Elements with class "reveal" or "img-reveal" fade in once, when they
     scroll into view. Optional: data-delay="150" (milliseconds). */
  let revealObserver = null;

  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);   // animate only once
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  }

  /* Call this after adding new .reveal elements with JavaScript */
  function observeRevealElements(root = document) {
    root.querySelectorAll(".reveal:not(.is-visible), .img-reveal:not(.is-visible)").forEach((element) => {
      if (element.dataset.delay) {
        element.style.transitionDelay = `${element.dataset.delay}ms`;
      }
      if (revealObserver) revealObserver.observe(element);
      else element.classList.add("is-visible");    // very old browsers: just show it
    });
  }

  window.VeloraMotion = { observe: observeRevealElements };

  // Runs after every page script has had the chance to create its elements
  document.addEventListener("DOMContentLoaded", () => observeRevealElements());

  /* ---------- 5. PARALLAX ----------
     Elements with data-parallax="0.12" move slightly slower than the page. */
  const parallaxElements = document.querySelectorAll("[data-parallax]");

  function updateParallax() {
    if (prefersReducedMotion) return;
    const scrollY = window.scrollY;
    if (scrollY > window.innerHeight * 1.3) return;   // far away, no need

    parallaxElements.forEach((element) => {
      const speed = parseFloat(element.dataset.parallax) || 0.1;
      element.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
    });
  }

  /* ---------- 6. BACK TO TOP ---------- */
  const backToTop = document.getElementById("backToTop");

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* ---------- ONE SCROLL LISTENER FOR EVERYTHING ----------
     requestAnimationFrame keeps scrolling smooth: the work runs at most
     once per screen refresh instead of dozens of times. */
  let scrollTicking = false;

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateHeaderState();
      updateParallax();
      backToTop.classList.toggle("is-visible", window.scrollY > 700);
      scrollTicking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  updateHeaderState();
  updateParallax();
})();
