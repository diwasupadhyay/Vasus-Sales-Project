# Vasus Digital Sales System 

A complete **cloud-based Sales Management System** for Vasus Brakes India, built as a Cloud Computing course project. This modern web application demonstrates the integration of multiple cloud services to create a production-ready business solution.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node.js-v18+-green.svg)
![PostgreSQL](https://img.shields.io/badge/database-postgresql-blue.svg)
![Cloud](https://img.shields.io/badge/cloud-ready-success.svg)

##  Features

- ** Real-time Dashboard** - Live sales metrics and analytics
- ** Product Management** - Complete inventory tracking with stock alerts
- ** Customer Management** - CRM with credit limit monitoring
- ** Order Tracking** - End-to-end order management system
- ** Secure Authentication** - Firebase integration with demo mode
- ** Responsive Design** - Mobile-first approach for all devices
- ** Cloud Native** - Built for scalability and performance

##  Live Demo

Experience the application:
- **Demo Mode**: Works immediately without any setup
- **Full Mode**: Complete cloud integration with real database

##  Technology Stack

| Category | Technology |
|----------|------------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL (Neon.tech) |
| **Authentication** | Firebase Auth |
| **Hosting** | Vercel (Serverless) |
| **Storage** | Cloud-based with CDN |

##  Quick Start

### 1. Clone Repository
```bash
git clone https://github.com/diwasupadhyay/Vasus-Sales-Project.git
cd Vasus-Sales-Project
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run in Demo Mode (No Setup Required!)
```bash
npm start
```
Open http://localhost:3000/login.html and use any email/password to login!

### 4. Connect to Cloud (Optional)
For full functionality with real database:

1. **Set up Neon Database**: Visit [neon.tech](https://neon.tech)
2. **Configure Firebase**: Visit [console.firebase.google.com](https://console.firebase.google.com)
3. **Copy environment file**: `cp .env.example .env`
4. **Add your credentials** to `.env` file

##  Cloud Services Integration

### Neon.tech (PostgreSQL)
- **Serverless PostgreSQL** for scalable data storage
- **Automatic scaling** based on usage
- **Built-in security** with SSL connections

### Firebase Authentication
- **Secure user management** with industry standards
- **Multiple auth providers** support
- **Session management** and security features

### Vercel Deployment
- **Serverless functions** for API endpoints
- **Global CDN** for fast content delivery
- **Automatic deployments** from GitHub

##  Project Structure

```
vasus-sales-system/
  index.html              # Dashboard page
  login.html              # Authentication page
  products.html           # Product catalog
  customers.html          # Customer management
  orders.html             # Order tracking
  css/
    style.css              # Modern responsive styling
  js/
    config.js              # App configuration
    auth.js                # Authentication logic
    api.js                 # API communication
    dashboard.js           # Dashboard functionality
  api/                    # Serverless API endpoints
    products.js            # Products CRUD operations
    customers.js           # Customer management
    orders.js              # Order processing
    dashboard-stats.js     # Analytics and metrics
  server.js               # Express development server
  README.md               # Project documentation
```

##  Key Highlights

###  Modern Design System
- **Professional UI/UX** suitable for business use
- **Color-coded status indicators** for quick insights
- **Smooth animations** and interactive elements
- **Mobile-responsive** design for all devices

###  Real-time Analytics
- **Live dashboard metrics** from cloud database
- **Inventory tracking** with automatic alerts
- **Sales performance** monitoring
- **Customer insights** and relationship management

###  Enterprise Security
- **Environment variable** management
- **SQL injection** prevention
- **CORS protection** for API endpoints
- **Input validation** and sanitization

##  Deployment

### Local Development
```bash
npm start
# Visit http://localhost:3000
```

### Production Deployment (Vercel)
```bash
# Install Vercel CLI
npm install -g vercel

# Login and deploy
vercel login
vercel

# Set environment variables
vercel env add DATABASE_URL
vercel env add FIREBASE_API_KEY

# Deploy to production
vercel --prod
```

##  Database Schema

The application uses a normalized PostgreSQL database with the following tables:

- **users** - System user management
- **customers** - Customer information and credit management  
- **products** - Product catalog with inventory tracking
- **orders** - Order processing and status management

[View complete SQL schema ](SETUP.md#database-setup)

##  Educational Value

This project demonstrates key **Cloud Computing concepts**:

-  **Infrastructure as a Service (IaaS)** - Cloud hosting with Vercel
-  **Database as a Service (DBaaS)** - Neon PostgreSQL
-  **Function as a Service (FaaS)** - Serverless API endpoints
-  **Authentication as a Service** - Firebase Auth
-  **Content Delivery Network** - Global edge deployment
-  **Environment Management** - Secure configuration handling

##  Contributing

Contributions are welcome! This project serves as an educational resource for cloud computing and modern web development.

### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Submit a pull request

##  License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

##  Acknowledgments

- **Course**: Cloud Computing 
- **Institution**: [Your Institution]
- **Instructor**: [Instructor Name]
- **Technologies**: Neon.tech, Firebase, Vercel

##  Support

-  **Email**: [your-email@domain.com]
-  **GitHub Issues**: [Create an issue](https://github.com/diwasupadhyay/Vasus-Sales-Project/issues)
-  **Documentation**: [Setup Guide](SETUP.md)

---

###  Star this repository if it helped you learn cloud computing!

**Built with  for educational purposes | Ready for production deployment**

---

## Screenshots

| Login Page | Dashboard | Product Management |
|------------|-----------|-------------------|
| ![Login](https://via.placeholder.com/300x200?text=Professional+Login) | ![Dashboard](https://via.placeholder.com/300x200?text=Real-time+Dashboard) | ![Products](https://via.placeholder.com/300x200?text=Product+Catalog) |

> **Note**: This application works in demo mode immediately after cloning. Cloud services setup is optional for full functionality.
