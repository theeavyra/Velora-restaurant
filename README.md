# VELORA — The Art of Fine Dining

A six-page luxury restaurant website built with plain HTML, CSS and JavaScript (no frameworks, no backend).

## How to open it
Double-click `index.html`, or for the best result run a tiny local server in this folder:

```
python3 -m http.server 8000
```

then open http://localhost:8000. (Fonts load from Google Fonts, so an internet connection is needed for the exact typefaces.)

## Pages
`index.html` Home · `about.html` About · `menu.html` Menu · `gallery.html` Gallery · `reservation.html` Reservation · `contact.html` Contact

## Things you MUST change before going live — all in `js/config.js`
| Setting | What it does |
|---|---|
| `whatsappNumber` | The restaurant's WhatsApp number. Country code first, digits only, no `+` (example: `919876543210`). It is a **placeholder** now. |
| `phoneDisplay`, `email`, `address` | Contact details shown in footer and on the Contact page |
| `openingHours` | Shown in footer, Reservation and Contact pages |
| `map.query` | Place name/address shown on the Contact map |
| `chef` | Chef name and title on the About page |
| `charges` | Set `enabled: true` to add GST / service charge to every bill |
| `promoCodes` | Discount codes (WELCOME10, FEAST15, SWEET100) |
| `testimonials` | Sample reviews. Replace with real ones and remove `isSample` |
| `social` | Instagram / Facebook / YouTube links |

While the WhatsApp number is still the placeholder, WhatsApp opens without a number so you can test the message text.

## Menu, prices and add-ons — `js/menu-data.js`
- Every dish, price, description and its own list of add-ons lives here.
- Add-on prices are in `VELORA_EXTRAS_CATALOGUE`; each dish picks only the add-ons that suit it.
- Dishes without a photo are listed in `DISHES_WAITING_FOR_PHOTO` (see `IMAGES-NEEDED.md`).

## Folder map
```
css/    style.css (main) · responsive.css (phones/tablets/big screens) · animations.css (motion)
js/     config.js · menu-data.js · utils.js · whatsapp.js · layout.js (navbar/footer/cart HTML)
        cart.js · dish-ui.js (cards + customise pop-up) · main.js (shared behaviour)
        home.js · menu.js · gallery.js · about.js · reservation.js · contact.js
assets/ images/{dishes,ambience,kitchen} · icons · videos
```

## Good to know
- The cart is saved in the browser (`localStorage`) and works on every page.
- Orders and reservations are **requests**: the customer must press Send in WhatsApp, and VELORA confirms afterwards. Nothing is ever confirmed automatically.
- Contact form also opens WhatsApp (there is no server to send email).
- Animations switch off automatically for visitors who prefer reduced motion.
- Optional experience video: put a file in `assets/videos/` and set `experienceVideo` in `config.js`. Without it, "Watch Experience" plays a photo reel.
