/* ==========================================================================
   VELORA — whatsapp.js
   Builds the text messages that get pre-filled in WhatsApp.
   Nothing is sent automatically: the customer must press Send in WhatsApp.
   (Opening the chat itself is done by VeloraUtils.openWhatsApp in utils.js.)
   ========================================================================== */

const VeloraWhatsApp = {

  /* ---------- ORDER MESSAGE ----------
     bill     = the object returned by VeloraCart.calculateBill()
     customer = { name, phone, orderType, instructions } */
  buildOrderMessage(bill, customer) {
    const price = VeloraUtils.formatPrice;
    const lines = [];

    lines.push("Hello VELORA! I would like to place an order.");
    lines.push("");
    lines.push(`Customer: ${customer.name}`);
    lines.push(`Phone: ${customer.phone}`);
    lines.push(`Order Type: ${customer.orderType}`);
    lines.push("");
    lines.push("Items:");

    // One numbered block per cart line
    bill.lines.forEach((line, index) => {
      lines.push(`${index + 1}. ${line.name} × ${line.quantity}`);

      line.extras.forEach((extra) => {
        lines.push(`   ${extra.name}: ${price(extra.price)}`);
      });

      // If the customer ordered more than one, also show the per-piece price
      if (line.quantity > 1) {
        lines.push(`   Price: ${price(line.lineTotal)} (${price(line.unitPrice)} each)`);
      } else {
        lines.push(`   Price: ${price(line.lineTotal)}`);
      }
    });

    lines.push("");
    lines.push(`Subtotal: ${price(bill.subtotal)}`);

    if (bill.discount) {
      lines.push(`Discount (${bill.discount.code}): -${price(bill.discount.amount)}`);
    }

    if (bill.charges.length > 0) {
      bill.charges.forEach((charge) => {
        lines.push(`${charge.label} (${charge.ratePercent}%): ${price(charge.amount)}`);
      });
    } else {
      lines.push("Additional Charges: As applicable");
    }

    lines.push(`Grand Total: ${price(bill.grandTotal)}`);

    if (customer.instructions) {
      lines.push("");
      lines.push(`Special instructions: ${customer.instructions}`);
    }

    lines.push("");
    lines.push("Please confirm my order.");

    return lines.join("\n");
  },

  /* ---------- RESERVATION MESSAGE ----------
     data = { name, phone, email, date, time, guests, requests } */
  buildReservationMessage(data) {
    const lines = [
      "Hello VELORA! I would like to request a table reservation.",
      "",
      `Name: ${data.name}`,
      `Phone: ${data.phone}`
    ];

    if (data.email) {
      lines.push(`Email: ${data.email}`);
    }

    lines.push(`Date: ${VeloraWhatsApp.formatDate(data.date)}`);
    lines.push(`Time: ${VeloraWhatsApp.formatTime(data.time)}`);
    lines.push(`Guests: ${data.guests}`);
    lines.push(`Special requests: ${data.requests || "None"}`);
    lines.push("");
    lines.push("Please confirm if a table is available. Thank you!");

    return lines.join("\n");
  },

  /* ---------- CONTACT MESSAGE ----------
     data = { name, email, subject, message } */
  buildContactMessage(data) {
    return [
      "Hello VELORA!",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Subject: ${data.subject}`,
      "",
      data.message
    ].join("\n");
  },

  /* "2026-12-25" -> "Fri, 25 Dec 2026"
     (We split the text ourselves, because new Date("2026-12-25") can shift
      the day by one in some time zones.) */
  formatDate(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-GB", {
      weekday: "short", day: "numeric", month: "short", year: "numeric"
    });
  },

  /* "19:30" -> "7:30 PM" */
  formatTime(time24) {
    const [hours, minutes] = time24.split(":").map(Number);
    const suffix = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 === 0 ? 12 : hours % 12;
    return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
  }
};
