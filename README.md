# 🎒 AKH Bags Collection - Complete E-Commerce Website

A **professional, production-ready** e-commerce website for women's bags featuring a modern frontend and robust backend with complete admin panel.

![Node.js](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Complete Features

### 🎨 Frontend Features
- ✅ **Beautiful Hero Section** with dual images and right-aligned content
- ✅ **White Navigation Bar** with dark text for better visibility
- ✅ **Animated Marquee** top bar (right-to-left scrolling)
- ✅ **Category Browsing** with round images and hover effects
- ✅ **Featured Products** section
- ✅ **Product Grid** with 12 pre-loaded products
- ✅ **Advanced Filters** - search, category, sort by price/rating
- ✅ **3D Hover Effects** on product cards
- ✅ **Product Detail Modal** with full specifications
- ✅ **Shopping Cart** with local storage persistence
- ✅ **Checkout System** with COD payment
- ✅ **Responsive Design** - mobile-first approach
- ✅ **Toast Notifications** for user feedback
- ✅ **SEO Optimized** with meta tags and structured data

### 💼 Admin Panel Features
- ✅ **Secure Admin Login** (username: admin, password: admin123)
- ✅ **Dashboard** with real-time statistics
- ✅ **Orders Management** - view, update status, delete
- ✅ **Customer Analytics** - total customers, spending
- ✅ **Sales Charts** - 30-day performance tracking
- ✅ **Order Details View** with complete information
- ✅ **Status Management** - pending, confirmed, shipped, delivered, cancelled
- ✅ **Responsive Admin Panel** for mobile devices

### 🔧 Backend Features
- ✅ **RESTful API** with Express.js
- ✅ **SQLite Database** with persistent storage
- ✅ **JWT Authentication** for admin security
- ✅ **Order Management System**
- ✅ **Category Management**
- ✅ **Product CRUD Operations**
- ✅ **Customer Analytics**
- ✅ **Sales Reporting**

### 📄 Additional Pages
- ✅ **Privacy Policy** - comprehensive data protection info
- ✅ **Return Policy** - 30-day return window details
- ✅ **Size Guide** - detailed bag sizing information

---

## 📁 Project Structure

```
AKH-Bags-Collection/
├── index.html              # Main storefront page
├── admin-login.html        # Admin login page
├── admin.html              # Admin dashboard
├── privacy-policy.html     # Privacy policy page
├── return-policy.html      # Return policy page
├── size-guide.html         # Size guide page
├── styles.css              # Main stylesheet (1200+ lines)
├── styles-addon.css        # Additional admin & policy styles
├── app.js                  # Frontend JavaScript
├── admin.js                # Admin panel JavaScript
├── server.js               # Node.js/Express backend
├── package.json            # Dependencies
├── db/
│   ├── schema.sql          # Database schema & seed data
│   └── ecommerce.db        # SQLite database (auto-generated)
├── images/
│   ├── products/           # Product images folder
│   ├── categories/         # Category images (circular)
│   └── hero/               # Hero section images
└── README.md               # This file
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v14 or higher ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)

### Installation

1. **Navigate to project directory:**
```bash
cd web
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the server:**
```bash
npm start
```

4. **Access the website:**
- **Frontend**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin-login
- **API**: http://localhost:3000/api

---

## 🎯 Key Features Explained

### Hero Section
- **Layout**: Images on LEFT, content on RIGHT
- **Images**: 2 beautiful bag images with hover effects
- **Features**: COD, Free Delivery, Easy Returns (stacked vertically on right)
- **Buttons**: "Shop Now" and "Browse Categories"
- **NO "New Collection 2025" badge** (removed as requested)

### Top Bar
- **Marquee Animation**: Right-to-left scrolling text
- **Content**: "Cash on Delivery Available | No Delivery Charges"
- **Phone & Admin Links**: Hidden from frontend (security)

### Navigation
- **Completely White** background
- **Dark Text** for better contrast
- **Sticky Header** follows user scroll
- **Mobile Responsive** with hamburger menu

### Payment & Delivery
- **Cash on Delivery (COD)** - Pay when you receive
- **No Delivery Charges** - Free shipping on all orders
- **No online payment required**

---

## 🔐 Admin Access

### Login Credentials
```
Username: admin
Password: admin123
```

### Admin Capabilities
1. **Dashboard**
   - Total Orders, Pending, Confirmed
   - Total Revenue, Total Customers
   - Recent Orders table

2. **Orders Management**
   - View all orders with filters
   - Update order status (pending → confirmed → shipped → delivered)
   - Delete orders
   - View detailed order information

3. **Customer Analytics**
   - Customer list with order history
   - Total spending per customer
   - Last order date

4. **Sales Analytics**
   - 30-day sales chart
   - Revenue tracking
   - Order trends

---

## 📦 Database Schema

### Products Table
- 12 Pre-loaded products
- Categories: Tote, Crossbody, Shoulder, Backpack, Clutch, Satchel, Hobo, Bucket
- Fields: name, description, price, category, color, material, image_url, stock, rating, reviews_count, dimensions, featured

### Orders Table
- Order tracking with unique order numbers (AKH-XXXXX-XXXXX)
- Customer information
- Shipping details
- Items (JSON)
- Payment method (COD)
- Status tracking
- Timestamps

### Categories Table
- Category names and slugs
- Display order
- Image URLs for circular category icons

### Admins Table
- Secure password hashing (bcrypt)
- JWT token authentication
- Role-based access

---

## 🎨 Design Highlights

### Color Scheme
- **Primary**: #d4a373 (Golden Brown)
- **Secondary**: #2c2c2c (Dark Gray)
- **Accent**: #8b5a3c (Brown)
- **Success**: #4caf50 (Green)
- **White**: #ffffff (Pure White navbar)

### Typography
- **Headings**: Playfair Display (serif)
- **Body**: Poppins (sans-serif)

### Effects
- **3D Transforms** on product cards
- **Smooth Transitions** throughout
- **Hover Animations** on images
- **Shadow Depths** for layering
- **Marquee Animation** for top bar

---

## 📱 Responsive Breakpoints

- **Desktop**: 1200px and above
- **Tablet**: 768px - 1199px
- **Mobile**: Below 768px
- **Small Mobile**: Below 480px

All sections are fully responsive with mobile-first design approach.

---

## 🖼️ Image Guidelines

### Product Images (Required: 12)
Place high-quality images in `/images/products/`:
- `tote-black.jpg`
- `crossbody-rosegold.jpg`
- `shoulder-brown.jpg`
- `backpack-burgundy.jpg`
- `shoulder-red.jpg`
- `tote-beige.jpg`
- `satchel-navy.jpg`
- `bucket-tan.jpg`
- `clutch-silver.jpg`
- `hobo-cognac.jpg`
- `backpack-black.jpg`
- `tote-straw.jpg`

**Recommended**: 800x800px minimum, JPG or PNG format

### Category Images (8 circular images)
Place in `/images/categories/`:
- Round/circular composition works best
- 300x300px recommended
- Categories: tote, crossbody, shoulder, backpack, clutch, satchel, hobo, bucket

### Hero Images (2 images)
Current placeholders from Unsplash work perfectly, or add your own to `/images/hero/`

---

## 🔧 API Endpoints

### Public Endpoints
```
GET  /api/products              # Get all products (with filters)
GET  /api/products/:id          # Get single product
GET  /api/categories            # Get all categories
POST /api/orders                # Create new order (COD)
```

### Admin Endpoints (Require Authentication)
```
POST   /api/admin/login         # Admin login
POST   /api/admin/logout        # Admin logout
GET    /api/admin/verify        # Verify admin session
GET    /api/admin/orders        # Get all orders
GET    /api/admin/orders/:id    # Get single order
PUT    /api/admin/orders/:id/status  # Update order status
DELETE /api/admin/orders/:id    # Delete order
GET    /api/admin/customers     # Get customer analytics
GET    /api/admin/stats         # Get dashboard statistics
GET    /api/admin/sales         # Get sales data (30 days)
```

---

## 🚢 Deployment Guide

### Option 1: Heroku
```bash
# Install Heroku CLI
heroku login
heroku create akh-bags-collection

# Deploy
git init
git add .
git commit -m "Initial deployment"
git push heroku main
```

### Option 2: Vercel
```bash
npm i -g vercel
vercel
```

### Option 3: VPS (DigitalOcean, AWS, etc.)
```bash
# On your server
git clone your-repo
cd your-repo
npm install
npm install -g pm2
pm2 start server.js --name akh-bags
pm2 startup
pm2 save
```

### Environment Variables
Create a `.env` file:
```
PORT=3000
JWT_SECRET=your-secure-secret-key-here
NODE_ENV=production
```

---

## 🔒 Security Features

1. **Password Hashing**: bcrypt with salt rounds
2. **JWT Tokens**: Secure admin authentication
3. **SQL Injection Protection**: Parameterized queries
4. **CORS**: Enabled for API access
5. **Session Management**: Express sessions
6. **Cookie Security**: HTTP-only cookies

---

## 🐛 Troubleshooting

### Server won't start
```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000    # Windows
lsof -i :3000                    # Mac/Linux

# Kill the process if needed
```

### Database errors
```bash
# Delete and reinitialize database
rm db/ecommerce.db
npm start  # Will recreate database
```

### Dependencies issues
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

---

## 📊 Performance Optimization

- ✅ Lazy loading images
- ✅ Debounced search (300ms)
- ✅ Local storage for cart persistence
- ✅ Minimal CSS (no frameworks)
- ✅ Optimized database queries
- ✅ Responsive images with onerror fallbacks

---

## 🎓 Learning Resources

This project demonstrates:
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Authentication**: JWT, bcrypt
- **Design**: Responsive, Mobile-first, 3D effects
- **Architecture**: RESTful API, MVC pattern

---

## 📝 Changelog

### Version 1.0.0 (Current)
- ✅ Complete e-commerce frontend
- ✅ Full admin panel with dashboard
- ✅ COD payment integration
- ✅ Order management system
- ✅ Customer analytics
- ✅ Sales reporting
- ✅ Policy pages (Privacy, Return, Size Guide)
- ✅ White navbar with dark text
- ✅ Marquee animated top bar
- ✅ Dual-image hero section
- ✅ Round category images
- ✅ 12 products with seed data
- ✅ Complete responsive design
- ✅ Admin authentication
- ✅ No delivery charges
- ✅ Hidden phone & admin login from main site

---

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments
3. Inspect browser console for errors
4. Check server logs

---

## 📜 License

This project is open source and available under the MIT License.

---

## 🎉 Acknowledgments

- **Images**: Unsplash (placeholder images)
- **Icons**: Font Awesome
- **Fonts**: Google Fonts (Playfair Display, Poppins)
- **Charts**: Chart.js (admin dashboard)

---

## 🚀 Future Enhancements (Optional)

- [ ] Add product reviews system
- [ ] Implement wishlist functionality
- [ ] Add product variants (size/color)
- [ ] Email notifications
- [ ] Order tracking with tracking numbers
- [ ] Discount codes/coupons
- [ ] Multiple payment gateways
- [ ] Product image gallery (multiple images per product)
- [ ] Advanced inventory management
- [ ] Bulk order management
- [ ] Export orders to CSV/PDF
- [ ] Customer accounts & order history
- [ ] Newsletter signup
- [ ] Social media integration

---

**Built with ❤️ for AKH Bags Collection**

**Status**: ✅ PRODUCTION READY

Server running at: http://localhost:3000
Admin panel: http://localhost:3000/admin-login

Happy Shopping! 🛍️
