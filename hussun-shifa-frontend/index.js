const API_BASE = "http://127.0.0.1:8000";
const DELIVERY_FEE = 150;

const state = {
  user: JSON.parse(localStorage.getItem("hs_user") || "null"),
  cart: JSON.parse(localStorage.getItem("hs_cart") || "[]"),
  currentPage: "home",
  categories: [],
  manufacturers: [],
  medicines: [],
  allMedicinesForBio: [],
};

const CATEGORY_ICONS = {
  1: "💊",
  2: "🦠",
  3: "❤️",
  4: "🫁",
  5: "🩺",
  6: "🧬",
  7: "🧠",
  8: "👁️",
  9: "🎗️",
  10: "🌿",
  11: "💉",
  12: "🩹",
};

// ---------------------------------------------------------------------------
// API Helper
// ---------------------------------------------------------------------------
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      (data && (data.detail || JSON.stringify(data))) ||
      `Request failed (${res.status})`;
    throw new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
  }
  return data;
}

function showAlert(message, type = "success") {
  const wrap = document.getElementById("globalAlert");
  const box = document.getElementById("globalAlertBox");
  const text = document.getElementById("globalAlertText");
  text.textContent = message;
  box.className =
    "rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 border " +
    (type === "error"
      ? "bg-rose-50 border-rose-200 text-rose-800"
      : "bg-emerald-50 border-emerald-200 text-emerald-800");
  wrap.classList.remove("hidden");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------------------------------------------------------------------------
// Auth & Role State
// ---------------------------------------------------------------------------
function isAdmin() {
  return state.user && state.user.role === "admin";
}

function saveUser(user) {
  state.user = user;
  if (user) {
    localStorage.setItem("hs_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("hs_user");
  }
  syncAuthUI();
}

function syncAuthUI() {
  const authSection = document.getElementById("authSection");
  const loggedOut = document.getElementById("userMenuLoggedOut");
  const loggedIn = document.getElementById("userMenuLoggedIn");
  const adminNav = document.getElementById("adminNavBtn");
  const adminMobileNav = document.getElementById("adminMobileNavBtn");
  const adminAddCat = document.getElementById("adminAddCategoryBox");

  if (state.user) {
    authSection.classList.add("hidden");
    loggedOut.classList.add("hidden");
    loggedIn.classList.remove("hidden");
    loggedIn.classList.add("flex");
    document.getElementById("navUserName").textContent = state.user.full_name;
    document.getElementById("navUserRole").textContent = state.user.role;
  } else {
    loggedOut.classList.remove("hidden");
    loggedIn.classList.add("hidden");
    loggedIn.classList.remove("flex");
  }

  if (isAdmin()) {
    adminNav.classList.remove("hidden");
    adminMobileNav.classList.remove("hidden");
    adminAddCat.classList.remove("hidden");
  } else {
    adminNav.classList.add("hidden");
    adminMobileNav.classList.add("hidden");
    adminAddCat.classList.add("hidden");
    if (state.currentPage === "admin") navigateTo("home");
  }
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------
function navigateTo(page) {
  state.currentPage = page;
  document.querySelectorAll(".page-section").forEach((sec) => {
    sec.classList.toggle("hidden", sec.id !== `page-${page}`);
  });
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    const active = btn.dataset.page === page;
    const isAdminTab = btn.dataset.page === "admin";
    const hideAdmin = isAdminTab && !isAdmin() ? " hidden" : "";
    btn.className =
      "nav-btn px-3.5 py-2 rounded-lg text-sm font-semibold transition whitespace-nowrap " +
      (active
        ? "bg-emerald-600 text-white shadow-xs"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900") +
      hideAdmin;
  });

  if (page === "categories") renderCategoriesPage();
  if (page === "medicines") loadMedicines();
  if (page === "bioinformatics") loadBioinformaticsLab();
  if (page === "orders") loadOrders();
  if (page === "admin") loadAdminPanel();
}

// ---------------------------------------------------------------------------
// Categories & Medicines
// ---------------------------------------------------------------------------
async function loadCategories() {
  state.categories = await apiFetch("/categories");
  const selects = [
    document.getElementById("heroCategorySelect"),
    document.getElementById("medCategoryFilter"),
    document.getElementById("newMedCategory"),
  ];
  selects.forEach((sel) => {
    if (!sel) return;
    const isRequired = sel.id === "newMedCategory";
    sel.innerHTML = isRequired ? "" : '<option value="">All Categories</option>';
    state.categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat.category_id;
      opt.textContent = cat.name;
      sel.appendChild(opt);
    });
  });
  renderHomeCategories();
  renderCategoriesPage();
}

function categoryImageSrc(cat) {
  return cat.img_url || `images/${cat.category_id}.jpeg`;
}

function renderHomeCategories() {
  const grid = document.getElementById("homeCategoriesGrid");
  grid.innerHTML = state.categories
    .slice(0, 8)
    .map(
      (cat) => `
      <button
        type="button"
        onclick="openCategoryMedicines(${cat.category_id})"
        class="group overflow-hidden rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-md text-left transition flex flex-col"
      >
        <div class="relative h-28 w-full bg-emerald-50 overflow-hidden">
          <img
            src="${escapeHtml(categoryImageSrc(cat))}"
            alt="${escapeHtml(cat.name)}"
            onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
            class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
          <div class="hidden w-full h-full flex items-center justify-center text-3xl">
            ${CATEGORY_ICONS[cat.category_id] || "💊"}
          </div>
        </div>
        <div class="p-3.5">
          <h4 class="font-bold text-sm text-slate-900">${escapeHtml(cat.name)}</h4>
          <p class="text-xs text-slate-500 mt-1 line-clamp-2">${escapeHtml(cat.description || "")}</p>
        </div>
      </button>
    `
    )
    .join("");
}

function renderCategoriesPage() {
  const grid = document.getElementById("categoriesGrid");
  grid.innerHTML = state.categories
    .map(
      (cat) => `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-emerald-300 hover:shadow-sm transition">
        <div>
          <div class="relative h-40 w-full bg-emerald-50 overflow-hidden">
            <img
              src="${escapeHtml(categoryImageSrc(cat))}"
              alt="${escapeHtml(cat.name)}"
              onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
              class="w-full h-full object-cover"
            />
            <div class="hidden w-full h-full flex items-center justify-center text-4xl">
              ${CATEGORY_ICONS[cat.category_id] || "💊"}
            </div>
            <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 text-[11px] font-bold text-emerald-800 shadow-xs">
              #${cat.category_id}
            </span>
          </div>
          <div class="p-5 pb-3">
            <h3 class="font-bold text-base text-slate-900">${escapeHtml(cat.name)}</h3>
            <p class="text-xs text-slate-600 leading-relaxed mt-1">${escapeHtml(cat.description || "Clinical therapeutic category.")}</p>
          </div>
        </div>
        <div class="px-5 pb-5">
          <button
            type="button"
            onclick="openCategoryMedicines(${cat.category_id})"
            class="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition"
          >
            Browse Medicines &rarr;
          </button>
        </div>
      </div>
    `
    )
    .join("");
}

window.openCategoryMedicines = function (categoryId) {
  document.getElementById("medCategoryFilter").value = String(categoryId);
  navigateTo("medicines");
};

const DOSAGE_ICONS = {
  tablet: "💊",
  capsule: "💊",
  syrup: "🧪",
  injection: "💉",
  cream: "🧴",
  inhaler: "💨",
  drops: "💧",
  sachet: "🩹",
  device: "🩺",
};

function medicineCardHtml(med) {
  const inStock = med.stock_quantity > 0;
  const formIcon = DOSAGE_ICONS[med.dosage_form] || "💊";
  const rxBadge = med.requires_prescription
    ? '<span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">Rx Required</span>'
    : '<span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">OTC</span>';

  const stockBadge = inStock
    ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">In stock (${med.stock_quantity})</span>`
    : '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold">Out of stock</span>';

  const deleteBtn = isAdmin()
    ? `<button type="button" onclick="deleteMedicine(${med.medicine_id})" class="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition">Archive</button>`
    : "";

  return `
    <div class="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:shadow-md transition">
      <div class="space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            ${rxBadge}
            <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold capitalize">${formIcon} ${escapeHtml(med.dosage_form)}</span>
          </div>
          <span class="text-[11px] font-mono text-slate-400">${escapeHtml(med.sku)}</span>
        </div>
        <div>
          <h4 class="font-extrabold text-base text-slate-900">${escapeHtml(med.brand_name)}</h4>
          <p class="text-xs font-medium text-slate-600">${escapeHtml(med.generic_name)} &bull; ${escapeHtml(med.strength)}</p>
        </div>
        <div class="flex flex-wrap gap-1.5 text-[11px] text-slate-500">
          ${med.atc_code ? `<span class="px-2 py-0.5 bg-slate-100 rounded-md font-mono">ATC: ${escapeHtml(med.atc_code)}</span>` : ""}
          ${med.drugbank_id ? `<span class="px-2 py-0.5 bg-slate-100 rounded-md font-mono">${escapeHtml(med.drugbank_id)}</span>` : ""}
        </div>
      </div>

      <div class="space-y-3 pt-2 border-t border-slate-100">
        <div class="flex items-center justify-between">
          <span class="text-lg font-extrabold text-slate-900">Rs ${Number(med.unit_price).toFixed(2)}</span>
          ${stockBadge}
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            ${inStock ? "" : "disabled"}
            onclick="addToCart(${med.medicine_id})"
            class="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition"
          >
            ${inStock ? "Add to Cart" : "Out of Stock"}
          </button>
          <button
            type="button"
            onclick="openBioModal(${med.medicine_id})"
            class="px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition"
          >
            Bio / PGx
          </button>
          ${deleteBtn}
        </div>
      </div>
    </div>
  `;
}

async function loadMedicines() {
  const search = document.getElementById("medSearchInput").value.trim();
  const cat = document.getElementById("medCategoryFilter").value;
  const stock = document.getElementById("medStockFilter").value;
  const rx = document.getElementById("medRxFilter").value;

  const params = new URLSearchParams({ limit: "100" });
  if (search) params.set("search", search);
  if (cat) params.set("category_id", cat);
  if (stock) params.set("in_stock", stock);
  if (rx) params.set("requires_prescription", rx);

  const grid = document.getElementById("medicinesGrid");
  grid.innerHTML = '<p class="text-sm text-slate-500 col-span-full">Loading medicines...</p>';

  const meds = await apiFetch(`/medicines?${params.toString()}`);
  state.medicines = meds;
  if (!search && !cat && !stock && !rx) {
    state.allMedicinesForBio = meds;
  }

  document.getElementById("medCountText").textContent = `Showing ${meds.length} medicine(s)`;
  grid.innerHTML = meds.length
    ? meds.map(medicineCardHtml).join("")
    : '<p class="text-sm text-slate-500 col-span-full">No medicines match your filters.</p>';
}

async function loadHomeFeatured() {
  const meds = await apiFetch("/medicines?limit=8");
  state.allMedicinesForBio = await apiFetch("/medicines?limit=100");
  document.getElementById("homeMedicinesGrid").innerHTML = meds
    .slice(0, 4)
    .map(medicineCardHtml)
    .join("");
}

window.deleteMedicine = async function (medicineId) {
  if (!confirm("Soft-delete (archive) this medicine from the catalog?")) return;
  try {
    await apiFetch(`/medicines/${medicineId}`, { method: "DELETE" });
    showAlert("Medicine archived to soft_deleted_items.");
    await loadMedicines();
    await loadHomeFeatured();
  } catch (err) {
    showAlert(err.message, "error");
  }
};

// ---------------------------------------------------------------------------
// Shopping Cart + Real-Time Drug Interaction Safety Check
// ---------------------------------------------------------------------------
function saveCart() {
  localStorage.setItem("hs_cart", JSON.stringify(state.cart));
  renderCart();
}

window.addToCart = function (medicineId) {
  const med =
    state.medicines.find((m) => m.medicine_id === medicineId) ||
    state.allMedicinesForBio.find((m) => m.medicine_id === medicineId);
  if (!med) return;

  const existing = state.cart.find((item) => item.medicine_id === medicineId);
  if (existing) {
    if (existing.quantity + 1 > med.stock_quantity) {
      showAlert(`Only ${med.stock_quantity} left in stock for ${med.brand_name}.`, "error");
      return;
    }
    existing.quantity += 1;
  } else {
    state.cart.push({
      medicine_id: med.medicine_id,
      brand_name: med.brand_name,
      strength: med.strength,
      unit_price: Number(med.unit_price),
      requires_prescription: Boolean(med.requires_prescription),
      quantity: 1,
    });
  }
  saveCart();
  openCartDrawer();
};

window.updateCartQty = function (medicineId, delta) {
  const item = state.cart.find((i) => i.medicine_id === medicineId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((i) => i.medicine_id !== medicineId);
  }
  saveCart();
};

async function renderCart() {
  const badge = document.getElementById("cartBadge");
  const container = document.getElementById("cartItemsContainer");
  const subtotalEl = document.getElementById("cartSubtotal");
  const totalEl = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const alertBox = document.getElementById("cartInteractionAlert");
  const rxBox = document.getElementById("cartRxBox");

  const totalItems = state.cart.reduce((sum, i) => sum + i.quantity, 0);
  badge.textContent = String(totalItems);

  if (!state.cart.length) {
    container.innerHTML =
      '<p class="text-sm text-slate-500 text-center py-10">Your cart is empty. Add medicines from the catalog.</p>';
    subtotalEl.textContent = "Rs 0.00";
    totalEl.textContent = "Rs 0.00";
    checkoutBtn.disabled = true;
    alertBox.classList.add("hidden");
    rxBox.classList.add("hidden");
    return;
  }

  const hasRx = state.cart.some((i) => i.requires_prescription);
  rxBox.classList.toggle("hidden", !hasRx);

  checkoutBtn.disabled = false;
  let subtotal = 0;
  container.innerHTML = state.cart
    .map((item) => {
      const line = item.unit_price * item.quantity;
      subtotal += line;
      return `
        <div class="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
          <div>
            <p class="text-sm font-bold text-slate-900">${escapeHtml(item.brand_name)}</p>
            <p class="text-xs text-slate-500">${escapeHtml(item.strength)} &bull; Rs ${item.unit_price.toFixed(2)}</p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="updateCartQty(${item.medicine_id}, -1)" class="w-7 h-7 rounded-lg border border-slate-300 text-xs font-bold hover:bg-slate-100">-</button>
            <span class="text-xs font-bold w-5 text-center">${item.quantity}</span>
            <button type="button" onclick="updateCartQty(${item.medicine_id}, 1)" class="w-7 h-7 rounded-lg border border-slate-300 text-xs font-bold hover:bg-slate-100">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  subtotalEl.textContent = `Rs ${subtotal.toFixed(2)}`;
  totalEl.textContent = `Rs ${(subtotal + DELIVERY_FEE).toFixed(2)}`;

  if (state.cart.length >= 2) {
    try {
      const warnings = await apiFetch("/bioinformatics/check-interactions", {
        method: "POST",
        body: JSON.stringify({
          medicine_ids: state.cart.map((i) => i.medicine_id),
        }),
      });
      if (warnings.length) {
        alertBox.innerHTML =
          '<p class="font-extrabold">Drug-Drug Interaction Alert:</p>' +
          warnings
            .map(
              (w) =>
                `<p>&bull; <strong>${escapeHtml(w.medicine_a_name)} + ${escapeHtml(w.medicine_b_name)}</strong> (${w.severity.toUpperCase()}): ${escapeHtml(w.clinical_effect)}</p>`
            )
            .join("");
        alertBox.classList.remove("hidden");
      } else {
        alertBox.classList.add("hidden");
      }
    } catch {
      alertBox.classList.add("hidden");
    }
  } else {
    alertBox.classList.add("hidden");
  }
}

function openCartDrawer() {
  document.getElementById("cartDrawer").classList.remove("hidden");
  renderCart();
}

function closeCartDrawer() {
  document.getElementById("cartDrawer").classList.add("hidden");
}

// ---------------------------------------------------------------------------
// Bioinformatics Modal & Lab
// ---------------------------------------------------------------------------
window.openBioModal = async function (medicineId) {
  const modal = document.getElementById("bioModal");
  const title = document.getElementById("bioModalTitle");
  const sub = document.getElementById("bioModalSub");
  const body = document.getElementById("bioModalBody");

  modal.classList.remove("hidden");
  title.textContent = "Loading molecular profile...";
  sub.textContent = "";
  body.innerHTML = "";

  try {
    const data = await apiFetch(`/bioinformatics/medicines/${medicineId}`);
    const m = data.medicine;
    title.textContent = `${m.brand_name} (${m.generic_name})`;
    sub.textContent = `ATC: ${m.atc_code || "N/A"} | DrugBank: ${m.drugbank_id || "N/A"} | PubChem CID: ${m.pubchem_cid || "N/A"}`;

    const targetsHtml = data.targets.length
      ? data.targets
          .map(
            (t) => `
          <div class="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div class="flex items-center justify-between">
              <span class="font-bold text-emerald-900">${escapeHtml(t.gene_symbol)} — ${escapeHtml(t.protein_name)}</span>
              <span class="px-2 py-0.5 rounded-md bg-white text-[11px] font-mono border border-emerald-200">UniProt: ${escapeHtml(t.uniprot_id)}</span>
            </div>
            <p class="text-xs text-slate-700 mt-1"><strong>Action:</strong> ${escapeHtml(t.action_type)} &bull; <strong>Pathway:</strong> ${escapeHtml(t.pathway)}</p>
            <p class="text-xs text-slate-600 mt-1">${escapeHtml(t.mechanism_of_action)}</p>
          </div>`
          )
          .join("")
      : '<p class="text-xs text-slate-500">No molecular targets recorded yet.</p>';

    const pgxHtml = data.pharmacogenomics.length
      ? data.pharmacogenomics
          .map(
            (p) => `
          <div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
            <p class="font-bold text-amber-900">${escapeHtml(p.gene_symbol)} (${escapeHtml(p.variant_allele)}) — ${escapeHtml(p.phenotype)}</p>
            <p class="text-xs text-slate-700 mt-1">${escapeHtml(p.dosing_recommendation)}</p>
          </div>`
          )
          .join("")
      : '<p class="text-xs text-slate-500">No pharmacogenomics dosing rules recorded.</p>';

    const interHtml = data.interactions.length
      ? data.interactions
          .map(
            (i) => `
          <div class="p-3 rounded-xl bg-rose-50/70 border border-rose-200">
            <p class="font-bold text-rose-900">${escapeHtml(i.medicine_a_name)} + ${escapeHtml(i.medicine_b_name)} (${i.severity.toUpperCase()})</p>
            <p class="text-xs text-slate-700 mt-1">${escapeHtml(i.clinical_effect)}</p>
          </div>`
          )
          .join("")
      : '<p class="text-xs text-slate-500">No known drug-drug interactions recorded.</p>';

    body.innerHTML = `
      <div><h4 class="font-bold text-slate-900 mb-2">Molecular Targets</h4><div class="space-y-2">${targetsHtml}</div></div>
      <div><h4 class="font-bold text-slate-900 mb-2">Pharmacogenomics (PGx)</h4><div class="space-y-2">${pgxHtml}</div></div>
      <div><h4 class="font-bold text-slate-900 mb-2">Drug Interactions</h4><div class="space-y-2">${interHtml}</div></div>
    `;
  } catch (err) {
    body.innerHTML = `<p class="text-rose-600 text-xs">${escapeHtml(err.message)}</p>`;
  }
};

async function loadBioinformaticsLab() {
  if (!state.allMedicinesForBio.length) {
    state.allMedicinesForBio = await apiFetch("/medicines?limit=100");
  }
  const box = document.getElementById("interactionCheckboxes");
  box.innerHTML = state.allMedicinesForBio
    .map(
      (m) => `
      <label class="flex items-center gap-2 text-xs font-medium text-slate-700 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
        <input type="checkbox" class="bio-check-med rounded text-emerald-600" value="${m.medicine_id}" />
        <span class="truncate">${escapeHtml(m.brand_name)}</span>
      </label>
    `
    )
    .join("");

  await loadTargets();
  await loadPgx();
}

async function loadTargets() {
  const gene = document.getElementById("targetGeneSearch").value.trim();
  const q = gene ? `?gene_symbol=${encodeURIComponent(gene)}` : "";
  const rows = await apiFetch(`/bioinformatics/targets${q}`);
  document.getElementById("targetsList").innerHTML = rows.length
    ? rows
        .map(
          (t) => `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex justify-between items-center">
            <span class="text-xs font-extrabold text-emerald-800">${escapeHtml(t.gene_symbol)}</span>
            <span class="text-[11px] font-mono text-slate-500">${escapeHtml(t.uniprot_id)}</span>
          </div>
          <p class="text-xs font-semibold text-slate-800 mt-0.5">${escapeHtml(t.protein_name)}</p>
          <p class="text-[11px] text-slate-500 mt-0.5">Pathway: ${escapeHtml(t.pathway)}</p>
        </div>`
        )
        .join("")
    : '<p class="text-xs text-slate-500">No targets found.</p>';
}

async function loadPgx() {
  const gene = document.getElementById("pgxGeneSearch").value.trim();
  const q = gene ? `?gene_symbol=${encodeURIComponent(gene)}` : "";
  const rows = await apiFetch(`/bioinformatics/pharmacogenomics${q}`);
  document.getElementById("pgxList").innerHTML = rows.length
    ? rows
        .map(
          (p) => `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex justify-between items-center">
            <span class="text-xs font-extrabold text-amber-800">${escapeHtml(p.gene_symbol)} (${escapeHtml(p.variant_allele)})</span>
            <span class="text-[11px] font-semibold text-slate-600">${escapeHtml(p.phenotype)}</span>
          </div>
          <p class="text-xs text-slate-700 mt-1">${escapeHtml(p.dosing_recommendation)}</p>
        </div>`
        )
        .join("")
    : '<p class="text-xs text-slate-500">No PGx rules found.</p>';
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
async function loadOrders() {
  const list = document.getElementById("ordersList");
  const heading = document.getElementById("ordersHeading");
  const sub = document.getElementById("ordersSubheading");

  if (!state.user) {
    heading.textContent = "Orders";
    sub.textContent = "Sign in to view your pharmacy orders.";
    list.innerHTML =
      '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-600">Please sign in first to view or place orders.</div>';
    return;
  }

  heading.textContent = isAdmin() ? "All Pharmacy Orders (Admin)" : "My Orders";
  sub.textContent = isAdmin()
    ? "Manage statuses and track all customer orders."
    : `Showing orders for ${state.user.full_name}.`;

  const statusVal = document.getElementById("orderStatusFilter").value;
  const params = new URLSearchParams({ limit: "50" });
  if (!isAdmin()) params.set("customer_id", String(state.user.customer_id));
  if (statusVal) params.set("status", statusVal);

  list.innerHTML = '<p class="text-sm text-slate-500">Loading orders...</p>';
  const orders = await apiFetch(`/orders?${params.toString()}`);

  if (!orders.length) {
    list.innerHTML =
      '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">No orders found.</div>';
    return;
  }

  list.innerHTML = orders
    .map((o) => {
      const canDelete = o.status === "pending" || o.status === "cancelled";
      const adminStatusSelect = isAdmin()
        ? `
          <select onchange="updateOrderStatus(${o.order_id}, this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white">
            ${["pending", "confirmed", "dispatched", "delivered", "cancelled"]
              .map(
                (st) =>
                  `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`
              )
              .join("")}
          </select>
        `
        : "";
      const deleteBtn = canDelete
        ? `<button type="button" onclick="deleteOrder(${o.order_id})" class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold">Cancel / Delete</button>`
        : "";

      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class="text-xs font-bold text-emerald-700">Order #${o.order_id}</span>
              <h4 class="font-bold text-slate-900">${escapeHtml(o.customer_name)}</h4>
              <p class="text-xs text-slate-500">${new Date(o.ordered_at).toLocaleString()} &bull; Delivery: Rs ${Number(o.delivery_fee).toFixed(2)}</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold uppercase">${escapeHtml(o.status)}</span>
              ${adminStatusSelect}
              <button type="button" onclick="toggleOrderItems(${o.order_id})" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold">View Items</button>
              ${deleteBtn}
            </div>
          </div>
          <div id="order-items-${o.order_id}" class="hidden pt-3 border-t border-slate-100 text-xs space-y-1.5"></div>
        </div>
      `;
    })
    .join("");
}

window.toggleOrderItems = async function (orderId) {
  const box = document.getElementById(`order-items-${orderId}`);
  if (!box.classList.contains("hidden")) {
    box.classList.add("hidden");
    return;
  }
  const detail = await apiFetch(`/orders/${orderId}`);
  box.innerHTML =
    detail.items
      .map(
        (i) =>
          `<div class="flex justify-between"><span>${escapeHtml(i.medicine_name)} &times; ${i.quantity}</span><span class="font-semibold">Rs ${Number(i.line_total).toFixed(2)}</span></div>`
      )
      .join("") +
    `<div class="flex justify-between pt-2 border-t border-slate-100 font-bold text-slate-900"><span>Items Total</span><span>Rs ${Number(detail.items_total).toFixed(2)}</span></div>`;
  box.classList.remove("hidden");
};

window.updateOrderStatus = async function (orderId, newStatus) {
  try {
    await apiFetch(`/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ status: newStatus }),
    });
    showAlert(`Order #${orderId} updated to ${newStatus}.`);
    loadOrders();
  } catch (err) {
    showAlert(err.message, "error");
  }
};

window.deleteOrder = async function (orderId) {
  if (!confirm("Delete this order and restore stock (if pending)?")) return;
  try {
    await apiFetch(`/orders/${orderId}`, { method: "DELETE" });
    showAlert(`Order #${orderId} deleted and archived.`);
    loadOrders();
    loadMedicines();
  } catch (err) {
    showAlert(err.message, "error");
  }
};

// ---------------------------------------------------------------------------
// Admin Panel
// ---------------------------------------------------------------------------
async function loadAdminPanel() {
  if (!isAdmin()) return;
  if (!state.manufacturers.length) {
    state.manufacturers = await apiFetch("/manufacturers");
    const sel = document.getElementById("newMedManufacturer");
    sel.innerHTML = state.manufacturers
      .map((m) => `<option value="${m.manufacturer_id}">${escapeHtml(m.name)} (${escapeHtml(m.country)})</option>`)
      .join("");
  }
  await loadArchive();
}

async function loadArchive() {
  const rows = await apiFetch("/soft-deleted-items?limit=20");
  const list = document.getElementById("archiveList");
  list.innerHTML = rows.length
    ? rows
        .map(
          (r) => `
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 font-bold text-slate-800">
            <span>${escapeHtml(r.entity_type.toUpperCase())} #${r.entity_id}</span>
            <div class="flex items-center gap-2">
              <span class="text-slate-500 font-normal">${new Date(r.deleted_at).toLocaleString()}</span>
              ${
                r.entity_type === "medicine"
                  ? `<button type="button" onclick="restoreMedicine(${r.archive_id})" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold">Restore Medicine</button>`
                  : ""
              }
            </div>
          </div>
          <pre class="text-[11px] text-slate-600 overflow-x-auto">${escapeHtml(JSON.stringify(r.payload, null, 2))}</pre>
        </div>`
        )
        .join("")
    : '<p class="text-xs text-slate-500">No archived soft-deleted items yet.</p>';
}

window.restoreMedicine = async function (archiveId) {
  try {
    const res = await apiFetch(`/soft-deleted-items/${archiveId}/restore`, {
      method: "POST",
    });
    showAlert(res.detail || "Medicine restored.");
    await loadArchive();
    await loadHomeFeatured();
  } catch (err) {
    showAlert(err.message, "error");
  }
};

// ---------------------------------------------------------------------------
// Event Wiring
// ---------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", async () => {
  // Nav clicks
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.page));
  });
  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.jump));
  });
  document.getElementById("brandHomeBtn").addEventListener("click", () => navigateTo("home"));

  // Auth UI controls
  document.getElementById("openAuthBtn").addEventListener("click", () => {
    document.getElementById("authSection").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.getElementById("continueGuestBtn").addEventListener("click", () => {
    document.getElementById("authSection").classList.add("hidden");
  });
  document.getElementById("logoutBtn").addEventListener("click", () => {
    saveUser(null);
    document.getElementById("authSection").classList.remove("hidden");
    showAlert("Signed out.");
  });

  document.getElementById("tabLoginBtn").addEventListener("click", () => {
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("registerForm").classList.add("hidden");
    document.getElementById("tabLoginBtn").className =
      "flex-1 py-2 rounded-lg text-sm font-bold bg-emerald-600 text-white transition";
    document.getElementById("tabRegisterBtn").className =
      "flex-1 py-2 rounded-lg text-sm font-bold text-slate-600 hover:text-slate-900 transition";
  });
  document.getElementById("tabRegisterBtn").addEventListener("click", () => {
    document.getElementById("registerForm").classList.remove("hidden");
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("tabRegisterBtn").className =
      "flex-1 py-2 rounded-lg text-sm font-bold bg-emerald-600 text-white transition";
    document.getElementById("tabLoginBtn").className =
      "flex-1 py-2 rounded-lg text-sm font-bold text-slate-600 hover:text-slate-900 transition";
  });

  document.getElementById("demoCustomerBtn").addEventListener("click", () => {
    document.getElementById("tabLoginBtn").click();
    document.getElementById("loginEmail").value = "ayesha@example.com";
    document.getElementById("loginPassword").value = "demo123";
  });
  document.getElementById("demoAdminBtn").addEventListener("click", () => {
    document.getElementById("tabLoginBtn").click();
    document.getElementById("loginEmail").value = "admin@hussunshifa.com";
    document.getElementById("loginPassword").value = "admin123";
  });

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("authError");
    errEl.classList.add("hidden");
    try {
      const user = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: document.getElementById("loginEmail").value,
          password: document.getElementById("loginPassword").value,
        }),
      });
      saveUser(user);
      showAlert(`Welcome back, ${user.full_name} (${user.role})!`);
      if (state.currentPage === "orders") loadOrders();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove("hidden");
    }
  });

  document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("regError");
    errEl.classList.add("hidden");
    try {
      const user = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: document.getElementById("regName").value,
          city: document.getElementById("regCity").value,
          email: document.getElementById("regEmail").value,
          phone: document.getElementById("regPhone").value,
          allergies: document.getElementById("regAllergies").value || null,
          password: document.getElementById("regPassword").value,
        }),
      });
      saveUser(user);
      showAlert(`Account created! Welcome, ${user.full_name}.`);
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove("hidden");
    }
  });

  // Hero search
  document.getElementById("heroSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("medSearchInput").value =
      document.getElementById("heroSearchInput").value;
    document.getElementById("medCategoryFilter").value =
      document.getElementById("heroCategorySelect").value;
    navigateTo("medicines");
  });

  // Medicine filters
  ["medSearchInput", "medCategoryFilter", "medStockFilter", "medRxFilter"].forEach(
    (id) => {
      document.getElementById(id).addEventListener("input", () => loadMedicines());
      document.getElementById(id).addEventListener("change", () => loadMedicines());
    }
  );

  // Cart drawer
  document.getElementById("openCartBtn").addEventListener("click", openCartDrawer);
  document.getElementById("closeCartBtn").addEventListener("click", closeCartDrawer);
  document.getElementById("cartBackdrop").addEventListener("click", closeCartDrawer);

  document.getElementById("checkoutBtn").addEventListener("click", async () => {
    if (!state.user) {
      closeCartDrawer();
      document.getElementById("authSection").classList.remove("hidden");
      showAlert("Please sign in first to place an order.", "error");
      return;
    }
    try {
      let prescriptionId = null;
      const hasRx = state.cart.some((i) => i.requires_prescription);
      if (hasRx) {
        const doctorName = document.getElementById("rxDoctorName").value.trim();
        const rxNotes = document.getElementById("rxNotes").value.trim();
        if (doctorName.length < 2) {
          showAlert(
            "Please enter the prescribing doctor's name for Rx medicine(s) in your cart.",
            "error"
          );
          document.getElementById("rxDoctorName").focus();
          return;
        }
        const rx = await apiFetch("/prescriptions", {
          method: "POST",
          body: JSON.stringify({
            customer_id: state.user.customer_id,
            doctor_name: doctorName,
            notes: rxNotes || null,
          }),
        });
        prescriptionId = rx.prescription_id;
      }

      const order = await apiFetch("/orders", {
        method: "POST",
        body: JSON.stringify({
          customer_id: state.user.customer_id,
          prescription_id: prescriptionId,
          delivery_fee: DELIVERY_FEE,
          items: state.cart.map((i) => ({
            medicine_id: i.medicine_id,
            quantity: i.quantity,
          })),
        }),
      });
      state.cart = [];
      document.getElementById("rxDoctorName").value = "";
      document.getElementById("rxNotes").value = "";
      saveCart();
      closeCartDrawer();
      showAlert(
        prescriptionId
          ? `Order #${order.order_id} placed with Prescription #${prescriptionId}!`
          : `Order #${order.order_id} placed successfully!`
      );
      navigateTo("orders");
      loadHomeFeatured();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  // Bioinformatics modal & lab
  document.getElementById("closeBioModal").addEventListener("click", () => {
    document.getElementById("bioModal").classList.add("hidden");
  });
  document.getElementById("bioBackdrop").addEventListener("click", () => {
    document.getElementById("bioModal").classList.add("hidden");
  });
  document.getElementById("runInteractionCheckBtn").addEventListener("click", async () => {
    const ids = Array.from(document.querySelectorAll(".bio-check-med:checked")).map(
      (el) => Number(el.value)
    );
    const out = document.getElementById("interactionResults");
    if (ids.length < 2) {
      out.innerHTML =
        '<p class="text-xs font-semibold text-amber-700">Select at least 2 medicines to check interactions.</p>';
      return;
    }
    const rows = await apiFetch("/bioinformatics/check-interactions", {
      method: "POST",
      body: JSON.stringify({ medicine_ids: ids }),
    });
    out.innerHTML = rows.length
      ? rows
          .map(
            (w) => `
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs">
            <p class="font-bold text-rose-900">${escapeHtml(w.medicine_a_name)} + ${escapeHtml(w.medicine_b_name)} (${w.severity.toUpperCase()})</p>
            <p class="text-rose-800 mt-1">${escapeHtml(w.clinical_effect)}</p>
          </div>`
          )
          .join("")
      : '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">No known interactions detected among the selected medicines.</div>';
  });

  document.getElementById("targetGeneSearch").addEventListener("input", loadTargets);
  document.getElementById("pgxGeneSearch").addEventListener("input", loadPgx);

  // Orders filter
  document.getElementById("orderStatusFilter").addEventListener("change", loadOrders);

  // Admin forms
  document.getElementById("createCategoryForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await apiFetch("/categories", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("newCatName").value,
          description: document.getElementById("newCatDesc").value || null,
          img_url: document.getElementById("newCatImg").value || null,
        }),
      });
      e.target.reset();
      showAlert("Category created.");
      await loadCategories();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  document.getElementById("createMedicineForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await apiFetch("/medicines", {
        method: "POST",
        body: JSON.stringify({
          brand_name: document.getElementById("newMedBrand").value,
          generic_name: document.getElementById("newMedGeneric").value,
          sku: document.getElementById("newMedSku").value,
          category_id: Number(document.getElementById("newMedCategory").value),
          manufacturer_id: Number(document.getElementById("newMedManufacturer").value),
          dosage_form: document.getElementById("newMedForm").value,
          strength: document.getElementById("newMedStrength").value,
          unit_price: document.getElementById("newMedPrice").value,
          stock_quantity: Number(document.getElementById("newMedStock").value),
          atc_code: document.getElementById("newMedAtc").value || null,
          drugbank_id: document.getElementById("newMedDrugbank").value || null,
          requires_prescription: document.getElementById("newMedRx").checked,
        }),
      });
      e.target.reset();
      showAlert("New medicine added to catalog.");
      await loadHomeFeatured();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  document.getElementById("refreshArchiveBtn").addEventListener("click", loadArchive);
  document.getElementById("closeGlobalAlert").addEventListener("click", () => {
    document.getElementById("globalAlert").classList.add("hidden");
  });

  // Initial Load
  syncAuthUI();
  renderCart();
  navigateTo("home");
  try {
    await Promise.all([loadCategories(), loadHomeFeatured()]);
  } catch (err) {
    showAlert(`Cannot reach API at ${API_BASE}: ${err.message}`, "error");
  }
});
