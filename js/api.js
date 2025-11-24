// API module for Vasus Digital Sales System

// Base API configuration
const API_BASE = CONFIG.apiUrl;

// Generic API request function
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
        ...options
    };

    try {
        const response = await fetch(url, defaultOptions);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data;
        
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

// Dashboard Statistics API
async function fetchDashboardStats() {
    try {
        return await apiRequest('/dashboard-stats');
    } catch (error) {
        // Return mock data for development/demo
        console.warn('Using mock dashboard stats');
        return {
            success: true,
            data: {
                totalProducts: 3,
                totalCustomers: 2,
                totalOrders: 0,
                totalRevenue: 0
            }
        };
    }
}

// Products API
async function fetchProducts() {
    try {
        return await apiRequest('/products');
    } catch (error) {
        // Return mock data for development/demo
        console.warn('Using mock products data');
        return {
            success: true,
            data: [
                {
                    product_id: 1,
                    sku: 'BP-001',
                    product_name: 'Brake Pad Set Premium',
                    category: 'Brake Pads',
                    unit_price: 2450.00,
                    stock_quantity: 245,
                    image_url: 'https://via.placeholder.com/300x200?text=Brake+Pad+Set+Premium',
                    created_at: new Date().toISOString()
                },
                {
                    product_id: 2,
                    sku: 'DR-002',
                    product_name: 'Disc Rotor Standard',
                    category: 'Disc Rotors',
                    unit_price: 1850.00,
                    stock_quantity: 128,
                    image_url: 'https://via.placeholder.com/300x200?text=Disc+Rotor+Standard',
                    created_at: new Date().toISOString()
                },
                {
                    product_id: 3,
                    sku: 'BC-003',
                    product_name: 'Brake Caliper Assembly',
                    category: 'Calipers',
                    unit_price: 3200.00,
                    stock_quantity: 8,
                    image_url: 'https://via.placeholder.com/300x200?text=Brake+Caliper+Assembly',
                    created_at: new Date().toISOString()
                }
            ]
        };
    }
}

// Customers API
async function fetchCustomers() {
    try {
        return await apiRequest('/customers');
    } catch (error) {
        // Return mock data for development/demo
        console.warn('Using mock customers data');
        return {
            success: true,
            data: [
                {
                    customer_id: 1,
                    customer_name: 'Rajesh Kumar',
                    business_name: 'Kumar Auto Parts',
                    phone: '+91-9876543210',
                    email: 'rajesh@kumarauto.com',
                    credit_limit: 50000.00,
                    outstanding_balance: 12500.00,
                    created_at: new Date().toISOString()
                },
                {
                    customer_id: 2,
                    customer_name: 'Priya Sharma',
                    business_name: 'Sharma Motors',
                    phone: '+91-8765432109',
                    email: 'priya@sharmamotors.com',
                    credit_limit: 75000.00,
                    outstanding_balance: 25000.00,
                    created_at: new Date().toISOString()
                }
            ]
        };
    }
}

// Orders API
async function fetchOrders() {
    try {
        return await apiRequest('/orders');
    } catch (error) {
        // Return mock data for development/demo
        console.warn('Using mock orders data');
        return {
            success: true,
            data: [
                {
                    order_id: 1,
                    order_number: 'ORD-001',
                    customer_name: 'Rajesh Kumar',
                    order_date: new Date().toISOString(),
                    total_amount: 7350.00,
                    status: 'Pending'
                },
                {
                    order_id: 2,
                    order_number: 'ORD-002',
                    customer_name: 'Priya Sharma',
                    order_date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                    total_amount: 1850.00,
                    status: 'Confirmed'
                }
            ]
        };
    }
}

// Create new product
async function createProduct(productData) {
    try {
        return await apiRequest('/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    } catch (error) {
        throw new Error('Failed to create product');
    }
}

// Update product
async function updateProduct(productId, productData) {
    try {
        return await apiRequest(`/products/${productId}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
    } catch (error) {
        throw new Error('Failed to update product');
    }
}

// Delete product
async function deleteProduct(productId) {
    try {
        return await apiRequest(`/products/${productId}`, {
            method: 'DELETE'
        });
    } catch (error) {
        throw new Error('Failed to delete product');
    }
}

// Create new customer
async function createCustomer(customerData) {
    try {
        return await apiRequest('/customers', {
            method: 'POST',
            body: JSON.stringify(customerData)
        });
    } catch (error) {
        throw new Error('Failed to create customer');
    }
}

// Update customer
async function updateCustomer(customerId, customerData) {
    try {
        return await apiRequest(`/customers/${customerId}`, {
            method: 'PUT',
            body: JSON.stringify(customerData)
        });
    } catch (error) {
        throw new Error('Failed to update customer');
    }
}

// Create new order
async function createOrder(orderData) {
    try {
        return await apiRequest('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    } catch (error) {
        throw new Error('Failed to create order');
    }
}

// Update order status
async function updateOrderStatus(orderId, status) {
    try {
        return await apiRequest(`/orders/${orderId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    } catch (error) {
        throw new Error('Failed to update order status');
    }
}

// Utility functions for data formatting
function formatCurrency(amount) {
    if (amount == null) return '0.00';
    return parseFloat(amount).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB'); // DD/MM/YYYY format
}

function formatDateTime(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('en-GB'); // DD/MM/YYYY, HH:MM:SS format
}

// Error handling utility
function showError(message) {
    // Try to find existing error container
    let errorContainer = document.querySelector('.error-message');
    
    if (!errorContainer) {
        // Create error container if it doesn't exist
        errorContainer = document.createElement('div');
        errorContainer.className = 'error-message';
        errorContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--danger-color);
            color: white;
            padding: 1rem;
            border-radius: var(--border-radius);
            box-shadow: var(--box-shadow);
            z-index: 10000;
            max-width: 400px;
        `;
        document.body.appendChild(errorContainer);
    }
    
    errorContainer.textContent = message;
    errorContainer.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (errorContainer && errorContainer.parentNode) {
            errorContainer.style.display = 'none';
        }
    }, 5000);
}

// Success message utility
function showSuccess(message) {
    let successContainer = document.querySelector('.success-message');
    
    if (!successContainer) {
        successContainer = document.createElement('div');
        successContainer.className = 'success-message';
        successContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--success-color);
            color: white;
            padding: 1rem;
            border-radius: var(--border-radius);
            box-shadow: var(--box-shadow);
            z-index: 10000;
            max-width: 400px;
        `;
        document.body.appendChild(successContainer);
    }
    
    successContainer.textContent = message;
    successContainer.style.display = 'block';
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        if (successContainer && successContainer.parentNode) {
            successContainer.style.display = 'none';
        }
    }, 3000);
}

// Export functions to global scope
window.fetchDashboardStats = fetchDashboardStats;
window.fetchProducts = fetchProducts;
window.fetchCustomers = fetchCustomers;
window.fetchOrders = fetchOrders;
window.createProduct = createProduct;
window.updateProduct = updateProduct;
window.deleteProduct = deleteProduct;
window.createCustomer = createCustomer;
window.updateCustomer = updateCustomer;
window.createOrder = createOrder;
window.updateOrderStatus = updateOrderStatus;
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.showError = showError;
window.showSuccess = showSuccess;