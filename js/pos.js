// Point of Sale (POS) system functions

let orderItems = {};
let total = 0;

function initializePOS() {
    const menuItemsContainer = document.querySelector(".menu-items");
    const orderedItemsContainer = document.getElementById("ordered-items-container");
    const totalElement = document.querySelector(".total");
    const paymentInput = document.querySelector(".payment-input");
    const payButton = document.querySelector(".pay-btn");

    if (!orderedItemsContainer || !totalElement || !paymentInput || !payButton) {
        return; // POS elements not present
    }

    // Use event delegation for dynamically added product buttons
    if (menuItemsContainer) {
        menuItemsContainer.addEventListener("click", function (e) {
            if (e.target.classList.contains("add-btn")) {
                const button = e.target;
                const id = button.getAttribute("data-id");
                const name = button.getAttribute("data-name");
                const price = parseFloat(button.getAttribute("data-price"));
                const quantityInput = button.parentElement.previousElementSibling;
                const quantity = parseInt(quantityInput.value, 10);

                // Validate quantity - check if it's a valid number and greater than 0
                if (isNaN(quantity) || quantity <= 0 || quantityInput.value.trim() === '') {
                    alert("Please enter a quantity greater than 0.");
                    return; // Stop execution if invalid
                }

                // Update or add to order items
                if (orderItems[name]) {
                    orderItems[name].quantity += quantity;
                } else {
                    orderItems[name] = {
                        id: id,
                        price: price,
                        quantity: quantity,
                    };
                }

                // Clear quantity input
                quantityInput.value = '';

                // Update the UI
                updateOrderUI();
            }
        });
    }

    // Payment functionality
    payButton.addEventListener("click", function () {
        processPayment();
    });

    // Allow Enter key to process payment
    paymentInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            processPayment();
        }
    });

    // Initialize order UI
    updateOrderUI();
}

function updateOrderUI() {
    const orderedItemsContainer = document.getElementById("ordered-items-container");
    const totalElement = document.querySelector(".total");

    if (!orderedItemsContainer || !totalElement) return;

    // Clear the container
    orderedItemsContainer.innerHTML = "";

    // Reset total
    total = 0;

    // Add each item to the UI
    for (const [name, item] of Object.entries(orderItems)) {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const orderItemElement = document.createElement("div");
        orderItemElement.className = "ordered-item";
        orderItemElement.innerHTML = `
            <div class="ordered-item-name">${name}</div>
            <div class="ordered-item-qty">Qty: ${item.quantity}</div>
        `;

        orderedItemsContainer.appendChild(orderItemElement);
    }

    // Update total display
    totalElement.textContent = `Total: ${formatCurrency(total)}`;
}

function processPayment() {
    const paymentInput = document.querySelector(".payment-input");
    const paymentAmount = parseFloat(paymentInput.value);

    // Check if there are items in the order
    if (Object.keys(orderItems).length === 0) {
        alert("Please add items to the order before payment.");
        return;
    }

    // Validate payment amount
    if (isNaN(paymentAmount) || paymentAmount <= 0 || paymentInput.value.trim() === '') {
        alert("Please enter a valid payment amount.");
        return;
    }

    if (paymentAmount < total) {
        alert("Not enough balance. Please try again.");
        return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert("Session expired. Please login again.");
        window.location.href = 'index.html';
        return;
    }

    const change = paymentAmount - total;

    // Create order record
    const order = {
        id: getNextOrderId(),
        total_amount: total,
        payment_amount: paymentAmount,
        change_amount: change,
        cashier_id: currentUser.id,
        date_added: new Date().toISOString(),
        items: Object.entries(orderItems).map(([name, item]) => ({
            product_id: item.id,
            product_name: name,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.price * item.quantity
        }))
    };

    // Save order
    const orders = getOrders();
    orders.push(order);
    saveOrders(orders);

    // Show success message
    showModal(`Thanks for ordering! Here's your ${formatCurrency(change)} change.`);
    
    // Reset order after successful payment
    orderItems = {};
    updateOrderUI();
    paymentInput.value = "";
}

function showModal(message) {
    const modal = document.querySelector(".modal");
    const modalMessage = document.getElementById("modal-message");
    const closeBtn = document.querySelector(".close-btn");

    if (modal && modalMessage) {
        modalMessage.textContent = message;
        modal.style.display = "block";

        if (closeBtn) {
            closeBtn.onclick = function () {
                modal.style.display = "none";
            };
        }

        window.onclick = function (event) {
            if (event.target === modal) {
                modal.style.display = "none";
            }
        };
    }
}

// Initialize POS when DOM is ready
document.addEventListener("DOMContentLoaded", function () {
    initializePOS();
});

