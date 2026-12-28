/* ==========================================================================
   VELORA — layout.js
   The navbar, mobile menu, footer, cart drawer, dish pop-up, toast area
   and back-to-top button are the same on every page. Instead of copying
   that HTML into six files, we build it here ONCE and insert it into
   each page.

   Each page only needs:
     <body data-page="home">          <- tells us which nav link is active
     <header id="siteHeader"></header>
     <footer id="siteFooter"></footer>
   ========================================================================== */

(function buildLayout() {
  const icons = VeloraUtils.icons;
  const config = VELORA_CONFIG;
  const currentPage = document.body.dataset.page;

  /* ---------- Navigation links (used by desktop nav, mobile menu, footer) ---------- */
  const navLinks = [
    { page: "home",        label: "Home",        href: "index.html" },
    { page: "about",       label: "About",       href: "about.html" },
    { page: "menu",        label: "Menu",        href: "menu.html" },
    { page: "gallery",     label: "Gallery",     href: "gallery.html" },
    { page: "reservation", label: "Reservation", href: "reservation.html" },
    { page: "contact",     label: "Contact",     href: "contact.html" }
  ];

  /* Builds the <li> items; the link of the current page gets "is-active" */
  function buildNavItems() {
    return navLinks.map((link) => {
      const isActive = link.page === currentPage;
      return `
        <li>
          <a href="${link.href}" class="${isActive ? "is-active" : ""}"
             ${isActive ? 'aria-current="page"' : ""}>${link.label}</a>
        </li>`;
    }).join("");
  }

  const brandHtml = `
    <a class="brand" href="index.html" aria-label="VELORA, go to home page">
      <span class="brand__mark" aria-hidden="true"></span>
      <span class="brand__text">
        <span class="brand__name">VELORA</span>
        <span class="brand__sub">Fine Dining</span>
      </span>
    </a>`;

  /* ---------- 1. HEADER (navbar) ---------- */
  const header = document.getElementById("siteHeader");
  header.className = "site-header";
  header.innerHTML = `
    <div class="site-header__inner">
      ${brandHtml}

      <nav class="main-nav" aria-label="Main navigation">
        <ul>${buildNavItems()}</ul>
      </nav>

      <div class="header-actions">
        <button class="cart-button" id="cartOpenBtn" type="button" aria-label="Open your order">
          ${icons.cart}
          <span class="cart-button__count" id="cartCount">0</span>
        </button>
        <a class="btn btn--gold btn--sm header-cta" href="reservation.html">Book a Table</a>
        <button class="menu-toggle" id="menuToggle" type="button"
                aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>`;

  /* ---------- 2. MOBILE MENU ---------- */
  const mobileMenu = document.createElement("div");
  mobileMenu.className = "mobile-menu";
  mobileMenu.id = "mobileMenu";
  mobileMenu.innerHTML = `
    <nav aria-label="Mobile navigation">
      <ul>${buildNavItems()}</ul>
    </nav>
    <div class="mobile-menu__footer">
      <a class="btn btn--gold" href="reservation.html">Book a Table</a>
      <p>${config.address.join(", ")}</p>
    </div>`;
  header.after(mobileMenu);

  /* ---------- 3. FOOTER ---------- */
  const footer = document.getElementById("siteFooter");
  footer.className = "site-footer";

  const hoursHtml = config.openingHours.map((row) =>
    `<li><span>${row.days}</span><span>${row.time}</span></li>`
  ).join("");

  footer.innerHTML = `
    <div class="container site-footer__grid">
      <div class="site-footer__about">
        ${brandHtml}
        <p>An intimate house of fine dining where seasonal produce, patient technique
           and warm hospitality meet at one candlelit table.</p>
        <div class="social-links">
          <a href="${config.social.instagram}" target="_blank" rel="noopener" aria-label="VELORA on Instagram">${icons.instagram}</a>
          <a href="${config.social.facebook}" target="_blank" rel="noopener" aria-label="VELORA on Facebook">${icons.facebook}</a>
          <a href="${config.social.youtube}" target="_blank" rel="noopener" aria-label="VELORA on YouTube">${icons.youtube}</a>
        </div>
      </div>

      <div>
        <h3 class="site-footer__title">Explore</h3>
        <ul class="site-footer__links">
          ${navLinks.map((link) => `<li><a href="${link.href}">${link.label}</a></li>`).join("")}
        </ul>
      </div>

      <div>
        <h3 class="site-footer__title">Opening Hours</h3>
        <ul class="site-footer__hours">${hoursHtml}</ul>
      </div>

      <div>
        <h3 class="site-footer__title">Visit Us</h3>
        <ul class="site-footer__contact">
          <li>${icons.pin}<span>${config.address.join("<br>")}</span></li>
          <li>${icons.phone}<span>${config.phoneDisplay}</span></li>
          <li>${icons.mail}<a href="mailto:${config.email}">${config.email}</a></li>
        </ul>
      </div>
    </div>

    <div class="container site-footer__bottom">
      <p>&copy; <span id="footerYear"></span> VELORA. All rights reserved.</p>
      <p>Reservations and orders are requests until confirmed by the restaurant.</p>
    </div>`;

  document.getElementById("footerYear").textContent = new Date().getFullYear();

  /* ---------- 4. CART DRAWER (content is filled in by cart.js) ---------- */
  const cartMarkup = document.createElement("div");
  cartMarkup.innerHTML = `
    <div class="overlay" id="cartOverlay"></div>
    <aside class="cart-drawer" id="cartDrawer" role="dialog" aria-modal="true"
           aria-labelledby="cartTitle" aria-hidden="true">

      <div class="cart-drawer__header">
        <h2 id="cartTitle">Your Order</h2>
        <button class="icon-btn" id="cartCloseBtn" type="button" aria-label="Close cart">${icons.close}</button>
      </div>

      <div class="cart-drawer__body">

        <div class="cart-empty" id="cartEmpty">
          <p class="cart-empty__title">Your order is empty</p>
          <p>Add a few dishes from our menu and they will appear here.</p>
          <a class="btn btn--gold" href="menu.html">Explore the Menu</a>
        </div>

        <div class="cart-content" id="cartContent">
          <ul class="cart-items" id="cartItems"></ul>

          <div class="cart-promo">
            <label for="promoInput">Promo code</label>
            <div class="cart-promo__row">
              <input type="text" id="promoInput" placeholder="Enter code" autocomplete="off" autocapitalize="characters">
              <button class="btn btn--sm" id="promoApplyBtn" type="button">Apply</button>
            </div>
            <p class="cart-promo__message" id="promoMessage" role="status"></p>
          </div>

          <div class="cart-bill" id="cartBill"></div>

          <form class="cart-details" id="cartDetailsForm" novalidate>
            <h3>Your Details</h3>

            <div class="field">
              <label for="customerName">Name</label>
              <input type="text" id="customerName" name="name" autocomplete="name" placeholder="Your full name" required>
              <p class="field__error" id="customerNameError"></p>
            </div>

            <div class="field">
              <label for="customerPhone">Phone number</label>
              <input type="tel" id="customerPhone" name="phone" autocomplete="tel" inputmode="tel" placeholder="e.g. 98765 43210" required>
              <p class="field__error" id="customerPhoneError"></p>
            </div>

            <fieldset class="choice-group">
              <legend>Order type</legend>
              <label class="choice">
                <input type="radio" name="orderType" value="Takeaway" checked>
                <span>Takeaway</span>
              </label>
              <label class="choice">
                <input type="radio" name="orderType" value="Dine-in">
                <span>Dine-in</span>
              </label>
            </fieldset>

            <div class="field">
              <label for="customerInstructions">Additional instructions <span class="optional">(optional)</span></label>
              <textarea id="customerInstructions" name="instructions" rows="3"
                        placeholder="Allergies, spice level, pickup time..."></textarea>
            </div>
          </form>
        </div>
      </div>

      <div class="cart-drawer__footer" id="cartFooter">
        <div class="cart-footer__total">
          <span>Total payable</span>
          <strong id="cartFooterTotal">₹0</strong>
        </div>
        <button class="btn btn--gold btn--block" id="orderWhatsappBtn" type="button">
          ${icons.whatsapp}<span>Order via WhatsApp</span>
        </button>
        <button class="link-btn" id="clearCartBtn" type="button">Clear entire cart</button>
        <p class="cart-footnote">
          This opens WhatsApp with your order ready to send. Your order is only a request
          until VELORA confirms it. You must press Send in WhatsApp.
        </p>
      </div>
    </aside>`;
  document.body.append(...cartMarkup.children);

  /* ---------- 5. DISH POP-UP (content is filled in by dish-ui.js) ---------- */
  const modalMarkup = document.createElement("div");
  modalMarkup.className = "modal";
  modalMarkup.id = "dishModal";
  modalMarkup.setAttribute("aria-hidden", "true");
  modalMarkup.innerHTML = `
    <div class="modal__backdrop" data-close-modal></div>
    <div class="modal__panel" id="dishModalPanel" role="dialog" aria-modal="true" aria-labelledby="dishModalTitle"></div>`;
  document.body.appendChild(modalMarkup);

  /* ---------- 6. TOASTS, BACK-TO-TOP, PAGE TRANSITION ---------- */
  const extras = document.createElement("div");
  extras.innerHTML = `
    <div class="toast-container" id="toastContainer" aria-live="polite"></div>
    <button class="back-to-top" id="backToTop" type="button" aria-label="Back to top">
      ${icons.arrowRight}
    </button>
    <div class="page-transition" id="pageTransition" aria-hidden="true"></div>`;
  document.body.append(...extras.children);
})();
