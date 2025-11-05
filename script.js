const url = 'https://690208e6b208b24affe4b98a.mockapi.io/products';

let editingId = null; 


async function getProducts() {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch products");
        const data = await response.json();
        const products = document.querySelector(".products");
        products.innerHTML = ""; 
        data.forEach(el => {
            const card = document.createElement("div");
            card.classList.add("card");
            card.innerHTML = `
                <img src="${el.avatar}" alt="${el.name}">
                <div style="display:grid; justify-content:space-between; font-size:18px;">
                    <b>${el.name}</b>
                    <p>${el.price}$</p>
                </div>
                <p style="width:370px;margin-top:8px;">${el.description}</p>
                <button class="edit-btn" onclick="editProduct(${el.id}, '${el.name}', ${el.price}, '${el.avatar}', '${el.description}')">Edit</button>
                <button class="delete-btn" onclick="deleteProduct(${el.id})">Delete</button>
            `;
            products.append(card);
        });
    } catch (err) {
        console.error("Error fetching products:", err);
    }
}

async function saveProduct(event) {
    event.preventDefault();
    const name = document.getElementById("name").value;
    const price = document.getElementById("price").value;
    const image = document.getElementById("image").value;
    const description = document.getElementById("description").value;

    const product = { name, price: parseFloat(price), avatar: image, description };

    try {
        let response;
        if (editingId) {
            response = await fetch(`${url}/${editingId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(product)
            });
        } else {
            response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(product)
            });
        }
        if (!response.ok) throw new Error(`Failed to ${editingId ? "update" : "create"} product`);
        closeModal();
        getProducts(); 
    } catch (err) {
        console.error(`Error ${editingId ? "updating" : "creating"} product:`, err);
    }
}


function editProduct(id, name, price, image, description) {
    editingId = id;
    document.getElementById("modalTitle").textContent = "Edit Product";
    document.getElementById("name").value = name;
    document.getElementById("price").value = price;
    document.getElementById("image").value = image;
    document.getElementById("description").value = description;
    document.querySelector(".modal").classList.remove("hidden");
}

async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
        const response = await fetch(`${url}/${id}`, {
            method: "DELETE"
        });
        if (!response.ok) throw new Error("Failed to delete product");
        getProducts(); 
    } catch (err) {
        console.error("Error deleting product:", err);
    }
}

function closeModal() {
    editingId = null;
    document.getElementById("modalTitle").textContent = "New Product";
    document.getElementById("productForm").reset();
    document.querySelector(".modal").classList.add("hidden");
}

const addBtn = document.getElementById("addProduct");

addBtn.addEventListener("click", () => {
    document.getElementById("modalTitle").textContent = "New Product";
    document.getElementById("productForm").reset();
    document.querySelector(".modal").classList.remove("hidden");
});

document.getElementById("productForm").addEventListener("submit", saveProduct);

document.getElementById("cancelModal").addEventListener("click", closeModal);


document.getElementById("searchInput").addEventListener("input", async (e) => {
    const searchTerm = e.target.value.toLowerCase();
    try {
        const response = await fetch(url);
        const data = await response.json();
        const filtered = data.filter(
            el => el.name.toLowerCase().includes(searchTerm) || el.description.toLowerCase().includes(searchTerm)
        );
        const products = document.querySelector(".products");
        products.innerHTML = "";
        filtered.forEach(el => {
            const card = document.createElement("div");
            card.classList.add("card");
            card.innerHTML = `
                <img src="${el.avatar}" alt="${el.name}">
                <div style="display:grid; justify-content:space-between; font-size:18px;">
                    <b>${el.name}</b>
                    <p>${el.price}$</p>
                </div>
                <p style="width:370px;margin-top:8px;">${el.description}</p>
                <button class="edit-btn" onclick="editProduct(${el.id}, '${el.name}', ${el.price}, '${el.avatar}', '${el.description}')">Edit</button>
                <button class="delete-btn" onclick="deleteProduct(${el.id})">Delete</button>
            `;
            products.append(card);
        });
    } catch (err) {
        console.error("Error searching products:", err);
    }
});


getProducts();