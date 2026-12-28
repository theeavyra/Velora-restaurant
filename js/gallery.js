/* ==========================================================================
   VELORA — gallery.js
   The photo gallery: filter buttons, the image grid and the click-to-expand
   lightbox (with previous / next, keyboard and swipe support).

   HOW TO ADD A PHOTO
   1. Put the file in assets/images/<dishes | ambience | kitchen>/
   2. Add one line to GALLERY_PHOTOS below. "width" and "height" are the
      real pixel size of the file; they stop the page from jumping while the
      photo loads.
   If you also save a phone-sized copy named <name>-800.jpg next to it, add
   small: true and phones will download the lighter file.
   ========================================================================== */

(function () {

  const icons = VeloraUtils.icons;
  const escapeHtml = VeloraUtils.escapeHtml;

  /* The four filter buttons. "group" must match the group of each photo. */
  const FILTERS = [
    { id: "all",      label: "All" },
    { id: "food",     label: "Food" },
    { id: "interior", label: "Interiors" },
    { id: "kitchen",  label: "Chefs & Kitchen" }
  ];

  const GALLERY_PHOTOS = [
    /* ---------- Food ---------- */
    { group: "food", src: "assets/images/dishes/a5-wagyu-striploin.jpg",            width: 900, height: 491, title: "A5 Wagyu Striploin" },
    { group: "food", src: "assets/images/dishes/butter-poached-lobster-tail.jpg",   width: 900, height: 600, title: "Butter-Poached Lobster Tail" },
    { group: "food", src: "assets/images/dishes/chocolate-lava-cake.jpg",           width: 900, height: 599, title: "Chocolate Lava Cake" },
    { group: "food", src: "assets/images/dishes/chanterelle-truffle-risotto.jpg",   width: 662, height: 662, title: "Chanterelle Risotto, Tableside Truffle" },
    { group: "food", src: "assets/images/dishes/seared-scallops-pea-veloute.jpg",   width: 900, height: 900, title: "Seared Scallops, Pea Velouté" },
    { group: "food", src: "assets/images/dishes/roasted-duck-breast.jpg",           width: 600, height: 900, title: "Roasted Duck Breast" },
    { group: "food", src: "assets/images/dishes/lobster-thermidor.jpg",             width: 800, height: 800, title: "Lobster Thermidor" },
    { group: "food", src: "assets/images/dishes/wagyu-steak.jpg",                   width: 900, height: 550, title: "Wagyu Steak" },
    { group: "food", src: "assets/images/dishes/gold-leaf-chocolate-fondant.jpg",   width: 900, height: 900, title: "Gold Leaf Chocolate Fondant" },
    { group: "food", src: "assets/images/dishes/chefs-tasting-journey.jpg",         width: 900, height: 600, title: "Chef's Tasting Journey" },
    { group: "food", src: "assets/images/dishes/truffle-mushroom-risotto.jpg",      width: 900, height: 900, title: "Truffle Mushroom Risotto" },
    { group: "food", src: "assets/images/dishes/pan-seared-sea-bass.jpg",           width: 900, height: 600, title: "Pan-Seared Sea Bass" },
    { group: "food", src: "assets/images/dishes/lobster-lemon-cream.jpg",           width: 900, height: 900, title: "Baked Lobster, Lemon Cream" },
    { group: "food", src: "assets/images/dishes/chefs-terrine-brioche.jpg",         width: 700, height: 700, title: "Chef's Terrine, Toasted Brioche" },
    { group: "food", src: "assets/images/dishes/seared-tenderloin-horseradish.jpg", width: 900, height: 900, title: "Seared Tenderloin, Horseradish Cream" },
    { group: "food", src: "assets/images/dishes/chocolate-fondant-cherry-vanilla.jpg", width: 900, height: 600, title: "Chocolate Fondant, Cherry and Vanilla" },
    { group: "food", src: "assets/images/dishes/braised-beef-red-wine-jus.jpg",     width: 550, height: 550, title: "Slow-Braised Beef, Red Wine Jus" },

    /* ---------- Interiors ---------- */
    { group: "interior", src: "assets/images/ambience/restaurant-exterior-night.jpg",       small: true, width: 1290, height: 860,  title: "VELORA by night" },
    { group: "interior", src: "assets/images/ambience/grand-dining-hall.jpg",               small: true, width: 1098, height: 768,  title: "The Grand Dining Hall" },
    { group: "interior", src: "assets/images/ambience/golden-dining-room.jpg",              small: true, width: 1564, height: 860,  title: "The Golden Room" },
    { group: "interior", src: "assets/images/ambience/palm-court-lounge.jpg",               small: true, width: 1024, height: 771,  title: "The Palm Court" },
    { group: "interior", src: "assets/images/ambience/amber-champagne-room.jpg",            width: 640,  height: 640,  title: "The Champagne Room" },
    { group: "interior", src: "assets/images/ambience/burgundy-mirror-room.jpg",            small: true, width: 1529, height: 860,  title: "The Mirror Room" },
    { group: "interior", src: "assets/images/ambience/skyline-private-dining.jpg",          small: true, width: 1024, height: 1024, title: "The Skyline Table" },
    { group: "interior", src: "assets/images/ambience/amber-chandelier-dining-room.jpg",    small: true, width: 1024, height: 1024, title: "The Amber Room" },
    { group: "interior", src: "assets/images/ambience/candlelit-table-roses.jpg",           width: 640,  height: 640,  title: "A candlelit table" },
    { group: "interior", src: "assets/images/ambience/art-deco-dining-room.jpg",            small: true, width: 1200, height: 801,  title: "The Deco Room" },
    { group: "interior", src: "assets/images/ambience/crystal-chandelier-round-tables.jpg", width: 675,  height: 700,  title: "The Crystal Room" },
    { group: "interior", src: "assets/images/ambience/crystal-table-setting.jpg",           small: true, width: 1518, height: 860,  title: "Crystal and candlelight" },
    { group: "interior", src: "assets/images/ambience/dark-wood-dining-room.jpg",           small: true, width: 1024, height: 576,  title: "The Library Room" },

    /* ---------- Chefs and kitchen ---------- */
    { group: "kitchen", src: "assets/images/kitchen/chef-skyline-kitchen.jpg",       small: true, width: 1408, height: 768, title: "The open kitchen" },
    { group: "kitchen", src: "assets/images/kitchen/chef-plating-copper-lamps.jpg",  small: true, width: 1529, height: 860, title: "Plating under copper lamps" },
    { group: "kitchen", src: "assets/images/kitchen/chef-brigade-open-kitchen.jpg",  small: true, width: 1290, height: 860, title: "The brigade at work" },
    { group: "kitchen", src: "assets/images/kitchen/executive-chef-plating.jpg",     small: true, width: 1292, height: 860, title: "The final touch" },
    { group: "kitchen", src: "assets/images/kitchen/chef-plating-vegetables.jpg",    small: true, width: 1290, height: 860, title: "Composing a plate" },
    { group: "kitchen", src: "assets/images/kitchen/chef-tweezers-tomatoes.jpg",     small: true, width: 1290, height: 860, title: "Precision with tweezers" },
    { group: "kitchen", src: "assets/images/kitchen/chef-hands-citrus-plating.jpg",  small: true, width: 1290, height: 860, title: "Finishing with citrus" },
    { group: "kitchen", src: "assets/images/kitchen/chef-fish-microgreens.jpg",      small: true, width: 1142, height: 860, title: "Fish and micro herbs" }
  ];

  /* ---------- Page elements ---------- */
  const filterBar = document.getElementById("galleryFilters");
  const grid = document.getElementById("galleryGrid");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeButton = document.getElementById("lightboxClose");
  const previousButton = document.getElementById("lightboxPrev");
  const nextButton = document.getElementById("lightboxNext");

  // The lightbox buttons are empty in the HTML, so we add their icons here
  closeButton.innerHTML = icons.close;
  previousButton.innerHTML = icons.chevronLeft;
  nextButton.innerHTML = icons.chevronRight;

  let activeGroup = "all";
  let visiblePhotos = [];     // the photos matching the current filter
  let currentIndex = 0;       // which of them is open in the lightbox
  let lastFocusedElement = null;

  /* The smaller phone-sized file, if one exists */
  function getThumbnailPath(photo) {
    return photo.small ? photo.src.replace(".jpg", "-800.jpg") : photo.src;
  }

  function getGroupLabel(groupId) {
    return FILTERS.find((filter) => filter.id === groupId).label;
  }

  /* ---------- Filter buttons ---------- */
  filterBar.innerHTML = FILTERS.map((filter) => `
    <button class="chip" type="button" data-group="${filter.id}"
            aria-pressed="${filter.id === activeGroup}">${filter.label}</button>
  `).join("");

  filterBar.addEventListener("click", (event) => {
    const button = event.target.closest("[data-group]");
    if (!button) return;

    activeGroup = button.dataset.group;
    filterBar.querySelectorAll(".chip").forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip === button));
    });
    renderGrid();
  });

  /* ---------- The photo grid ---------- */
  function renderGrid() {
    visiblePhotos = GALLERY_PHOTOS.filter((photo) => activeGroup === "all" || photo.group === activeGroup);

    grid.innerHTML = visiblePhotos.map((photo, index) => `
      <button class="gallery-item" type="button" data-index="${index}"
              style="--card-index: ${Math.min(index, 10)}"
              aria-label="Open photo: ${escapeHtml(photo.title)}">
        <img src="${getThumbnailPath(photo)}" alt="${escapeHtml(photo.title)}"
             width="${photo.width}" height="${photo.height}"
             loading="lazy" decoding="async">
        <span class="gallery-item__caption">${escapeHtml(photo.title)}</span>
      </button>
    `).join("");
  }

  grid.addEventListener("click", (event) => {
    const item = event.target.closest(".gallery-item");
    if (item) openLightbox(Number(item.dataset.index));
  });

  /* ---------- Lightbox ---------- */
  function showPhoto(index) {
    // The % trick makes the list loop: after the last photo comes the first
    currentIndex = (index + visiblePhotos.length) % visiblePhotos.length;
    const photo = visiblePhotos[currentIndex];

    // Quick fade between photos
    lightboxImage.classList.add("is-changing");
    setTimeout(() => {
      lightboxImage.src = photo.src;
      lightboxImage.alt = photo.title;
      lightboxCaption.innerHTML = `${escapeHtml(photo.title)}<small>${getGroupLabel(photo.group)}</small>`;
    }, 120);
    lightboxImage.onload = () => lightboxImage.classList.remove("is-changing");
  }

  function openLightbox(index) {
    lastFocusedElement = document.activeElement;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    showPhoto(index);
    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  closeButton.addEventListener("click", closeLightbox);
  previousButton.addEventListener("click", () => showPhoto(currentIndex - 1));
  nextButton.addEventListener("click", () => showPhoto(currentIndex + 1));

  // Clicking the dark area around the photo closes it
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showPhoto(currentIndex - 1);
    if (event.key === "ArrowRight") showPhoto(currentIndex + 1);
    if (event.key === "Tab") VeloraUtils.trapFocus(lightbox, event);
  });

  // Swipe left / right on touch screens
  let touchStartX = 0;

  lightbox.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 50) return;            // too small, it was a tap
    showPhoto(distance > 0 ? currentIndex - 1 : currentIndex + 1);
  }, { passive: true });

  renderGrid();
})();
