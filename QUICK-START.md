# 🚀 Quick Start Guide - AKH Bags Collection

Get your e-commerce website running in **3 minutes**!

---

## ⚡ Super Quick Setup

```bash
# 1. Navigate to project folder
cd web

# 2. Install dependencies (one-time only)
npm install

# 3. Start the server
npm start
```

**That's it!** 🎉

---

## 🌐 Access Your Website

Once the server starts, you'll see:

```
========================================
🎒 AKH Bags Collection Server Running
========================================
Server: http://localhost:3000
Admin: http://localhost:3000/admin-login
API: http://localhost:3000/api
========================================
Default Admin Credentials:
Username: admin
Password: admin123
========================================
```

### Open in Browser:
- **Main Website**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin-login

---

## 🔐 Admin Login

1. Go to http://localhost:3000/admin-login
2. Enter credentials:
   - Username: `admin`
   - Password: `admin123`
3. Click **Login**

You're now in the admin dashboard! 🎯

---

## 📦 What's Pre-Loaded?

✅ **12 Products** across 8 categories
✅ **Categories**: Tote, Crossbody, Shoulder, Backpack, Clutch, Satchel, Hobo, Bucket
✅ **Features**: Shopping cart, checkout, order management
✅ **Payment**: Cash on Delivery (COD)
✅ **Delivery**: Free on all orders

---

## 🛍️ Test the Shopping Flow

1. **Browse Products**: Scroll down to "Our Collection"
2. **Add to Cart**: Click "Add to Cart" on any product
3. **View Cart**: Click cart icon in top-right
4. **Checkout**: Click "Proceed to Checkout"
5. **Fill Details**: Enter customer information
6. **Place Order**: Order saved with unique order number!

---

## 📊 Test Admin Panel

1. **Login** to admin panel
2. **Dashboard**: See real-time statistics
3. **Orders**: View your test order
4. **Update Status**: Change from "Pending" to "Confirmed"
5. **View Details**: Click eye icon to see full order info
6. **Customers**: Check customer analytics
7. **Sales**: View sales chart

---

## 🎨 Customization Quick Tips

### Change Company Name
Edit `index.html` line 56-57:
```html
<span class="logo-main">YOUR</span>
<span class="logo-sub">Company Name</span>
```

### Change Colors
Edit `styles.css` lines 4-10:
```css
:root {
    --primary-color: #d4a373;  /* Change this */
    --secondary-color: #2c2c2c; /* Change this */
}
```

### Add Your Products
Edit `db/schema.sql` starting line 73 to add/modify products.
Then delete `db/ecommerce.db` and restart server.

---

## 📱 Test Responsive Design

1. Open website in browser
2. Press `F12` to open Developer Tools
3. Click device icon (Ctrl+Shift+M)
4. Select different devices (iPhone, iPad, etc.)
5. Test all features on mobile!

---

## 🔄 Restart Server

If you make changes to `server.js` or `db/schema.sql`:

```bash
# Stop server (Ctrl+C)
# Start again
npm start
```

---

## 🐛 Common Issues

### Port 3000 already in use?
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID [PID_NUMBER] /F

# Mac/Linux
lsof -i :3000
kill -9 [PID_NUMBER]
```

### Dependencies not installing?
```bash
# Clear cache and retry
npm cache clean --force
npm install
```

### Database error?
```bash
# Delete and recreate
rm db/ecommerce.db
npm start
```

---

## 📸 Add Your Images

### Product Images
1. Create folder: `images/products/`
2. Add 12 images matching names in `db/schema.sql`
3. Restart server

### Category Images  
1. Create folder: `images/categories/`
2. Add circular/round images for each category
3. Update `db/schema.sql` image paths

### Hero Images
1. Create folder: `images/hero/`
2. Add 2 high-quality bag images
3. Update `index.html` lines 94 & 97

---

## 🎯 Next Steps

1. ✅ **Test Everything**: Browse, add to cart, checkout, admin panel
2. ✅ **Customize Branding**: Change logo, colors, company name
3. ✅ **Add Your Images**: Replace placeholder images
4. ✅ **Update Products**: Edit database with your actual products
5. ✅ **Deploy**: Choose Heroku, Vercel, or VPS

---

## 💡 Pro Tips

1. **Always test after changes** - Open browser and check
2. **Check console** - Press F12 to see errors
3. **Read server logs** - Terminal shows useful info
4. **Backup database** - Copy `ecommerce.db` before major changes
5. **Use incognito mode** - Test without cached data

---

## 📚 Learn More

- Full documentation: See `README.md`
- API endpoints: See `server.js` comments
- Frontend code: See `app.js` comments
- Admin code: See `admin.js` comments

---

## 🆘 Need Help?

1. Check `README.md` for detailed docs
2. Review troubleshooting section
3. Inspect browser console (F12)
4. Check server terminal for errors

---

## ✅ Checklist Before Going Live

- [ ] Changed admin password
- [ ] Added real products
- [ ] Uploaded actual images
- [ ] Updated company branding
- [ ] Tested all features
- [ ] Tested on mobile devices
- [ ] Updated privacy policy
- [ ] Updated return policy
- [ ] Set up domain name
- [ ] Configured SSL certificate

---

**You're all set! Start building your bag empire! 👜🚀**

Happy Coding! 💻

