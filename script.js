// script.js
// Green Earth - Plant a Tree, Grow a Future
// Handles dynamic loading of categories, trees, cart, modal, and spinner

const API_BASE = "https://openapi.programming-hero.com/api";
const categoriesList = document.getElementById("categories-list");
const treesList = document.getElementById("trees-list");
const cartList = document.getElementById("cart-list");
const cartTotal = document.getElementById("cart-total");
const spinner = document.getElementById("spinner");
const modal = document.getElementById("modal");
const modalDetails = document.getElementById("modal-details");
const closeModalBtn = document.querySelector(".close-btn");

let categories = [];
let trees = [];
let cart = [];
let activeCategory = null;

// Show/hide spinner
function showSpinner(show) {
  spinner.classList.toggle("hidden", !show);
}

// Fetch categories
async function loadCategories() {
  showSpinner(true);
  try {
    const res = await fetch(`${API_BASE}/categories`);
    const data = await res.json();
    console.log("Categories API response (full):", data); // Debug log
    // Auto-detect first array property
    let found = false;
    for (const key of Object.keys(data)) {
      if (Array.isArray(data[key])) {
        categories = data[key];
        found = true;
        console.log(`Auto-detected categories property: ${key}`);
        if (categories.length > 0) {
          console.log("First category object:", categories[0]);
        } else {
          console.log("Categories array is empty.");
        }
        break;
      }
    }
    if (!found) categories = [];
  } catch (err) {
    console.error("Failed to load categories", err);
    categories = [];
  }
  renderCategories();
  showSpinner(false);
}

function renderCategories() {
  categoriesList.innerHTML = "";
  if (!categories || categories.length === 0) {
    categoriesList.innerHTML =
      '<div class="text-gray-500 text-center">No categories found.</div>';
    return;
  }
  // Auto-detect label and id property names
  const sample = categories[0];
  let labelKey = Object.keys(sample).find(
    (k) => typeof sample[k] === "string" && k.toLowerCase().includes("name")
  )
    ? Object.keys(sample).find((k) => typeof sample[k] === "string")
    : null;
  let idKey =
    Object.keys(sample).find((k) => k.toLowerCase().includes("id")) ||
    Object.keys(sample).find(
      (k) => typeof sample[k] === "string" && k !== labelKey
    );

  // All Trees button at the top
  const allBtn = document.createElement("button");
  allBtn.textContent = "All Trees";
  allBtn.className = `w-full text-left px-4 py-2 rounded-lg transition font-semibold
    ${
      !activeCategory
        ? "bg-green-600 text-white"
        : "bg-transparent text-green-700 hover:bg-green-100"
    }`;
  allBtn.style.border = "none";
  allBtn.onclick = () => {
    activeCategory = null;
    renderCategories();
    loadTrees();
  };
  categoriesList.appendChild(allBtn);

  // Render each category
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.textContent = cat[labelKey] || cat[idKey] || "Category";
    btn.className = `w-full text-left px-4 py-2 rounded-lg transition font-semibold
      ${
        activeCategory === cat[idKey]
          ? "bg-green-600 text-white"
          : "bg-transparent text-green-700 hover:bg-green-100"
      }`;
    btn.style.border = "none";
    btn.onclick = () => {
      activeCategory = cat[idKey];
      renderCategories();
      loadTrees(cat[idKey]);
    };
    categoriesList.appendChild(btn);
  });
}

// Fetch trees
async function loadTrees(categoryId) {
  showSpinner(true);
  let url = `${API_BASE}/plants`;
  if (categoryId) url = `${API_BASE}/category/${categoryId}`;
  const res = await fetch(url);
  const data = await res.json();
  console.log("API response:", data); // Add this line
  // Use data.plants instead of data.data
  trees = Array.isArray(data.plants) ? data.plants : [];
  renderTrees();
  showSpinner(false);
}
function renderTrees() {
  treesList.innerHTML = "";
  if (!trees || trees.length === 0) {
    treesList.innerHTML =
      '<div class="col-span-3 text-center text-black-700">No trees found.</div>';
    return;
  }
  trees.forEach((tree) => {
    const card = document.createElement("div");
    card.className =
      "card bg-white rounded-xl shadow-lg p-4 flex flex-col hover:shadow-2xl transition";
    card.innerHTML = `
      <div class="h-32 w-full bg-gray-100 rounded mb-3 flex items-center justify-center overflow-hidden">
        <img src="${tree.image || ""}" alt="${
      tree.name
    }" class="h-full w-full object-cover" onerror="this.style.display='none'">
      </div>
      <h3 class="font-bold text-lg cursor-pointer hover:text-green-700 text-[#222]" data-id="${
        tree.id
      }">${tree.name}</h3>
      <p class="font-semibold text-gray-600 text-sm mt-1 mb-2">A fast-growing tropical tree that produces delicious, juicy mangoes during summer. Its dense green</p>
      <div class="flex items-center justify-between mb-2">
        <span class="badge mb-0" style="background-color:#D1FADF;color:#15803D;font-weight:500;border:none;">${
          tree.category || ""
        }</span>
        <span class="font-bold text-black text-right">৳${tree.price || 0}</span>
      </div>
      <button class="btn btn-success w-full mt-2 rounded-full add-to-cart" data-id="${
        tree.id
      }"><i class="fa fa-cart-plus"></i> Add to Cart</button>
    `;
    // Modal on name click
    card.querySelector("h3").onclick = () => showTreeModal(tree.id);
    // Add to cart
    card.querySelector(".add-to-cart").onclick = () => addToCart(tree);
    treesList.appendChild(card);
  });
}

// Modal
async function showTreeModal(id) {
  try {
    showSpinner(true);

    const res = await fetch(`${API_BASE}/plant/${id}`);
    const data = await res.json();

    console.log("Tree details API response:", data);

    // ✅ tree details are inside data.plants
    const tree = data.plants;

    modalDetails.innerHTML = `
      <div style="background:#F3F4F6; border-radius:16px; padding:24px; max-width:540px; margin:auto;">
        <h2 class="text-2xl font-extrabold mb-4 text-black">${
          tree.name || "Unnamed Tree"
        }</h2>
        <img src="${tree.image || ""}" alt="${
      tree.name || "Tree"
    }" class="w-full rounded-xl mb-4 max-h-64 object-cover">
        <div class="mb-2"><span class="font-bold text-black">Category:</span> <span class="text-gray-700">${
          tree.category || "Unknown"
        }</span></div>
        <div class="mb-2"><span class="font-bold text-black">Price:</span> <span class="text-gray-700">৳${
          tree.price || 0
        }</span></div>
        <div class="mb-2"><span class="font-bold text-black">Description:</span> <span class="text-gray-700">${
          tree.description || "No description available."
        }</span></div>
        <div class="flex justify-end mt-6">
          <label for="tree-modal" class="btn btn-sm btn-outline bg-gray-200 text-black border-none">Close</label>
        </div>
      </div>
    `;

    document.getElementById("tree-modal").checked = true; // open modal
  } catch (err) {
    console.error("Failed to load tree details", err);
    modalDetails.innerHTML =
      "<p class='text-red-500'>Failed to load tree details.</p>";
  } finally {
    showSpinner(false);
  }
}

// Cart
function addToCart(tree) {
  const found = cart.find((item) => item.id === tree.id);
  if (found) found.qty++;
  else cart.push({ ...tree, qty: 1 });
  renderCart();
}
function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  renderCart();
}
function renderCart() {
  cartList.innerHTML = "";
  let total = 0;
  cart.forEach((item) => {
    total += (item.price || 0) * item.qty;
    const li = document.createElement("li");
    li.className = "bg-[#F0FDF4] rounded px-2 py-2 mb-2";
    li.innerHTML = `
      <div class="w-full flex justify-between items-center">
        <span class="font-bold text-black text-left">${item.name}</span>
        <button class="btn btn-xs btn-error ml-2" title="Remove"><i class="fa fa-times"></i></button>
      </div>
      <span class="block font-semibold text-black text-left mt-1">৳${item.price} × ${item.qty}</span>
    `;
    li.querySelector("button").onclick = () => removeFromCart(item.id);
    cartList.appendChild(li);
  });
  // Set total with black bold style
  cartTotal.parentElement.classList.add("font-bold", "text-black");
  cartTotal.textContent = `৳${total}`;
}

// Form
const plantForm = document.getElementById("plant-form");
if (plantForm) {
  plantForm.onsubmit = (e) => {
    e.preventDefault();
    showSpinner(true);
    setTimeout(() => {
      showSpinner(false);
      plantForm.reset();
      alert("Thank you for your donation!");
    }, 2500);
  };
}

// Initial load
loadCategories();
loadTrees();
