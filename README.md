# CEG Connect - Complete Setup Guide

A verified campus social network for College of Engineering, Guindy students.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- Firebase project
- Gmail account for OTP emails

### 1. Install Node.js
If you don't have Node.js installed:
- **Windows**: Download from [nodejs.org](https://nodejs.org) or use winget:
  ```powershell
  winget install -h OpenJS.NodeJS.LTS
  ```
- **Verify installation**:
  ```bash
  node -v
  npm -v
  ```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

**Configure Firebase:**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project named "ceg-connect"
3. Enable Firestore Database and Storage
4. Go to Project Settings → Service Accounts
5. Generate new private key (downloads JSON file)
6. Update `backend/.env` with your Firebase credentials:

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:5173

# Firebase Admin SDK
FIREBASE_PROJECT_ID=ceg-connect
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@ceg-connect.iam.gserviceaccount.com

# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# OTP Configuration
OTP_EXPIRY_MINUTES=5
OTP_RATE_LIMIT_PER_HOUR=5
```

**Gmail App Password Setup:**
1. Enable 2-Factor Authentication on your Gmail
2. Go to Google Account → Security → App passwords
3. Generate an app password for "Mail"
4. Use this password in `EMAIL_PASS`

**Start Backend:**
```bash
npm run dev
```
Wait for: `API ready on :4000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
echo VITE_API_URL=http://localhost:4000 > .env

# Start development server
npm run dev
```

### 4. Access the App
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000

## 🎯 How to Use

### First Time Setup
1. **Open** http://localhost:5173
2. **Click** "Get Started" on splash screen
3. **Enter** any valid email address
4. **Check** your email for OTP (or see console for dev mode)
5. **Enter** the 6-digit OTP
6. **Complete** your profile setup
7. **Start** exploring the app!

### Key Features
- **🏠 Feed**: See posts from communities you follow
- **💬 Groups**: Create/join chat groups with classmates
- **🏛 Communities**: Discover and follow clubs/departments
- **🔔 Notifications**: Get alerts for new posts and activities
- **👤 Profile**: Manage your information and settings

## 🛠 Development

### Project Structure
```
campus/
├── backend/           # Express + Firebase API
│   ├── src/
│   │   ├── server.ts  # Main server file
│   │   ├── firebase.ts # Firebase config
│   │   └── email.ts   # Email service
│   └── package.json
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── screens/   # Page components
│   │   ├── lib/       # API utilities
│   │   └── styles.css # CEG theme styles
│   └── package.json
└── README.md
```

### Available Scripts

**Backend:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server

**Frontend:**
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🎨 CEG Theme Colors
- **Primary**: Teal Green (#36B3A1)
- **Secondary**: Brownish Gray (#6B5A5A)
- **Background**: Light Gray (#F7F9FC)
- **Gradient**: Linear gradient from primary to secondary

## 🔧 Troubleshooting

### Common Issues

**1. "Cannot GET /api/auth/verify-otp"**
- Ensure backend is running on port 4000
- Check that frontend .env has `VITE_API_URL=http://localhost:4000`

**2. "Firebase Admin SDK Error"**
- Verify Firebase credentials in backend/.env
- Ensure Firestore and Storage are enabled in Firebase Console

**3. "Email send failed"**
- Check Gmail app password is correct
- Ensure 2FA is enabled on Gmail account

**4. "CORS Error"**
- Verify CLIENT_ORIGIN in backend/.env matches frontend URL
- Restart backend after changing .env

### Development Mode
- OTP codes are shown in browser console
- Email sending is optional (fallback to console)
- All Firebase rules are permissive for development

## 📱 Production Deployment

### Backend (Railway/Render)
1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically

### Frontend (Vercel/Netlify)
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variable: `VITE_API_URL=your-backend-url`

### Firebase Security Rules
```javascript
// Firestore rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 🎉 Success!
Your CEG Connect app is now running with:
- ✅ Beautiful CEG gradient theme
- ✅ Firebase backend with real-time features
- ✅ Email OTP authentication
- ✅ Profile photo uploads
- ✅ Group chat system
- ✅ Community posts and follows
- ✅ Real-time notifications

**Happy coding! 🚀**
