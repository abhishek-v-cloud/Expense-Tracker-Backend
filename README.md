# Bellcorp Expense Tracker - Backend

A robust Node.js/Express backend for the Bellcorp Expense Tracker application with MongoDB integration, JWT authentication, and comprehensive financial analytics.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Server](#running-the-server)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Project Structure](#project-structure)
- [Error Handling](#error-handling)
- [Security](#security)

## ✨ Features

- **User Authentication**: JWT-based secure authentication with bcryptjs password hashing
- **Income & Expense Tracking**: Track both income sources and expense categories separately
- **Advanced Filtering**: Search, filter by type, category, and date range
- **Pagination**: Support for paginated transaction retrieval
- **Dashboard Analytics**: Monthly and yearly financial summaries with breakdowns
- **RESTful API**: Clean, well-structured REST endpoints
- **Data Aggregation**: MongoDB aggregation pipelines for complex analytics
- **Security**: CORS enabled, JWT token verification, password encryption

## 🛠️ Tech Stack

- **Runtime**: Node.js 16+
- **Framework**: Express.js 4.18.2
- **Database**: MongoDB 7.5.0 with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken 9.0.2)
- **Password Hashing**: bcryptjs 2.4.3
- **Middleware**: CORS, body-parser
- **Development**: nodemon for auto-reload

## 📦 Prerequisites

- Node.js v16 or higher
- npm or yarn package manager
- MongoDB (local or cloud instance)
- Basic understanding of RESTful APIs and JWT authentication

## 🚀 Installation

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# If using yarn
yarn install
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the backend root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/bellcorp-expense-tracker
# OR for MongoDB Atlas
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/bellcorp-expense-tracker

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### Database Setup

**Local MongoDB:**
```bash
# Start MongoDB service
mongod
```

**MongoDB Atlas (Cloud):**
1. Create a cluster at https://www.mongodb.com/cloud/atlas
2. Get your connection string
3. Add it to `.env` as `MONGODB_URI`

## 📖 Running the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start

# Watch mode (for debugging)
npm run watch
```

The server will start at `http://localhost:5000`

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user (returns JWT token) |
| GET | `/api/auth/me` | Get current user profile |

**Request Examples:**

Register:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

Login:
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

---

### Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/transactions/add` | Create new transaction |
| GET | `/api/transactions` | Get transactions with filters |
| GET | `/api/transactions/:id` | Get specific transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| GET | `/api/transactions/dashboard` | Get dashboard analytics |

**Add Transaction:**
```json
{
  "title": "Monthly Salary",
  "amount": 50000,
  "type": "income",
  "category": "Salary",
  "date": "2026-02-15",
  "notes": "February salary payment"
}
```

**Query Parameters (Get Transactions):**
- `page` (default: 1) - Page number
- `limit` (default: 10) - Items per page
- `search` - Search title/notes
- `type` - Filter by type (income/expense)
- `category` - Filter by category
- `startDate` - Start date (YYYY-MM-DD)
- `endDate` - End date (YYYY-MM-DD)
- `sortBy` - Sort by: date, amount, title

**Example Request:**
```
GET /api/transactions?page=1&limit=10&type=expense&category=Food&sortBy=date
```

**Dashboard Response:**
```json
{
  "success": true,
  "dashboard": {
    "totalIncome": 100000,
    "totalExpenses": 25000,
    "netBalance": 75000,
    "monthIncome": 50000,
    "monthExpenses": 12000,
    "monthNet": 38000,
    "categoryBreakdown": [
      {
        "_id": "Food",
        "total": 5000,
        "count": 15
      }
    ],
    "incomeBreakdown": [
      {
        "_id": "Salary",
        "total": 50000,
        "count": 1
      }
    ],
    "recentTransactions": [
      {
        "_id": "123abc",
        "title": "Grocery Shopping",
        "amount": 1500,
        "type": "expense",
        "category": "Food",
        "date": "2026-02-15",
        "notes": "Weekly groceries"
      }
    ]
  }
}
```

## 🗄️ Database Schema

### User Model

```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### Transaction Model

```javascript
{
  user: ObjectId (reference to User, required),
  title: String (required),
  amount: Number (required),
  type: String (enum: ['income', 'expense']),
  category: String (required),
    // Expense: Food, Transportation, Entertainment, Shopping, Bills, Healthcare, Education, Other
    // Income: Salary, Freelance, Bonus, Investment, Gift, Refund, Other
  date: Date (required),
  notes: String (optional),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

**Indexes:**
- `{ user: 1, date: -1 }` - For efficient user transaction retrieval
- `{ user: 1, category: 1 }` - For category filtering
- `{ user: 1, type: 1 }` - For income/expense filtering

## 📁 Project Structure

```
backend/
├── models/
│   ├── User.js           # User schema and authentication
│   └── Transaction.js    # Transaction schema
├── controllers/
│   ├── authController.js      # Authentication logic
│   └── transactionController.js # Transaction CRUD & analytics
├── routes/
│   ├── authRoutes.js     # Auth endpoints
│   └── transactionRoutes.js # Transaction endpoints
├── middleware/
│   └── auth.js           # JWT verification middleware
├── config/
│   └── db.js             # MongoDB connection
├── server.js             # Express app setup
├── .env                  # Environment variables (create this)
└── README.md             # This file
```

## 🔐 Authentication Flow

1. **Registration**: User provides username, email, password
   - Password is hashed using bcryptjs (10 salt rounds)
   - User record created in MongoDB

2. **Login**: User provides email and password
   - Password verified against hashed password
   - JWT token generated (7-day expiry)
   - Token sent to frontend

3. **Protected Routes**: 
   - Token verified using middleware
   - User ID extracted from token
   - Request processed with user context

## ⚡ Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description here"
}
```

**Common Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Server Error

## 🛡️ Security Features

- **Password Hashing**: bcryptjs with 10 salt rounds
- **JWT Authentication**: Token-based stateless auth
- **CORS Protection**: Origin validation enabled
- **Environment Variables**: Sensitive data not in code
- **MongoDB Injection Prevention**: Mongoose sanitization
- **Input Validation**: Request validation on all endpoints

## 🚨 Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`
- For Atlas: Verify IP whitelist and credentials

### JWT Token Errors
- Token expired: User needs to login again
- Invalid token: Check JWT_SECRET matches frontend
- Missing token: Include `Authorization: Bearer <token>` header

### CORS Issues
- Verify `FRONTEND_URL` in `.env`
- Ensure frontend URL matches exactly (protocol, port matter)

### Port Already in Use
```bash
# Kill process on port 5000 (Linux/Mac)
lsof -ti:5000 | xargs kill -9

# Windows: Use Task Manager or
netstat -ano | findstr :5000
```

## 📈 Performance Tips

- Use database indexes for frequently queried fields
- Implement caching for dashboard analytics
- Use pagination to limit response sizes
- Monitor MongoDB query performance
- Use connection pooling (Mongoose does this by default)

## 🤝 Contributing

1. Follow REST conventions
2. Add validation for all inputs
3. Use consistent error handling
4. Document new endpoints in README
5. Test with Postman or similar tools

## 📝 License

This project is part of the Bellcorp Expense Tracker assignment.

---

## 📞 Quick Support Checklist

- ✅ MongoDB connection working?
- ✅ Environment variables set?
- ✅ Frontend URL in CORS config?
- ✅ JWT secret set?
- ✅ Node v16+ installed?
- ✅ Dependencies installed (npm install)?

For more help, check the API endpoints documentation above.
