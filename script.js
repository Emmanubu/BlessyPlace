
/* === Cart + Popups (integrated item-added popup) === */
let cart = JSON.parse(localStorage.getItem('cart')) || [];

const cartItemsList = document.getElementById('cart-items');
const cartTotalDisplay = document.getElementById('cart-total');

const confirmRemovePopup = document.getElementById('confirm-remove'); // button element (if present)
const confirmClearPopup = document.getElementById('confirm-clear-popup'); // overlay
const orderSummaryPopup = document.getElementById('order-summary-popup');
const successPopup = document.getElementById('success-popup');

// ITEM-ADDED POPUP ELEMENTS (your provided HTML)
const itemAddedPopup = document.getElementById('item-added-popup');
const popupCartItems = document.getElementById('popup-cart-items');
const popupCartTotal = document.getElementById('popup-cart-total');

let removeIndex = null;

/* Update cart UI and localStorage */
function updateCartDisplay() {
  if (!cartItemsList) return;
  cartItemsList.innerHTML = '';
  let total = 0;

  cart.forEach((item, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      ${item.name} x${item.quantity} - ₦${item.price * item.quantity}
      <button onclick="decreaseQuantity(${index})">➖</button>
      <button onclick="increaseQuantity(${index})">➕</button>
      <button onclick="confirmRemoveItem(${index})">❌</button>
    `;
    cartItemsList.appendChild(li);
    total += item.price * item.quantity;
  });

  cartTotalDisplay && (cartTotalDisplay.textContent = total);
  localStorage.setItem('cart', JSON.stringify(cart));

  const clearBtn = document.getElementById('clear-cart');
  const checkoutBtn = document.getElementById('checkout-btn');
  if (clearBtn) clearBtn.disabled = cart.length === 0;
  if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;
}

/* Show the item-added popup and populate it */
function showItemAddedPopup() {
  if (!itemAddedPopup) return;
  // populate list
  if (popupCartItems) {
    popupCartItems.innerHTML = '';
    let total = 0;
    cart.forEach(it => {
      const li = document.createElement('li');
      li.textContent = `${it.name} x${it.quantity} - ₦${it.price * it.quantity}`;
      popupCartItems.appendChild(li);
      total += it.price * it.quantity;
    });
    if (popupCartTotal) popupCartTotal.textContent = total;
  }

  // display (use flex to match overlay centering)
  itemAddedPopup.style.display = 'flex';

  // auto-hide after 3s
  clearTimeout(itemAddedPopup._hideTimeout);
  itemAddedPopup._hideTimeout = setTimeout(() => {
    itemAddedPopup.style.display = 'none';
  }, 3000);

  // absolute fallback: force hide after 60s max
  clearTimeout(itemAddedPopup._forceHide);
  itemAddedPopup._forceHide = setTimeout(() => {
    if (itemAddedPopup.style.display !== 'none') itemAddedPopup.style.display = 'none';
  }, 60000);
}

/* Add to cart */
function addToCart(name, price) {
  const existingItem = cart.find(item => item.name === name);
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({ name, price, quantity: 1 });
  }
  updateCartDisplay();
  showItemAddedPopup(); // <-- integrated here
}

/* Remove flow */
function confirmRemoveItem(index) {
  removeIndex = index;
  const removePopup = document.getElementById('remove-popup');
  if (removePopup) removePopup.style.display = 'block';
}
function removeItem(index) {
  cart.splice(index, 1);
  updateCartDisplay();
}

/* Quantity controls */
function decreaseQuantity(index) {
  if (!cart[index]) return;
  if (cart[index].quantity > 1) {
    cart[index].quantity--;
  } else {
    confirmRemoveItem(index);
    return;
  }
  updateCartDisplay();
}
function increaseQuantity(index) {
  if (!cart[index]) return;
  cart[index].quantity++;
  updateCartDisplay();
}

/* wire up .add-to-cart buttons (works if buttons exist on page) */
document.querySelectorAll('.add-to-cart').forEach(button => {
  const name = button.dataset.name;
  const price = parseInt(button.dataset.price);

  if (name && Number.isFinite(price)) {
    button.addEventListener('click', () => addToCart(name, price));
  } else {
    button.addEventListener('click', () => {
      const card = button.closest('.card') || button.closest('.menu-item');
      const productName = card?.querySelector('h3')?.innerText || 'Item';
      const priceText = card?.querySelector('p, strong')?.innerText || '';
      const productPrice = parseInt(priceText.replace(/[^\d]/g, '')) || 0;
      addToCart(productName, productPrice);
    });
  }
});

/* Clear cart confirmation */
const clearCartBtn = document.getElementById('clear-cart');
if (clearCartBtn) {
  clearCartBtn.onclick = () => {
    if (cart.length === 0) {
      alert("🛒 Your cart is already empty.");
      return;
    }
    if (confirmClearPopup) confirmClearPopup.style.display = 'block';
  };
}
const confirmClearBtn = document.getElementById('confirm-clear');
if (confirmClearBtn) {
  confirmClearBtn.onclick = () => {
    cart = [];
    localStorage.removeItem('cart');
    updateCartDisplay();
    if (confirmClearPopup) confirmClearPopup.style.display = 'none';
  };
}
const cancelClearBtn = document.getElementById('cancel-clear');
if (cancelClearBtn) {
  cancelClearBtn.onclick = () => {
    if (confirmClearPopup) confirmClearPopup.style.display = 'none';
  };
}

/* Confirm remove buttons */
const confirmRemoveBtn = document.getElementById('confirm-remove');
if (confirmRemoveBtn) {
  confirmRemoveBtn.onclick = () => {
    if (removeIndex !== null) {
      removeItem(removeIndex);
      removeIndex = null;
    }
    const removePopup = document.getElementById('remove-popup');
    if (removePopup) removePopup.style.display = 'none';
  };
}
const cancelRemoveBtn = document.getElementById('cancel-remove');
if (cancelRemoveBtn) {
  cancelRemoveBtn.onclick = () => {
    const removePopup = document.getElementById('remove-popup');
    if (removePopup) removePopup.style.display = 'none';
    removeIndex = null;
  };
}

/* Order summary */
function showOrderSummary() {
  if (cart.length === 0) {
    alert("🛒 You can't checkout with an empty cart.");
    return;
  }

  const summaryItems = document.getElementById('summary-items');
  const summaryTotal = document.getElementById('summary-total');
  if (!summaryItems || !summaryTotal) return;

  summaryItems.innerHTML = '';
  let total = 0;

  cart.forEach(item => {
    const li = document.createElement('li');
    li.textContent = `${item.name} x${item.quantity} - ₦${item.price * item.quantity}`;
    summaryItems.appendChild(li);
    total += item.price * item.quantity;
  });

  summaryTotal.textContent = total;
  if (orderSummaryPopup) orderSummaryPopup.style.display = 'block';
}
const checkoutBtn = document.getElementById('checkout-btn');
if (checkoutBtn) checkoutBtn.onclick = showOrderSummary;
const closeSummaryBtn = document.getElementById('close-summary');
if (closeSummaryBtn) closeSummaryBtn.onclick = () => {
  if (orderSummaryPopup) orderSummaryPopup.style.display = 'none';
};

/* Success popup (order sent) */
function showSuccessPopup() {
  if (!successPopup) return;
  successPopup.style.display = 'block';
  // keep visible for a long duration if you wanted (360000 = 6 minutes)
  clearTimeout(successPopup._hideTimeout);
  successPopup._hideTimeout = setTimeout(() => {
    successPopup.style.display = 'none';
  }, 5000); // show 5s by default (change as needed)
}
const closeSuccessBtn = document.getElementById('close-success');
if (closeSuccessBtn) closeSuccessBtn.onclick = () => {
  if (successPopup) successPopup.style.display = 'none';
};

/* Send order to WhatsApp */
const confirmSendBtn = document.getElementById('confirm-send');
if (confirmSendBtn) {
  confirmSendBtn.onclick = () => {
    const summary = cart.map(item => `${item.name} x${item.quantity} - ₦${item.price * item.quantity}`).join('%0A');
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const message = `*ORDER SUMMARY*%0A${summary}%0A%0A*Total:* ₦${total}`;

    // open WhatsApp in new tab
    window.open(`https://wa.me/2348032011621?text=${message}`, '_blank');

    // clear cart and update UI
    cart = [];
    localStorage.removeItem('cart');
    updateCartDisplay();
    if (orderSummaryPopup) orderSummaryPopup.style.display = 'none';

    // show success popup (short visible)
    showSuccessPopup();
  };
}

/* Hook all wa.me links to also show success popup a short while after click (non-blocking) */
document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
  link.addEventListener('click', () => {
    // allow new tab open immediately, then show popup on current page
    setTimeout(() => {
      showSuccessPopup();
    }, 2000);
  });
});

/* initial render */
updateCartDisplay();

