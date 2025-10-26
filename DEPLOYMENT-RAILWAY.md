# 🚂 Railway Deployment Guide (Urdu/Hindi)

## 📋 Step-by-Step Guide (Asaan Tarika)

---

## 🎯 **Option 1: GitHub Se Deploy (Sabse Aasan)**

### **Step 1: GitHub Account Banao**

1. **GitHub.com** par jao
2. **Sign Up** karo
3. Email verify karo

### **Step 2: GitHub Desktop Install Karo**

1. Download: https://desktop.github.com/
2. Install karo
3. GitHub account se login karo

### **Step 3: Repository Banao**

1. GitHub Desktop kholo
2. **File** → **Add Local Repository**
3. Apna project folder select karo
4. **Create Repository** click karo
5. **Publish repository** karo
   - Name: `akh-bags-collection`
   - Description: "E-commerce website for bags"
   - ✅ Keep code **public** (free) ya **private** ($)
   - **Publish** click karo

### **Step 4: Railway Account Banao**

1. **Railway.app** par jao
2. **Login** click karo
3. **Login with GitHub** select karo
4. GitHub se connect karo
5. Railway ko access permission do

### **Step 5: Project Deploy Karo**

1. Railway dashboard mein:
   - **"New Project"** click karo
   - **"Deploy from GitHub repo"** select karo
   - **"akh-bags-collection"** repository select karo
   - **"Deploy Now"** click karo

2. Railway automatically:
   - ✅ Node.js detect karega
   - ✅ `npm install` run karega
   - ✅ `npm start` se server start karega
   - ✅ Domain generate karega

### **Step 6: Environment Variables Add Karo**

1. Railway dashboard mein apna project kholo
2. **"Variables"** tab click karo
3. **"New Variable"** click karo
4. Ye variables add karo:

```
NODE_ENV = production
JWT_SECRET = akh-bags-super-secret-key-2025-change-this
```

5. **"Add"** click karo

### **Step 7: Live URL Lo**

1. **"Settings"** tab kholo
2. **"Public Networking"** section mein jao
3. **"Generate Domain"** click karo
4. Aapko URL milega: `akh-bags-xxxxx.up.railway.app`

**🎉 Congratulations! Aapki website live ho gayi!**

---

## 🎯 **Option 2: Railway CLI Se Deploy**

### **Step 1: Railway CLI Install Karo**

PowerShell mein ye command run karo:
```bash
npm install -g @railway/cli
```

### **Step 2: Railway Login Karo**

```bash
railway login
```

Browser mein Railway login page khulega. Login karo aur authorize karo.

### **Step 3: Project Initialize Karo**

Apne project folder mein jao aur run karo:
```bash
railway init
```

Project name pucha jayega:
- Type karo: `akh-bags-collection`
- Enter press karo

### **Step 4: Deploy Karo**

```bash
railway up
```

Sab files upload ho jayengi aur deploy ho jayega!

### **Step 5: URL Lo**

```bash
railway domain
```

Ya Railway dashboard par jao aur URL dekho.

---

## 💾 **Database Setup (SQLite)**

### **Current Setup:**

Aapka database **SQLite** hai jo file-based hai.

**Location:** `db/ecommerce.db`

### **Production Mein Kya Hoga?**

1. ✅ Server start hone par `ecommerce.db` automatically ban jayega
2. ✅ Admin account automatically create hoga
3. ✅ Products automatically load honge
4. ⚠️ **Problem**: Redeploy karne par data reset ho sakta hai

### **Solution: Persistent Storage**

Railway mein **Volume** add karo:

1. Railway dashboard mein project kholo
2. **"Data"** tab click karo
3. **"Add Volume"** click karo
4. Mount path: `/app/db`
5. **"Add"** click karo

Ab database ka data permanent ho jayega! ✅

---

## 🔐 **Admin Access**

### **First Time Login:**

1. Live URL kholo: `https://your-app.up.railway.app/admin-login`
2. Login karo:
   - **Username**: `khanjii4421@gmail.com`
   - **Password**: `112233`

### **Security Warning:**

⚠️ Production mein **strong password** use karo!

Password change karne ka tarika:
1. Admin panel mein login karo
2. Database mein manually password hash update karo
3. Ya ek script banao password change karne ke liye

---

## 🌐 **Custom Domain Add Karo (Optional)**

### **Step 1: Domain Khareedo**

Popular sites:
- **Namecheap.com** - ~$10/year
- **GoDaddy.com** - ~$12/year
- **Hostinger** - ~$8/year

### **Step 2: Railway Mein Add Karo**

1. Railway dashboard → **"Settings"**
2. **"Custom Domain"** section
3. Domain name enter karo: `www.akhbags.com`
4. **"Add"** click karo

### **Step 3: DNS Settings Update Karo**

Railway jo CNAME record bataye, wo apne domain provider mein add karo:

**Example:**
```
Type: CNAME
Name: www
Value: akh-bags-xxxxx.up.railway.app
```

**24-48 hours** mein domain active ho jayega! ✅

---

## 📊 **Monitoring & Logs**

### **Logs Kaise Dekhen:**

1. Railway dashboard kholo
2. **"Deployments"** tab click karo
3. Latest deployment click karo
4. **"View Logs"** click karo

### **Real-time Logs:**

```bash
railway logs
```

### **Errors Dekhne Ke Liye:**

Logs mein red color mein errors dikhenge. Fix karo aur redeploy karo.

---

## 🔄 **Updates Kaise Deploy Karein**

### **Method 1: GitHub Se (Automatic)**

1. Code changes karo
2. GitHub Desktop mein:
   - Changes commit karo
   - **"Push origin"** click karo
3. Railway automatically redeploy karega! ✅

### **Method 2: CLI Se**

```bash
railway up
```

---

## ⚡ **Railway Free Tier Details**

### **Kya Milta Hai:**

- ✅ **$5 credit/month** (free)
- ✅ Unlimited projects
- ✅ 500 MB RAM per service
- ✅ 1 GB storage
- ✅ Custom domains (unlimited)
- ✅ HTTPS (free)
- ✅ No sleeping (24/7 active)

### **Cost Estimate:**

Small website (100-500 visitors/day):
- **$0 - $3/month** (mostly free tier mein hi chalega)

### **Paisa Khatam Hone Par:**

Email notification milega. $5 credit har mahine refill hoti hai.

---

## 🐛 **Common Problems & Solutions**

### **Problem 1: Build Failed**

**Solution:**
```bash
# Locally test karo
npm install
npm start
```

Agar locally chal raha hai to Railway par bhi chalega.

### **Problem 2: Port Error**

**Check:** `server.js` mein ye line hai ya nahi:
```javascript
const PORT = process.env.PORT || 3000;
```

### **Problem 3: Database Not Creating**

**Check:** 
- `db/` folder exists hai ya nahi
- `db/schema.sql` file hai ya nahi
- Logs mein error dekho

### **Problem 4: Admin Login Nahi Ho Raha**

**Solution:**
1. Server logs dekho
2. Database properly create hua hai ya nahi check karo
3. Admin credentials correct hai ya nahi verify karo

---

## 📱 **Testing Checklist**

Deploy karne ke baad ye sab test karo:

- [ ] Homepage load ho raha hai
- [ ] Products dikh rahe hain
- [ ] Cart kaam kar rahi hai
- [ ] Checkout process work kar raha hai
- [ ] Admin login ho raha hai
- [ ] Admin dashboard load ho raha hai
- [ ] Orders view ho rahe hain
- [ ] Mobile par properly dikh raha hai

---

## 🎉 **Deployment Complete!**

Aapki website ab live hai! 🚀

### **URLs:**

```
Main Website: https://your-app.up.railway.app
Admin Login: https://your-app.up.railway.app/admin-login
Admin Panel: https://your-app.up.railway.app/admin
```

### **Share Karo:**

1. WhatsApp par share karo
2. Facebook par post karo
3. Instagram bio mein add karo
4. Google My Business mein add karo

---

## 📞 **Help Chahiye?**

**WhatsApp:** +92 349 1887803
**Email:** khanjii4421@gmail.com

---

**Congratulations! 🎊**

Aapka e-commerce store ab online hai!
Ab customers orders place kar sakte hain! 💰

**Happy Selling! 🛍️**

