const productContainer = document.getElementById("products");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const categoryFilter = document.getElementById("categoryFilter");

let allProducts = [];

async function getProducts() {
    try {
        productContainer.innerHTML =
            "<p class='loading'>Laddar produkter...</p>";

        const response = await fetch("https://dummyjson.com/products?limit=100");

        if (!response.ok) {
            throw new Error(`Kunde inte hämta produkter: ${response.status}`);
        }

        const data = await response.json();
        allProducts = data.products;
        displayProducts(allProducts);
    } catch (error) {
        productContainer.innerHTML =
            "<p>Kunde inte hämta produkter.</p>";
        console.error(error);
    }
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function displayProducts(products) {
    productContainer.innerHTML = "";

    if (products.length === 0) {
        productContainer.innerHTML = "<p>Inga produkter hittades.</p>";
        return;
    }

    products.forEach(product => {
        productContainer.innerHTML += `
            <div class="card">
                ${product.thumbnail ? `
                    <img src="${escapeHtml(product.thumbnail)}"
                         alt="${escapeHtml(product.title)}">
                ` : ""}

                <h3>${escapeHtml(product.title)}</h3>
                <p>${escapeHtml(product.description)}</p>
                <p class="price">${product.price}$</p>

                ${product.id > 0 ? `
                    <button type="button" class="cart-button" data-id="${product.id}">
                        Lägg i varukorg <span aria-hidden="true">🛒</span>
                    </button>

                    <button type="button" class="favorite-button" data-id="${product.id}">
                        Spara som favorit <span aria-hidden="true">♡</span>
                    </button>

                    <a class="details" href="product.html?id=${product.id}">Visa detaljer</a>
                ` : ""}
            </div>
        `;
    });
}

async function loadCategories() {
    const response = await fetch("https://dummyjson.com/products/categories");
    const categories = await response.json();

    categories.forEach(category => {
        categoryFilter.innerHTML += `
            <option value="${category.slug}">
                ${category.name}
            </option>
        `;
    });
}

loadCategories();

categoryFilter.addEventListener("change", () => {
    let filteredProducts = allProducts.filter(product =>
        product.title.toLowerCase().includes(searchInput.value.toLowerCase())
    );

    if (categoryFilter.value) {
        filteredProducts = filteredProducts.filter(product =>
            product.category === categoryFilter.value
        );
    }

    sortProducts(filteredProducts);
});

searchInput.addEventListener("input", () => {
    const searchValue = searchInput.value.toLowerCase();

    const filteredProducts = allProducts.filter(product =>
        product.title.toLowerCase().includes(searchValue)
    );

    sortProducts(filteredProducts);
});

sortSelect.addEventListener("change", () => {
    const filteredProducts = allProducts.filter(product =>
        product.title.toLowerCase().includes(searchInput.value.toLowerCase())
    );

    sortProducts(filteredProducts);
});

function sortProducts(products) {
    const sorted = [...products];

    if (sortSelect.value === "asc") {
        sorted.sort((a, b) => a.price - b.price);
    }

    if (sortSelect.value === "desc") {
        sorted.sort((a, b) => b.price - a.price);
    }

    displayProducts(sorted);
}

const productsLoaded = getProducts();
const productForm = document.getElementById("product-form");
const createButton = productForm.querySelector('button[type="submit"]');
let nextDemoProductId = -1;

productForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (createButton.disabled) {
        return;
    }

    const title = document.getElementById("title").value.trim();
    const price = document.getElementById("price").valueAsNumber;
    const description = document.getElementById("description").value.trim();
    const imageFile = document.getElementById("image").files[0];

    if (!title || !Number.isFinite(price) || price < 0) {
        alert("Fyll i produktnamn och ett giltigt pris.");
        return;
    }

    createButton.disabled = true;

    try {
        const response = await fetch("https://dummyjson.com/products/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, price, description })
        });

        if (!response.ok) {
            throw new Error(`Kunde inte skapa produkten: ${response.status}`);
        }

        const product = await response.json();
        await productsLoaded;

        allProducts.unshift({
            ...product,
            id: nextDemoProductId--,
            title,
            price,
            description,
            thumbnail: imageFile ? URL.createObjectURL(imageFile) : ""
        });

        searchInput.value = "";
        categoryFilter.value = "";
        sortSelect.value = "";
        displayProducts(allProducts);
        productForm.reset();
    } catch (error) {
        console.error(error);
        alert("Kunde inte skapa produkten. Försök igen.");
    } finally {
        createButton.disabled = false;
    }
});

productContainer.addEventListener("click", (event) => {
    const button = event.target.closest(".favorite-button");

    if (!button) {
        return;
    }

    const id = button.dataset.id;
    const favorites = JSON.parse(localStorage.getItem("favorites") ?? "[]");

    if (!favorites.includes(id)) {
        favorites.push(id);
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));
    button.textContent = "Sparad som favorit ✓";
});

productContainer.addEventListener("click", (event) => {
    const button = event.target.closest(".cart-button");

    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);
    const product = allProducts.find(product => product.id === id);

    if (!product) {
        return;
    }

    const cart = JSON.parse(localStorage.getItem("cart") ?? "[]");
    const existingProduct = cart.find(item => Number(item.id) === id);

    if (existingProduct) {
        existingProduct.quantity = Number(existingProduct.quantity ?? 1) + 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    button.textContent = "Tillagd i varukorgen ✓";
});