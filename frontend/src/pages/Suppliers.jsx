import { useState, useEffect } from 'react';
import { suppliersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Suppliers() {
    const { user } = useAuth();
    const [suppliers, setSuppliers] = useState([]);
    const [insights, setInsights] = useState(null);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState('');
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [orderModal, setOrderModal] = useState(false);
    const [showInsights, setShowInsights] = useState(false);
    const [cart, setCart] = useState([]);

    useEffect(() => {
        loadData();
    }, [category]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [supRes, insRes] = await Promise.all([
                suppliersAPI.getAll(category),
                suppliersAPI.getInsights()
            ]);
            setSuppliers(supRes.data);
            setInsights(insRes.data);
        } catch (err) {
            toast.error('Failed to load supplier data');
        } finally {
            setLoading(false);
        }
    };

    const handleSupplierClick = async (supplier) => {
        try {
            const res = await suppliersAPI.getOne(supplier.id);
            setSelectedSupplier(res.data);
            setCart([]);
            setOrderModal(true);
        } catch (err) {
            toast.error('Failed to load supplier details');
        }
    };

    const addToCart = (product) => {
        const existing = cart.find(item => item.product_id === product.id);
        if (existing) {
            setCart(cart.map(item =>
                item.product_id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setCart([...cart, {
                product_id: product.id,
                product_name: product.name,
                unit_price: product.unit_price,
                quantity: 1
            }]);
        }
        toast.success(`Added ${product.name} to order`);
    };

    const handlePlaceOrder = async () => {
        if (cart.length === 0) return;
        try {
            await suppliersAPI.createOrder({
                supplier_id: selectedSupplier.id,
                items: cart,
                notes: 'Order generated from Procurement Intelligence'
            });
            toast.success('Order placed successfully!');
            setOrderModal(false);
            setCart([]);
            loadData();
        } catch (err) {
            toast.error('Failed to place order');
        }
    };

    if (user?.role === 'patient') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] glass-card grayscale">
                <p className="text-6xl mb-4">🚫</p>
                <h2 className="text-xl font-bold text-white">Access Denied</h2>
                <p className="text-slate-400">Inventory intelligence is for administrative use only.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Procurement Intelligence</h1>
                    <p className="text-slate-400 mt-1">Manage global inventory and automate medicine reordering</p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => setShowInsights(!showInsights)}
                        className={`btn-secondary flex items-center gap-2 px-5 ${showInsights ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : ''}`}
                    >
                        <span>🧠</span> Stock Insights
                    </button>
                    <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
                        {['', 'medications', 'equipment'].map(cat => (
                            <button
                                key={cat}
                                onClick={() => setCategory(cat)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${category === cat
                                    ? 'bg-primary-600 text-white shadow-lg'
                                    : 'text-slate-500 hover:text-slate-300'
                                    }`}
                            >
                                {cat === '' ? 'All' : cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* AI Insights Panel */}
            {showInsights && insights && (
                <div className="glass-card p-8 border-primary-500/30 bg-primary-500/[0.02] animate-slide-down">
                    <div className="flex items-start justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-white">Stock Recommendations</h3>
                            <p className="text-sm text-slate-500 mt-1">{insights.summary}</p>
                        </div>
                        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full text-[10px] font-bold uppercase tracking-widest">AI analysis active</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {insights.recommendations.map((rec, i) => (
                            <div key={i} className={`p-5 rounded-2xl border transition-all ${rec.status === 'Critical' ? 'bg-rose-500/10 border-rose-500/20' : rec.status === 'Low Stock' ? 'bg-amber-500/10 border-amber-500/20' : 'bg-white/5 border-white/10'}`}>
                                <div className="flex justify-between items-start mb-3">
                                    <h4 className="font-bold text-white mb-0">{rec.medication}</h4>
                                    <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded ${rec.status === 'Critical' ? 'text-rose-500 bg-rose-500/10' : rec.status === 'Low Stock' ? 'text-amber-500 bg-amber-500/10' : 'text-slate-500 bg-white/5'}`}>{rec.status}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold text-[8px] mb-0.5">Stock Level</p>
                                        <p className="text-lg font-bold text-white">{rec.current_stock}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold text-[8px] mb-0.5">Pop. Score</p>
                                        <p className="text-lg font-bold text-white">{rec.demand_score}x</p>
                                    </div>
                                </div>
                                {rec.suppliers.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-white/5">
                                        <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">Available Suppliers</p>
                                        <div className="flex flex-wrap gap-1">
                                            {rec.suppliers.map((s, idx) => (
                                                <span key={idx} className="px-2 py-0.5 bg-white/5 rounded-md text-[9px] text-slate-400 border border-white/5">{s}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Suppliers List */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {suppliers.map(supplier => (
                        <div key={supplier.id} className="glass-card-hover p-6 border-white/10 flex flex-col cursor-pointer group"
                            onClick={() => handleSupplierClick(supplier)}>
                            <div className="flex justify-between items-start mb-6">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-dental-purple flex items-center justify-center text-2xl shadow-xl ring-1 ring-white/20">
                                    🏢
                                </div>
                                <div className="text-right">
                                    <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] font-bold text-primary-400 uppercase tracking-widest">{supplier.category}</span>
                                    <div className="flex gap-0.5 mt-2 justify-end">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <span key={star} className={`text-sm ${star <= supplier.rating ? 'text-amber-400' : 'text-slate-700'}`}>★</span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-white group-hover:text-primary-400 transition-colors mb-1">{supplier.name}</h3>
                            <p className="text-sm font-medium text-slate-500">{supplier.contact_person}</p>

                            <div className="mt-6 flex items-center justify-between pt-6 border-t border-white/5">
                                <div className="flex -space-x-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="w-7 h-7 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-[10px]">💊</div>
                                    ))}
                                </div>
                                <span className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">Order Inventory →</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Optimized Order Modal */}
            {orderModal && selectedSupplier && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
                    <div className="glass-card w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl border-white/10">
                        <div className="p-8 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
                            <div>
                                <h2 className="text-2xl font-bold text-white">{selectedSupplier.name}</h2>
                                <p className="text-sm text-slate-500 mt-1 uppercase tracking-widest font-black flex items-center gap-2">
                                    Product Catalog <span className="w-1 h-1 rounded-full bg-slate-600"></span> {selectedSupplier.category}
                                </p>
                            </div>
                            <button onClick={() => setOrderModal(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 text-slate-400 hover:text-white transition-all">✕</button>
                        </div>

                        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
                            <div className="flex-1 overflow-y-auto p-8 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {selectedSupplier.products?.map(product => (
                                        <div key={product.id} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary-500/30 hover:bg-white/[0.04] transition-all group">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-white group-hover:text-primary-400 transition-colors">{product.name}</h4>
                                                <span className="text-emerald-400 font-black tracking-tighter text-lg">${product.unit_price}</span>
                                            </div>
                                            <p className="text-xs text-slate-500 mb-6 leading-relaxed line-clamp-2">{product.description || 'Verified pharmaceutical grade medication stock.'}</p>
                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <p className="text-[10px] font-bold text-slate-600 uppercase">Availability</p>
                                                    <p className="text-xs text-slate-300 font-bold">{product.stock_quantity} {product.unit}s</p>
                                                </div>
                                                <button
                                                    onClick={() => addToCart(product)}
                                                    className="px-6 py-2 bg-primary-600 hover:bg-primary-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary-500/20 transition-all font-display"
                                                >
                                                    Add Item
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="w-full lg:w-96 bg-primary-500/[0.02] border-l border-white/5 p-8 flex flex-col">
                                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6">Order Summary</h3>
                                <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                                    {cart.length === 0 ? (
                                        <div className="text-center py-20 opacity-20">
                                            <span className="text-6xl block mb-4">🛒</span>
                                            <p className="text-xs font-bold uppercase tracking-widest">Cart is Empty</p>
                                        </div>
                                    ) : (
                                        cart.map(item => (
                                            <div key={item.product_id} className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
                                                <div className="min-w-0 pr-3">
                                                    <p className="text-white font-bold text-sm truncate">{item.product_name}</p>
                                                    <p className="text-[10px] font-bold text-primary-400/70 mt-0.5 uppercase">{item.quantity} Unit x ${item.unit_price}</p>
                                                </div>
                                                <button onClick={() => setCart(cart.filter(i => i.product_id !== item.product_id))} className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all">🗑</button>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div className="mt-8 pt-8 border-t border-white/5">
                                    <div className="flex justify-between items-end mb-6">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Payable</p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-4xl font-black text-white">${cart.reduce((sum, i) => sum + (i.unit_price * i.quantity), 0).toFixed(2)}</span>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold text-emerald-500 uppercase px-2 py-1 bg-emerald-500/10 rounded mb-1">Tax Incl.</span>
                                    </div>
                                    <button
                                        disabled={cart.length === 0}
                                        onClick={handlePlaceOrder}
                                        className="w-full btn-primary py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 disabled:opacity-30 disabled:grayscale"
                                    >
                                        Transmit Order 📡
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
