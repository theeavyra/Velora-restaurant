/* ==========================================================================
   VELORA — cart.js
   The shopping cart: add / remove / change quantity, bill calculation,
   promo codes, the cart drawer, and sending the order to WhatsApp.

   HOW THE CART IS SAVED
   Only small facts are saved in localStorage (dish id, quantity, chosen
   add-on ids). Names and prices are always read from menu-data.js, so if
   you change a price there, the cart updates by itself.

   Saved item example:  { dishId: "wagyu-steak", quantity: 2, extraIds: ["extra-cheese"] }
   ========================================================================== */

const VeloraCart = (function () {

  const CART_KEY = "velora_cart_v1";
  const PROMO_KEY = "velora_promo_v1";
  const CUSTOMER_KEY = "velora_customer_v1";
  const MAX_QUANTITY = 99;

  const formatPrice = VeloraUtils.formatPrice;
  const escapeHtml = VeloraUtils.escapeHtml;
  const icons = VeloraUtils.icons;

  /* ---------- 1. SAVING AND LOADING ---------- */

  /* localStorage can be blocked (private mode), so we always use try/catch */
  function readStorage(key, fallbackValue) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallbackValue;
    } catch (error) {
      return fallbackValue;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* storage not available: the cart still works until the page closes */
    }
  }

  /* Loads the cart and throws away anything that no longer exists in the menu */
  function loadCart() {
    const saved = readStorage(CART_KEY, []);
    if (!Array.isArray(saved)) return [];

    return saved
      .map((item) => {
        const dish = getDishById(item.dishId);
        if (!dish) return null;

        const validExtraIds = dish.extras.map((extra) => extra.id);
        const extraIds = (item.extraIds || []).filter((id) => validExtraIds.includes(id));
        const quantity = Math.min(Math.max(parseInt(item.quantity, 10) || 1, 1), MAX_QUANTITY);

        return { dishId: dish.id, quantity, extraIds };
      })
      .filter(Boolean);
  }

  let cartItems = loadCart();
  let appliedPromoCode = readStorage(PROMO_KEY, null);

  function saveCart() {
    writeStorage(CART_KEY, cartItems);
    writeStorage(PROMO_KEY, appliedPromoCode);
    render();
  }

  /* ---------- 2. CHANGING THE CART ---------- */

  /* Two cart lines are "the same" if the dish AND the chosen add-ons match */
  function findLineIndex(dishId, extraIds) {
    const wanted = [...extraIds].sort().join(",");
    return cartItems.findIndex((item) =>
      item.dishId === dishId && [...item.extraIds].sort().join(",") === wanted
    );
  }

  function addItem(dishId, extraIds = [], quantity = 1) {
    const dish = getDishById(dishId);
    if (!dish) return;

    const index = findLineIndex(dishId, extraIds);
    if (index >= 0) {
      cartItems[index].quantity = Math.min(cartItems[index].quantity + quantity, MAX_QUANTITY);
    } else {
      cartItems.push({ dishId, quantity, extraIds: [...extraIds] });
    }
    saveCart();
    bumpCartButton();
  }

  function changeQuantity(lineIndex, change) {
    const item = cartItems[lineIndex];
    if (!item) return;

    item.quantity += change;
    if (item.quantity < 1) {
      removeItem(lineIndex);
      return;
    }
    item.quantity = Math.min(item.quantity, MAX_QUANTITY);
    saveCart();
  }

  function removeItem(lineIndex) {
    cartItems.splice(lineIndex, 1);
    saveCart();
  }

  function clearCart() {
    cartItems = [];
    appliedPromoCode = null;
    saveCart();
    setPromoMessage("");
  }

  /* ---------- 3. BILL CALCULATION ----------
     Everything the customer sees (and everything sent to WhatsApp) comes
     from this one function, so the numbers can never disagree. */

  function getDetailedLines() {
    return cartItems.map((item, index) => {
      const dish = getDishById(item.dishId);
      const extras = dish.extras.filter((extra) => item.extraIds.includes(extra.id));
      const extrasPerUnit = extras.reduce((sum, extra) => sum + extra.price, 0);
      const unitPrice = dish.price + extrasPerUnit;

      return {
        index,
        dish,
        name: dish.name,
        quantity: item.quantity,
        extras,
        basePrice: dish.price,
        extrasPerUnit,
        unitPrice,
        lineTotal: unitPrice * item.quantity
      };
    });
  }

  /* Works out the discount for the saved promo code (if there is one) */
  function evaluatePromo(subtotal) {
    const promo = VELORA_CONFIG.promoCodes.find((p) => p.code === appliedPromoCode);
    if (!promo) return { status: "none", amount: 0 };

    if (subtotal < promo.minSubtotal) {
      return { status: "below-minimum", promo, amount: 0, shortBy: promo.minSubtotal - subtotal };
    }

    const amount = promo.type === "percent"
      ? Math.round((subtotal * promo.value) / 100)
      : Math.min(promo.value, subtotal);

    return { status: "applied", promo, amount };
  }

  function calculateBill() {
    const lines = getDetailedLines();

    const itemsTotal = lines.reduce((sum, line) => sum + line.basePrice * line.quantity, 0);
    const addOnsTotal = lines.reduce((sum, line) => sum + line.extrasPerUnit * line.quantity, 0);
    const subtotal = itemsTotal + addOnsTotal;

    const promoResult = evaluatePromo(subtotal);
    const discountAmount = promoResult.amount;
    const amountAfterDiscount = subtotal - discountAmount;

    // Only charges with enabled: true in config.js are added
    const charges = VELORA_CONFIG.charges
      .filter((charge) => charge.enabled)
      .map((charge) => ({
        label: charge.label,
        ratePercent: charge.ratePercent,
        amount: Math.round((amountAfterDiscount * charge.ratePercent) / 100)
      }));

    const chargesTotal = charges.reduce((sum, charge) => sum + charge.amount, 0);

    return {
      lines,
      itemsTotal,
      addOnsTotal,
      subtotal,
      discount: promoResult.status === "applied"
        ? { code: promoResult.promo.code, amount: discountAmount }
        : null,
      promoStatus: promoResult,
      charges,
      grandTotal: amountAfterDiscount + chargesTotal
    };
  }

  function getTotalQuantity() {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  /* ---------- 4. PROMO CODES ---------- */

  function applyPromoCode(rawCode) {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      setPromoMessage("Please enter a promo code.", "error");
      return;
    }

    const promo = VELORA_CONFIG.promoCodes.find((p) => p.code === code);
    if (!promo) {
      setPromoMessage("This code is not valid.", "error");
      return;
    }

    const { subtotal } = calculateBill();
    if (subtotal < promo.minSubtotal) {
      setPromoMessage(`Add ${formatPrice(promo.minSubtotal - subtotal)} more to use ${promo.code}.`, "error");
      return;
    }

    appliedPromoCode = promo.code;
    saveCart();
    setPromoMessage(`${promo.code} applied. ${promo.description}`, "success");
  }

  function setPromoMessage(text, type) {
    const element = document.getElementById("promoMessage");
    element.textContent = text;
    element.className = "cart-promo__message" + (type ? ` is-${type}` : "");
  }

  /* ---------- 5. DRAWING THE CART ON SCREEN ---------- */

  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("cartOverlay");
  const itemsList = document.getElementById("cartItems");
  const billBox = document.getElementById("cartBill");

  function render() {
    const totalQuantity = getTotalQuantity();
    const isEmpty = totalQuantity === 0;

    // Number badge on the navbar cart icon
    const countBadge = document.getElementById("cartCount");
    countBadge.textContent = totalQuantity > 99 ? "99+" : totalQuantity;
    countBadge.classList.toggle("is-hidden", isEmpty);

    // Show either the "empty" message or the real cart
    document.getElementById("cartEmpty").hidden = !isEmpty;
    document.getElementById("cartContent").hidden = isEmpty;
    document.getElementById("cartFooter").hidden = isEmpty;

    if (isEmpty) return;

    const bill = calculateBill();
    renderItems(bill.lines);
    renderBill(bill);
    document.getElementById("cartFooterTotal").textContent = formatPrice(bill.grandTotal);

    // If a saved promo code no longer qualifies, tell the customer why
    if (bill.promoStatus.status === "below-minimum") {
      setPromoMessage(
        `${bill.promoStatus.promo.code} needs ${formatPrice(bill.promoStatus.shortBy)} more to apply.`,
        "error"
      );
    } else if (bill.promoStatus.status === "applied") {
      setPromoMessage(`${bill.promoStatus.promo.code} applied.`, "success");
    }
  }

  function renderItems(lines) {
    itemsList.innerHTML = lines.map((line) => {
      const extrasHtml = line.extras.length === 0 ? "" : `
        <ul class="cart-item__extras">
          ${line.extras.map((extra) => `
            <li><span>+ ${escapeHtml(extra.name)}</span><span>${formatPrice(extra.price)}</span></li>
          `).join("")}
        </ul>`;

      const safeName = escapeHtml(line.name);

      // No <img> at all while a dish has no photo (avoids a missing-file request)
      const imagePath = getDishImagePath(line.dish);
      const thumbImage = imagePath
        ? `<img src="${imagePath}" alt="" loading="lazy" data-hide-on-error
                style="object-position: ${line.dish.imagePosition || "center"}">`
        : "";

      return `
        <li class="cart-item" data-line-index="${line.index}">
          <div class="cart-item__thumb">
            <div class="photo-placeholder photo-placeholder--mini" aria-hidden="true"></div>
            ${thumbImage}
          </div>

          <div class="cart-item__info">
            <h4 class="cart-item__name">${safeName}</h4>
            ${extrasHtml}
            <p class="cart-item__unit">${formatPrice(line.unitPrice)} each</p>

            <div class="cart-item__controls">
              <div class="qty" role="group" aria-label="Quantity of ${safeName}">
                <button type="button" data-action="decrease" aria-label="Decrease quantity of ${safeName}">${icons.minus}</button>
                <span aria-live="polite">${line.quantity}</span>
                <button type="button" data-action="increase" aria-label="Increase quantity of ${safeName}">${icons.plus}</button>
              </div>
              <button class="link-btn link-btn--danger" type="button" data-action="remove"
                      aria-label="Remove ${safeName} from order">Remove</button>
            </div>
          </div>

          <div class="cart-item__total">${formatPrice(line.lineTotal)}</div>
        </li>`;
    }).join("");
  }

  function renderBill(bill) {
    const rows = [];

    rows.push(`<div class="bill__row"><dt>Items</dt><dd>${formatPrice(bill.itemsTotal)}</dd></div>`);

    if (bill.addOnsTotal > 0) {
      rows.push(`<div class="bill__row"><dt>Add-on charges</dt><dd>${formatPrice(bill.addOnsTotal)}</dd></div>`);
    }

    rows.push(`<div class="bill__row bill__row--strong"><dt>Subtotal</dt><dd>${formatPrice(bill.subtotal)}</dd></div>`);

    if (bill.discount) {
      rows.push(`<div class="bill__row bill__row--discount"><dt>Discount (${bill.discount.code})</dt><dd>-${formatPrice(bill.discount.amount)}</dd></div>`);
    }

    bill.charges.forEach((charge) => {
      rows.push(`<div class="bill__row"><dt>${charge.label} (${charge.ratePercent}%)</dt><dd>${formatPrice(charge.amount)}</dd></div>`);
    });

    rows.push(`<div class="bill__row bill__row--total"><dt>Final payable total</dt><dd>${formatPrice(bill.grandTotal)}</dd></div>`);

    billBox.innerHTML = `<dl class="bill">${rows.join("")}</dl>`;
  }

  /* Small "pop" animation on the navbar cart icon when something is added */
  function bumpCartButton() {
    const button = document.getElementById("cartOpenBtn");
    button.classList.remove("is-bumping");
    void button.offsetWidth; // forces the browser to restart the animation
    button.classList.add("is-bumping");
  }

  /* ---------- 6. OPENING AND CLOSING THE DRAWER ---------- */

  let lastFocusedElement = null;

  function openDrawer() {
    lastFocusedElement = document.activeElement;
    drawer.classList.add("is-open");
    overlay.classList.add("is-visible");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    document.getElementById("cartCloseBtn").focus();
  }

  function closeDrawer() {
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-visible");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  /* ---------- 7. CUSTOMER DETAILS + WHATSAPP ORDER ---------- */

  const form = document.getElementById("cartDetailsForm");

  /* Remember name and phone so the customer does not retype them */
  function restoreCustomerDetails() {
    const saved = readStorage(CUSTOMER_KEY, {});
    if (saved.name) form.elements.name.value = saved.name;
    if (saved.phone) form.elements.phone.value = saved.phone;
  }

  function saveCustomerDetails() {
    writeStorage(CUSTOMER_KEY, {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim()
    });
  }

  function showFieldError(fieldId, message) {
    const errorElement = document.getElementById(`${fieldId}Error`);
    const input = document.getElementById(fieldId);
    errorElement.textContent = message;
    input.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  /* Returns true when name and phone look fine */
  function validateCustomerDetails() {
    const name = form.elements.name.value.trim();
    const phoneDigits = form.elements.phone.value.replace(/\D/g, "");
    let isValid = true;
    let firstInvalidInput = null;

    if (name.length < 2) {
      showFieldError("customerName", "Please enter your name.");
      firstInvalidInput = form.elements.name;
      isValid = false;
    } else {
      showFieldError("customerName", "");
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      showFieldError("customerPhone", "Please enter a valid phone number (10 to 15 digits).");
      firstInvalidInput = firstInvalidInput || form.elements.phone;
      isValid = false;
    } else {
      showFieldError("customerPhone", "");
    }

    if (firstInvalidInput) firstInvalidInput.focus();
    return isValid;
  }

  function sendWhatsAppOrder() {
    if (cartItems.length === 0) return;
    if (!validateCustomerDetails()) return;

    saveCustomerDetails();

    const bill = calculateBill();
    const customer = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      orderType: form.elements.orderType.value,
      instructions: form.elements.instructions.value.trim()
    };

    const message = VeloraWhatsApp.buildOrderMessage(bill, customer);
    VeloraUtils.openWhatsApp(message);
    VeloraUtils.showToast("WhatsApp is open. Please press Send to place your order request.", 6000);
  }

  /* ---------- 8. CONNECTING BUTTONS TO FUNCTIONS ---------- */

  document.getElementById("cartOpenBtn").addEventListener("click", openDrawer);
  document.getElementById("cartCloseBtn").addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);

  // Plus / minus / remove buttons inside the list (one listener for all rows)
  itemsList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const lineIndex = Number(button.closest(".cart-item").dataset.lineIndex);
    const action = button.dataset.action;

    if (action === "increase") changeQuantity(lineIndex, 1);
    if (action === "decrease") changeQuantity(lineIndex, -1);
    if (action === "remove") removeItem(lineIndex);
  });

  document.getElementById("promoApplyBtn").addEventListener("click", () => {
    applyPromoCode(document.getElementById("promoInput").value);
  });
  document.getElementById("promoInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyPromoCode(event.target.value);
    }
  });

  document.getElementById("clearCartBtn").addEventListener("click", () => {
    if (window.confirm("Remove every item from your order?")) {
      clearCart();
    }
  });

  document.getElementById("orderWhatsappBtn").addEventListener("click", sendWhatsAppOrder);
  form.addEventListener("submit", (event) => event.preventDefault());

  // Remove the red error as soon as the customer starts typing again
  form.elements.name.addEventListener("input", () => showFieldError("customerName", ""));
  form.elements.phone.addEventListener("input", () => showFieldError("customerPhone", ""));

  // Keyboard: Escape closes the drawer, Tab stays inside it
  document.addEventListener("keydown", (event) => {
    if (!drawer.classList.contains("is-open")) return;
    if (event.key === "Escape") closeDrawer();
    if (event.key === "Tab") VeloraUtils.trapFocus(drawer, event);
  });

  // If the cart changes in another browser tab, update this tab too
  window.addEventListener("storage", (event) => {
    if (event.key === CART_KEY || event.key === PROMO_KEY) {
      cartItems = loadCart();
      appliedPromoCode = readStorage(PROMO_KEY, null);
      render();
    }
  });

  restoreCustomerDetails();
  render();

  /* ---------- 9. WHAT OTHER SCRIPTS CAN USE ---------- */
  return {
    addItem,
    openDrawer,
    closeDrawer,
    calculateBill,
    getTotalQuantity,
    clearCart
  };
})();
