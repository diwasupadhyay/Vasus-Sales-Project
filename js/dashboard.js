// Dashboard module for Vasus Digital Sales System

document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication first
    if (!checkAuth()) {
        return;
    }
    
    // Initialize dashboard
    await initializeDashboard();
});

async function initializeDashboard() {
    try {
        // Load dashboard stats and products in parallel
        await Promise.all([
            loadDashboardStats(),
            loadRecentProducts()
        ]);
        
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showError('Failed to load dashboard data');
    }
}

async function loadDashboardStats() {
    try {
        const response = await fetchDashboardStats();
        
        if (response.success && response.data) {
            updateStatsCards(response.data);
        } else {
            throw new Error('Invalid dashboard stats response');
        }
        
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        // Set default values
        updateStatsCards({
            totalProducts: 0,
            totalCustomers: 0,
            totalOrders: 0,
            totalRevenue: 0
        });
    }
}

function updateStatsCards(stats) {
    // Update total products
    const totalProductsElement = document.getElementById('totalProducts');
    if (totalProductsElement) {
        totalProductsElement.textContent = stats.totalProducts || 0;
    }
    
    // Update total customers
    const totalCustomersElement = document.getElementById('totalCustomers');
    if (totalCustomersElement) {
        totalCustomersElement.textContent = stats.totalCustomers || 0;
    }
    
    // Update total orders
    const totalOrdersElement = document.getElementById('totalOrders');
    if (totalOrdersElement) {
        totalOrdersElement.textContent = stats.totalOrders || 0;
    }
    
    // Update total revenue
    const totalRevenueElement = document.getElementById('totalRevenue');
    if (totalRevenueElement) {
        totalRevenueElement.textContent = `₹${formatCurrency(stats.totalRevenue || 0)}`;
    }
}

async function loadRecentProducts() {
    const productsLoading = document.getElementById('productsLoading');
    const productsTable = document.getElementById('productsTable');
    const productsTableBody = document.getElementById('productsTableBody');
    
    if (!productsTableBody) return;
    
    try {
        // Show loading state
        if (productsLoading) productsLoading.style.display = 'flex';
        if (productsTable) productsTable.style.display = 'none';
        
        const response = await fetchProducts();
        
        if (response.success && response.data) {
            renderProductsTable(response.data);
            
            // Hide loading, show table
            if (productsLoading) productsLoading.style.display = 'none';
            if (productsTable) productsTable.style.display = 'block';
        } else {
            throw new Error('Invalid products response');
        }
        
    } catch (error) {
        console.error('Error loading products:', error);
        
        // Hide loading state
        if (productsLoading) {
            productsLoading.innerHTML = `
                <div class="error-state">
                    <p>Failed to load products</p>
                    <button onclick="loadRecentProducts()" class="primary-btn">Retry</button>
                </div>
            `;
        }
    }
}

function renderProductsTable(products) {
    const productsTableBody = document.getElementById('productsTableBody');
    if (!productsTableBody) return;
    
    // Clear existing content
    productsTableBody.innerHTML = '';
    
    // Limit to 5 recent products for dashboard
    const recentProducts = products.slice(0, 5);
    
    recentProducts.forEach(product => {
        const row = document.createElement('tr');
        
        // Get stock status
        const stockStatus = getStockStatus(product.stock_quantity);
        
        row.innerHTML = `
            <td>${escapeHtml(product.sku)}</td>
            <td>${escapeHtml(product.product_name)}</td>
            <td>${escapeHtml(product.category || '-')}</td>
            <td>₹${formatCurrency(product.unit_price)}</td>
            <td>${product.stock_quantity || 0}</td>
            <td>
                <span class="status-badge ${stockStatus.class}">
                    ${stockStatus.text}
                </span>
            </td>
        `;
        
        // Add click handler for product row
        row.style.cursor = 'pointer';
        row.addEventListener('click', () => {
            window.location.href = 'products.html';
        });
        
        productsTableBody.appendChild(row);
    });
    
    // If no products, show empty state
    if (recentProducts.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="6" class="text-center" style="padding: 2rem; color: var(--secondary-color);">
                No products found
            </td>
        `;
        productsTableBody.appendChild(emptyRow);
    }
}

function getStockStatus(stockQuantity) {
    const stock = parseInt(stockQuantity) || 0;
    
    if (stock > 50) {
        return {
            class: 'success',
            text: '✓ In Stock'
        };
    } else if (stock >= 10) {
        return {
            class: 'warning',
            text: '⚠ Medium Stock'
        };
    } else {
        return {
            class: 'danger',
            text: '⚠ Low Stock'
        };
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Refresh dashboard data
async function refreshDashboard() {
    const refreshBtn = document.querySelector('.refresh-btn');
    if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.textContent = 'Refreshing...';
    }
    
    try {
        await initializeDashboard();
        showSuccess('Dashboard refreshed successfully');
    } catch (error) {
        showError('Failed to refresh dashboard');
    } finally {
        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.textContent = 'Refresh';
        }
    }
}

// Add animation to stat cards
function animateStatCards() {
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Initialize animations when page loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(animateStatCards, 500);
});

// Export functions to global scope
window.refreshDashboard = refreshDashboard;
window.loadRecentProducts = loadRecentProducts;