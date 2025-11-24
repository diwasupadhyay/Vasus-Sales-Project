const express = require('express');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config();

const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.static('.'));

// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Database connection helper
async function connectDB() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });
    
    await client.connect();
    return client;
}

// Test database connection
async function testDatabase() {
    try {
        const client = await connectDB();
        const result = await client.query('SELECT NOW()');
        console.log('✅ Database connected successfully!', result.rows[0]);
        await client.end();
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
}

// API Routes
app.get('/api/products', async (req, res) => {
    try {
        const client = await connectDB();
        const query = `
            SELECT 
                product_id,
                sku,
                product_name,
                category,
                unit_price,
                stock_quantity,
                image_url,
                created_at
            FROM products 
            ORDER BY product_name ASC
        `;
        
        const result = await client.query(query);
        await client.end();
        
        res.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });
    } catch (error) {
        console.error('Products API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

app.get('/api/customers', async (req, res) => {
    try {
        const client = await connectDB();
        const query = `
            SELECT 
                customer_id,
                customer_name,
                business_name,
                phone,
                email,
                credit_limit,
                outstanding_balance,
                created_at
            FROM customers 
            ORDER BY customer_name ASC
        `;
        
        const result = await client.query(query);
        await client.end();
        
        res.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });
    } catch (error) {
        console.error('Customers API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

app.get('/api/orders', async (req, res) => {
    try {
        const client = await connectDB();
        const query = `
            SELECT 
                o.order_id,
                o.order_number,
                o.customer_id,
                c.customer_name,
                c.business_name,
                o.order_date,
                o.total_amount,
                o.status
            FROM orders o
            LEFT JOIN customers c ON o.customer_id = c.customer_id
            ORDER BY o.order_date DESC
        `;
        
        const result = await client.query(query);
        await client.end();
        
        res.json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });
    } catch (error) {
        console.error('Orders API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

app.get('/api/dashboard-stats', async (req, res) => {
    try {
        const client = await connectDB();
        
        // Get basic stats in parallel
        const [productsResult, customersResult, ordersResult, revenueResult] = await Promise.all([
            client.query('SELECT COUNT(*) as total FROM products'),
            client.query('SELECT COUNT(*) as total FROM customers'),
            client.query('SELECT COUNT(*) as total, AVG(total_amount) as avg_order_value FROM orders'),
            client.query('SELECT SUM(total_amount) as total_revenue FROM orders')
        ]);
        
        await client.end();
        
        const stats = {
            totalProducts: parseInt(productsResult.rows[0].total) || 0,
            totalCustomers: parseInt(customersResult.rows[0].total) || 0,
            totalOrders: parseInt(ordersResult.rows[0].total) || 0,
            totalRevenue: parseFloat(revenueResult.rows[0].total_revenue) || 0,
            avgOrderValue: parseFloat(ordersResult.rows[0].avg_order_value) || 0
        };
        
        res.json({
            success: true,
            data: stats,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Dashboard stats API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Serve static files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Start server
app.listen(port, async () => {
    console.log(`🚀 Vasus Digital Sales System running at http://localhost:${port}`);
    console.log(`📊 Dashboard: http://localhost:${port}/index.html`);
    console.log(`🔐 Login: http://localhost:${port}/login.html`);
    
    console.log('\\n🔗 Testing database connection...');
    const dbConnected = await testDatabase();
    
    if (dbConnected) {
        console.log('\\n✅ All systems ready! Your app is connected to the cloud database.');
    } else {
        console.log('\\n⚠️  Database not connected. App will run in demo mode.');
    }
});