# 🚀 Quick Setup Guide for Vasus Digital Sales System

## ⚠️ You're Missing Cloud Services Setup!

Your project is ready but you need to set up the cloud services. Here's what to do:

## 🔧 Step 1: Install Vercel CLI (Required!)

```powershell
npm install -g vercel
```

## 🔧 Step 2: Fix Development Server (Do this NOW!)

Since vercel isn't installed globally, let's use a simple HTTP server for testing:

```powershell
npm install -g http-server
http-server . -p 3000
```

Then visit: **http://localhost:3000/login.html**

## 🌐 Step 3: Set Up Cloud Services (Critical for Full Functionality!)

### 3A: Neon.tech Database Setup (REQUIRED!)

1. **Go to:** https://neon.tech
2. **Sign up** with GitHub or email
3. **Create new project:** "asus-sales-system" 
4. **Copy this SQL and run it in Nveon SQL Editor:**

```sql
-- Users table
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers table
CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    business_name VARCHAR(150),
    phone VARCHAR(15),
    email VARCHAR(100),
    credit_limit DECIMAL(12,2) DEFAULT 50000.00,
    outstanding_balance DECIMAL(12,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    product_id SERIAL PRIMARY KEY,
    sku VARCHAR(50) UNIQUE NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    category VARCHAR(50),
    unit_price DECIMAL(10,2) NOT NULL,
    stock_quantity INTEGER DEFAULT 0,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE orders (
    order_id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(customer_id),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(12,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending'
);

-- Insert sample data
INSERT INTO users (username, email, full_name, role) VALUES
('admin', 'admin@vasusbrakes.com', 'Admin User', 'admin'),
('sales1', 'sales@vasusbrakes.com', 'Sales Representative', 'user');

INSERT INTO customers (customer_name, business_name, phone, email, credit_limit, outstanding_balance) VALUES
('Rajesh Kumar', 'Kumar Auto Parts', '+91-9876543210', 'rajesh@kumarauto.com', 50000.00, 12500.00),
('Priya Sharma', 'Sharma Motors', '+91-8765432109', 'priya@sharmamotors.com', 75000.00, 25000.00);

INSERT INTO products (sku, product_name, category, unit_price, stock_quantity, image_url) VALUES
('BP-001', 'Brake Pad Set Premium', 'Brake Pads', 2450.00, 245, 'https://via.placeholder.com/300x200?text=Brake+Pad+Set+Premium'),
('DR-002', 'Disc Rotor Standard', 'Disc Rotors', 1850.00, 128, 'https://via.placeholder.com/300x200?text=Disc+Rotor+Standard'),
('BC-003', 'Brake Caliper Assembly', 'Calipers', 3200.00, 8, 'https://via.placeholder.com/300x200?text=Brake+Caliper+Assembly');
```

5. **Copy connection string:** In Neon dashboard → Connection Details → Copy the full URL
6. **Save it** - you'll need it for Step 4!

### 3B: Firebase Setup (OPTIONAL - App works without this!)

1. **Go to:** https://console.firebase.google.com
2. **Create project:** "vasus-sales-system" 
3. **Enable Authentication:** Authentication → Get started → Email/Password
4. **Create web app:** Add app → Web → "Vasus Sales Web"
5. **Copy Firebase config** and save for later

## 🔧 Step 4: Environment Configuration

Create a `.env` file in your project folder:

```env
# Replace with YOUR Neon connection string!
DATABASE_URL=postgresql://username:password@your-host.neon.tech/database?sslmode=require

# Optional Firebase config (app works without this)
FIREBASE_API_KEY=your-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
```

## 🎯 Step 5: Test Your Application

### Without Database (Demo Mode):
```powershell
npm install -g http-server
http-server . -p 3000
```
Visit: http://localhost:3000/login.html
- Enter ANY email/password to login (demo mode)

### With Full Database:
```powershell
npm install -g vercel
vercel dev
```
Visit: http://localhost:3000/login.html

## ✅ What You'll See When Working:

1. **Login Page** - Professional design ✅
2. **Dashboard** - Shows real stats from your database ✅  
3. **Products Page** - Grid/list view with search ✅
4. **Customers Page** - Customer management ✅
5. **Orders Page** - Order tracking ✅

## 🚀 Step 6: Deploy to Production

Once everything works locally:

```powershell
# Login to Vercel
vercel login

# Deploy your project
vercel

# Set environment variable (paste your Neon URL)
vercel env add DATABASE_URL

# Deploy to production
vercel --prod
```

## 🆘 QUICK TEST (Without Cloud Setup):

If you want to see the app working RIGHT NOW:

```powershell
npm install -g http-server
http-server . -p 3000
```

Go to: http://localhost:3000/login.html
- Email: `test@test.com`
- Password: `anything`
- Click Login

You'll see the dashboard with sample data!

## 🔥 Important Notes:

- **Demo Mode:** App works without cloud setup using mock data
- **Production Mode:** Need Neon database for real data
- **Firebase:** Optional - app has built-in demo authentication
- **Vercel:** Needed for serverless functions and production deployment

## 📞 Need Help?

- Demo mode should work immediately with any email/password
- Check browser console for error messages
- Verify all files are in the right locations

---

**🎯 Your project is ready for Cloud Computing course demonstration!**