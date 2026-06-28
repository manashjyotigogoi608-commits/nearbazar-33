import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Store, Package, Plus, MapPin, Phone, Clock, ChevronRight, Pencil, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

type Tab = 'overview' | 'inventory' | 'add';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated, token } = useAuthStore();
  const [tab, setTab] = useState<Tab>('overview');
  const [shop, setShop] = useState<any>(null);
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  const [productSearch, setProductSearch] = useState('');
  const [productResults, setProductResults] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [invPrice, setInvPrice] = useState('');
  const [invStock, setInvStock] = useState('in_stock');
  const [invQty, setInvQty] = useState('');
  const [addingInv, setAddingInv] = useState(false);

  const [shopForm, setShopForm] = useState({
    name: '', address: '', phone: '', whatsapp: '',
    opening_time: '09:00', closing_time: '21:00',
    latitude: '26.8882', longitude: '93.6072',
    owner_name: user?.name || '', description: '',
  });

  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!isAuthenticated) { navigate('/auth'); return; }
    if (user?.role !== 'retailer' && user?.role !== 'admin') {
      navigate('/account'); return;
    }
    fetchMyShop();
  }, [isAuthenticated, user]);

  const fetchMyShop = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/shops/mine', { headers: authHeaders });
      const data = await res.json();
      setShop(data);
      if (data) fetchInventory(data.id);
    } catch { setShop(null); }
    finally { setLoading(false); }
  };

  const fetchInventory = async (shopId: string) => {
    try {
      const res = await fetch(`/api/inventory/shop/${shopId}`);
      const data = await res.json();
      setInventory(Array.isArray(data) ? data : []);
    } catch { setInventory([]); }
  };

  const searchProducts = async (q: string) => {
    if (!q.trim()) { setProductResults([]); return; }
    try {
      const res = await fetch(`/api/products?search=${encodeURIComponent(q)}&limit=10`);
      const data = await res.json();
      setProductResults(Array.isArray(data) ? data : []);
    } catch { setProductResults([]); }
  };

  useEffect(() => {
    const timer = setTimeout(() => searchProducts(productSearch), 300);
    return () => clearTimeout(timer);
  }, [productSearch]);

  const handleRegisterShop = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/shops/register', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(shopForm),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || 'Failed to register shop'); return; }
      toast.success('Shop registered! Pending admin approval.');
      setShop(data);
      setShowRegisterForm(false);
    } catch { toast.error('Network error'); }
  };

  const handleAddInventory = async () => {
    if (!selectedProduct || !invPrice || !shop) return;
    setAddingInv(true);
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          shop_id: shop.id,
          product_id: selectedProduct.id,
          price: parseFloat(invPrice),
          stock_status: invStock,
          stock_quantity: invQty ? parseInt(invQty) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || 'Failed to add product'); return; }
      toast.success(`${selectedProduct.name} added to inventory!`);
      setSelectedProduct(null); setInvPrice(''); setInvStock('in_stock'); setInvQty('');
      setProductSearch(''); setProductResults([]);
      fetchInventory(shop.id);
      setTab('inventory');
    } catch { toast.error('Network error'); }
    finally { setAddingInv(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#E8730A] border-t-transparent" />
      </div>
    );
  }

  if (!shop && !showRegisterForm) {
    return (
      <div className="flex flex-col items-center text-center px-2 py-8">
        <div className="w-20 h-20 rounded-2xl bg-[#1B5E20]/10 flex items-center justify-center mb-4">
          <Store size={40} className="text-[#1B5E20]" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Register Your Shop</h2>
        <p className="text-sm text-gray-500 mt-2 max-w-xs">
          List your shop on NearShop so customers in Gohpur can find your products.
        </p>
        <button
          onClick={() => setShowRegisterForm(true)}
          className="mt-6 w-full max-w-xs py-3 bg-[#1B5E20] text-white font-bold rounded-xl text-sm"
        >
          + Register My Shop
        </button>
      </div>
    );
  }

  if (showRegisterForm) {
    return (
      <div>
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => setShowRegisterForm(false)} className="text-gray-500">
            <X size={22} />
          </button>
          <h2 className="text-lg font-bold text-gray-900">Register Shop</h2>
        </div>
        <form onSubmit={handleRegisterShop} className="space-y-3">
          {[
            { label: 'Shop Name *', field: 'name', type: 'text', placeholder: 'e.g. Sharma Medical Store' },
            { label: 'Address *', field: 'address', type: 'text', placeholder: 'Near Bus Stand, Gohpur' },
            { label: 'Phone *', field: 'phone', type: 'tel', placeholder: '9435XXXXXX' },
            { label: 'WhatsApp', field: 'whatsapp', type: 'tel', placeholder: '9435XXXXXX' },
            { label: 'Owner Name', field: 'owner_name', type: 'text', placeholder: 'Your name' },
            { label: 'Description', field: 'description', type: 'text', placeholder: 'Brief about your shop' },
            { label: 'Opens at', field: 'opening_time', type: 'time', placeholder: '' },
            { label: 'Closes at', field: 'closing_time', type: 'time', placeholder: '' },
          ].map(({ label, field, type, placeholder }) => (
            <div key={field} className="bg-white rounded-xl shadow-sm px-4 py-3">
              <label className="text-xs text-gray-500 font-medium">{label}</label>
              <input
                type={type}
                value={(shopForm as any)[field]}
                placeholder={placeholder}
                onChange={e => setShopForm(f => ({ ...f, [field]: e.target.value }))}
                className="w-full text-sm text-gray-900 outline-none mt-0.5"
                required={label.endsWith('*')}
              />
            </div>
          ))}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-800">
            📍 Location pre-set to Gohpur centre. Your shop will appear after admin approval (usually within 24 hours).
          </div>
          <button
            type="submit"
            className="w-full py-3.5 bg-[#1B5E20] text-white font-bold rounded-xl text-sm"
          >
            Submit for Approval
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      {/* Shop header */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-14 h-14 rounded-xl bg-[#1B5E20]/10 flex items-center justify-center shrink-0">
            <Store size={28} className="text-[#1B5E20]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-gray-900">{shop.name}</h2>
              {shop.is_approved
                ? <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">✅ Approved</span>
                : <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">⏳ Pending</span>
              }
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
              <MapPin size={11} /> {shop.address}
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
              <span className="flex items-center gap-1"><Phone size={11} /> {shop.phone}</span>
              <span className="flex items-center gap-1"><Clock size={11} /> {shop.opening_time?.slice(0,5)} – {shop.closing_time?.slice(0,5)}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-100 text-center">
          <div>
            <div className="text-xl font-bold text-[#E8730A]">{inventory.length}</div>
            <div className="text-xs text-gray-500">Products</div>
          </div>
          <div>
            <div className="text-xl font-bold text-[#1B5E20]">{Number(shop.rating || 0).toFixed(1)}</div>
            <div className="text-xs text-gray-500">Rating</div>
          </div>
          <div>
            <div className="text-xl font-bold text-gray-800">{shop.review_count || 0}</div>
            <div className="text-xs text-gray-500">Reviews</div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex bg-white rounded-xl shadow-sm overflow-hidden mb-4">
        {([
          { key: 'overview', label: '📊 Overview', icon: Store },
          { key: 'inventory', label: '📦 Inventory', icon: Package },
          { key: 'add', label: '➕ Add', icon: Plus },
        ] as { key: Tab; label: string; icon: any }[]).map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2.5 text-xs font-bold transition-colors ${
              tab === t.key ? 'bg-[#E8730A] text-white' : 'text-gray-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {tab === 'overview' && (
        <div className="space-y-3">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-bold text-gray-800 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: 'Add products to inventory', desc: 'Set your prices and stock levels', action: () => setTab('add') },
                { label: 'View & edit inventory', desc: 'See what you currently list', action: () => setTab('inventory') },
              ].map(item => (
                <button
                  key={item.label}
                  onClick={item.action}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-lg text-left hover:bg-gray-100"
                >
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{item.label}</div>
                    <div className="text-xs text-gray-500">{item.desc}</div>
                  </div>
                  <ChevronRight size={16} className="text-gray-400" />
                </button>
              ))}
            </div>
          </div>
          {!shop.is_approved && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
              ⏳ Your shop is pending approval. Once approved, customers can find you on NearShop. This usually takes 24 hours.
            </div>
          )}
        </div>
      )}

      {/* Inventory tab */}
      {tab === 'inventory' && (
        <div>
          {inventory.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-6 text-center">
              <Package size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">No products yet</p>
              <p className="text-xs text-gray-400 mt-1">Use "Add" tab to add products to your inventory</p>
              <button
                onClick={() => setTab('add')}
                className="mt-4 px-5 py-2 bg-[#E8730A] text-white rounded-lg text-sm font-bold"
              >
                Add First Product
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {inventory.map(item => (
                <div key={item.id} className="bg-white rounded-xl shadow-sm p-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 text-sm truncate">{item.product_name}</div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                      {item.brand && <span>{item.brand}</span>}
                      {item.unit && <span>· {item.unit}</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-[#E8730A]">₹{item.price}</div>
                    <span className={`text-xs font-medium ${
                      item.stock_status === 'in_stock' ? 'text-green-600' :
                      item.stock_status === 'limited' ? 'text-amber-600' : 'text-red-500'
                    }`}>
                      {item.stock_status === 'in_stock' ? '✅ In Stock' :
                       item.stock_status === 'limited' ? '⚠️ Limited' : '❌ Out'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add inventory tab */}
      {tab === 'add' && (
        <div className="space-y-3">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <label className="text-xs font-bold text-gray-600 uppercase tracking-wide">Search Product</label>
            <input
              type="text"
              placeholder="e.g. Paracetamol, Rice, LED Bulb..."
              value={productSearch}
              onChange={e => { setProductSearch(e.target.value); setSelectedProduct(null); }}
              className="w-full mt-2 text-sm outline-none border-b border-gray-200 pb-2 text-gray-800"
            />

            {productResults.length > 0 && !selectedProduct && (
              <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {productResults.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { setSelectedProduct(p); setProductResults([]); setProductSearch(p.name); }}
                    className="w-full text-left p-2 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                  >
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{p.name}</div>
                      <div className="text-xs text-gray-400">{p.brand || ''} · {p.category_name || ''}</div>
                    </div>
                    <Check size={16} className="text-gray-300" />
                  </button>
                ))}
              </div>
            )}

            {selectedProduct && (
              <div className="mt-2 p-2 bg-green-50 rounded-lg flex items-center gap-2">
                <Check size={16} className="text-green-600" />
                <span className="text-sm font-medium text-green-800">{selectedProduct.name}</span>
                <button onClick={() => { setSelectedProduct(null); setProductSearch(''); }} className="ml-auto">
                  <X size={14} className="text-gray-400" />
                </button>
              </div>
            )}
          </div>

          {selectedProduct && (
            <>
              <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide">Your Price (₹) *</label>
                  <input
                    type="number"
                    placeholder="e.g. 25.00"
                    value={invPrice}
                    onChange={e => setInvPrice(e.target.value)}
                    className="w-full mt-1.5 text-lg font-bold outline-none border-b-2 border-[#E8730A] pb-1 text-[#E8730A]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide">Stock Status</label>
                  <div className="flex gap-2 mt-1.5">
                    {[
                      { value: 'in_stock', label: '✅ In Stock' },
                      { value: 'limited', label: '⚠️ Limited' },
                      { value: 'out_of_stock', label: '❌ Out' },
                    ].map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setInvStock(opt.value)}
                        className={`flex-1 py-2 text-xs font-medium rounded-lg border-2 transition-colors ${
                          invStock === opt.value ? 'border-[#E8730A] bg-orange-50 text-[#E8730A]' : 'border-gray-200 text-gray-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide">Quantity (optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 100"
                    value={invQty}
                    onChange={e => setInvQty(e.target.value)}
                    className="w-full mt-1.5 text-sm outline-none border-b border-gray-200 pb-1 text-gray-800"
                  />
                </div>
              </div>

              <button
                onClick={handleAddInventory}
                disabled={!invPrice || addingInv}
                className="w-full py-4 bg-[#E8730A] text-white font-bold rounded-xl text-sm disabled:opacity-50"
              >
                {addingInv ? 'Adding…' : `Add ${selectedProduct.name} to My Inventory`}
              </button>
            </>
          )}

          {!selectedProduct && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-800">
              💡 Search for a product above, then set your price and stock level. Your listing appears immediately to customers searching on NearShop.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
