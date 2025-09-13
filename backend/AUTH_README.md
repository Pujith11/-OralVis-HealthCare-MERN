# MERN Authentication System Documentation

## Overview
This authentication system provides JWT-based authentication with role-based access control for your MERN application. It includes user registration, login, logout, and middleware for protecting routes based on user roles.

## Features
- ✅ JWT token-based authentication
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (patient/admin)
- ✅ User registration and login
- ✅ Protected route middleware
- ✅ Clean and modular code structure

## File Structure
```
backend/
├── models/
│   └── User.js              # User model with bcrypt hashing
├── middleware/
│   └── auth.js              # Authentication middleware
├── Routes/
│   ├── auth.js              # Authentication routes
│   ├── patient.js           # Patient routes (with examples)
│   └── admin.js             # Admin routes (with examples)
├── .env                     # Environment variables
└── Server.js                # Main server file
```

## Environment Variables
Create a `.env` file in the backend directory:
```env
MONGO_URI=mongodb://localhost:27017/mern-auth-app
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

## API Endpoints

### Authentication Routes (`/auth`)

#### POST `/auth/register`
Register a new user (patient or admin).

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "patient"  // optional, defaults to "patient"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "patient"
    },
    "token": "jwt_token_here"
  }
}
```

#### POST `/auth/login`
Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "patient"
    },
    "token": "jwt_token_here"
  }
}
```

#### POST `/auth/logout`
Logout user (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

#### GET `/auth/me`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "patient",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

## Middleware Usage

### Authentication Middleware
```javascript
import { authenticateToken } from "../middleware/auth.js";

// Protect a route - requires valid JWT token
router.get("/protected", authenticateToken, (req, res) => {
  // req.user contains the authenticated user
  res.json({ user: req.user });
});
```

### Role-Based Access Control
```javascript
import { adminOnly, patientOnly, userAuth } from "../middleware/auth.js";

// Admin only route
router.get("/admin-only", authenticateToken, adminOnly, (req, res) => {
  res.json({ message: "Admin access granted" });
});

// Patient only route
router.get("/patient-only", authenticateToken, patientOnly, (req, res) => {
  res.json({ message: "Patient access granted" });
});

// Both admin and patient can access
router.get("/shared", authenticateToken, userAuth, (req, res) => {
  res.json({ message: "Shared access granted" });
});
```

### Custom Role Middleware
```javascript
import { authorizeRoles } from "../middleware/auth.js";

// Custom role authorization
router.get("/custom", authenticateToken, authorizeRoles('admin', 'moderator'), (req, res) => {
  res.json({ message: "Custom role access granted" });
});
```

## Frontend Integration

### Storing JWT Token
```javascript
// After successful login
const response = await fetch('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

const data = await response.json();
if (data.success) {
  localStorage.setItem('token', data.data.token);
  localStorage.setItem('user', JSON.stringify(data.data.user));
}
```

### Making Authenticated Requests
```javascript
const token = localStorage.getItem('token');

const response = await fetch('/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

### Logout
```javascript
const token = localStorage.getItem('token');

await fetch('/auth/logout', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});

localStorage.removeItem('token');
localStorage.removeItem('user');
```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Additional error details"] // optional
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created (registration)
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `500` - Internal Server Error

## Security Features

1. **Password Hashing**: Passwords are hashed using bcrypt with salt rounds of 12
2. **JWT Security**: Tokens are signed with a secret key and have expiration
3. **Input Validation**: Email format validation and password length requirements
4. **CORS Configuration**: Configured for frontend origin
5. **Error Handling**: Secure error messages that don't leak sensitive information

## Testing the API

### Using curl:

```bash
# Register a new user
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Access protected route
curl -X GET http://localhost:5000/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman:
1. Set up environment variables for `base_url` and `token`
2. Create requests for each endpoint
3. Use the token from login response in Authorization header

## Running the Server

1. Install dependencies:
```bash
cd backend
npm install
```

2. Start MongoDB (make sure it's running)

3. Start the server:
```bash
npm start
# or
node Server.js
```

The server will start on `http://localhost:5000` (or the PORT specified in .env).

## Next Steps

1. **Frontend Integration**: Connect your React frontend to these authentication endpoints
2. **Token Refresh**: Implement token refresh mechanism for better UX
3. **Email Verification**: Add email verification for new registrations
4. **Password Reset**: Implement forgot password functionality
5. **Rate Limiting**: Add rate limiting to prevent brute force attacks
6. **Audit Logging**: Log authentication events for security monitoring

## Support

For any issues or questions about this authentication system, refer to the code comments or create an issue in your project repository.
