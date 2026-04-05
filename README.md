# Finova - Finance Data Processing and Access Control System

A full-stack MERN application for managing financial records with role-based access control and dashboard analytics.

## Features

- **Role-Based Access Control (RBAC)**
  - **Viewer**: Read-only access to records
  - **Analyst**: Read access + Dashboard analytics
  - **Admin**: Full CRUD access + User management
- **Financial Records Management**
  - Track income and expenses
  - Filter by date, category, and type
  - **Search Support**: Text search across notes and categories
  - **Soft Delete**: Records are marked as deleted rather than permanently removed, ensuring data integrity
- **Dashboard Analytics**
  - Total income, expenses, and net balance
  - Category-wise expense breakdown (Pie Chart)
  - Monthly trends (Bar Chart)
  - Recent transactions
- **Authentication & Security**
  - JWT-based authentication
  - Password hashing with bcrypt
  - **Rate Limiting**: API requests are rate-limited to prevent brute-force attacks
  - **Helmet & Mongo Sanitize**: Added security headers and NoSQL injection prevention
  - **Robust Validation**: Uses `express-validator` to validate inputs before hitting the database

## Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, React Router, Recharts, Axios, Lucide React
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JSON Web Tokens (JWT)

## Project Structure

```
/client   # React frontend
/server   # Node + Express backend
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (Local or Atlas)

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the `/server` directory with the following variables:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRE=30d
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm run dev
   ```

## API Documentation

### Authentication Routes
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user and get token
- `GET /api/auth/me` - Get current logged-in user (Private)

### User Routes (Admin Only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Record Routes
- `GET /api/records` - Get all records (All Roles)
  - Supports query params: `?type=income&category=Salary&sort=-date&limit=10`
- `GET /api/records/:id` - Get single record (All Roles)
- `POST /api/records` - Create record (Admin Only)
- `PUT /api/records/:id` - Update record (Admin Only)
- `DELETE /api/records/:id` - Delete record (Admin Only)

### Dashboard Routes
- `GET /api/dashboard` - Get dashboard statistics (Analyst & Admin Only)

## Assumptions Made

1. **Default Role**: When a user registers, they can select their role. In a real-world scenario, users might default to 'Viewer' and require an Admin to upgrade them.
2. **Data Isolation**: Currently, users can see all records in the system (based on their role). In a multi-tenant system, records would be scoped to specific users or organizations.
3. **Currency**: The system assumes INR (₹) as the default currency for display purposes.
4. **Pagination**: The backend supports pagination for records, but the frontend currently fetches and displays all matching records for simplicity.
