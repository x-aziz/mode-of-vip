# MODE OF VIP — عباية مغربية
## React + Firebase | Production System

---

## 📁 Project Structure

```
mode-of-vip/
├── src/
│   ├── components/
│   │   ├── ProductGallery.jsx      # Image gallery with thumbnails
│   │   ├── ColorSelector.jsx       # Color picker component
│   │   ├── SizeSelector.jsx        # Size picker component
│   │   ├── OrderForm.jsx           # Full order form + Firebase submit
│   │   └── AdminTable.jsx          # Orders management table
│   ├── pages/
│   │   ├── ProductPage.jsx         # Customer-facing product page
│   │   └── AdminDashboard.jsx      # Admin panel (/admin)
│   ├── services/
│   │   └── firebase.js             # Firebase init (uses env vars)
│   ├── utils/
│   │   ├── constants.js            # Colors, sizes, statuses
│   │   ├── wilayas.js              # All 58 wilayas + baladiyat
│   │   └── validation.js           # Order validation
│   ├── App.jsx                     # Router
│   ├── main.jsx                    # Entry point
│   └── index.css                   # Global styles
├── firestore.rules                  # Security rules
├── firebase.json                    # Firebase hosting config
├── .env.example                     # Environment variables template
├── index.html                       # HTML with Open Graph tags
└── vite.config.js
```

---

## 🚀 Setup (5 Steps)

### Step 1 — Clone & Install
```powershell
cd C:\Users\HP\ModeOfVip   # or wherever you created the project
# Copy all files into this folder
npm install
```

### Step 2 — Create .env file
Copy `.env.example` → `.env` and fill in your Firebase config:
```
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=yourproject.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=yourproject
VITE_FIREBASE_STORAGE_BUCKET=yourproject.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456
VITE_FIREBASE_APP_ID=1:123:web:abc
```

### Step 3 — Enable Firebase Auth
In Firebase Console → **Authentication → Get Started**
- Enable **Email/Password** provider
- Create admin user: your email + password

### Step 4 — Apply Firestore Rules
In Firebase Console → **Firestore → Rules** tab
Paste the content of `firestore.rules` → Click **Publish**

### Step 5 — Run locally
```powershell
npm run dev
# Open: http://localhost:5173/product/abaya
# Admin: http://localhost:5173/admin
```

---

## 🌐 Deploy to Firebase Hosting

```powershell
npm install -g firebase-tools
firebase login
firebase init          # select Hosting + Firestore
npm run build
firebase deploy
```

Your app will be live at: `https://yourproject.web.app/product/abaya`

---

## 📦 Add Product to Firestore

In Firebase Console → Firestore → Create collection `products`:

```json
{
  "slug": "abaya",
  "name": " مغربية – أناقة تقليدية بلمسة قميص عصرية",
  "description": "مصنوعة من أجود أنواع الأقمشة الأصلية",
  "price": 6500,
  "images": [
    "https://your-image-url-1.jpg",
    "https://your-image-url-2.jpg"
  ],
  "active": true
}
```

If no product doc exists, the app uses fallback defaults.

---

## 📸 Upload Product Images

1. Go to Firebase Console → **Storage → Get Started**
2. Upload your images
3. Click each image → Copy URL
4. Paste URLs into the `images` array in Firestore product doc

---

## 🔒 Security Rules Summary

| Collection | Customer     | Admin (logged in) |
|------------|-------------|-------------------|
| products   | Read only   | Full access       |
| orders     | Create only | Full access       |

---

## 🔗 Facebook Reel Link

Share this URL in your Reel description:
```
https://yourproject.web.app/product/abaya
```

Facebook will use the Open Graph tags in `index.html` to show:
- Product title
- Description
- Image preview

---

## 📊 Order Statuses

| Status    | Arabic      |
|-----------|-------------|
| new       | جديد        |
| confirmed | مؤكد        |
| shipped   | تم الشحن    |
| delivered | تم التسليم  |
| cancelled | ملغى        |

---

## 🛣️ Routes

| Route               | Description          |
|---------------------|----------------------|
| `/`                 | Redirects to product |
| `/product/abaya`    | Product page         |
| `/admin`            | Admin dashboard      |
