// Customers API - Serverless function for Vercel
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
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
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

    let client;

    try {
        client = await connectDB();

        switch (req.method) {
            case 'GET':
                return await getCustomers(client, req, res);
            case 'POST':
                return await createCustomer(client, req, res);
            case 'PUT':
                return await updateCustomer(client, req, res);
            case 'DELETE':
                return await deleteCustomer(client, req, res);
            default:
                return res.status(405).json({
                    success: false,
                    error: 'Method not allowed'
                });
        }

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

// GET /api/customers - Fetch all customers
async function getCustomers(client, req, res) {
    try {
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

        return res.status(200).json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (error) {
        console.error('Error fetching customers:', error);
        throw error;
    }
}

// POST /api/customers - Create new customer
async function createCustomer(client, req, res) {
    try {
        const {
            customer_name,
            business_name,
            phone,
            email,
            credit_limit
        } = req.body;

        // Validation
        if (!customer_name) {
            return res.status(400).json({
                success: false,
                error: 'Missing required field: customer_name'
            });
        }

        // Validate email format if provided
        if (email && !isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid email format'
            });
        }

        const query = `
            INSERT INTO customers (customer_name, business_name, phone, email, credit_limit, outstanding_balance)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;

        const values = [
            customer_name,
            business_name || null,
            phone || null,
            email || null,
            parseFloat(credit_limit) || 0,
            0 // Default outstanding balance
        ];

        const result = await client.query(query, values);

        return res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Customer created successfully'
        });

    } catch (error) {
        if (error.code === '23505') { // Unique constraint violation
            return res.status(409).json({
                success: false,
                error: 'Customer email already exists'
            });
        }
        console.error('Error creating customer:', error);
        throw error;
    }
}

// PUT /api/customers/:id - Update customer
async function updateCustomer(client, req, res) {
    try {
        const customerId = req.url.split('/').pop();
        const {
            customer_name,
            business_name,
            phone,
            email,
            credit_limit,
            outstanding_balance
        } = req.body;

        // Check if customer exists
        const checkQuery = 'SELECT customer_id FROM customers WHERE customer_id = $1';
        const checkResult = await client.query(checkQuery, [customerId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Customer not found'
            });
        }

        // Validate email format if provided
        if (email && !isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid email format'
            });
        }

        const query = `
            UPDATE customers 
            SET 
                customer_name = $1,
                business_name = $2,
                phone = $3,
                email = $4,
                credit_limit = $5,
                outstanding_balance = $6
            WHERE customer_id = $7
            RETURNING *
        `;

        const values = [
            customer_name,
            business_name,
            phone,
            email,
            parseFloat(credit_limit) || 0,
            parseFloat(outstanding_balance) || 0,
            customerId
        ];

        const result = await client.query(query, values);

        return res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Customer updated successfully'
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                error: 'Customer email already exists'
            });
        }
        console.error('Error updating customer:', error);
        throw error;
    }
}

// DELETE /api/customers/:id - Delete customer
async function deleteCustomer(client, req, res) {
    try {
        const customerId = req.url.split('/').pop();

        // Check if customer exists
        const checkQuery = 'SELECT customer_id FROM customers WHERE customer_id = $1';
        const checkResult = await client.query(checkQuery, [customerId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Customer not found'
            });
        }

        // Check if customer has orders
        const ordersQuery = 'SELECT COUNT(*) as order_count FROM orders WHERE customer_id = $1';
        const ordersResult = await client.query(ordersQuery, [customerId]);
        
        if (parseInt(ordersResult.rows[0].order_count) > 0) {
            return res.status(409).json({
                success: false,
                error: 'Cannot delete customer: customer has existing orders'
            });
        }

        const query = 'DELETE FROM customers WHERE customer_id = $1 RETURNING *';
        const result = await client.query(query, [customerId]);

        return res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Customer deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting customer:', error);
        throw error;
    }
}

// Email validation helper
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}