// Dashboard Stats API - Serverless function for Vercel
const { Client } = require('pg');

// Database connection helper
async function connectDB() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });
    
    await client.connect();
    return client;
}

// CORS headers
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

module.exports = async (req, res) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return res.status(200).json({});
    }

    // Set CORS headers
    Object.entries(corsHeaders).forEach(([key, value]) => {
        res.setHeader(key, value);
    });

    // Only allow GET requests
    if (req.method !== 'GET') {
        return res.status(405).json({
            success: false,
            error: 'Method not allowed'
        });
    }

    let client;

    try {
        client = await connectDB();
        
        // Get dashboard statistics
        const stats = await getDashboardStats(client);

        return res.status(200).json({
            success: true,
            data: stats,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Database error:', error);
        return res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    } finally {
        if (client) {
            await client.end();
        }
    }
};

// Get comprehensive dashboard statistics
async function getDashboardStats(client) {
    try {
        // Execute multiple queries in parallel for better performance
        const [
            productsResult,
            customersResult,
            ordersResult,
            revenueResult,
            lowStockResult,
            recentOrdersResult
        ] = await Promise.all([
            // Total products count
            client.query('SELECT COUNT(*) as total FROM products'),
            
            // Total customers count
            client.query('SELECT COUNT(*) as total FROM customers'),
            
            // Total orders count and average order value
            client.query(`
                SELECT 
                    COUNT(*) as total,
                    AVG(total_amount) as avg_order_value
                FROM orders
            `),
            
            // Total revenue and revenue by status
            client.query(`
                SELECT 
                    SUM(total_amount) as total_revenue,
                    SUM(CASE WHEN status = 'Delivered' THEN total_amount ELSE 0 END) as delivered_revenue,
                    SUM(CASE WHEN status = 'Pending' THEN total_amount ELSE 0 END) as pending_revenue
                FROM orders
            `),
            
            // Low stock products (stock < 10)
            client.query(`
                SELECT COUNT(*) as count 
                FROM products 
                WHERE stock_quantity < 10
            `),
            
            // Recent orders (last 30 days)
            client.query(`
                SELECT COUNT(*) as count 
                FROM orders 
                WHERE order_date >= CURRENT_DATE - INTERVAL '30 days'
            `)
        ]);

        // Parse results
        const totalProducts = parseInt(productsResult.rows[0].total) || 0;
        const totalCustomers = parseInt(customersResult.rows[0].total) || 0;
        const totalOrders = parseInt(ordersResult.rows[0].total) || 0;
        const avgOrderValue = parseFloat(ordersResult.rows[0].avg_order_value) || 0;
        
        const totalRevenue = parseFloat(revenueResult.rows[0].total_revenue) || 0;
        const deliveredRevenue = parseFloat(revenueResult.rows[0].delivered_revenue) || 0;
        const pendingRevenue = parseFloat(revenueResult.rows[0].pending_revenue) || 0;
        
        const lowStockCount = parseInt(lowStockResult.rows[0].count) || 0;
        const recentOrdersCount = parseInt(recentOrdersResult.rows[0].count) || 0;

        // Get additional insights
        const categoryStats = await getCategoryStats(client);
        const monthlyStats = await getMonthlyStats(client);
        const topCustomers = await getTopCustomers(client);

        return {
            // Main dashboard metrics
            totalProducts,
            totalCustomers,
            totalOrders,
            totalRevenue,
            
            // Additional metrics
            avgOrderValue,
            deliveredRevenue,
            pendingRevenue,
            lowStockCount,
            recentOrdersCount,
            
            // Detailed insights
            categoryStats,
            monthlyStats,
            topCustomers,
            
            // Performance indicators
            stockHealth: calculateStockHealth(totalProducts, lowStockCount),
            revenueGrowth: await getRevenueGrowth(client),
            orderFulfillmentRate: calculateFulfillmentRate(deliveredRevenue, totalRevenue)
        };

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        throw error;
    }
}

// Get product statistics by category
async function getCategoryStats(client) {
    try {
        const query = `
            SELECT 
                category,
                COUNT(*) as product_count,
                SUM(stock_quantity) as total_stock,
                AVG(unit_price) as avg_price
            FROM products 
            WHERE category IS NOT NULL
            GROUP BY category
            ORDER BY product_count DESC
        `;

        const result = await client.query(query);
        return result.rows.map(row => ({
            category: row.category,
            productCount: parseInt(row.product_count),
            totalStock: parseInt(row.total_stock),
            avgPrice: parseFloat(row.avg_price)
        }));

    } catch (error) {
        console.error('Error fetching category stats:', error);
        return [];
    }
}

// Get monthly statistics for the last 12 months
async function getMonthlyStats(client) {
    try {
        const query = `
            SELECT 
                DATE_TRUNC('month', order_date) as month,
                COUNT(*) as order_count,
                SUM(total_amount) as revenue
            FROM orders 
            WHERE order_date >= CURRENT_DATE - INTERVAL '12 months'
            GROUP BY DATE_TRUNC('month', order_date)
            ORDER BY month DESC
            LIMIT 12
        `;

        const result = await client.query(query);
        return result.rows.map(row => ({
            month: row.month,
            orderCount: parseInt(row.order_count),
            revenue: parseFloat(row.revenue)
        }));

    } catch (error) {
        console.error('Error fetching monthly stats:', error);
        return [];
    }
}

// Get top customers by total order value
async function getTopCustomers(client) {
    try {
        const query = `
            SELECT 
                c.customer_id,
                c.customer_name,
                c.business_name,
                COUNT(o.order_id) as order_count,
                SUM(o.total_amount) as total_spent,
                MAX(o.order_date) as last_order_date
            FROM customers c
            LEFT JOIN orders o ON c.customer_id = o.customer_id
            GROUP BY c.customer_id, c.customer_name, c.business_name
            ORDER BY total_spent DESC NULLS LAST
            LIMIT 5
        `;

        const result = await client.query(query);
        return result.rows.map(row => ({
            customerId: row.customer_id,
            customerName: row.customer_name,
            businessName: row.business_name,
            orderCount: parseInt(row.order_count) || 0,
            totalSpent: parseFloat(row.total_spent) || 0,
            lastOrderDate: row.last_order_date
        }));

    } catch (error) {
        console.error('Error fetching top customers:', error);
        return [];
    }
}

// Calculate stock health percentage
function calculateStockHealth(totalProducts, lowStockCount) {
    if (totalProducts === 0) return 100;
    const healthyProducts = totalProducts - lowStockCount;
    return Math.round((healthyProducts / totalProducts) * 100);
}

// Get revenue growth compared to previous period
async function getRevenueGrowth(client) {
    try {
        const query = `
            WITH current_month AS (
                SELECT COALESCE(SUM(total_amount), 0) as revenue
                FROM orders 
                WHERE order_date >= DATE_TRUNC('month', CURRENT_DATE)
            ),
            previous_month AS (
                SELECT COALESCE(SUM(total_amount), 0) as revenue
                FROM orders 
                WHERE order_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
                AND order_date < DATE_TRUNC('month', CURRENT_DATE)
            )
            SELECT 
                current_month.revenue as current_revenue,
                previous_month.revenue as previous_revenue,
                CASE 
                    WHEN previous_month.revenue = 0 THEN 0
                    ELSE ROUND(((current_month.revenue - previous_month.revenue) / previous_month.revenue * 100)::numeric, 2)
                END as growth_percentage
            FROM current_month, previous_month
        `;

        const result = await client.query(query);
        return {
            currentRevenue: parseFloat(result.rows[0].current_revenue) || 0,
            previousRevenue: parseFloat(result.rows[0].previous_revenue) || 0,
            growthPercentage: parseFloat(result.rows[0].growth_percentage) || 0
        };

    } catch (error) {
        console.error('Error calculating revenue growth:', error);
        return {
            currentRevenue: 0,
            previousRevenue: 0,
            growthPercentage: 0
        };
    }
}

// Calculate order fulfillment rate
function calculateFulfillmentRate(deliveredRevenue, totalRevenue) {
    if (totalRevenue === 0) return 0;
    return Math.round((deliveredRevenue / totalRevenue) * 100);
}