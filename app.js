(() => {
  const products = window.SHOP_PRODUCTS || [];
  const numberFormat = new Intl.NumberFormat("bn-BD");
  const money = (amount) => `৳${numberFormat.format(amount)}`;
  const digits = (amount) => numberFormat.format(amount);
  const grid = document.querySelector("#product-grid");
  const search = document.querySelector("#search-input");
  const chips = document.querySelector("#filter-chips");
  const resultCount = document.querySelector("#result-count");
  const emptyState = document.querySelector("#empty-state");
  const cart = new Map();
  let activeCategory = "সব পণ্য";
  let toastTimer;

  const categories = ["সব পণ্য", ...new Set(products.map((product) => product.category))];

  function renderChips() {
    chips.innerHTML = categories.map((category) => `
      <button class="filter-chip${activeCategory === category ? " selected" : ""}" type="button" data-category="${category}">
        ${category}
      </button>`).join("");
  }

  function visibleProducts() {
    const query = search.value.trim().toLocaleLowerCase("bn");
    return products.filter((product) => {
      const matchesCategory = activeCategory === "সব পণ্য" || product.category === activeCategory;
      const matchesQuery = !query || `${product.name} ${product.englishName} ${product.category}`.toLocaleLowerCase("bn").includes(query);
      return matchesCategory && matchesQuery;
    });
  }

  function renderProducts() {
    const visible = visibleProducts();
    grid.innerHTML = visible.map((product, index) => `
      <article class="product-card" style="--card-delay:${index * 45}ms">
        <div class="product-image-wrap ${product.color}">
          <span class="product-illustration" aria-hidden="true">${product.symbol}</span>
          <span class="product-badge">${product.badge}</span>
          <button class="quick-add" type="button" data-add="${product.id}" aria-label="${product.name} ব্যাগে যোগ করুন">+</button>
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3>${product.name}</h3>
          <div class="product-buy-row"><span class="product-price">${money(product.price)} <small>/ ${product.unit}</small></span>
            <button class="add-button" type="button" data-add="${product.id}"><span aria-hidden="true">+</span> যোগ করুন</button>
          </div>
        </div>
      </article>`).join("");
    resultCount.textContent = `${digits(visible.length)}টি পণ্য`;
    emptyState.hidden = visible.length > 0;
  }

  function cartQuantity() {
    return [...cart.values()].reduce((total, item) => total + item.quantity, 0);
  }

  function renderCart() {
    const items = [...cart.values()];
    const count = cartQuantity();
    const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
    document.querySelector("#cart-count").textContent = digits(count);
    document.querySelector("#drawer-count").textContent = `(${digits(count)})`;
    document.querySelector("#subtotal").textContent = money(subtotal);
    document.querySelector("#cart-empty").hidden = items.length > 0;
    document.querySelector("#drawer-footer").hidden = items.length === 0;
    document.querySelector("#cart-items").innerHTML = items.map(({ product, quantity }) => `
      <article class="cart-item">
        <span class="cart-product-symbol ${product.color}" aria-hidden="true">${product.symbol}</span>
        <div class="cart-item-info"><span>${product.category}</span><b>${product.name}</b><strong>${money(product.price)}</strong>
          <div class="quantity-control">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="একটি কমান">−</button>
            <span>${digits(quantity)}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="একটি বাড়ান">+</button>
          </div>
        </div>
        <button class="remove-item" type="button" data-remove="${product.id}" aria-label="${product.name} সরান">×</button>
      </article>`).join("");
  }

  function showToast(message) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  function setCartOpen(open) {
    const drawer = document.querySelector("#cart-drawer");
    const overlay = document.querySelector("#overlay");
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    overlay.hidden = !open;
    document.body.classList.toggle("no-scroll", open);
    if (open) document.querySelector("#cart-close").focus();
  }

  function addToCart(id) {
    const product = products.find((item) => item.id === id);
    if (!product) return;
    const existing = cart.get(id);
    cart.set(id, { product, quantity: (existing?.quantity || 0) + 1 });
    renderCart();
    showToast(`${product.name} ব্যাগে যোগ হয়েছে`);
  }

  renderChips();
  renderProducts();
  renderCart();

  search.addEventListener("input", renderProducts);
  document.querySelector("#all-products-link").addEventListener("click", () => {
    activeCategory = "সব পণ্য";
    renderChips();
    renderProducts();
  });

  chips.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    renderChips();
    renderProducts();
  });

  document.querySelector(".category-nav").addEventListener("click", (event) => {
    const button = event.target.closest(".nav-link");
    if (!button) return;
    activeCategory = button.dataset.category;
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link === button));
    renderChips();
    renderProducts();
    document.querySelector("#products").scrollIntoView({ behavior: "smooth" });
  });

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (button) addToCart(button.dataset.add);
  });

  document.querySelector("#cart-items").addEventListener("click", (event) => {
    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");
    if (quantityButton) {
      const item = cart.get(quantityButton.dataset.quantity);
      if (!item) return;
      item.quantity += Number(quantityButton.dataset.change);
      if (item.quantity <= 0) cart.delete(quantityButton.dataset.quantity);
      renderCart();
    }
    if (removeButton) {
      cart.delete(removeButton.dataset.remove);
      renderCart();
    }
  });

  document.querySelector("#cart-open").addEventListener("click", () => setCartOpen(true));
  document.querySelector("#cart-close").addEventListener("click", () => setCartOpen(false));
  document.querySelector("#overlay").addEventListener("click", () => setCartOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setCartOpen(false);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      search.focus();
    }
  });

  const locationButton = document.querySelector("#location-button");
  const locationLabel = document.querySelector("#location-label");
  locationButton.addEventListener("click", () => {
    const locations = ["মুন্সিগঞ্জ", "চট্টগ্রাম"];
    const currentIndex = locations.indexOf(locationLabel.textContent);
    locationLabel.textContent = locations[(currentIndex + 1) % locations.length];
    document.querySelector("#district-select").value = locationLabel.textContent;
  });

  const checkoutDialog = document.querySelector("#checkout-dialog");
  document.querySelector("#checkout-open").addEventListener("click", () => {
    setCartOpen(false);
    document.querySelector("#checkout-message").hidden = true;
    checkoutDialog.showModal();
  });
  document.querySelector("#checkout-close").addEventListener("click", () => checkoutDialog.close());
  checkoutDialog.addEventListener("click", (event) => {
    if (event.target === checkoutDialog) checkoutDialog.close();
  });
  document.querySelector("#checkout-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const message = document.querySelector("#checkout-message");
    message.textContent = "ডেমো প্রিভিউ: কোনো অর্ডার বা পেমেন্ট নেওয়া হয়নি। লাইভ করার আগে নিরাপদ সার্ভার ও বিকাশ মার্চেন্ট ইন্টিগ্রেশন যুক্ত করুন।";
    message.hidden = false;
  });

  document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#newsletter-note").textContent = "ধন্যবাদ! নিউজলেটার সাবস্ক্রিপশন চালু করতে ব্যাকএন্ড সংযোগ প্রয়োজন।";
    event.currentTarget.reset();
  });
})();
