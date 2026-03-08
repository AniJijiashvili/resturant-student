let section = document.getElementById("sectionnn");
let nav = document.querySelector("nav");
let currentCategoryId = null;

function getAll() {
    currentCategoryId = null;

  fetch("https://restaurant.stepprojects.ge/api/Products/GetAll")
    .then((response) => response.json())
    .then((data) => {
      section.innerHTML = "";
      data.forEach((item) => {
        section.innerHTML += cartPrint(item);
      });
      setupBasket();
    });
}

function cartPrint(product) {
  return `
    <div class="card" style="width: 18rem;" data-id="${
      product.id
    }"  data-price = "${product.price}">
  <img src="${product.image}" class="card-img-top" alt="product">
  <div class="card-body">
    <h5 class="card-title">${product.name}</h5>
    <p class="card-text">${product.price} $</p>
    <p class="card-text"> spiciness: ${product.spiciness} 🌶️</p>
    <p> vegetarian: ${product.vegeterian ? "✅" : "❌"} </p> 
    <p> nuts: ${product.nuts ? "✅" : "❌"} </p> 
    <input type="number" class="form-control quantity-input" value="1" min="1">
<button class="add-to-basket">Add to Basekt</button>

  </div>
</div>
    
    `;
}

getAll();

fetch("https://restaurant.stepprojects.ge/api/Categories/GetAll")
  .then((response) => response.json())
  .then((categories) => {
    categories.forEach((category) => {
      nav.innerHTML += `
        <button onclick="filtrationFunk(${category.id})"> ${category.name}</button>
        `;
    });
  });

function filtrationFunk(id) {
    currentCategoryId = id;

  fetch(`https://restaurant.stepprojects.ge/api/Categories/GetCategory/${id}`)
    .then((response) => response.json())
    .then((some) => {
      section.innerHTML = "";
      some.products.forEach((item) => {
        section.innerHTML += cartPrint(item);
      });
      setupBasket();
    });
}

function filter() {
  let vegetarian = document.getElementById("vegetarian").checked;
  let nuts = document.getElementById("nuts").checked;
  let spiciness = document.getElementById("spiciness").value;

  let url = `https://restaurant.stepprojects.ge/api/Products/GetFiltered?`;

 url += `vegeterian=${vegetarian}&nuts=${nuts}&`;
 if (spiciness !== "") {
  url += `spiciness=${spiciness}&`;
}
    if (currentCategoryId) url += `categoryId=${currentCategoryId}`;

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      section.innerHTML = "";
      data.forEach((item) => {
        section.innerHTML += cartPrint(item);
      });
    });
}

function reset() {
  document.getElementById("vegetarian").checked = false;
  document.getElementById("nuts").checked = false;
  document.getElementById("spiciness").value = "";
    document.querySelectorAll("nav button").forEach(btn => btn.classList.remove("active"));
  document.querySelector("nav button:first-child").classList.add("active");
  getAll();
}
function setupBasket() {
  const buttons = document.querySelectorAll(".add-to-basket");

  buttons.forEach((button) => {
    button.addEventListener("click", async (e) => {
      const card = e.target.closest(".card");
      const productId = parseInt(card.dataset.id);
      const pricePerUnit = parseFloat(card.dataset.price);
      const quantityInput = card.querySelector(".quantity-input");
      const quantity = parseInt(quantityInput.value);

      const payload = {
        productId,
        quantity,
        price: quantity * pricePerUnit,
      };

      try {
        const basketRes = await fetch(
          "https://restaurant.stepprojects.ge/api/Baskets/GetAll",
          {
            method: "GET",
            headers: {
              accept: "text/plain",
            },
          },
        );

        const basketItems = await basketRes.json();
        const existingItem = basketItems.find(
          (item) => item.product.id === productId,
        );

        let endpoint = "";
        let method = "";
        let successMessage = "";

        if (existingItem) {
          payload.quantity += existingItem.quantity;
          payload.price = payload.quantity * pricePerUnit;
          endpoint =
            "https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket";
          method = "PUT";
          successMessage = "რაოდენობა განახლდა კალათაში";
        } else {
          endpoint =
            "https://restaurant.stepprojects.ge/api/Baskets/AddToBasket";
          method = "POST";
          successMessage = "პროდუქტი დაემატა კალათაში";
        }

        const res = await fetch(endpoint, {
          method: method,
          headers: {
            "Content-Type": "application/json",
            accept: "text/plain",
          },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          alert(successMessage);
        } else {
          throw new Error("შეცდომა მოხდა");
        }
      } catch (error) {
        console.error(error);
        alert("დაფიქსირდა შეცდომა");
      }
    });
  });
}

setupBasket();


nav.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    document.querySelectorAll("nav button").forEach(btn => btn.classList.remove("active"));
    e.target.classList.add("active");
  }
});