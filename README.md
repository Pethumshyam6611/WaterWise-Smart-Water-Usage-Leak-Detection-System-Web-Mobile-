# 🌊 WaterWise – Smart Water Usage & Leak Detection System

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![MongoDB](https://img.shields.io/badge/MongoDB-5.0+-green.svg)](https://www.mongodb.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)

WaterWise is a comprehensive, AI-powered smart home water management system designed to help households monitor, optimize, and conserve water usage. Built as both a modern web application and a mobile app, WaterWise provides real-time insights into water consumption, AI-powered leak detection, and actionable recommendations for reducing wastage.

## ✨ Features

### Core Features
- 🤖 **AI-Powered Leak Detection** - Detect leaks and anomalies using Gemini AI
- 📊 **Real-time Usage Analytics** - Track water consumption across different sources and appliances
- 📱 **Cross-Platform** - Web app (React + Vite) and Mobile app (React Native + Expo)
- 🔔 **Smart Alerts** - Instant notifications for leaks, high usage, and schedules
- 📈 **Usage Predictions** - AI-based daily, weekly, and monthly consumption forecasts
- 💰 **Bill Estimation** - Predict upcoming water bills based on usage patterns
- ⏰ **Smart Scheduling** - Optimize water appliance schedules (irrigation, pumps)
- 🏠 **Multi-Household Support** - Manage multiple properties from one account
- 👥 **Family Sharing** - Add household members with role-based access
- 🎯 **Personalized Recommendations** - Get AI-generated water-saving tips

### Technical Features
- **MongoDB** for flexible, scalable data storage
- **JWT Authentication** with secure password hashing
- **TypeScript** throughout for type safety
- **RESTful API** with comprehensive error handling
- **Responsive Design** using Tailwind CSS
- **Google Jules-style UI** with Roboto font
- **Real-time Data** with optimized queries and indexing

---

## 📁 Project Structure

```
WaterWise/
├── backend/                 # Node.js + Express + TypeScript + MongoDB
│   ├── src/
│   │   ├── config/         # Database & logger configuration
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth, error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic (AI service)
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Helper functions
│   │   └── server.ts       # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── web/                     # React + Vite + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── services/       # API client & state management
│   │   ├── types/          # TypeScript interfaces
│   │   ├── App.tsx         # Main app component
│   │   └── main.tsx        # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── .env.example
│
├── mobile/                  # React Native + Expo + NativeWind
│   ├── src/
│   │   ├── components/     # Mobile components
│   │   ├── screens/        # App screens
│   │   ├── navigation/     # Navigation setup
│   │   └── services/       # API & state management
│   ├── App.tsx
│   ├── app.json
│   ├── package.json
│   └── .env.example
│
└── README.md               # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20.x or higher
- **MongoDB** 5.0 or higher (local or MongoDB Atlas)
- **npm** or **yarn**
- **Git**
- **Gemini API Key** (get from [Google AI Studio](https://makersuite.google.com/app/apikey))

### Installation

#### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd WaterWise-Smart-Water-Usage-Leak-Detection-System-Web-Mobile-
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env and add your configuration
# Required: MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
nano .env  # or use your preferred editor

# Run in development mode
npm run dev

# Build for production
npm run build
npm start
```

**Backend Environment Variables (.env)**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/waterwise
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=7d
GEMINI_API_KEY=your-gemini-api-key-here
CORS_ORIGIN=http://localhost:5173
```

#### 3. Web App Setup

```bash
cd ../web

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env
nano .env

# Run development server
npm run dev

# Build for production
npm run build
npm run preview
```

**Web Environment Variables (.env)**
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_APP_NAME=WaterWise
VITE_APP_VERSION=1.0.0
```

#### 4. Mobile App Setup

```bash
cd ../mobile

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your API URL
nano .env

# Start Expo development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication

All authenticated routes require the `Authorization` header:
```
Authorization: Bearer <your-jwt-token>
```

### API Endpoints

#### Authentication
```http
POST   /api/v1/auth/register        # Register new user
POST   /api/v1/auth/login           # Login user
GET    /api/v1/auth/profile         # Get current user
PUT    /api/v1/auth/profile         # Update user profile
PUT    /api/v1/auth/change-password # Change password
```

#### Households
```http
POST   /api/v1/households                    # Create household
GET    /api/v1/households                    # Get user's households
GET    /api/v1/households/:id                # Get household by ID
PUT    /api/v1/households/:id                # Update household
DELETE /api/v1/households/:id                # Delete household
POST   /api/v1/households/:id/members        # Add member
DELETE /api/v1/households/:id/members/:memberId  # Remove member
```

#### Water Usage
```http
POST   /api/v1/water-usage/log              # Log water usage
GET    /api/v1/water-usage/:householdId     # Get usage logs
GET    /api/v1/water-usage/:householdId/stats    # Get statistics
GET    /api/v1/water-usage/:householdId/trend    # Get daily trend
DELETE /api/v1/water-usage/:id              # Delete usage log
```

#### Appliances
```http
POST   /api/v1/appliances                   # Create appliance
GET    /api/v1/appliances/household/:householdId  # Get household appliances
GET    /api/v1/appliances/:id               # Get appliance by ID
PUT    /api/v1/appliances/:id               # Update appliance
DELETE /api/v1/appliances/:id               # Delete appliance
PATCH  /api/v1/appliances/:id/toggle        # Toggle active status
PUT    /api/v1/appliances/:id/schedule      # Update schedule
```

#### AI & Predictions
```http
POST   /api/v1/ai/:householdId/predict      # Predict water usage
POST   /api/v1/ai/:householdId/bill-estimate    # Get bill estimate
GET    /api/v1/ai/:householdId/recommendations  # Get recommendations
GET    /api/v1/ai/:householdId/predictions      # Get prediction history
PUT    /api/v1/ai/predictions/:id/actual    # Update with actual value
```

#### Alerts
```http
GET    /api/v1/alerts/household/:householdId     # Get household alerts
GET    /api/v1/alerts/household/:householdId/stats  # Get alert statistics
GET    /api/v1/alerts/:id                   # Get alert by ID
PATCH  /api/v1/alerts/:id/read              # Mark as read
PATCH  /api/v1/alerts/read/multiple         # Mark multiple as read
PATCH  /api/v1/alerts/:id/resolve           # Resolve alert
DELETE /api/v1/alerts/:id                   # Delete alert
```

---

## 🗄️ Database Schema

### Collections

#### Users
```typescript
{
  email: string (unique)
  password: string (hashed)
  firstName: string
  lastName: string
  phone?: string
  role: 'user' | 'admin'
  households: ObjectId[]
  createdAt: Date
  updatedAt: Date
}
```

#### Households
```typescript
{
  name: string
  address: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  owner: ObjectId (User)
  members: ObjectId[] (Users)
  waterSources: string[]
  totalOccupants: number
  propertyType: 'house' | 'apartment' | 'condo' | 'other'
  squareFootage?: number
  createdAt: Date
  updatedAt: Date
}
```

#### WaterUsageLogs (Time-series)
```typescript
{
  household: ObjectId
  timestamp: Date
  usage: number
  unit: 'liters' | 'gallons' | 'cubic_meters'
  source: 'municipal' | 'well' | 'rainwater' | 'other'
  appliance?: ObjectId
  isAnomaly: boolean
  anomalyScore?: number
  createdAt: Date
}
```

#### Appliances
```typescript
{
  household: ObjectId
  name: string
  type: 'washing_machine' | 'dishwasher' | 'shower' | 'toilet' | 'irrigation' | 'pump' | 'other'
  brand?: string
  model?: string
  averageUsagePerCycle: number
  unit: 'liters' | 'gallons'
  isActive: boolean
  schedule?: {
    enabled: boolean
    days: number[]
    startTime: string
    duration: number
  }
  createdAt: Date
  updatedAt: Date
}
```

#### Alerts
```typescript
{
  household: ObjectId
  type: 'leak' | 'high_usage' | 'schedule' | 'bill_estimate' | 'recommendation'
  severity: 'low' | 'medium' | 'high' | 'critical'
  title: string
  message: string
  metadata?: object
  isRead: boolean
  isResolved: boolean
  createdAt: Date
  resolvedAt?: Date
}
```

#### AI_Predictions
```typescript
{
  household: ObjectId
  predictionType: 'daily_usage' | 'weekly_usage' | 'monthly_usage' | 'leak_probability' | 'bill_estimate'
  predictedValue: number
  unit?: string
  confidence: number (0-1)
  period: {
    start: Date
    end: Date
  }
  actualValue?: number
  accuracy?: number
  recommendations?: string[]
  metadata?: object
  createdAt: Date
}
```

---

## 🎨 UI/UX Design

### Design System
- **Font**: Roboto (Google Jules-style)
- **Colors**:
  - Primary: Blue (#0284c7)
  - Success: Green (#22c55e)
  - Warning: Amber (#f59e0b)
  - Danger: Red (#ef4444)
- **Components**: Cards, buttons, inputs styled with Tailwind CSS
- **Responsive**: Mobile-first design approach

### Web Pages
1. **Landing Page** - Marketing page with features
2. **Login/Register** - Authentication pages
3. **Dashboard** - Overview with stats, charts, recent alerts
4. **Analytics** - Detailed usage trends and comparisons
5. **Alerts** - Notification center
6. **Schedules** - Appliance scheduling interface
7. **Settings** - Profile, household, and app settings

### Mobile Screens
1. **Dashboard** - Quick overview and stats
2. **Usage Trends** - Charts and analytics
3. **Alerts & Notifications** - Alert management
4. **Schedule Manager** - Manage appliance schedules
5. **Settings** - App configuration

---

## 🤖 AI Integration (Gemini API)

### Features Powered by AI

1. **Leak Detection**
   - Analyzes usage patterns using statistical methods
   - Uses Gemini AI for intelligent leak assessment
   - Provides confidence scores and detailed reasons

2. **Usage Prediction**
   - Predicts daily, weekly, and monthly water consumption
   - Uses historical data and AI models
   - Generates personalized recommendations

3. **Water-Saving Recommendations**
   - Context-aware suggestions based on household data
   - Considers property type, occupants, and usage patterns
   - AI-generated actionable tips

4. **Bill Estimation**
   - Calculates estimated bills based on usage
   - Provides breakdown of charges
   - Helps in budget planning

### AI Service Methods

```typescript
AIService.detectLeak(householdId, currentUsage, timeWindow)
AIService.predictUsage(householdId, period)
AIService.generateRecommendations(householdId, occupants, propertyType)
AIService.estimateBill(householdId, ratePerLiter)
```

---

## 🔒 Security

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure authentication with expiry
- **Environment Variables**: Sensitive data not committed
- **Input Validation**: express-validator for request validation
- **CORS**: Configured for allowed origins
- **Error Handling**: Proper error messages without exposing internals
- **Rate Limiting**: Can be added using express-rate-limit
- **MongoDB Injection**: Protected by Mongoose sanitization

---

## 📱 Mobile App Development

### Running on Physical Device

1. Install Expo Go app on your phone
2. Ensure phone and computer are on same network
3. Update `mobile/.env` with your computer's IP:
   ```
   API_URL=http://192.168.1.xxx:5000/api/v1
   ```
4. Run `npm start` and scan QR code

### Push Notifications

The app is configured for push notifications using `expo-notifications`. To implement:

1. Set up notification permissions
2. Get push token
3. Send notifications from backend
4. Handle notification tap events

---

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Web Testing
```bash
cd web
npm run lint
npm run build  # Test production build
```

### API Testing
Use tools like:
- Postman
- Insomnia
- curl
- Thunder Client (VS Code extension)

---

## 🚢 Deployment

### Backend Deployment (Example: Railway/Render)

1. Push code to GitHub
2. Connect to deployment platform
3. Set environment variables
4. Deploy!

### Web Deployment (Example: Vercel/Netlify)

```bash
cd web
npm run build
# Deploy dist/ folder
```

### Mobile Deployment

```bash
cd mobile
eas build --platform android
eas build --platform ios
eas submit
```

---

## 🔧 Development Tips

### Adding New Features

1. **Backend**: Create model → controller → route → test
2. **Web**: Create API method → component → page
3. **Mobile**: Create screen → navigation → integrate API

### Database Optimization

- Use indexes for frequently queried fields
- Consider MongoDB time-series collections for usage logs
- Aggregate data for analytics to reduce query load

### Performance

- Implement caching (Redis) for frequently accessed data
- Use pagination for large datasets
- Optimize images and assets
- Lazy load components

---

## 📚 Resources

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [React Native Docs](https://reactnative.dev/)
- [Expo Documentation](https://docs.expo.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Gemini API Docs](https://ai.google.dev/)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👤 Author

**WaterWise Team**

---

## 🙏 Acknowledgments

- Google Gemini AI for intelligent predictions
- MongoDB for flexible data storage
- React & React Native communities
- All open-source contributors

---

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Email: support@waterwise.app (example)

---

**Built with 💙 for sustainable water management**
