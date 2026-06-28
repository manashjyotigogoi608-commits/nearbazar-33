import React from 'react';
import { Settings, Heart, ShoppingBag, LogOut, ChevronRight, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function Account() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success('Signed out');
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <User size={36} className="text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Sign in to NearShop</h2>
        <p className="text-sm text-gray-500 mt-2 max-w-xs">
          Save your favorites, view your cart history, and get personalised results.
        </p>
        <button
          onClick={() => navigate('/auth')}
          className="mt-6 w-full max-w-xs py-3 bg-[#E8730A] text-white font-bold rounded-xl text-sm"
        >
          Sign In / Create Account
        </button>
        <button
          onClick={() => navigate('/')}
          className="mt-3 text-sm text-gray-500 underline"
        >
          Continue browsing
        </button>
      </div>
    );
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const roleLabel = user.role === 'retailer' ? '🏪 Shop Owner' : user.role === 'admin' ? '🛡️ Admin' : '🟢 Customer';
  const roleBg = user.role === 'retailer' ? 'bg-blue-50 text-blue-700' : user.role === 'admin' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700';

  return (
    <div>
      {/* Profile header */}
      <div className="bg-white rounded-xl shadow-sm p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-[#E8730A] mx-auto flex items-center justify-center text-white text-2xl font-bold">
          {initials}
        </div>
        <h2 className="text-lg font-bold text-gray-900 mt-3">{user.name}</h2>
        <p className="text-sm text-gray-500">{user.phone}</p>
        {user.email && <p className="text-xs text-gray-400 mt-0.5">{user.email}</p>}
        <div className={`mt-2 inline-block px-3 py-1 text-xs rounded-full font-medium ${roleBg}`}>
          {roleLabel}
        </div>
      </div>

      {/* Menu items */}
      <div className="mt-4 space-y-2">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <button
            onClick={() => navigate('/favorites')}
            className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors"
          >
            <Heart size={20} className="text-[#E8730A]" />
            <span className="flex-1 text-left text-gray-800 font-medium">My Favorites</span>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
          <div className="border-t border-gray-100" />
          <button className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors">
            <ShoppingBag size={20} className="text-[#E8730A]" />
            <span className="flex-1 text-left text-gray-800 font-medium">My Orders</span>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
          <div className="border-t border-gray-100" />
          <button className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors">
            <Settings size={20} className="text-[#E8730A]" />
            <span className="flex-1 text-left text-gray-800 font-medium">Settings</span>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
        </div>

        {user.role === 'retailer' && (
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full bg-[#1B5E20] text-white rounded-xl shadow-sm px-4 py-3 flex items-center gap-3"
          >
            <span className="text-xl">🏪</span>
            <span className="flex-1 text-left font-bold">Retailer Dashboard</span>
            <ChevronRight size={18} className="text-white/70" />
          </button>
        )}

        <button
          onClick={handleLogout}
          className="w-full bg-white rounded-xl shadow-sm px-4 py-3 flex items-center gap-3 text-red-500 hover:bg-red-50 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
}
