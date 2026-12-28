/* ==========================================================================
   VELORA — about.js
   Fills the chef's name and title on the About page from js/config.js,
   so you only ever change them in one place.
   ========================================================================== */

(function () {
  const heading = document.getElementById("chefHeading");
  if (!heading) return;

  heading.textContent = `${VELORA_CONFIG.chef.title}, ${VELORA_CONFIG.chef.name}`;
})();
