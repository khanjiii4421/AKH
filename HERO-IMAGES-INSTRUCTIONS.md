# Hero Section Images Setup

## 📸 How to Add Your Hero Images

The website is now configured to use 4 hero slider images. Follow these steps:

### Step 1: Prepare Your Images
You have 4 hero images showing bags with "ELEVATE YOUR EVERYDAY" text:
1. Tan/Brown leather bag
2. Burgundy/Maroon quilted bag  
3. Forest green textured bag
4. Close-up bag detail

### Step 2: Replace Placeholder Files

Navigate to the `images/hero/` folder and replace these placeholder files with your actual images:

```
images/hero/hero-1.jpg  ← Replace with the tan/brown bag image
images/hero/hero-2.jpg  ← Replace with the burgundy bag image
images/hero/hero-3.jpg  ← Replace with the green bag image
images/hero/hero-4.jpg  ← Replace with the fourth bag image
```

### Step 3: Image Requirements

For best results, ensure your images:
- **Format**: JPG or PNG
- **Aspect Ratio**: 16:9 or similar (landscape)
- **Resolution**: At least 1920x1080 pixels (Full HD)
- **File Size**: Optimized to under 500KB each for fast loading
- **Filename**: Keep the exact names (hero-1.jpg, hero-2.jpg, hero-3.jpg, hero-4.jpg)

### Step 4: Test the Slider

After replacing the images:
1. Open `index.html` in your browser
2. The slider will automatically rotate through all 4 images every 5 seconds
3. You can manually navigate using the dots at the bottom
4. The slider will loop continuously with no white space

## ✅ Changes Made

1. ✅ **Hero slider updated** - Now uses 4 local images from `images/hero/`
2. ✅ **Logo is clickable** - Clicking the AKH logo returns to home
3. ✅ **Categories link added** - Top scrolling bar includes "Shop by Categories" link
4. ✅ **Navbar effect improved** - Enhanced blur effect with golden shadow
5. ✅ **Continuous loop** - Slider automatically loops without gaps
6. ✅ **All text updated** - "ELEVATE YOUR EVERYDAY" with consistent messaging

## 🎨 Customization Tips

If you want to change the slider speed, edit `app.js` and find:
```javascript
autoSlideInterval = setInterval(nextSlide, 5000); // 5000ms = 5 seconds
```

Change `5000` to your preferred milliseconds (e.g., `3000` for 3 seconds).

---

**Need help?** The images are currently placeholder files. Simply save your 4 hero images with the exact filenames listed above, and they'll appear automatically!

