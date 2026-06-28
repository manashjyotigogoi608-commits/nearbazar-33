import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Mail, User, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

type Mode = 'login' | 'register';

export default function Auth() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [mode, setMode] = useState<Mode>('login');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'customer',
  });

  const update = (field: string, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.phone || !form.password) {
      toast.error('Phone and password are required');
      return;
    }
    if (mode === 'register' && !form.name) {
      toast.error('Name is required');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login'
        ? { phone: form.phone, password: form.password }
        : { name: form.name, email: form.email, phone: form.phone, password: form.password, role: form.role };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Something went wrong');
        return;
      }

      login(data.user, data.token);
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!');
      navigate('/account');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8]">
      {/* Header */}
      <div className="bg-[#E8730A] px-4 pt-12 pb-8">
        <button onClick={() => navigate(-1)} className="text-white mb-4 flex items-center gap-1">
          <ArrowLeft size={20} /> Back
        </button>
        <h1 className="font-display font-bold text-white text-2xl">
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h1>
        <p className="text-orange-100 text-sm mt-1">
          {mode === 'login'
            ? 'Sign in to access your cart & favorites'
            : 'Join NearShop to save favorites & track your cart'}
        </p>
      </div>

      {/* Tab switcher */}
      <div className="mx-4 -mt-4 bg-white rounded-xl shadow-sm flex overflow-hidden">
        {(['login', 'register'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 py-3 text-sm font-bold transition-colors ${
              mode === m
                ? 'bg-[#E8730A] text-white'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {m === 'login' ? 'Sign In' : 'Sign Up'}
          </button>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="mx-4 mt-4 space-y-3">
        {mode === 'register' && (
          <div className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center gap-3">
            <User size={18} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Full name"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="flex-1 text-sm outline-none text-gray-800 placeholder:text-gray-400"
            />
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center gap-3">
          <Phone size={18} className="text-gray-400 shrink-0" />
          <input
            type="tel"
            placeholder="Phone number (e.g. 9435000000)"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            className="flex-1 text-sm outline-none text-gray-800 placeholder:text-gray-400"
          />
        </div>

        {mode === 'register' && (
          <div className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center gap-3">
            <Mail size={18} className="text-gray-400 shrink-0" />
            <input
              type="email"
              placeholder="Email (optional)"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              className="flex-1 text-sm outline-none text-gray-800 placeholder:text-gray-400"
            />
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center gap-3">
          <Lock size={18} className="text-gray-400 shrink-0" />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password (min 8 characters)"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            className="flex-1 text-sm outline-none text-gray-800 placeholder:text-gray-400"
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={18} className="text-gray-400" /> : <Eye size={18} className="text-gray-400" />}
          </button>
        </div>

        {mode === 'register' && (
          <div className="bg-white rounded-xl shadow-sm px-4 py-3">
            <p className="text-xs text-gray-500 mb-2 font-medium">I am a…</p>
            <div className="flex gap-2">
              {[
                { value: 'customer', label: '🛍️ Customer', desc: 'Find products' },
                { value: 'retailer', label: '🏪 Shop Owner', desc: 'List my shop' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => update('role', opt.value)}
                  className={`flex-1 border-2 rounded-lg p-2 text-left transition-colors ${
                    form.role === opt.value
                      ? 'border-[#E8730A] bg-orange-50'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="text-sm font-bold">{opt.label}</div>
                  <div className="text-xs text-gray-500">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-[#E8730A] text-white font-bold rounded-xl text-sm disabled:opacity-60 active:scale-95 transition-transform"
        >
          {loading
            ? 'Please wait…'
            : mode === 'login'
            ? 'Sign In'
            : 'Create Account'}
        </button>

        <p className="text-center text-xs text-gray-500 pb-4">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="text-[#E8730A] font-bold"
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </form>
    </div>
  );
}
