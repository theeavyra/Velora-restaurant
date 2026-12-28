/* ==========================================================================
   VELORA — dish-ui.js
   Everything that shows a dish on screen:
     1. renderDishCard()   -> the HTML of one dish card (menu page, home page)
     2. The dish pop-up    -> "View Details / Customize" with add-ons
     3. Click handling     -> "Add to Cart" and "View Details" buttons
   ========================================================================== */

(function () {

  const formatPrice = VeloraUtils.formatPrice;
  const escapeHtml = VeloraUtils.escapeHtml;
  const icons = VeloraUtils.icons;

  /* ---------- 1. THE DISH CARD ---------- */

  /* The photo frame: a "Photo coming soon" box with the real photo on top.
     If the photo file is missing, utils.js hides the <img> and the box shows. */
  function buildPhotoFrame(dish, frameClass) {
    const imagePath = getDishImagePath(dish);   // null while the photo is missing

    const imageHtml = imagePath ? `
        <img src="${imagePath}" alt="${escapeHtml(dish.name)}"
             loading="lazy" decoding="async" data-hide-on-error
             style="object-position: ${dish.imagePosition || "center"}">` : "";

    return `
      <div class="${frameClass}" data-photo-frame>
        <div class="photo-placeholder" aria-hidden="true">
          <span class="photo-placeholder__mark">V</span>
          <span class="photo-placeholder__text">Photo coming soon</span>
        </div>${imageHtml}
      </div>`;
  }

  function buildDietBadge(dish) {
    const isVeg = dish.diet === "veg";
    return `
      <span class="diet-badge diet-badge--${isVeg ? "veg" : "nonveg"}">
        <i aria-hidden="true"></i>${isVeg ? "Veg" : "Non-Veg"}
      </span>`;
  }

  /* Returns the HTML string of one dish card */
  window.renderDishCard = function renderDishCard(dish) {
    const tags = [];
    if (dish.chefPick) tags.push('<span class="tag tag--chef">Chef\'s Pick</span>');
    if (dish.popular) tags.push('<span class="tag tag--popular">Popular</span>');

    return `
      <article class="dish-card" data-dish-id="${dish.id}">
        ${buildPhotoFrame(dish, "dish-card__media")}
        <div class="dish-card__badges">
          ${buildDietBadge(dish)}
        </div>

        <div class="dish-card__body">
          <div class="dish-card__meta">
            <span class="dish-card__category">${getCategoryLabel(dish.category)}</span>
            <span class="dish-card__tags">${tags.join("")}</span>
          </div>
          <h3 class="dish-card__name">${escapeHtml(dish.name)}</h3>
          <p class="dish-card__desc">${escapeHtml(dish.description)}</p>

          <div class="dish-card__footer">
            <span class="dish-card__price">${formatPrice(dish.price)}</span>
            <div class="dish-card__actions">
              <button class="btn btn--sm" type="button" data-action="view-details"
                      data-dish-id="${dish.id}">View Details</button>
              <button class="btn btn--gold btn--sm" type="button" data-action="add-to-cart"
                      data-dish-id="${dish.id}">Add to Cart</button>
            </div>
          </div>
        </div>
      </article>`;
  };

  /* ---------- 2. THE DISH POP-UP (modal) ---------- */

  const modal = document.getElementById("dishModal");
  const panel = document.getElementById("dishModalPanel");

  // What the customer has chosen in the open pop-up
  let currentDish = null;
  let currentQuantity = 1;
  let selectedExtraIds = new Set();
  let lastFocusedElement = null;

  function buildExtrasHtml(dish) {
    if (dish.extras.length === 0) {
      return `<p class="extras__none">This dish is served exactly as our chef intended. No add-ons available.</p>`;
    }

    const options = dish.extras.map((extra) => `
      <label class="extra-option">
        <input type="checkbox" value="${extra.id}">
        <span class="extra-option__box" aria-hidden="true">${icons.check}</span>
        <span class="extra-option__name">${escapeHtml(extra.name)}</span>
        <span class="extra-option__price">+${formatPrice(extra.price)}</span>
      </label>`).join("");

    return `
      <fieldset class="extras">
        <legend>Make it yours <span>(select any)</span></legend>
        ${options}
      </fieldset>`;
  }

  function buildModalHtml(dish) {
    return `
      <button class="icon-btn modal__close" type="button" data-close-modal aria-label="Close">${icons.close}</button>

      ${buildPhotoFrame(dish, "modal__media")}

      <div class="modal__content">
        <div class="modal__scroll">
          <div class="modal__meta">
            <span class="dish-card__category">${getCategoryLabel(dish.category)}</span>
            ${buildDietBadge(dish)}
          </div>
          <h2 class="modal__title" id="dishModalTitle">${escapeHtml(dish.name)}</h2>
          <p class="modal__price">${formatPrice(dish.price)}</p>
          <p class="modal__desc">${escapeHtml(dish.description)}</p>
          ${buildExtrasHtml(dish)}
        </div>

        <div class="modal__footer">
          <div class="qty qty--large" role="group" aria-label="Quantity">
            <button type="button" data-qty="-1" aria-label="Decrease quantity">${icons.minus}</button>
            <span id="modalQuantity" aria-live="polite">1</span>
            <button type="button" data-qty="1" aria-label="Increase quantity">${icons.plus}</button>
          </div>
          <button class="btn btn--gold modal__add" type="button" id="modalAddBtn">
            <span>Add to Cart</span><span id="modalTotal"></span>
          </button>
        </div>
      </div>`;
  }

  /* Recalculates the price shown on the "Add to Cart" button */
  function updateModalTotal() {
    const extrasPerUnit = currentDish.extras
      .filter((extra) => selectedExtraIds.has(extra.id))
      .reduce((sum, extra) => sum + extra.price, 0);

    const total = (currentDish.price + extrasPerUnit) * currentQuantity;
    document.getElementById("modalTotal").textContent = formatPrice(total);
    document.getElementById("modalQuantity").textContent = currentQuantity;
  }

  window.openDishModal = function openDishModal(dishId) {
    const dish = getDishById(dishId);
    if (!dish) return;

    currentDish = dish;
    currentQuantity = 1;
    selectedExtraIds = new Set();
    lastFocusedElement = document.activeElement;

    panel.innerHTML = buildModalHtml(dish);
    updateModalTotal();

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    panel.querySelector(".modal__close").focus();
  };

  function closeDishModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  // Tick / untick an add-on
  panel.addEventListener("change", (event) => {
    if (event.target.matches('.extra-option input[type="checkbox"]')) {
      if (event.target.checked) {
        selectedExtraIds.add(event.target.value);
      } else {
        selectedExtraIds.delete(event.target.value);
      }
      updateModalTotal();
    }
  });

  // Quantity buttons, close buttons and the Add to Cart button
  panel.addEventListener("click", (event) => {
    const quantityButton = event.target.closest("[data-qty]");
    if (quantityButton) {
      currentQuantity = Math.min(Math.max(currentQuantity + Number(quantityButton.dataset.qty), 1), 99);
      updateModalTotal();
      return;
    }

    if (event.target.closest("#modalAddBtn")) {
      VeloraCart.addItem(currentDish.id, [...selectedExtraIds], currentQuantity);
      VeloraUtils.showToast(`Added to your order: ${currentDish.name} × ${currentQuantity}`);
      closeDishModal();
      return;
    }

    if (event.target.closest("[data-close-modal]")) closeDishModal();
  });

  modal.querySelector(".modal__backdrop").addEventListener("click", closeDishModal);

  document.addEventListener("keydown", (event) => {
    if (!modal.classList.contains("is-open")) return;
    if (event.key === "Escape") closeDishModal();
    if (event.key === "Tab") VeloraUtils.trapFocus(panel, event);
  });

  /* ---------- 3. CARD BUTTONS (work on every page) ----------
     One listener on the whole document handles every dish card,
     even cards that are created later by JavaScript. */
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action][data-dish-id]");
    if (!button) return;

    const dishId = button.dataset.dishId;

    if (button.dataset.action === "add-to-cart") {
      const dish = getDishById(dishId);
      VeloraCart.addItem(dishId);
      VeloraUtils.showToast(`Added to your order: ${dish.name}`);
    }

    if (button.dataset.action === "view-details") {
      window.openDishModal(dishId);
    }
  });
})();
