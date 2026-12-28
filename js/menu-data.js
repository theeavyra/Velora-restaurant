/* ==========================================================================
   VELORA — menu-data.js
   Every dish, category and add-on of the restaurant lives in this one file.

   HOW TO ADD A NEW DISH
   1. Copy any dish object inside VELORA_DISHES and paste it at the end.
   2. Give it a unique "id" (lowercase words joined with dashes).
   3. Save the dish photo as:  assets/images/dishes/<id>.jpg
      (If the photo file does not exist yet, a "Photo coming soon" frame is
       shown automatically, nothing breaks.)
   ========================================================================== */

/* ---------- Categories shown as tabs on the menu page ---------- */
const VELORA_CATEGORIES = [
  { id: "all",        label: "All Dishes" },
  { id: "starters",   label: "Starters" },
  { id: "main-course", label: "Main Course" },
  { id: "indian",     label: "Indian Cuisine" },
  { id: "italian",    label: "Italian Cuisine" },
  { id: "seafood",    label: "Seafood" },
  { id: "desserts",   label: "Desserts" },
  { id: "beverages",  label: "Beverages" }
];

/* ---------- Add-on catalogue ----------
   A dish only gets the add-ons that you list for it (see "extras" below),
   so a dessert never shows "Mushroom Sauce". */
const VELORA_EXTRAS_CATALOGUE = {
  "extra-cheese":     { name: "Extra Cheese",           price: 80 },
  "mushroom-sauce":   { name: "Mushroom Sauce",         price: 60 },
  "garlic-bread":     { name: "Garlic Bread",           price: 90 },
  "extra-portion":    { name: "Extra Portion",          price: 120 },
  "peppercorn-sauce": { name: "Peppercorn Sauce",       price: 70 },
  "grilled-asparagus": { name: "Grilled Asparagus",     price: 110 },
  "truffle-shavings": { name: "Black Truffle Shavings", price: 250 },
  "caviar":           { name: "Caviar Supplement",      price: 450 },
  "lemon-butter":     { name: "Lemon Butter Sauce",     price: 60 },
  "brioche":          { name: "Extra Toasted Brioche",  price: 70 },
  "extra-burrata":    { name: "Extra Burrata",          price: 150 },
  "butter-naan":      { name: "Butter Naan",            price: 60 },
  "garlic-naan":      { name: "Garlic Naan",            price: 70 },
  "extra-gravy":      { name: "Extra Gravy",            price: 70 },
  "steamed-rice":     { name: "Steamed Rice",           price: 80 },
  "raita":            { name: "Boondi Raita",           price: 50 },
  "parmesan":         { name: "Shaved Parmesan",        price: 90 },
  "chilli-oil":       { name: "Chilli Oil Drizzle",     price: 30 },
  "extra-prawns":     { name: "Extra Prawns (3 pcs)",   price: 220 },
  "extra-scallops":   { name: "Extra Scallops (2 pcs)", price: 350 },
  "vanilla-ice-cream": { name: "Vanilla Bean Ice Cream", price: 80 },
  "gold-leaf":        { name: "Edible Gold Leaf",       price: 100 },
  "fresh-berries":    { name: "Fresh Berries",          price: 90 },
  "extra-shot":       { name: "Extra Espresso Shot",    price: 60 },
  "oat-milk":         { name: "Oat Milk",               price: 50 },
  "pairing":          { name: "Non-Alcoholic Pairing",  price: 650 }
};

/* Helper: picks add-ons from the catalogue by id.
   Optionally override the price for one dish:  ext("extra-portion", 200) */
function ext(extraId, priceOverride) {
  const base = VELORA_EXTRAS_CATALOGUE[extraId];
  return {
    id: extraId,
    name: base.name,
    price: priceOverride !== undefined ? priceOverride : base.price
  };
}

/* ---------- Dishes that are still waiting for a photo ----------
   These dishes show a "Photo coming soon" frame.
   WHEN YOU GET A PHOTO: save it as assets/images/dishes/<dish id>.jpg
   and delete that dish id from this list. That is all. (The list exists so
   the browser never asks for a file that is not there.) */
const DISHES_WAITING_FOR_PHOTO = [
  // All dishes have a photo now. If you add a new dish without a photo,
  // put its id here and it will show a "Photo coming soon" frame.
];

/* ---------- The dishes ----------
   diet:      "veg" or "non-veg"
   popular:   true -> shows the "Popular" badge
   chefPick:  true -> shows the "Chef's Pick" badge
   signature: true -> shown in "Signature Dishes" on the home page
   extras:    list of add-ons for THIS dish only (empty list = none)
   imagePosition: optional CSS object-position to control the crop */
const VELORA_DISHES = [

  /* ===================== STARTERS ===================== */
  {
    id: "chefs-terrine-brioche",
    name: "Chef's Terrine, Toasted Brioche",
    category: "starters", diet: "non-veg", price: 749,
    description: "Silky house terrine with warm brioche, tomato confit and a balsamic pearl garnish.",
    chefPick: true,
    imagePosition: "72% 88%",
    extras: [ext("brioche"), ext("extra-portion", 180)]
  },
  {
    id: "burrata-heirloom-tomato",
    name: "Burrata & Heirloom Tomato",
    category: "starters", diet: "veg", price: 549,
    description: "Creamy burrata, sun-ripened heirloom tomatoes, basil oil and aged balsamic.",
    popular: true,
    extras: [ext("extra-burrata"), ext("garlic-bread")]
  },
  {
    id: "wild-mushroom-veloute",
    name: "Wild Mushroom Velouté",
    category: "starters", diet: "veg", price: 429,
    description: "Roasted wild mushroom soup finished with truffle oil and chive cream.",
    extras: [ext("truffle-shavings"), ext("garlic-bread")]
  },
  {
    id: "tuna-tartare",
    name: "Yellowfin Tuna Tartare",
    category: "starters", diet: "non-veg", price: 699,
    description: "Hand-cut tuna, ripe avocado, citrus ponzu and sesame crisps.",
    popular: true,
    extras: [ext("caviar"), ext("extra-portion", 220)]
  },
  {
    id: "garlic-herb-bread",
    name: "Garlic Herb Bread",
    category: "starters", diet: "veg", price: 90,
    description: "Warm sourdough brushed with roasted garlic butter and fresh herbs.",
    extras: [ext("extra-cheese")]
  },

  /* ===================== MAIN COURSE ===================== */
  {
    id: "wagyu-steak",
    name: "Wagyu Steak",
    category: "main-course", diet: "non-veg", price: 899,
    description: "Grilled wagyu striploin, red wine jus, charred shallots and seasonal greens.",
    popular: true, chefPick: true, signature: true,
    imagePosition: "50% 55%",
    extras: [ext("extra-cheese"), ext("mushroom-sauce"), ext("garlic-bread"), ext("extra-portion")]
  },
  {
    id: "roasted-duck-breast",
    name: "Roasted Duck Breast",
    category: "main-course", diet: "non-veg", price: 849,
    description: "Spice-crusted duck breast, balsamic reduction, heirloom radish and baby potatoes.",
    signature: true,
    imagePosition: "50% 50%",
    extras: [ext("mushroom-sauce"), ext("grilled-asparagus"), ext("extra-portion")]
  },
  {
    id: "herb-crusted-lamb-rack",
    name: "Herb-Crusted Lamb Rack",
    category: "main-course", diet: "non-veg", price: 1099,
    description: "Rosemary and garlic crusted lamb rack, truffle mash and red wine rosemary jus.",
    extras: [ext("peppercorn-sauce"), ext("garlic-bread"), ext("extra-portion", 250)]
  },
  {
    id: "charred-cauliflower-steak",
    name: "Charred Cauliflower Steak",
    category: "main-course", diet: "veg", price: 599,
    description: "Whole roasted cauliflower, almond romesco, brown butter crumb and herbs.",
    extras: [ext("grilled-asparagus"), ext("extra-portion", 100)]
  },
  {
    id: "chefs-tasting-journey",
    name: "Chef's Tasting Journey",
    category: "main-course", diet: "non-veg", price: 2499,
    description: "Five courses chosen by our chef from the day's finest produce, served with an amuse-bouche.",
    chefPick: true,
    extras: [ext("pairing")]
  },

  {
    id: "a5-wagyu-striploin",
    name: "A5 Wagyu Striploin",
    category: "main-course", diet: "non-veg", price: 2199,
    description: "Japanese A5 striploin seared on a hot iron, edible flowers and a glossy pan jus.",
    chefPick: true,
    imagePosition: "50% 70%",
    extras: [ext("truffle-shavings"), ext("peppercorn-sauce"), ext("mushroom-sauce"), ext("extra-portion", 900)]
  },
  {
    id: "braised-beef-red-wine-jus",
    name: "Slow-Braised Beef, Red Wine Jus",
    category: "main-course", diet: "non-veg", price: 949,
    description: "Beef braised for twelve hours, mustard seeds, wild leaves and a deep red wine jus.",
    extras: [ext("mushroom-sauce"), ext("garlic-bread"), ext("extra-portion", 250)]
  },
  {
    id: "seared-tenderloin-horseradish",
    name: "Seared Tenderloin, Horseradish Cream",
    category: "main-course", diet: "non-veg", price: 1199,
    description: "Golden-seared tenderloin, horseradish cream, black garlic jus and fresh micro herbs.",
    imagePosition: "50% 55%",
    extras: [ext("peppercorn-sauce"), ext("mushroom-sauce"), ext("grilled-asparagus"), ext("extra-portion", 280)]
  },

  /* ===================== INDIAN CUISINE ===================== */
  {
    id: "murgh-makhani",
    name: "Murgh Makhani",
    category: "indian", diet: "non-veg", price: 549,
    description: "Tandoor-smoked chicken in a velvety tomato and butter gravy with fenugreek.",
    popular: true,
    extras: [ext("butter-naan"), ext("garlic-naan"), ext("extra-gravy"), ext("steamed-rice")]
  },
  {
    id: "dal-velora",
    name: "Dal Velora",
    category: "indian", diet: "veg", price: 399,
    description: "Black lentils slow-cooked overnight with cream, butter and smoked chilli.",
    popular: true,
    extras: [ext("butter-naan"), ext("garlic-naan"), ext("steamed-rice")]
  },
  {
    id: "paneer-lababdar",
    name: "Paneer Lababdar",
    category: "indian", diet: "veg", price: 479,
    description: "Charcoal-grilled paneer in a cashew and tomato gravy with kasuri methi.",
    extras: [ext("butter-naan"), ext("garlic-naan"), ext("extra-gravy"), ext("steamed-rice")]
  },
  {
    id: "lamb-rogan-josh",
    name: "Lamb Rogan Josh",
    category: "indian", diet: "non-veg", price: 649,
    description: "Slow-braised Kashmiri lamb, saffron, fennel and whole spices.",
    chefPick: true,
    extras: [ext("butter-naan"), ext("garlic-naan"), ext("steamed-rice"), ext("extra-gravy")]
  },
  {
    id: "saffron-dum-biryani",
    name: "Saffron Dum Biryani",
    category: "indian", diet: "non-veg", price: 599,
    description: "Aged basmati and tender chicken sealed and cooked on dum, served with raita.",
    popular: true,
    extras: [ext("raita"), ext("extra-portion", 180)]
  },

  /* ===================== ITALIAN CUISINE ===================== */
  {
    id: "truffle-mushroom-risotto",
    name: "Truffle Mushroom Risotto",
    category: "italian", diet: "veg", price: 649,
    description: "Creamy carnaroli rice, wild mushrooms, parmesan and a whisper of black truffle.",
    chefPick: true,
    extras: [ext("truffle-shavings"), ext("parmesan")]
  },
  {
    id: "pappardelle-beef-ragu",
    name: "Pappardelle al Ragù",
    category: "italian", diet: "non-veg", price: 699,
    description: "Hand-rolled pappardelle with slow-cooked beef ragù and aged parmesan.",
    extras: [ext("parmesan"), ext("garlic-bread"), ext("extra-portion", 150)]
  },
  {
    id: "ricotta-spinach-ravioli",
    name: "Ricotta & Spinach Ravioli",
    category: "italian", diet: "veg", price: 579,
    description: "Handmade ravioli, sage brown butter, toasted hazelnuts and parmesan.",
    extras: [ext("parmesan"), ext("truffle-shavings")]
  },
  {
    id: "wood-fired-margherita",
    name: "Wood-Fired Margherita",
    category: "italian", diet: "veg", price: 499,
    description: "Neapolitan dough, San Marzano tomato, fior di latte and fresh basil.",
    popular: true,
    extras: [ext("extra-cheese"), ext("extra-burrata"), ext("chilli-oil")]
  },

  {
    id: "chanterelle-truffle-risotto",
    name: "Chanterelle Risotto, Tableside Truffle",
    category: "italian", diet: "veg", price: 799,
    description: "Carnaroli risotto with golden chanterelles and morels, a parmesan crisp and fresh truffle grated at the table.",
    chefPick: true,
    extras: [ext("truffle-shavings"), ext("parmesan"), ext("extra-portion", 220)]
  },

  /* ===================== SEAFOOD ===================== */
  {
    id: "butter-poached-lobster-tail",
    name: "Butter-Poached Lobster Tail",
    category: "seafood", diet: "non-veg", price: 1599,
    description: "Tender lobster tail with saffron mango, citrus pearls, caviar and edible flowers.",
    chefPick: true,
    extras: [ext("caviar"), ext("lemon-butter"), ext("grilled-asparagus")]
  },
  {
    id: "lobster-thermidor",
    name: "Lobster Thermidor",
    category: "seafood", diet: "non-veg", price: 1899,
    description: "Lobster in cognac-mustard cream, gratinated until golden and finished with parsley.",
    popular: true, signature: true,
    extras: [ext("extra-cheese"), ext("garlic-bread"), ext("lemon-butter")]
  },
  {
    id: "seared-scallops-pea-veloute",
    name: "Seared Scallops, Pea Velouté",
    category: "seafood", diet: "non-veg", price: 999,
    description: "Golden-seared scallops on sweet pea purée with micro herbs and edible flowers.",
    popular: true, signature: true,
    extras: [ext("extra-scallops"), ext("caviar")]
  },
  {
    id: "pan-seared-sea-bass",
    name: "Pan-Seared Sea Bass",
    category: "seafood", diet: "non-veg", price: 1099,
    description: "Crisp-skinned sea bass, asparagus, beurre blanc and a parmesan tuile.",
    extras: [ext("lemon-butter"), ext("grilled-asparagus"), ext("extra-portion", 200)]
  },
  {
    id: "garlic-butter-tiger-prawns",
    name: "Garlic Butter Tiger Prawns",
    category: "seafood", diet: "non-veg", price: 949,
    description: "Jumbo tiger prawns flamed in garlic butter with chilli and lemon.",
    popular: true,
    extras: [ext("extra-prawns"), ext("garlic-bread")]
  },

  {
    id: "lobster-lemon-cream",
    name: "Baked Lobster, Lemon Cream",
    category: "seafood", diet: "non-veg", price: 1699,
    description: "Split lobster tail baked in lemon-butter cream with fresh parsley and a golden crust.",
    extras: [ext("lemon-butter"), ext("garlic-bread"), ext("grilled-asparagus")]
  },

  /* ===================== DESSERTS ===================== */
  {
    id: "chocolate-lava-cake",
    name: "Chocolate Lava Cake",
    category: "desserts", diet: "veg", price: 299,
    description: "Warm dark-chocolate fondant, vanilla bean ice cream and candied mandarin.",
    popular: true, chefPick: true,
    extras: [ext("vanilla-ice-cream"), ext("gold-leaf")]
  },
  {
    id: "classic-tiramisu",
    name: "Classic Tiramisu",
    category: "desserts", diet: "veg", price: 349,
    description: "Espresso-soaked savoiardi, mascarpone cream and cocoa.",
    extras: [ext("extra-shot")]
  },
  {
    id: "saffron-rasmalai-tart",
    name: "Saffron Rasmalai Tart",
    category: "desserts", diet: "veg", price: 329,
    description: "Crisp pistachio tart filled with saffron rasmalai cream and rose petals.",
    chefPick: true,
    extras: [ext("gold-leaf"), ext("vanilla-ice-cream")]
  },
  {
    id: "vanilla-creme-brulee",
    name: "Vanilla Crème Brûlée",
    category: "desserts", diet: "veg", price: 319,
    description: "Vanilla bean custard under a glassy caramelised sugar crust.",
    extras: [ext("fresh-berries")]
  },

  {
    id: "gold-leaf-chocolate-fondant",
    name: "Gold Leaf Chocolate Fondant",
    category: "desserts", diet: "veg", price: 399,
    description: "Molten dark-chocolate fondant crowned with edible gold, served with vanilla bean ice cream.",
    popular: true,
    imagePosition: "50% 60%",
    extras: [ext("vanilla-ice-cream"), ext("fresh-berries")]
  },

  /* ===================== BEVERAGES ===================== */
  {
    id: "velora-rose-mocktail",
    name: "Velora Rose Mocktail",
    category: "beverages", diet: "veg", price: 249,
    description: "Rose, lychee and lime topped with sparkling soda. Our signature non-alcoholic serve.",
    popular: true,
    extras: []
  },
  {
    id: "cold-brew-coffee",
    name: "Slow Cold Brew",
    category: "beverages", diet: "veg", price: 229,
    description: "Single-origin coffee steeped for 18 hours, served over a clear ice block.",
    extras: [ext("extra-shot"), ext("oat-milk")]
  },
  {
    id: "velora-masala-chai",
    name: "Velora Masala Chai",
    category: "beverages", diet: "veg", price: 149,
    description: "Assam tea simmered with freshly crushed cardamom, ginger and cinnamon.",
    extras: []
  },
  {
    id: "saffron-mango-lassi",
    name: "Saffron Mango Lassi",
    category: "beverages", diet: "veg", price: 199,
    description: "Chilled yoghurt, ripe mango, saffron threads and crushed pistachio.",
    extras: []
  }
];

/* ---------- Small helpers used by other scripts ---------- */

/* Finds one dish by its id */
function getDishById(dishId) {
  return VELORA_DISHES.find((dish) => dish.id === dishId);
}

/* Path of the dish photo. Convention: assets/images/dishes/<dish id>.jpg
   Returns null while the dish is in DISHES_WAITING_FOR_PHOTO. */
function getDishImagePath(dish) {
  if (DISHES_WAITING_FOR_PHOTO.includes(dish.id)) return null;
  return `assets/images/dishes/${dish.id}.jpg`;
}

/* Human-readable category name, for example "main-course" -> "Main Course" */
function getCategoryLabel(categoryId) {
  const category = VELORA_CATEGORIES.find((item) => item.id === categoryId);
  return category ? category.label : categoryId;
}
