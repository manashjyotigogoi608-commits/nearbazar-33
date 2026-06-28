import React, { useState, useEffect } from 'react';
import { Search, MapPin, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function TopSearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [areaName] = useState('Gohpur, Assam');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (q: string) => {
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className={`sticky top-0 z-50 bg-white transition-shadow ${isScrolled ? 'shadow-md' : 'shadow-sm'}`}>
      <div className="bg-[#E8730A] px-4 py-2 flex items-center justify-between">
        <button className="flex items-center gap-1 text-white text-sm font-medium">
          <MapPin size={14} />
          <span>{areaName}</span>
          <span className="text-white/80">▾</span>
        </button>
        <div className="flex items-center gap-3 text-white">
          <span className="text-sm">🔔</span>
          <span className="text-sm">👤</span>
        </div>
      </div>

      <div className="px-3 py-2 bg-white">
        <div className="flex items-center bg-gray-100 rounded-xl px-3 gap-2">
          <Search size={18} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search products, shops..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
            className="flex-1 bg-transparent py-2.5 text-sm outline-none text-gray-800 placeholder:text-gray-400"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-gray-400">✕</button>
          )}
        </div>
      </div>

      <div className="px-3 pb-2 flex gap-2 overflow-x-auto scrollbar-hide">
        <button
          onClick={() => navigate('/search?emergency=true')}
          className="flex items-center gap-1 bg-red-50 text-red-600 border border-red-200 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0"
        >
          <Zap size={12} />
          Need it NOW
        </button>
        {['Medical', 'Grocery', 'Hardware', 'Farming'].map(cat => (
          <button
            key={cat}
            onClick={() => navigate(`/search?q=${cat}`)}
            className="bg-gray-100 text-gray-600 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0"
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
}
