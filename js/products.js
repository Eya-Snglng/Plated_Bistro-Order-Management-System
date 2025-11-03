// Product management functions

function addProduct(name, price, imageUrl, addedBy) {
    const products = getProducts();
    
    const newProduct = {
        id: getNextProductId(),
        name: name,
        price: parseFloat(price),
        image_url: imageUrl,
        added_by: addedBy,
        date_added: new Date().toISOString()
    };
    
    products.push(newProduct);
    saveProducts(products);
    
    return { success: true, product: newProduct };
}

function getAllProducts() {
    return getProducts();
}

function deleteProduct(productId) {
    const products = getProducts();
    const filteredProducts = products.filter(p => p.id !== parseInt(productId));
    saveProducts(filteredProducts);
    return { success: true };
}

function renderProducts() {
    const products = getAllProducts();
    const menuItemsContainer = document.querySelector('.menu-items');
    
    if (!menuItemsContainer) return;
    
    menuItemsContainer.innerHTML = '';
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        menuItemsContainer.appendChild(productCard);
    });
    
    // Reinitialize POS if it exists
    if (typeof initializePOS === 'function') {
        // Just update the order UI, event delegation handles the rest
        if (typeof updateOrderUI === 'function') {
            updateOrderUI();
        }
    }
}

function createProductCard(product) {
    const menuItem = document.createElement('div');
    menuItem.className = 'menu-item';
    
    menuItem.innerHTML = `
        <img src="${product.image_url}" alt="${product.name}" class="item-image" />
        <div class="item-details">
            <div class="item-name">${product.name}</div>
            <div class="item-price">${formatCurrency(product.price)}</div>
            <input
                type="number"
                placeholder="Enter how many"
                class="quantity-input"
                min="1"
            />
            <div class="button-container">
                <button
                    class="add-btn"
                    data-id="${product.id}"
                    data-name="${product.name}"
                    data-price="${product.price}"
                >
                    Add to order
                </button>
            </div>
        </div>
    `;
    
    return menuItem;
}

// Initialize products display on DOMContentLoaded (if not already called)
document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('.menu-items') && document.querySelector('.menu-items').innerHTML === '') {
        renderProducts();
    }
});

