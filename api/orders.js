// Orders API - Serverless function for Vercel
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
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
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
                return await getOrders(client, req, res);
            case 'POST':
                return await createOrder(client, req, res);
            case 'PUT':
                return await updateOrder(client, req, res);
            case 'PATCH':
                return await updateOrderStatus(client, req, res);
            case 'DELETE':
                return await deleteOrder(client, req, res);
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

// GET /api/orders - Fetch all orders with customer information
async function getOrders(client, req, res) {
    try {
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

        return res.status(200).json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (error) {
        console.error('Error fetching orders:', error);
        throw error;
    }
}

// POST /api/orders - Create new order
async function createOrder(client, req, res) {
    try {
        const {
            customer_id,
            order_number,
            total_amount,
            status = 'Pending'
        } = req.body;

        // Validation
        if (!customer_id || !total_amount) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: customer_id, total_amount'
            });
        }

        // Verify customer exists
        const customerQuery = 'SELECT customer_id FROM customers WHERE customer_id = $1';
        const customerResult = await client.query(customerQuery, [customer_id]);

        if (customerResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Customer not found'
            });
        }

        // Generate order number if not provided
        let finalOrderNumber = order_number;
        if (!finalOrderNumber) {
            const countQuery = 'SELECT COUNT(*) as count FROM orders';
            const countResult = await client.query(countQuery);
            const orderCount = parseInt(countResult.rows[0].count) + 1;
            finalOrderNumber = `ORD-${orderCount.toString().padStart(4, '0')}`;
        }

        const query = `
            INSERT INTO orders (customer_id, order_number, total_amount, status, order_date)
            VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
            RETURNING *
        `;

        const values = [
            customer_id,
            finalOrderNumber,
            parseFloat(total_amount),
            status
        ];

        const result = await client.query(query, values);

        // Get order with customer information
        const orderWithCustomer = await getOrderById(client, result.rows[0].order_id);

        return res.status(201).json({
            success: true,
            data: orderWithCustomer,
            message: 'Order created successfully'
        });

    } catch (error) {
        if (error.code === '23505') { // Unique constraint violation
            return res.status(409).json({
                success: false,
                error: 'Order number already exists'
            });
        }
        console.error('Error creating order:', error);
        throw error;
    }
}

// PUT /api/orders/:id - Update entire order
async function updateOrder(client, req, res) {
    try {
        const orderId = req.url.split('/').pop();
        const {
            customer_id,
            order_number,
            total_amount,
            status
        } = req.body;

        // Check if order exists
        const checkQuery = 'SELECT order_id FROM orders WHERE order_id = $1';
        const checkResult = await client.query(checkQuery, [orderId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        // Verify customer exists if customer_id is being updated
        if (customer_id) {
            const customerQuery = 'SELECT customer_id FROM customers WHERE customer_id = $1';
            const customerResult = await client.query(customerQuery, [customer_id]);

            if (customerResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'Customer not found'
                });
            }
        }

        const query = `
            UPDATE orders 
            SET 
                customer_id = $1,
                order_number = $2,
                total_amount = $3,
                status = $4
            WHERE order_id = $5
            RETURNING *
        `;

        const values = [
            customer_id,
            order_number,
            parseFloat(total_amount),
            status,
            orderId
        ];

        const result = await client.query(query, values);

        // Get updated order with customer information
        const orderWithCustomer = await getOrderById(client, orderId);

        return res.status(200).json({
            success: true,
            data: orderWithCustomer,
            message: 'Order updated successfully'
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                error: 'Order number already exists'
            });
        }
        console.error('Error updating order:', error);
        throw error;
    }
}

// PATCH /api/orders/:id/status - Update order status only
async function updateOrderStatus(client, req, res) {
    try {
        const urlParts = req.url.split('/');
        const orderId = urlParts[urlParts.length - 2]; // Get ID before 'status'
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                error: 'Missing required field: status'
            });
        }

        // Validate status
        const validStatuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
        }

        // Check if order exists
        const checkQuery = 'SELECT order_id FROM orders WHERE order_id = $1';
        const checkResult = await client.query(checkQuery, [orderId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        const query = 'UPDATE orders SET status = $1 WHERE order_id = $2 RETURNING *';
        const result = await client.query(query, [status, orderId]);

        // Get updated order with customer information
        const orderWithCustomer = await getOrderById(client, orderId);

        return res.status(200).json({
            success: true,
            data: orderWithCustomer,
            message: 'Order status updated successfully'
        });

    } catch (error) {
        console.error('Error updating order status:', error);
        throw error;
    }
}

// DELETE /api/orders/:id - Delete order
async function deleteOrder(client, req, res) {
    try {
        const orderId = req.url.split('/').pop();

        // Check if order exists
        const checkQuery = 'SELECT order_id FROM orders WHERE order_id = $1';
        const checkResult = await client.query(checkQuery, [orderId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        const query = 'DELETE FROM orders WHERE order_id = $1 RETURNING *';
        const result = await client.query(query, [orderId]);

        return res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Order deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting order:', error);
        throw error;
    }
}

// Helper function to get order by ID with customer information
async function getOrderById(client, orderId) {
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
        WHERE o.order_id = $1
    `;

    const result = await client.query(query, [orderId]);
    return result.rows[0];
}