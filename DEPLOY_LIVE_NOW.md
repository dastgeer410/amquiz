# 🚀 Deploy AMQuiz Live - Simple 2-Step Process

Your AMQuiz application is **100% ready** to go live!

---

## ✅ What's Ready

- ✅ Fresh repository cloned from: `https://github.com/dastgeer410/amquiz.git`
- ✅ All 265 dependencies installed
- ✅ Firebase configured with your credentials
- ✅ Production build tested and working
- ✅ Ready to deploy

---

## 🎯 STEP 1: Deploy to Netlify (5 minutes)

### 1.1 Go to Netlify

Open this link: **https://app.netlify.com/start**

### 1.2 Import from GitHub

1. Click **"Import from Git"**
2. Click **"GitHub"**
3. Authorize Netlify if prompted
4. Search for: **"amquiz"** or **"dastgeer410/amquiz"**
5. Click on your **"amquiz"** repository

### 1.3 Configure Build Settings

Set these values:

- **Branch to deploy**: `main`
- **Build command**: `npm run build`
- **Publish directory**: `dist`

### 1.4 Add Environment Variables

Click **"Show advanced"** → **"New variable"**

Add these 6 variables **EXACTLY** as shown:

| Variable Name | Value |
|---------------|-------|
| `VITE_FIREBASE_API_KEY` | `AIzaSyCSdrWrRaDDoSt4z5-YVFqNw_rz3acVbdI` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `advance-mechanix-quiz.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `advance-mechanix-quiz` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `advance-mechanix-quiz.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `64994334986` |
| `VITE_FIREBASE_APP_ID` | `1:64994334986:web:6577454535a1a85359c2f3` |

### 1.5 Deploy!

Click **"Deploy site"**

Wait 2-3 minutes...

**🎉 YOUR APP IS NOW LIVE!**

Copy your live URL (looks like: `https://something-12345.netlify.app`)

---

## 🎯 STEP 2: Create Admin User (10 minutes)

### 2.1 Create User in Firebase Authentication

1. Go to: **https://console.firebase.google.com**
2. Select project: **"advance-mechanix-quiz"**
3. Click **"Authentication"** in left sidebar
4. Click **"Users"** tab
5. Click **"Add user"** button
6. Enter:
   - **Email**: your email (e.g., `admin@example.com`)
   - **Password**: your password (minimum 6 characters)
7. Click **"Add user"**
8. **IMPORTANT**: **Copy the User UID** (looks like: `xVnD2k8fJ3RGN4pD...`)
   - Keep this! You need it for next step

### 2.2 Create User Document in Firestore

1. In Firebase Console, click **"Firestore Database"** in left sidebar
2. Click **"Start collection"** (if first time) or **"Add collection"**
3. Collection ID: **`users`**
4. Click **"Next"**
5. Document ID: **PASTE THE USER UID YOU COPIED**
6. Click **"Add field"** and add these 4 fields:

| Field Name | Type | Value |
|------------|------|-------|
| `name` | string | `Admin` |
| `email` | string | (your email from step 2.1) |
| `role` | string | `admin` |
| `createdAt` | string | `2025-01-19T00:00:00.000Z` |

7. Click **"Save"**

### 2.3 Deploy Firebase Security Rules

#### Option A: Via Firebase Console (Easier)

**For Firestore:**
1. Firebase Console → **"Firestore Database"** → **"Rules"** tab
2. Replace all content with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }

    function isAdmin() {
      return isAuthenticated() &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    match /users/{userId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin() || !exists(/databases/$(database)/documents/users/$(userId));
    }

    match /components/{componentId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }

    match /quiz_categories/{categoryId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }

    match /questions/{questionId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }

    match /quiz_results/{resultId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update, delete: if isAdmin();
    }

    match /study_materials/{materialId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }
  }
}
```

3. Click **"Publish"**

**For Storage:**
1. Firebase Console → **"Storage"** → **"Rules"** tab
2. Replace all content with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

3. Click **"Publish"**

---

## 🎉 YOU'RE LIVE!

### Test Your Live App:

1. Open your Netlify URL (the one you copied)
2. Click **"Login"**
3. Enter your admin email and password
4. You should see the dashboard!

### Your Admin Features:

- ✅ Manage users
- ✅ Add/edit components with images
- ✅ Create quiz categories
- ✅ Add quiz questions
- ✅ View quiz results
- ✅ Upload study materials
- ✅ Import/export data via Excel

---

## 🔄 Future Updates

### Auto-Deploy Feature:

Netlify is now connected to your GitHub repo. Every time you push code:

```bash
git add .
git commit -m "Your changes"
git push origin main
```

Netlify will **automatically** rebuild and deploy in 2-3 minutes!

---

## 🌐 Custom Domain (Optional)

Want a custom URL like `quiz.yourwebsite.com` instead of `.netlify.app`?

1. Netlify Dashboard → Your site → **"Domain settings"**
2. Click **"Add custom domain"**
3. Follow the instructions
4. Free HTTPS certificate included!

---

## 💰 Cost Breakdown

**Total Cost: $0/month** ✅

### Firebase Free Tier:
- 50,000 reads/day
- 20,000 writes/day
- 1 GB storage
- 5 GB file storage
- Perfect for 10-100 users!

### Netlify Free Tier:
- 100 GB bandwidth/month
- 300 build minutes/month
- Automatic deployments
- Free HTTPS
- Perfect for this app!

---

## 🆘 Troubleshooting

### Build Failed on Netlify?
- Check all 6 environment variables are set correctly
- Variable names are case-sensitive!
- No spaces in values

### Can't Login?
- Verify user exists in Firebase Authentication
- Check Firestore user document exists
- Confirm `role` field is lowercase `"admin"` not `"Admin"`
- Clear browser cache and try again

### Images Not Uploading?
- Check Firebase Storage is enabled
- Verify Storage rules are published
- Check browser console (F12) for errors

### "Permission Denied" Errors?
- Verify Firestore rules are published
- Check you're logged in with admin account
- Confirm user document has `role: "admin"`

---

## 📊 What You Can Do Now

With your live admin account:

1. **Add Components**
   - Upload component images
   - Add descriptions and details
   - Organize by categories

2. **Create Quizzes**
   - Add quiz categories
   - Create multiple choice questions
   - Set correct answers
   - Add explanations

3. **Manage Users**
   - View all registered users
   - Assign roles (admin/user)
   - Monitor activity

4. **Track Results**
   - View quiz scores
   - See user performance
   - Export reports

5. **Study Materials**
   - Upload PDFs, images, documents
   - Organize by topics
   - Share with users

---

## 🎓 Quick Reference

### Your Important URLs:

- **Live App**: (check Netlify dashboard)
- **Firebase Console**: https://console.firebase.google.com
- **Netlify Dashboard**: https://app.netlify.com
- **GitHub Repo**: https://github.com/dastgeer410/amquiz

### Login Credentials:

- **Email**: (the email you created in Step 2.1)
- **Password**: (the password you created in Step 2.1)
- **Role**: Admin

---

## ✨ Summary

Your quiz app is now:
- ✅ Live and accessible worldwide
- ✅ Secured with Firebase Authentication
- ✅ Connected to cloud database (Firestore)
- ✅ File storage enabled (Firebase Storage)
- ✅ Auto-deploying from GitHub
- ✅ Running on Netlify's CDN
- ✅ 100% free to host

**Total deployment time: 15 minutes**

---

## 🚀 Ready to Start?

1. Go to: https://app.netlify.com/start
2. Follow STEP 1 above
3. Then complete STEP 2
4. Your app is LIVE!

**Good luck!** 🎉
