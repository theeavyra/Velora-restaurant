/* ==========================================================================
   VELORA — reservation.js
   The reservation form: fills the time and guest dropdowns, checks every
   field, and opens WhatsApp with a ready-made reservation request.
   No server is needed. The customer must press Send in WhatsApp, and the
   table is only reserved once the restaurant confirms it.
   ========================================================================== */

(function () {

  const form = document.getElementById("reservationForm");
  const successMessage = document.getElementById("reservationSuccess");
  const settings = VELORA_CONFIG.reservation;

  const dateInput = document.getElementById("resDate");
  const timeSelect = document.getElementById("resTime");
  const guestsSelect = document.getElementById("resGuests");

  /* ---------- Opening hours box ---------- */
  document.getElementById("reservationHours").innerHTML = VELORA_CONFIG.openingHours
    .map((row) => `<li><span>${row.days}</span><span>${row.time}</span></li>`)
    .join("");

  /* ---------- Helpers ---------- */

  /* Today's date as "YYYY-MM-DD" in the visitor's own time zone */
  function getTodayString(offsetDays = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }

  /* "12:30" -> 750 (minutes since midnight), makes time maths easy */
  function toMinutes(time24) {
    const [hours, minutes] = time24.split(":").map(Number);
    return hours * 60 + minutes;
  }

  /* ---------- Fill the dropdowns ---------- */

  // Dates: from today up to 90 days ahead
  dateInput.min = getTodayString();
  dateInput.max = getTodayString(90);

  // Times: every 30 minutes (change in js/config.js) between first and last slot
  for (let minutes = toMinutes(settings.firstSlot);
       minutes <= toMinutes(settings.lastSlot);
       minutes += settings.slotIntervalMinutes) {

    const value = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    const option = document.createElement("option");
    option.value = value;
    option.textContent = VeloraWhatsApp.formatTime(value);
    timeSelect.appendChild(option);
  }

  // Guests: 1 to the maximum in js/config.js
  for (let count = 1; count <= settings.maxGuests; count++) {
    const option = document.createElement("option");
    option.value = String(count);
    option.textContent = count === 1 ? "1 guest" : `${count} guests`;
    guestsSelect.appendChild(option);
  }

  /* ---------- Error messages ---------- */
  function showError(inputId, message) {
    const input = document.getElementById(inputId);
    document.getElementById(`${inputId}Error`).textContent = message;
    input.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  /* ---------- Validation ----------
     Returns true if everything is fine. Otherwise it shows the messages
     and moves the cursor to the first field that needs attention. */
  function validateForm() {
    const values = {
      name: form.elements.name.value.trim(),
      phoneDigits: form.elements.phone.value.replace(/\D/g, ""),
      email: form.elements.email.value.trim(),
      date: form.elements.date.value,
      time: form.elements.time.value,
      guests: form.elements.guests.value
    };

    const problems = [];   // each item: [inputId, message]

    if (values.name.length < 2) {
      problems.push(["resName", "Please enter your full name."]);
    }

    if (values.phoneDigits.length < 10 || values.phoneDigits.length > 15) {
      problems.push(["resPhone", "Please enter a valid phone number (10 to 15 digits)."]);
    }

    // Email is optional, but if something is typed it must look like an email
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) {
      problems.push(["resEmail", "That email address does not look right."]);
    }

    if (!values.date) {
      problems.push(["resDate", "Please choose a date."]);
    } else if (values.date < getTodayString()) {
      problems.push(["resDate", "Please choose today or a future date."]);
    } else if (values.date > getTodayString(90)) {
      problems.push(["resDate", "We take bookings up to 90 days ahead."]);
    }

    if (!values.time) {
      problems.push(["resTime", "Please choose a time."]);
    } else if (values.date === getTodayString()) {
      // Booking for today: the time must still be in the future
      const now = new Date();
      if (toMinutes(values.time) <= now.getHours() * 60 + now.getMinutes()) {
        problems.push(["resTime", "That time has already passed today. Please pick a later time."]);
      }
    }

    if (!values.guests) {
      problems.push(["resGuests", "Please select the number of guests."]);
    }

    // Clear old messages first, then show the new ones
    ["resName", "resPhone", "resEmail", "resDate", "resTime", "resGuests"].forEach((id) => showError(id, ""));
    problems.forEach(([inputId, message]) => showError(inputId, message));

    if (problems.length > 0) {
      document.getElementById(problems[0][0]).focus();
      return false;
    }
    return true;
  }

  /* ---------- Submit ---------- */
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    successMessage.hidden = true;

    if (!validateForm()) return;

    const message = VeloraWhatsApp.buildReservationMessage({
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: form.elements.email.value.trim(),
      date: form.elements.date.value,
      time: form.elements.time.value,
      guests: form.elements.guests.value,
      requests: form.elements.requests.value.trim()
    });

    VeloraUtils.openWhatsApp(message);
    successMessage.hidden = false;
  });

  // Hide an error as soon as the visitor changes that field
  form.addEventListener("input", (event) => {
    if (event.target.id && event.target.classList.contains("has-error")) {
      showError(event.target.id, "");
    }
    successMessage.hidden = true;
  });
})();
