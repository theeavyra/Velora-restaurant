/* ==========================================================================
   VELORA — utils.js
   Small helper functions and icons that every other script can use.
   ========================================================================== */

const VeloraUtils = {

  /* 1499 -> "₹1,499" (Indian number grouping) */
  formatPrice(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
  },

  /* Makes text safe to place inside HTML so it cannot break the page */
  escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  },

  /* Runs "callback" only after the user stopped typing for "delay" ms */
  debounce(callback, delay = 200) {
    let timerId;
    return function (...args) {
      clearTimeout(timerId);
      timerId = setTimeout(() => callback.apply(this, args), delay);
    };
  },

  /* Shows a small message at the bottom of the screen for a few seconds */
  showToast(message, durationMs = 3200) {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.textContent = message;
    container.appendChild(toast);

    // Next frame: add the class that triggers the slide-in animation
    requestAnimationFrame(() => toast.classList.add("is-visible"));

    setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => toast.remove(), 400);
    }, durationMs);
  },

  /* Keeps keyboard focus inside a pop-up while it is open.
     Call it from a keydown listener when event.key === "Tab". */
  trapFocus(container, event) {
    const focusable = container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const visible = Array.from(focusable).filter((el) => el.offsetParent !== null);
    if (visible.length === 0) return;

    const first = visible[0];
    const last = visible[visible.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  },

  /* Opens a WhatsApp chat with a ready-made message.
     Uses WhatsApp's official "Click to Chat" link: https://wa.me/<number>?text=<message>
     The customer still has to press Send inside WhatsApp themselves. */
  openWhatsApp(message) {
    const number = VELORA_CONFIG.whatsappNumber;
    const isConfigured = number && number !== VELORA_CONFIG.whatsappPlaceholderNumber;

    // If the number is still the placeholder, open WhatsApp without a number
    // so you can still test the message by picking any chat.
    const base = isConfigured ? `https://wa.me/${number}` : "https://wa.me/";
    const url = `${base}?text=${encodeURIComponent(message)}`;

    if (!isConfigured) {
      VeloraUtils.showToast("Test mode: set your WhatsApp number in js/config.js", 5000);
    }
    window.open(url, "_blank", "noopener");
  },

  /* Simple inline SVG icons (stroke style, they take the text colour) */
  icons: {
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7V5Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5l1.3-4.6A8.5 8.5 0 1 1 8.300 19.300l-4.800 1.200Z"/><path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l1-1.500-2-1-1 .7a4 4 0 0 1-2-2l.7-1-1-2L9 8.500Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.500"/><circle cx="16.800" cy="7.200" r=".6"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.500A.5.5 0 0 1 14 8Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="3.500"/><path d="M10.500 9.500v5l4-2.500-4-2.500Z"/></svg>'
  }
};

/* --------------------------------------------------------------------------
   Missing-photo handling (works for every page).
   Any <img data-hide-on-error> whose file does not exist is hidden, which
   reveals the "Photo coming soon" frame that sits behind it.
   "error" events do not bubble, so we listen in the capture phase (true).
   -------------------------------------------------------------------------- */
document.addEventListener("error", (event) => {
  const element = event.target;
  if (element.tagName === "IMG" && element.hasAttribute("data-hide-on-error")) {
    element.style.display = "none";
    element.closest("[data-photo-frame]")?.classList.add("is-missing");
  }
}, true);
