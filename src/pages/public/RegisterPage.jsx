import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Bidder'
  });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    if (!form.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!form.email.trim()) {
      toast.error('Email is required');
      return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    try {
      setLoading(true);
      const formattedData = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role
      };
      
      console.log('📝 [RegisterPage] Submitting registration:', { email: formattedData.email, role: formattedData.role });
      
      await register(formattedData);
      
      console.log('✅ [RegisterPage] Registration successful');
      toast.success('Registered successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1000);
    } catch (error) {
      console.error('❌ [RegisterPage] Registration error:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        fullError: error.response?.data
      });
      
      // Handle specific error statuses
      const status = error.response?.status;
      const message = error.response?.data?.message;
      
      if (status === 409) {
        toast.error('Email already registered. Please use a different email or login.');
        console.warn('⚠️ [RegisterPage] Duplicate email registration attempt:', form.email);
      } else if (status === 400) {
        toast.error(message || 'Invalid input. Please check your details.');
      } else if (status === 500) {
        toast.error('Server error. Please try again later.');
      } else {
        toast.error(message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2>Register</h2>
      <input 
        required 
        placeholder="Full name" 
        value={form.name} 
        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
        disabled={loading}
      />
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
        placeholder="Password (min 8 characters)" 
        value={form.password} 
        onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
        disabled={loading}
      />
      <select 
        value={form.role} 
        onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
        disabled={loading}
      >
        <option value="Bidder">Register as Bidder</option>
        <option value="Seller">Register as Seller</option>
      </select>
      <button className="primary-btn" type="submit" disabled={loading}>
        {loading ? 'Creating Account...' : 'Create Account'}
      </button>
      <p>Have an account? <Link to="/login">Login</Link></p>
    </form>
  );
}