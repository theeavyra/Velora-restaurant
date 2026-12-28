/* ==========================================================================
   VELORA — home.js
   Things that only exist on the home page:
     1. Signature dishes preview
     2. Chef's special text and price
     3. Testimonials
     4. Offer cards (copy promo code)
     5. "Watch Experience" reel
   ========================================================================== */

(function () {

  const icons = VeloraUtils.icons;
  const escapeHtml = VeloraUtils.escapeHtml;

  /* ---------- 1. SIGNATURE DISHES ---------- */
  const signatureGrid = document.getElementById("signatureGrid");

  const signatureDishes = VELORA_DISHES.filter((dish) => dish.signature).slice(0, 4);
  signatureGrid.innerHTML = signatureDishes.map(renderDishCard).join("");

  // Stagger the card animation (see animations.css)
  signatureGrid.querySelectorAll(".dish-card").forEach((card, index) => {
    card.style.setProperty("--card-index", index);
  });

  /* ---------- 2. CHEF'S SPECIAL ---------- */
  const chefDish = getDishById("chefs-tasting-journey");

  if (chefDish) {
    document.getElementById("chefName").textContent = chefDish.name;
    document.getElementById("chefDescription").textContent = chefDish.description;
    document.getElementById("chefPrice").textContent = VeloraUtils.formatPrice(chefDish.price) + " per guest";
  }

  /* ---------- 3. TESTIMONIALS ---------- */
  const testimonialGrid = document.getElementById("testimonialGrid");

  testimonialGrid.innerHTML = VELORA_CONFIG.testimonials.map((item, index) => `
    <figure class="testimonial reveal" data-delay="${index * 120}">
      <div class="testimonial__stars" aria-label="Five stars">
        ${icons.star.repeat(5)}
      </div>
      <blockquote class="testimonial__quote" style="margin: 0;">
        &ldquo;${escapeHtml(item.quote)}&rdquo;
      </blockquote>
      <figcaption class="testimonial__author">
        ${escapeHtml(item.author)}
        <span>${escapeHtml(item.detail)}</span>
        ${item.isSample ? '<p class="sample-label">Sample review</p>' : ""}
      </figcaption>
    </figure>
  `).join("");

  /* ---------- 4. OFFERS ---------- */
  const offerGrid = document.getElementById("offerGrid");

  offerGrid.innerHTML = VELORA_CONFIG.promoCodes.map((promo, index) => `
    <article class="offer reveal" data-delay="${index * 120}">
      <h3 class="offer__title">${escapeHtml(promo.title)}</h3>
      <p>${escapeHtml(promo.description)}</p>
      <button class="offer__code" type="button" data-copy-code="${promo.code}"
              aria-label="Copy promo code ${promo.code}">
        <span>${promo.code}</span>${icons.copy}
      </button>
      <span class="offer__hint">Tap to copy</span>
    </article>
  `).join("");

  offerGrid.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy-code]");
    if (!button) return;

    const code = button.dataset.copyCode;
    try {
      await navigator.clipboard.writeText(code);
      VeloraUtils.showToast(`Code ${code} copied. Paste it in your cart.`);
    } catch (error) {
      // Clipboard is blocked on some browsers/pages, so just show the code
      VeloraUtils.showToast(`Your code is ${code}. Type it in your cart.`);
    }
  });

  /* ---------- 5. "WATCH EXPERIENCE" REEL ----------
     If VELORA_CONFIG.experienceVideo has a file path, that video plays.
     Otherwise a slow photo reel plays (no video file needed). */
  const reelSlides = [
    { src: "assets/images/ambience/crystal-table-setting.jpg", title: "An evening begins",     label: "The table" },
    { src: "assets/images/ambience/palm-court-lounge.jpg",     title: "The Palm Court",        label: "Main dining room" },
    { src: "assets/images/kitchen/chef-plating-copper-lamps.jpg", title: "Composed by hand",   label: "The kitchen" },
    { src: "assets/images/dishes/chefs-tasting-journey.jpg",   title: "Five courses",          label: "Chef's tasting journey" },
    { src: "assets/images/ambience/burgundy-mirror-room.jpg",  title: "The Mirror Room",       label: "Intimate dining" },
    { src: "assets/images/dishes/lobster-thermidor.jpg",       title: "Lobster Thermidor",     label: "Signature dish" },
    { src: "assets/images/ambience/skyline-private-dining.jpg", title: "The Skyline Table",    label: "Private dining" }
  ];

  let reelElement = null;
  let reelTimerId = null;
  let reelIndex = 0;
  let reelPreviousFocus = null;

  function buildReel() {
    reelElement = document.createElement("div");
    reelElement.className = "reel";
    reelElement.setAttribute("role", "dialog");
    reelElement.setAttribute("aria-modal", "true");
    reelElement.setAttribute("aria-label", "The VELORA experience");

    const hasVideo = Boolean(VELORA_CONFIG.experienceVideo);

    const mediaHtml = hasVideo
      ? `<video src="${VELORA_CONFIG.experienceVideo}" controls playsinline autoplay></video>`
      : reelSlides.map((slide) => `
          <div class="reel__slide"><img src="${slide.src}" alt=""></div>
        `).join("");

    reelElement.innerHTML = `
      ${mediaHtml}
      <button class="icon-btn reel__close" type="button" aria-label="Close">${icons.close}</button>
      ${hasVideo ? "" : '<div class="reel__caption"><p id="reelLabel"></p><h2 id="reelTitle"></h2></div>'}
    `;

    document.body.appendChild(reelElement);
    reelElement.querySelector(".reel__close").addEventListener("click", closeReel);
  }

  function showReelSlide(index) {
    const slides = reelElement.querySelectorAll(".reel__slide");
    slides.forEach((slide, slideIndex) => slide.classList.toggle("is-active", slideIndex === index));

    document.getElementById("reelLabel").textContent = reelSlides[index].label;
    document.getElementById("reelTitle").textContent = reelSlides[index].title;
  }

  function openReel() {
    if (!reelElement) buildReel();

    reelPreviousFocus = document.activeElement;
    document.body.classList.add("no-scroll");

    // Wait one frame so the CSS fade-in can play
    requestAnimationFrame(() => reelElement.classList.add("is-open"));
    reelElement.querySelector(".reel__close").focus();

    if (!VELORA_CONFIG.experienceVideo) {
      reelIndex = 0;
      showReelSlide(reelIndex);
      reelTimerId = setInterval(() => {
        reelIndex = (reelIndex + 1) % reelSlides.length;
        showReelSlide(reelIndex);
      }, 4200);
    }
  }

  function closeReel() {
    if (!reelElement) return;
    clearInterval(reelTimerId);
    reelElement.classList.remove("is-open");
    document.body.classList.remove("no-scroll");

    const video = reelElement.querySelector("video");
    if (video) video.pause();

    if (reelPreviousFocus) reelPreviousFocus.focus();
  }

  document.getElementById("watchExperienceBtn").addEventListener("click", openReel);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && reelElement && reelElement.classList.contains("is-open")) {
      closeReel();
    }
  });
})();
