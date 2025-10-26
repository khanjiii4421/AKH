# 🚀 AKH Bags Collection - Server Setup Guide

## 📦 Admin Panel Live Database - Complete Setup

---

## 🔐 **Admin Login Credentials**

```
Username: admin
Password: admin123
```

**Admin Login URL:** `http://localhost:3000/admin-login.html`

---

## ⚙️ **Prerequisites**

Make sure you have installed:
- ✅ Node.js (v14 or higher)
- ✅ npm (comes with Node.js)

---

## 🏃 **How to Start the Server**

### **Step 1: Install Dependencies (First Time Only)**

Open PowerShell or Command Prompt in project folder:

```powershell
cd C:\Users\hp\Desktop\web
npm install
```

This will install:
- express
- sqlite3
- cors
- body-parser
- bcryptjs
- jsonwebtoken
- express-session
- cookie-parser
- dotenv

---

### **Step 2: Start the Server**

```powershell
node server.js
```

You should see:
```
Connected to SQLite database
Database initialized successfully
Default admin created (username: admin, password: admin123)
Server is running on http://localhost:3000
```

---

### **Step 3: Access the Website**

Open your browser and go to:

1. **Main Website:** `http://localhost:3000/index.html`
2. **Admin Login:** `http://localhost:3000/admin-login.html`
3. **Admin Dashboard:** `http://localhost:3000/admin-dashboard.html`

---

## 🎯 **Testing the System**

### **Test 1: Place an Order**

1. Go to `http://localhost:3000/index.html`
2. Click on any product
3. Select color
4. Click "Add to Cart"
5. Click cart icon (top right)
6. Click "Proceed to Checkout"
7. Fill in details:
   - Name: Test Customer
   - Phone: 03001234567
   - Address: Test Address, Jhang
   - City: Jhang
8. Click "Place Order"
9. You'll get an order number!

---

### **Test 2: View Order in Admin Panel**

1. Go to `http://localhost:3000/admin-login.html`
2. Login with:
   - Username: `admin`
   - Password: `admin123`
3. You'll see Dashboard with order statistics
4. Click "Orders" in sidebar
5. Your test order will appear there!

---

## 📊 **What's in the Admin Panel**

### **1. Dashboard**
- Total Orders count
- Pending Orders
- Confirmed Orders
- Total Revenue
- Recent 5 orders table

### **2. Orders Management**
- View all orders
- Filter by status (Pending, Confirmed, Processing, Shipped, Delivered, Cancelled)
- Update order status
- View order details (customer info, items, total)
- Search orders

### **3. Order Details**
Click on any order to see:
- Customer Name, Phone, Email
- Shipping Address
- Order Items with images
- Total Amount
- Payment Method (COD)
- Order Status
- Order Date & Time

---

## 🗄️ **Database Information**

### **Database Type:** SQLite
### **Database Location:** `C:\Users\hp\Desktop\web\db\ecommerce.db`

### **Tables:**
1. **orders** - All customer orders
2. **admins** - Admin user credentials
3. **products** - Product catalog (seeded with 12 products)
4. **categories** - Product categories

---

## 🔧 **Troubleshooting**

### **Problem: Server won't start**

**Solution:**
```powershell
# Check if port 3000 is already in use
netstat -ano | findstr :3000

# If something is using port 3000, kill it or change port in server.js
# To change port, edit server.js line 14:
const PORT = process.env.PORT || 3001;
```

---

### **Problem: Admin login fails**

**Solution:**
1. Stop the server (Ctrl+C)
2. Delete database file:
   ```powershell
   del db\ecommerce.db
   ```
3. Restart server - it will recreate database with default admin

---

### **Problem: Orders not showing in admin panel**

**Solution:**
1. Make sure server is running
2. Check browser console for errors (F12)
3. Verify you're logged in as admin
4. Check that order was placed successfully (you should get order number)

---

### **Problem: "Cannot find module" error**

**Solution:**
```powershell
# Delete node_modules and reinstall
rmdir /s node_modules
npm install
```

---

## 📱 **API Endpoints**

### **Customer Endpoints:**
- `POST /api/orders` - Create new order

### **Admin Endpoints (Require Authentication):**
- `POST /api/admin/login` - Admin login
- `GET /api/admin/verify` - Verify admin session
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/orders` - Get all orders
- `GET /api/admin/orders/:id` - Get single order
- `PUT /api/admin/orders/:id/status` - Update order status
- `DELETE /api/admin/orders/:id` - Delete order

---

## 🔒 **Security Features**

✅ **Password Hashing** - bcrypt with salt rounds
✅ **JWT Authentication** - Secure token-based auth
✅ **Session Management** - Express sessions
✅ **HTTP-only Cookies** - Prevents XSS attacks
✅ **CORS Protection** - Configured for security

---

## 📝 **Order Status Flow**

```
Pending → Confirmed → Processing → Shipped → Delivered
         ↓
      Cancelled (if needed)
```

Admin can update status from Orders page.

---

## 💾 **Backup Database**

To backup your orders:

```powershell
# Copy database file
copy db\ecommerce.db db\ecommerce_backup_2025-01-26.db
```

---

## 🎨 **Customization**

### **Change Admin Password:**

Edit `db/schema.sql` line 71 and delete `db/ecommerce.db`, then restart server.

Or use this SQL query:
```sql
UPDATE admins 
SET password_hash = '$2a$10$YOUR_NEW_HASHED_PASSWORD' 
WHERE username = 'admin';
```

### **Add More Products:**

Edit `db/schema.sql` and add INSERT statements for products.

---

## 📞 **Support**

If you face any issues:
1. Check this guide first
2. Check server logs in terminal
3. Check browser console (F12)
4. Contact: +92 349 1887803 (WhatsApp)

---

## ✅ **Checklist**

Before deploying to production:

- [ ] Change default admin password
- [ ] Update JWT_SECRET in .env file
- [ ] Test all order flows
- [ ] Backup database regularly
- [ ] Enable HTTPS
- [ ] Configure proper CORS
- [ ] Set up database backups
- [ ] Test admin panel on mobile

---

## 🚀 **Production Deployment**

For live hosting:

1. **Use a proper database** (PostgreSQL/MySQL instead of SQLite)
2. **Set environment variables:**
   ```
   PORT=3000
   JWT_SECRET=your-super-secret-key
   NODE_ENV=production
   ```
3. **Use PM2 for process management:**
   ```powershell
   npm install -g pm2
   pm2 start server.js --name "akh-bags"
   pm2 save
   ```

---

## 📊 **System Flow**

```
Customer Places Order
       ↓
Order saved to SQLite Database
       ↓
Admin receives notification
       ↓
Admin views order in Admin Panel
       ↓
Admin updates order status
       ↓
Customer receives update (via phone/email)
```

---

**Last Updated:** January 2025
**Version:** 1.0
**Status:** ✅ Production Ready

---

## 🎉 **All Set!**

Your AKH Bags Collection website is now running with:
✅ Live database
✅ Working admin panel
✅ Secure authentication
✅ Order management system

**Happy Selling! 🛍️**


