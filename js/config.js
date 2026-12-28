/* ==========================================================================
   VELORA — config.js
   All the settings you will most likely want to change live in this file.
   Change a value here and it updates on every page.
   ========================================================================== */

const VELORA_CONFIG = {

  restaurantName: "VELORA",
  tagline: "The Art of Fine Dining",

  /* ------------------------------------------------------------------
     >>> RESTAURANT WHATSAPP NUMBER  (CHANGE THIS) <<<
     Rules for WhatsApp links:
       - Use the international country code first (India = 91)
       - Digits only: no "+", no spaces, no dashes
     Example: 91 + 9876543210  ->  "919876543210"
     The value below is only a placeholder, it is NOT a real number.
     ------------------------------------------------------------------ */
  whatsappNumber: "910000000000",
  whatsappPlaceholderNumber: "910000000000", // used to detect "not configured yet"

  /* Chef shown on the About page (placeholder, replace with your real chef) */
  chef: {
    name: "Your Chef's Name",
    title: "Executive Chef"
  },

  /* Contact details (all placeholders — replace with real ones) */
  phoneDisplay: "+91 00000 00000",
  email: "reservations@your-domain.com",
  address: [
    "Your Street Address, Landmark",
    "Your City, State, PIN Code"
  ],

  /* Opening hours (shown in footer and on the contact page) */
  openingHours: [
    { days: "Monday – Friday", time: "12:30 PM – 11:00 PM" },
    { days: "Saturday – Sunday", time: "12:00 PM – 11:30 PM" }
  ],

  /* Reservation time slots (24-hour format "HH:MM") */
  reservation: {
    firstSlot: "12:30",
    lastSlot: "22:30",
    slotIntervalMinutes: 30,
    maxGuests: 12
  },

  /* Map on the contact page.
     Put any place name or address in "query" and the map will show it. */
  map: {
    query: "Mumbai, India",
    zoom: 14
  },

  /* Social media links (placeholders — point them to your real pages) */
  social: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    youtube: "https://www.youtube.com/"
  },

  /* Optional: path of a video for the "Watch Experience" button, for example
     "assets/videos/velora-experience.mp4". Leave it empty ("") and the button
     plays a photo reel instead. */
  experienceVideo: "",

  /* ------------------------------------------------------------------
     BILL SETTINGS
     Set enabled: true to add the charge to every bill.
     ------------------------------------------------------------------ */
  charges: [
    { id: "gst",     label: "GST",            ratePercent: 5,  enabled: false },
    { id: "service", label: "Service Charge", ratePercent: 10, enabled: false }
  ],

  /* ------------------------------------------------------------------
     PROMO CODES (discounts)
     type: "percent" -> value is a percentage off
     type: "flat"    -> value is a fixed rupee amount off
     minSubtotal: the cart must be at least this much for the code to work
     ------------------------------------------------------------------ */
  promoCodes: [
    {
      code: "WELCOME10",
      type: "percent",
      value: 10,
      minSubtotal: 1000,
      title: "Welcome Offer",
      description: "10% off your first order above ₹1,000."
    },
    {
      code: "FEAST15",
      type: "percent",
      value: 15,
      minSubtotal: 3000,
      title: "The Feast",
      description: "15% off when your order crosses ₹3,000."
    },
    {
      code: "SWEET100",
      type: "flat",
      value: 100,
      minSubtotal: 800,
      title: "Sweet Ending",
      description: "₹100 off any order above ₹800. Dessert on us, almost."
    }
  ],

  /* ------------------------------------------------------------------
     TESTIMONIALS
     These are SAMPLE texts so you can see the design. Replace them with
     real feedback from your guests, then remove "isSample: true".
     ------------------------------------------------------------------ */
  testimonials: [
    {
      quote: "An evening that felt unhurried and beautifully composed. Every plate arrived like a small piece of art.",
      author: "Guest Name",
      detail: "Anniversary dinner",
      isSample: true
    },
    {
      quote: "The service was warm, the room glowed, and the tasting menu told a story from the first bite to the last.",
      author: "Guest Name",
      detail: "Chef's tasting journey",
      isSample: true
    },
    {
      quote: "We booked for a family celebration and everything was handled with grace. We will be back.",
      author: "Guest Name",
      detail: "Family celebration",
      isSample: true
    }
  ]
};
