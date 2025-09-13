import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PatientDashboard from './components/pages/PatientDashboard';
import AdminDashboard from './components/pages/AdminDashboard';
import './App.css';

// Loading component
const LoadingSpinner = () => (
  <div className="App">
    <header className="App-header">
      <div className="spinner"></div>
      <p>Loading...</p>
    </header>
  </div>
);

// Protected route component
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: ('patient' | 'admin')[] }> = ({ 
  children, 
  allowedRoles 
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

// Role-based redirect component
const RoleRedirect: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on user role
  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  } else if (user.role === 'patient') {
    return <Navigate to="/patient" replace />;
  }

  return <Navigate to="/login" replace />;
};

// Login page
const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(email, password);
      // Redirect is handled by RoleRedirect at '/'
      navigate('/', { replace: true });
    } catch (err: any) {
      const apiMessage = err?.response?.data?.message || 'Login failed. Please try again.';
      setError(apiMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h2>Login</h2>
        <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 420, textAlign: 'left' }}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            style={{ width: '100%', padding: '10px', margin: '8px 0', borderRadius: 6 }}
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            style={{ width: '100%', padding: '10px', margin: '8px 0', borderRadius: 6 }}
          />
          {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}
          <button type="submit" disabled={submitting} style={{ padding: '10px 16px', marginTop: 8 }}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p style={{ marginTop: 16 }}>
          No account? <Link to="/register">Register</Link>
        </p>
      </header>
    </div>
  );
};

// Register page
const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'patient' | 'admin'>('patient');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register(name, email, password, role);
      navigate('/', { replace: true });
    } catch (err: any) {
      const apiMessage = err?.response?.data?.message || 'Registration failed. Please try again.';
      setError(apiMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h2>Register</h2>
        <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: 420, textAlign: 'left' }}>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            required
            style={{ width: '100%', padding: '10px', margin: '8px 0', borderRadius: 6 }}
          />
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            style={{ width: '100%', padding: '10px', margin: '8px 0', borderRadius: 6 }}
          />
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            required
            minLength={6}
            style={{ width: '100%', padding: '10px', margin: '8px 0', borderRadius: 6 }}
          />
          <label htmlFor="role">Role</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'patient' | 'admin')}
            style={{ width: '100%', padding: '10px', margin: '8px 0', borderRadius: 6 }}
          >
            <option value="patient">Patient</option>
            <option value="admin">Admin</option>
          </select>
          {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}
          <button type="submit" disabled={submitting} style={{ padding: '10px 16px', marginTop: 8 }}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p style={{ marginTop: 16 }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </header>
    </div>
  );
};

const UnauthorizedPage = () => (
  <div className="App">
    <header className="App-header">
      <h2>Unauthorized</h2>
      <p>You don't have permission to access this page</p>
    </header>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Protected routes */}
          <Route path="/" element={<RoleRedirect />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/patient" 
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <PatientDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Error routes */}
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
