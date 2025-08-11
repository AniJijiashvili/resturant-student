async function loadBasket() {
    try {
      const res = await fetch(
        "https://restaurant.stepprojects.ge/api/Baskets/GetAll",
        {
          method: "GET",
          headers: {
            accept: "text/plain",
          },
        }
      );
  
      const data = await res.json();
      const container = document.getElementById("cart-container");
      const totalDisplay = document.getElementById("cart-total");
  
      container.innerHTML = "";
      let totalPrice = 0;
  
      data.forEach((item) => {
        const product = item.product;
        const quantity = item.quantity;
        const itemPrice = item.price;
  
        totalPrice += itemPrice;
  
        const itemHtml = `
            <div class='cart-item' data-id="${product.id}" data-price="${
          product.price
        }">
              <img src="${product.image}" alt="${product.name}">
              <div>
                <h3>${product.name}</h3>
                <p>ფასი: $${product.price}</p>
                <label>რაოდენობა:</label>
                <input type="number" min="1" value="${quantity}" class="quantity-update" />
                <button class="update-btn">განახლება</button>
                <button class="delete-btn">წაშლა</button>
                <p>სულ: $${itemPrice.toFixed(2)}</p>
              </div>
            </div>
          `;
  
        container.innerHTML += itemHtml;
      })
  
      totalDisplay.textContent = `სულ გადასახდელი: $${totalPrice.toFixed(2)}`;
  
      setupUpdateButtons();
      setupDeleteButtons();
    } catch (error) {
      console.error("Error loading basket", error);
      alert("დაფიქსირდა შეცდომა კალათის ჩატვირთვისას");
    }
  }
  
  function setupUpdateButtons() {
    const updateButtons = document.querySelectorAll(".update-btn");
  
    updateButtons.forEach((button) => {
      button.addEventListener("click", async (e) => {
        const cartItem = e.target.closest(".cart-item");
        const productId = parseInt(cartItem.dataset.id);
        const pricePerUnit = parseFloat(cartItem.dataset.price);
        const quantityInput = cartItem.querySelector(".quantity-update");
        const newQuantity = parseInt(quantityInput.value);
  
        const payload = {
          productId,
          quantity: newQuantity,
          price: newQuantity * pricePerUnit,
        };
  
        try {
          const res = await fetch(
            "https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket",
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                accept: "*/*",
              },
              body: JSON.stringify(payload),
            }
          );
  
          if (res.ok) {
            alert("განახლდა რაოდენობა");
            loadBasket();
          } else {
            throw new Error("ვერ განახლდა");
          }
        } catch (error) {
          console.error(error);
          alert("შეცდომა განახლებაში");
        }
      });
    });
  }
  
  function setupDeleteButtons() {
    const deleteButtons = document.querySelectorAll(".delete-btn");
  
    deleteButtons.forEach((button) => {
      button.addEventListener("click", async (e) => {
        const cartItem = e.target.closest(".cart-item");
        const productId = parseInt(cartItem.dataset.id);
  
        try {
          const res = await fetch(
            `https://restaurant.stepprojects.ge/api/Baskets/DeleteProduct/${productId}`,
            {
              method: "DELETE",
              headers: {
                accept: "*/*",
              },
            }
          );
  
          if (res.ok) {
            alert("წაიშალა კალათიდან");
            loadBasket();
          } else {
            throw new Error("წაშლა ვერ მოხერხდა");
          }
        } catch (error) {
          console.error(error);
          alert("შეცდომა წაშლაში");
        }
      });
    });
  }
  
  loadBasket();
  