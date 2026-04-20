import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    
    if (!form.email.trim()) {
      toast.error('Email is required');
      return;
    }
    if (!form.password) {
      toast.error('Password is required');
      return;
    }
    
    try {
      setLoading(true);
      console.log('🔐 [LoginPage] Attempting login for:', form.email);
      
      const user = await login({ email: form.email.trim(), password: form.password });
      
      console.log('✅ [LoginPage] Login successful:', { userId: user._id, role: user.role });
      toast.success('Logged in successfully!');
      
      // Redirect based on role
      if (user.role === 'Admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'Seller') {
        navigate('/seller/dashboard');
      } else {
        navigate('/bidder/dashboard');
      }
    } catch (error) {
      console.error('❌ [LoginPage] Login error:', {
        status: error.response?.status,
        message: error.response?.data?.message
      });
      
      const status = error.response?.status;
      const message = error.response?.data?.message;
      
      if (status === 401) {
        toast.error('Invalid email or password');
      } else if (status === 403) {
        toast.error('Your account has been blocked');
      } else {
        toast.error(message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2>Login</h2>
      <input 
        required 
        type="email" 
        placeholder="Email" 
        value={form.email} 
        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
        disabled={loading}
      />
      <input 
        required 
        type="password" 
        placeholder="Password" 
        value={form.password} 
        onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
        disabled={loading}
      />
      <button className="primary-btn" type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
      <p>No account? <Link to="/register">Register</Link></p>
    </form>
  );
}