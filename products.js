//fetch API,CRUD,DOM

const featuredList = document.getElementById("featured-list")
const productContainer = document.getElementById("products");
const productForm = document.getElementById("product-form");
const title = document.getElementById("title").value;
const price = Number(document.getElementById("price").value );
const image = document.getElementById("image").value;
const newProduct = { title, price,thumbnail: image};



console.log(productContainer)

//new input
//new input for creating a product
document.getElementById("product-form").addEventListener("submit", createProduct);

async function createProduct(event) {
    event.preventDefault();

   
    try {
        const response = await fetch("https://dummyjson.com/products/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newProduct)
        });

        const data = await response.json();
        console.log("Produkt skapad:", data);
        alert(`${data.title} skapades!`);
        

        productContainer.innerHTML = `
            <div class="product-card">
                <img src="${image}" alt="${title}">
                <h3>${data.title}</h3>
                <p>${data.price}$</p>
            </div>
      ` + productContainer.innerHTML;
            productForm.reset();

    } catch (error) {
        console.error(error);
    }
};
 allProducts.unshift(data);
        displayProducts(allProducts);

        //
        //the card
    data.products.forEach(product=>{
    productContainer.innerHTML += `
    <div class="card">
    <img src="${product.thumbnail}"alt="${product.title}">

    <h3>${product.title}</h3>
    <p>${product.description}</p>
    <p class="price">${product.price}$</p>

    <button type="button" class="cart-button" data-id="${product.id}">
      Lägg i varukorg <span aria-hidden="true">🛒</span>
    </button>

    <button type="button" class="favorite-button" data-id="${product.id}">
      Spara som favorit <span aria-hidden="true">♡</span>
    </button>

    <a class="details" href="product.html?id=${product.id}">Visa detaljer</a>
    </div>
    `;

});

//

//new input for updating a product
async function updateProduct(id) {

    try {

        const response = await fetch(`https://dummyjson.com/products/${id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: "Uppdaterad produkt"
                })
            }
        );

        const data = await response.json();

        console.log("Produkt uppdaterad:", data);

    } catch (error) {

        console.error(error);

    }
}

//new input for deleting a product
async function deleteProduct(id) {

    try {

        const response = await fetch(`https://dummyjson.com/products/${id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        console.log("Produkt borttagen:", data);

    } catch (error) {

        console.error(error);

    }
}
createProduct();
updateProduct(1);
deleteProduct(1);
//end of new input for creating, updating and deleting a product
//
//

async function getFeaturedProducts() {
   try{
    const response = await fetch("https://dummyjson.com/products?limit=4");
    const data = await response.json();
        displayProducts(data.products);

      featuredList.innerHTML ="";

        data.products.forEach(product => {
        featuredList.innerHTML += `
        <div class="card">
        <img src="${product.thumbnail}">
        <h3>${product.title}</h3>
        <p>${product.price}$</p>
        </div>
        `;

//getting crazy here still not working
    }
);

        productContainer.innerHTML = "";
        
        data.products.forEach(product=>{
        productContainer.innerHTML += `
        <div class="card">
        <img src="${product.thumbnail}" alt="${product.title}">
        <h3>${product.title}</h3>
        <p>${product.price}$</p>
        </div>
        `;

    });
}

//when error 

catch(error){
    productContainer.innerHTML =
        "<p>Kunde inte hämta produkter.</p>";

    console.error(error);

}}

getFeaturedProducts();


//get all category
async function getProducts() {
    const response = await fetch("https://dummyjson.com/products");
    const data = await response.json();
        displayProducts(data.products);
}

// show the catalog 
function displayProducts(products) {
    productContainer.innerHTML = "";

    products.forEach(product => {
        productContainer.innerHTML += `

    <div class="product-card">
    <img src="${product.thumbnail}">
    <h3>${product.title}</h3>
    <p>${product.price}$</p>
    <button onclick="addFavorite(${product.id})">Favorit</button>
    <button onclick="addToCart(${product.id})">Lägg i varukorg</button>
    <a href="product.html?id=${product.id}">Läs mer</a>
    <button onclick="updateProduct(${product.id})">Redigera</button>
    <button onclick="deleteProduct(${product.id})">Ta bort</button>
    </div>`;

    });

}

getProducts();



//localstorage for favorite
function getFavorites() {
    return JSON.parse(localStorage.getItem("favorites")) || [];
}

function saveFavorites(favorites) {
    localStorage.setItem("favorites", JSON.stringify(favorites));
}


//localstorage for cart
function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}





//before fetch 
//container.innerHTML ="<p>Laddar produkter...</p>";

//after fetch 
//container.innerHTML = "";``

