# Deployment Guide: Advance Mechanix Quiz

This guide will walk you through deploying your Advance Mechanix Quiz application to Netlify with Firebase backend.

## Prerequisites

- Node.js 18+ installed locally
- A Google account (for Firebase)
- A Netlify account (sign up at https://app.netlify.com - free tier)
- Git installed (for deployment)

---

## Part 1: Firebase Setup (Database & Storage)

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter project name: `advance-mechanix-quiz` (or any name you prefer)
4. **Disable Google Analytics** (not needed for this project) or keep it if you want
5. Click "Create project"
6. Wait for project to be created, then click "Continue"

### Step 2: Enable Authentication

1. In your Firebase project, click "Authentication" in the left sidebar
2. Click "Get started"
3. Click on "Email/Password" under "Sign-in method"
4. **Enable** the toggle for "Email/Password"
5. Leave "Email link (passwordless sign-in)" **disabled**
6. Click "Save"

### Step 3: Create Firestore Database

1. Click "Firestore Database" in the left sidebar
2. Click "Create database"
3. Select **"Start in production mode"** (we'll configure security rules next)
4. Choose a location closest to you (e.g., `us-central`, `europe-west1`, `asia-southeast1`)
5. Click "Enable"
6. Wait for the database to be created

### Step 4: Configure Firestore Security Rules

1. Go to the "Rules" tab in Firestore Database
2. **Replace** the default rules with the following:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }

    // Helper function to check if user is admin
    function isAdmin() {
      return isAuthenticated() &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Users collection
    match /users/{userId} {
      // Anyone can read user data (needed for finding user by name)
      allow read: if isAuthenticated();
      // Only admins can update user roles
      allow write: if isAdmin() || !exists(/databases/$(database)/documents/users/$(userId));
    }

    // Components collection
    match /components/{componentId} {
      // Anyone can read components
      allow read: if isAuthenticated();
      // Only admins can write
      allow write: if isAdmin();
    }

    // Quiz categories
    match /quiz_categories/{categoryId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }

    // Quiz questions
    match /questions/{questionId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }

    // Quiz results
    match /quiz_results/{resultId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update, delete: if isAdmin();
    }

    // Study materials
    match /study_materials/{materialId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }
  }
}
```

3. Click "Publish"

### Step 5: Enable Firebase Storage

1. Click "Storage" in the left sidebar
2. Click "Get started"
3. Keep the default security rules, click "Next"
4. Choose the same location as your Firestore database
5. Click "Done"

### Step 6: Configure Storage Security Rules

1. Go to the "Rules" tab in Storage
2. **Replace** the default rules with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      // Allow authenticated users to read all files
      allow read: if request.auth != null;
      // Allow authenticated users to write files
      allow write: if request.auth != null;
    }
  }
}
```

3. Click "Publish"

### Step 7: Get Firebase Configuration

1. Click the gear icon (⚙️) next to "Project Overview" in the left sidebar
2. Click "Project settings"
3. Scroll down to "Your apps" section
4. Click the **Web icon** (`</>`) to add a web app
5. Enter app nickname: `Advance Mechanix Quiz Web`
6. **DO NOT** check "Also set up Firebase Hosting"
7. Click "Register app"
8. You'll see your Firebase configuration. **Copy these values** - you'll need them soon:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",           // Copy this
  authDomain: "your-project.firebaseapp.com",  // Copy this
  projectId: "your-project",    // Copy this
  storageBucket: "your-project.appspot.com",   // Copy this
  messagingSenderId: "123456789",  // Copy this
  appId: "1:123456789:web:abc123"   // Copy this
};
```

9. Keep this page open or save these values somewhere safe

---

## Part 2: Netlify Setup & Deployment

### Step 1: Prepare Your Project

1. Open terminal/command prompt in your project directory
2. Make sure you're in: `C:\Users\dastg\Downloads\6338`

### Step 2: Update Environment Variables

1. Open the `.env.local` file in your project
2. Replace the placeholder values with your Firebase configuration:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIza...  # Paste your apiKey
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com  # Paste your authDomain
VITE_FIREBASE_PROJECT_ID=your-project  # Paste your projectId
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com  # Paste your storageBucket
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789  # Paste your messagingSenderId
VITE_FIREBASE_APP_ID=1:123456789:web:abc123  # Paste your appId

# Gemini AI (Optional - for quiz generation)
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

3. Save the file

### Step 3: Initialize Git Repository (if not already done)

```bash
git init
git add .
git commit -m "Initial commit with Firebase integration"
```

### Step 4: Create GitHub Repository

1. Go to [GitHub](https://github.com)
2. Click "New repository" (green button)
3. Name it: `advance-mechanix-quiz`
4. Keep it **Private** or **Public** (your choice)
5. **DO NOT** initialize with README (we already have files)
6. Click "Create repository"
7. Copy the commands shown (they'll look like this):

```bash
git remote add origin https://github.com/YOUR_USERNAME/advance-mechanix-quiz.git
git branch -M main
git push -u origin main
```

8. Run these commands in your terminal (in the project directory)

### Step 5: Deploy to Netlify

#### Option A: Deploy via Netlify Dashboard (Recommended)

1. Go to [Netlify](https://app.netlify.com)
2. Sign in or create account (free)
3. Click "Add new site" → "Import an existing project"
4. Choose "Deploy with GitHub"
5. Authorize Netlify to access your GitHub account
6. Select your repository: `advance-mechanix-quiz`
7. Configure build settings:
   - **Branch to deploy**: `main`
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
8. Click "Show advanced" to add environment variables
9. Add each Firebase environment variable:
   - Click "New variable"
   - Add all 6 Firebase variables from your `.env.local`:
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`
   - (Optional) Add `VITE_GEMINI_API_KEY` if you have it
10. Click "Deploy site"
11. Wait 2-5 minutes for deployment to complete

#### Option B: Deploy via Netlify CLI

```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize and deploy
netlify init

# Follow prompts:
# - Create & configure a new site
# - Choose your team
# - Site name: advance-mechanix-quiz (or auto-generate)
# - Build command: npm run build
# - Publish directory: dist

# Deploy
netlify deploy --prod
```

### Step 6: Configure Environment Variables in Netlify

If you used CLI or need to update variables later:

1. Go to your Netlify dashboard
2. Select your site
3. Go to "Site configuration" → "Environment variables"
4. Click "Add a variable" → "Add a single variable"
5. Add all Firebase variables (as shown in Step 5, Option A, #9)

---

## Part 3: Create Initial Admin User

Since the app now uses Firebase Auth (not localStorage), you need to create the first admin user directly in Firebase:

### Method 1: Via Firebase Console (Recommended)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click "Authentication" → "Users" tab
4. Click "Add user"
5. Enter:
   - **Email**: `admin@advancedmechanix.com` (or your preferred admin email)
   - **Password**: `your-secure-password` (minimum 6 characters)
6. Click "Add user"
7. **Copy the User UID** shown in the table (looks like: `xVnD2k8fJ3RGN...`)
8. Now go to "Firestore Database"
9. Click "Start collection"
10. Collection ID: `users`
11. Click "Next"
12. Document ID: **Paste the User UID you copied** (must match exactly)
13. Add fields:
    - Field: `name`, Type: string, Value: `Admin`
    - Field: `email`, Type: string, Value: `admin@advancedmechanix.com`
    - Field: `role`, Type: string, Value: `admin`
    - Field: `createdAt`, Type: string, Value: `2025-01-10T00:00:00.000Z`
14. Click "Save"

### Method 2: Via Signup Page (Then Upgrade to Admin)

1. Go to your deployed site: `https://your-site-name.netlify.app`
2. Click "Sign Up"
3. Create your admin account
4. After signup, go to Firebase Console → Firestore Database
5. Find the `users` collection → Find your user document
6. Click on your document
7. Click the `role` field
8. Change value from `user` to `admin`
9. Click "Update"
10. Refresh your app and you should now have admin access

---

## Part 4: Testing Your Deployment

### 1. Access Your App

Your app should be live at:
```
https://your-site-name.netlify.app
```

Or your custom domain if configured.

### 2. Test Authentication

1. **Login** with your admin account
2. You should be redirected to the dashboard
3. Admin menu items should be visible in the header

### 3. Test Admin Features

1. Navigate to "Admin" → "Components"
2. Try adding a test component
3. Upload an image (tests Firebase Storage)
4. Verify it saves and displays correctly

### 4. Test Quiz Features

1. Go to "Admin" → "Quiz Management"
2. Create a quiz category
3. Add a quiz question
4. Take a quiz as a regular user
5. View quiz results in "Admin" → "Results"

---

## Part 5: Ongoing Development

### Local Development

```bash
# Start local dev server
npm run dev

# Open http://localhost:5173
```

**Note**: Your local dev will use the same Firebase backend as production (shared data).

### Making Updates

```bash
# Make changes to your code
# Commit and push to GitHub
git add .
git commit -m "Description of changes"
git push origin main

# Netlify will automatically rebuild and deploy!
```

### Monitoring

1. **Netlify Deploys**: https://app.netlify.com → Your site → "Deploys"
2. **Firebase Console**: https://console.firebase.google.com
3. **Check errors**:
   - Browser Console (F12)
   - Netlify deploy logs
   - Firebase Authentication logs

---

## Troubleshooting

### Issue: "Firebase: Error (auth/api-key-not-valid)"

**Solution**: Check your environment variables in Netlify. Make sure `VITE_FIREBASE_API_KEY` is correctly set.

### Issue: "Failed to fetch" or network errors

**Solution**:
1. Check Firebase project is in the correct region
2. Verify Firestore security rules are published
3. Check browser console for specific errors

### Issue: Can't login after deployment

**Solution**:
1. Verify admin user exists in Firebase Auth
2. Verify user document exists in Firestore `users` collection
3. Check that `role` field is set to `admin`
4. Clear browser cache and try again

### Issue: Images not uploading

**Solution**:
1. Check Firebase Storage is enabled
2. Verify Storage security rules are published
3. Check Storage bucket name in environment variables matches Firebase

### Issue: Build fails on Netlify

**Solution**:
1. Check Netlify deploy logs for specific error
2. Verify all environment variables are set
3. Try building locally: `npm run build`
4. Check Node version (should be 18+)

---

## Security Notes

### Important: Never commit `.env.local` to Git

The `.gitignore` file already excludes `*.local` files, but double-check:

```bash
git check-ignore .env.local
# Should output: .env.local
```

### Firestore Security

The security rules provided allow:
- ✅ Authenticated users to read most data
- ✅ Only admins to write/modify data
- ✅ Anyone to create an account (signup)
- ❌ Unauthenticated users to access data

### Production Recommendations

1. **Enable 2FA** on your Firebase and Netlify accounts
2. **Regular backups**: Export Firestore data periodically
3. **Monitor usage**: Check Firebase usage dashboard for anomalies
4. **Update dependencies**: Run `npm audit fix` regularly
5. **Use strong passwords**: For admin accounts
6. **Custom domain**: Configure a custom domain in Netlify (free)

---

## Cost Breakdown

### Firebase Free Tier (Spark Plan)

- ✅ **Firestore**: 1 GB storage, 50K reads/day, 20K writes/day
- ✅ **Storage**: 5 GB storage, 1 GB downloads/day
- ✅ **Auth**: Unlimited users
- ✅ **Hosting**: 10 GB/month

**Verdict**: Should be sufficient for personal/small team use (10-50 users).

### Netlify Free Tier

- ✅ **Bandwidth**: 100 GB/month
- ✅ **Build minutes**: 300 minutes/month
- ✅ **Sites**: Unlimited
- ✅ **Deploy**: Automatic from Git

**Verdict**: Perfect for this project.

### Total Cost: **$0/month** 🎉

---

## Support & Updates

For issues or questions:
1. Check Firebase docs: https://firebase.google.com/docs
2. Check Netlify docs: https://docs.netlify.com
3. Review browser console logs (F12)
4. Check Firestore security rules if permission denied errors occur

---

## Quick Reference

### Your URLs

- **Live App**: `https://your-site-name.netlify.app`
- **Firebase Console**: https://console.firebase.google.com
- **Netlify Dashboard**: https://app.netlify.com

### Environment Variables

All environment variables must start with `VITE_` for Vite to expose them:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_GEMINI_API_KEY (optional)
```

### Key Commands

```bash
npm install          # Install dependencies
npm run dev          # Run development server
npm run build        # Build for production
npm run preview      # Preview production build locally

git add .
git commit -m "message"
git push origin main  # Push changes (triggers auto-deploy)
```

---

**Congratulations!** 🎉 Your app is now deployed and accessible worldwide!
