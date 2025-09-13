# Authentication System

This frontend authentication system provides JWT-based authentication with role-based access control.

## Features

- **JWT Token Management**: Tokens are stored in localStorage and automatically attached to API requests
- **Role-based Access Control**: Supports 'patient' and 'admin' roles with automatic redirects
- **Protected Routes**: Routes can be protected based on authentication status and user roles
- **Automatic Token Refresh**: Handles token expiration and redirects to login when needed

## File Structure

```
src/
├── contexts/
│   └── AuthContext.tsx     # React context for authentication state
├── utils/
│   └── axios.ts           # Axios instance with JWT interceptor
├── api/
│   └── auth.ts            # Authentication API functions
└── App.tsx                # Main app with routing and auth provider
```

## Usage

### Using the Auth Context

```tsx
import { useAuth } from './contexts/AuthContext';

function MyComponent() {
  const { user, login, logout, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {user ? (
        <div>
          <p>Welcome, {user.name}!</p>
          <p>Role: {user.role}</p>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <button onClick={() => login('email@example.com', 'password')}>
          Login
        </button>
      )}
    </div>
  );
}
```

### Protected Routes

Routes are automatically protected based on authentication status and user roles:

- `/` - Redirects to appropriate dashboard based on role
- `/admin` - Only accessible by admin users
- `/patient` - Only accessible by patient users
- `/login` - Public route for login
- `/register` - Public route for registration

### API Configuration

Set the `REACT_APP_API_URL` environment variable to configure the backend API URL:

```bash
# .env
REACT_APP_API_URL=http://localhost:5000/api
```

## API Endpoints

The authentication system expects the following backend endpoints:

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user profile
- `POST /auth/logout` - Logout user

## User Object Structure

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'admin';
  createdAt?: string;
}
```
