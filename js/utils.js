// Utility functions for localStorage data management

// Storage keys
const STORAGE_KEYS = {
    USERS: 'order_mgmt_users',
    PRODUCTS: 'order_mgmt_products',
    ORDERS: 'order_mgmt_orders',
    CURRENT_USER: 'order_mgmt_current_user'
};

// Initialize default super admin account if no users exist
function initializeDefaultUsers() {
    const users = getUsers();
    if (users.length === 0) {
        const defaultSuperAdmin = {
            id: 1,
            username: 'superadmin',
            password: 'superadmin123', // In production, this should be hashed
            role: 'superadmin',
            is_suspended: false,
            date_added: new Date().toISOString(),
            created_by: null
        };
        users.push(defaultSuperAdmin);
        saveUsers(users);
    }
}

// Users management
function getUsers() {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function getUserById(id) {
    const users = getUsers();
    return users.find(u => u.id === parseInt(id));
}

function getNextUserId() {
    const users = getUsers();
    return users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
}

// Products management
function getProducts() {
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [];
}

function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

function getProductById(id) {
    const products = getProducts();
    return products.find(p => p.id === parseInt(id));
}

function getNextProductId() {
    const products = getProducts();
    return products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
}

// Orders management
function getOrders() {
    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
}

function saveOrders(orders) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

function getOrderById(id) {
    const orders = getOrders();
    return orders.find(o => o.id === parseInt(id));
}

function getNextOrderId() {
    const orders = getOrders();
    return orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1;
}

// Current user session
function getCurrentUser() {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
}

function setCurrentUser(user) {
    if (user) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
}

function logout() {
    setCurrentUser(null);
    window.location.href = 'index.html';
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format currency (PHP)
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP'
    }).format(amount);
}

// Initialize default products if none exist
function initializeDefaultProducts() {
    const products = getProducts();
    if (products.length === 0) {
        const defaultProducts = [
            {
                id: 1,
                name: 'Handmade Ricotta Agnolotti',
                price: 980,
                image_url: 'img/dishes_4.jpg',
                added_by: 1,
                date_added: new Date().toISOString()
            },
            {
                id: 2,
                name: 'Seared Scallops & Pea Purée',
                price: 1200,
                image_url: 'img/dishes_2.jpg',
                added_by: 1,
                date_added: new Date().toISOString()
            },
            {
                id: 3,
                name: 'Black Truffle Risotto',
                price: 1350,
                image_url: 'img/dishes_3.jpg',
                added_by: 1,
                date_added: new Date().toISOString()
            },
            {
                id: 4,
                name: 'Nordic Steelhead Trout',
                price: 1250,
                image_url: 'img/dishes_6.jpg',
                added_by: 1,
                date_added: new Date().toISOString()
            },
            {
                id: 5,
                name: 'Lobster Bisque',
                price: 890,
                image_url: 'img/dishes_1.jpg',
                added_by: 1,
                date_added: new Date().toISOString()
            },
            {
                id: 6,
                name: 'Iberico Pork Belly',
                price: 1400,
                image_url: 'img/dishes_7.jpg',
                added_by: 1,
                date_added: new Date().toISOString()
            },
            {
                id: 7,
                name: 'Basque Cheesecake',
                price: 650,
                image_url: 'img/dishes_8.jpg',
                added_by: 1,
                date_added: new Date().toISOString()
            },
            {
                id: 8,
                name: 'Dark Chocolate Soufflé',
                price: 700,
                image_url: 'img/dishes_9.jpg',
                added_by: 1,
                date_added: new Date().toISOString()
            }
        ];
        saveProducts(defaultProducts);
    }
}

// Initialize on load
function initStorage() {
    initializeDefaultUsers();
    initializeDefaultProducts();
}

