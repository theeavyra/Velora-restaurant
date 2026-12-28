/* ==========================================================================
   VELORA — contact.js
   The contact page: fills in the details from js/config.js, loads the map,
   and validates the message form before opening WhatsApp.
   ========================================================================== */

(function () {

  const config = VELORA_CONFIG;
  const icons = VeloraUtils.icons;

  /* ---------- Contact details ---------- */
  document.getElementById("contactDetails").innerHTML = `
    <li>${icons.pin}<span>${config.address.join("<br>")}</span></li>
    <li>${icons.phone}<span>${config.phoneDisplay}</span></li>
    <li>${icons.mail}<a href="mailto:${config.email}">${config.email}</a></li>
  `;

  document.getElementById("contactHours").innerHTML = config.openingHours
    .map((row) => `<li><span>${row.days}</span><span>${row.time}</span></li>`)
    .join("");

  document.getElementById("contactSocial").innerHTML = `
    <a href="${config.social.instagram}" target="_blank" rel="noopener" aria-label="VELORA on Instagram">${icons.instagram}</a>
    <a href="${config.social.facebook}" target="_blank" rel="noopener" aria-label="VELORA on Facebook">${icons.facebook}</a>
    <a href="${config.social.youtube}" target="_blank" rel="noopener" aria-label="VELORA on YouTube">${icons.youtube}</a>
  `;

  document.getElementById("contactEmailBtn").href = `mailto:${config.email}`;

  /* ---------- WhatsApp button ---------- */
  document.getElementById("contactWhatsappBtn").addEventListener("click", () => {
    VeloraUtils.openWhatsApp("Hello VELORA! I have a question.");
  });

  /* ---------- Map ----------
     Google Maps can be embedded with just a search text. Change map.query
     in js/config.js to your restaurant's name and city. */
  const mapQuery = encodeURIComponent(config.map.query);
  document.getElementById("mapFrame").src =
    `https://www.google.com/maps?q=${mapQuery}&z=${config.map.zoom}&output=embed`;

  /* ---------- Message form ---------- */
  const form = document.getElementById("contactForm");
  const successMessage = document.getElementById("contactSuccess");

  function showError(inputId, message) {
    const input = document.getElementById(inputId);
    document.getElementById(`${inputId}Error`).textContent = message;
    input.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateForm() {
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value;
    const message = form.elements.message.value.trim();

    const problems = [];

    if (name.length < 2) problems.push(["contactName", "Please enter your name."]);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      problems.push(["contactEmail", "Please enter a valid email address."]);
    }

    if (!subject) problems.push(["contactSubject", "Please choose a subject."]);

    if (message.length < 10) {
      problems.push(["contactMessage", "Please write a message of at least 10 characters."]);
    }

    ["contactName", "contactEmail", "contactSubject", "contactMessage"].forEach((id) => showError(id, ""));
    problems.forEach(([inputId, text]) => showError(inputId, text));

    if (problems.length > 0) {
      document.getElementById(problems[0][0]).focus();
      return false;
    }
    return true;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    successMessage.hidden = true;

    if (!validateForm()) return;

    const text = VeloraWhatsApp.buildContactMessage({
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      subject: form.elements.subject.value,
      message: form.elements.message.value.trim()
    });

    VeloraUtils.openWhatsApp(text);
    successMessage.hidden = false;
  });

  form.addEventListener("input", (event) => {
    if (event.target.id && event.target.classList.contains("has-error")) {
      showError(event.target.id, "");
    }
    successMessage.hidden = true;
  });
})();
