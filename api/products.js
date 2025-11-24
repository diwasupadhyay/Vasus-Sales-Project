// Products API - Serverless function for Vercel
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
                return await getProducts(client, req, res);
            case 'POST':
                return await createProduct(client, req, res);
            case 'PUT':
                return await updateProduct(client, req, res);
            case 'DELETE':
                return await deleteProduct(client, req, res);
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

// GET /api/products - Fetch all products
async function getProducts(client, req, res) {
    try {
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

        return res.status(200).json({
            success: true,
            data: result.rows,
            count: result.rows.length
        });

    } catch (error) {
        console.error('Error fetching products:', error);
        throw error;
    }
}

// POST /api/products - Create new product
async function createProduct(client, req, res) {
    try {
        const {
            sku,
            product_name,
            category,
            unit_price,
            stock_quantity,
            image_url
        } = req.body;

        // Validation
        if (!sku || !product_name || !unit_price) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: sku, product_name, unit_price'
            });
        }

        const query = `
            INSERT INTO products (sku, product_name, category, unit_price, stock_quantity, image_url)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;

        const values = [
            sku,
            product_name,
            category || null,
            parseFloat(unit_price),
            parseInt(stock_quantity) || 0,
            image_url || null
        ];

        const result = await client.query(query, values);

        return res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Product created successfully'
        });

    } catch (error) {
        if (error.code === '23505') { // Unique constraint violation
            return res.status(409).json({
                success: false,
                error: 'Product SKU already exists'
            });
        }
        console.error('Error creating product:', error);
        throw error;
    }
}

// PUT /api/products/:id - Update product
async function updateProduct(client, req, res) {
    try {
        const productId = req.url.split('/').pop();
        const {
            sku,
            product_name,
            category,
            unit_price,
            stock_quantity,
            image_url
        } = req.body;

        // Check if product exists
        const checkQuery = 'SELECT product_id FROM products WHERE product_id = $1';
        const checkResult = await client.query(checkQuery, [productId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        const query = `
            UPDATE products 
            SET 
                sku = $1,
                product_name = $2,
                category = $3,
                unit_price = $4,
                stock_quantity = $5,
                image_url = $6
            WHERE product_id = $7
            RETURNING *
        `;

        const values = [
            sku,
            product_name,
            category,
            parseFloat(unit_price),
            parseInt(stock_quantity),
            image_url,
            productId
        ];

        const result = await client.query(query, values);

        return res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Product updated successfully'
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                error: 'Product SKU already exists'
            });
        }
        console.error('Error updating product:', error);
        throw error;
    }
}

// DELETE /api/products/:id - Delete product
async function deleteProduct(client, req, res) {
    try {
        const productId = req.url.split('/').pop();

        // Check if product exists
        const checkQuery = 'SELECT product_id FROM products WHERE product_id = $1';
        const checkResult = await client.query(checkQuery, [productId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        const query = 'DELETE FROM products WHERE product_id = $1 RETURNING *';
        const result = await client.query(query, [productId]);

        return res.status(200).json({
            success: true,
            data: result.rows[0],
            message: 'Product deleted successfully'
        });

    } catch (error) {
        if (error.code === '23503') { // Foreign key constraint violation
            return res.status(409).json({
                success: false,
                error: 'Cannot delete product: it is referenced in orders'
            });
        }
        console.error('Error deleting product:', error);
        throw error;
    }
}