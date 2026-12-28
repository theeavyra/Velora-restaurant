/* ==========================================================================
   VELORA — menu.js
   The interactive menu page: category tabs, live search, sorting,
   veg / non-veg filter and the Popular / Chef's quick filters.

   How it works (simple version):
     1. "filters" holds what the visitor has chosen.
     2. applyFilters() picks the matching dishes from VELORA_DISHES.
     3. renderMenu() draws those dishes as cards.
     Every control just changes "filters" and calls renderMenu() again.
   ========================================================================== */

(function () {

  /* ---------- Current choices ---------- */
  const filters = {
    category: "all",
    search: "",
    diet: "all",          // "all", "veg" or "non-veg"
    popularOnly: false,
    chefOnly: false,
    sort: "featured"
  };

  /* ---------- Page elements ---------- */
  const tabsContainer = document.getElementById("categoryTabs");
  const dishGrid = document.getElementById("dishGrid");
  const menuCount = document.getElementById("menuCount");
  const emptyMessage = document.getElementById("menuEmpty");
  const searchInput = document.getElementById("menuSearch");
  const sortSelect = document.getElementById("menuSort");
  const dietButtons = document.querySelectorAll("[data-diet]");
  const quickButtons = document.querySelectorAll("[data-quick]");

  /* ---------- Category tabs ---------- */
  tabsContainer.innerHTML = VELORA_CATEGORIES.map((category) => `
    <button type="button" role="tab" data-category="${category.id}"
            aria-selected="${category.id === filters.category}">${category.label}</button>
  `).join("");

  /* ---------- Filtering and sorting ---------- */
  function applyFilters() {
    const searchWords = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean);

    let result = VELORA_DISHES.filter((dish) => {
      if (filters.category !== "all" && dish.category !== filters.category) return false;
      if (filters.diet !== "all" && dish.diet !== filters.diet) return false;
      if (filters.popularOnly && !dish.popular) return false;
      if (filters.chefOnly && !dish.chefPick) return false;

      // Every typed word must appear somewhere in the name, description or category
      if (searchWords.length > 0) {
        const searchableText = `${dish.name} ${dish.description} ${getCategoryLabel(dish.category)}`.toLowerCase();
        return searchWords.every((word) => searchableText.includes(word));
      }
      return true;
    });

    // [...result] makes a copy, so the original list is never reordered
    result = [...result];

    if (filters.sort === "price-asc") result.sort((a, b) => a.price - b.price);
    if (filters.sort === "price-desc") result.sort((a, b) => b.price - a.price);
    if (filters.sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }

  /* ---------- Drawing the cards ---------- */
  function renderMenu() {
    const dishes = applyFilters();

    dishGrid.innerHTML = dishes.map(renderDishCard).join("");

    // Stagger the entry animation, but cap the delay so long lists do not wait
    dishGrid.querySelectorAll(".dish-card").forEach((card, index) => {
      card.style.setProperty("--card-index", Math.min(index, 8));
    });

    const noResults = dishes.length === 0;
    emptyMessage.hidden = !noResults;
    dishGrid.hidden = noResults;

    menuCount.textContent = noResults
      ? ""
      : `Showing ${dishes.length} ${dishes.length === 1 ? "dish" : "dishes"}`;
  }

  /* ---------- Reading the controls ---------- */

  // Category tabs
  tabsContainer.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-category]");
    if (!tab) return;

    filters.category = tab.dataset.category;
    tabsContainer.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-selected", String(button === tab));
    });

    // On phones the active tab might be off-screen, so scroll it into view
    tab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    renderMenu();
  });

  // Live search (waits 180ms after the last keystroke)
  searchInput.addEventListener("input", VeloraUtils.debounce(() => {
    filters.search = searchInput.value;
    renderMenu();
  }, 180));

  // Sort dropdown
  sortSelect.addEventListener("change", () => {
    filters.sort = sortSelect.value;
    renderMenu();
  });

  // Veg / Non-veg buttons
  dietButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filters.diet = button.dataset.diet;
      dietButtons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      renderMenu();
    });
  });

  // Popular / Chef's recommendations (each can be switched on and off)
  quickButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const isOn = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(isOn));

      if (button.dataset.quick === "popular") filters.popularOnly = isOn;
      if (button.dataset.quick === "chef") filters.chefOnly = isOn;
      renderMenu();
    });
  });

  // "Clear Filters" button shown when nothing matches
  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    filters.category = "all";
    filters.search = "";
    filters.diet = "all";
    filters.popularOnly = false;
    filters.chefOnly = false;
    filters.sort = "featured";

    searchInput.value = "";
    sortSelect.value = "featured";
    dietButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.diet === "all")));
    quickButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
    tabsContainer.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-selected", String(button.dataset.category === "all"));
    });
    renderMenu();
  });

  /* ---------- Open a category from a link ----------
     Example: menu.html#seafood opens the Seafood tab directly. */
  const hashCategory = window.location.hash.replace("#", "");
  if (VELORA_CATEGORIES.some((category) => category.id === hashCategory)) {
    filters.category = hashCategory;
    tabsContainer.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-selected", String(button.dataset.category === hashCategory));
    });
  }

  renderMenu();
})();
