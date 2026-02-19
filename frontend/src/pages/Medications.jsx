import { useNavigate, useSearchParams } from 'react-router-dom';
import { medicationsAPI, prescriptionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const STATUS_COLORS = {
    pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    processing: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    shipped: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    delivered: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    cancelled: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
};

export default function Medications() {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        delivery_address: user?.address || '',
        items: [{ medication_name: '', quantity: 1, unit_price: 10 }],
        prescription_id: null,
    });

    useEffect(() => {
        loadOrders();
        const rxId = searchParams.get('rx');
        if (rxId) {
            handleOrderFromPrescription(rxId);
        }
    }, [searchParams]);

    const handleOrderFromPrescription = async (rxId) => {
        try {
            const res = await prescriptionsAPI.getOne(rxId);
            const rx = res.data;
            if (rx.status !== 'issued') {
                toast.error('Only approved prescriptions can be ordered');
                return;
            }
            setForm({
                delivery_address: user?.address || '',
                prescription_id: rx.id,
                items: rx.medications.map(m => ({
                    medication_name: m.medication_name,
                    quantity: m.quantity || 1,
                    unit_price: 15, // Default unit price for now
                }))
            });
            setShowForm(true);
        } catch (err) {
            toast.error('Could not load prescription details');
        }
    };

    const loadOrders = async () => {
        setLoading(true);
        try {
            const res = await medicationsAPI.getOrders();
            setOrders(res.data);
        } catch (err) {
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            await medicationsAPI.updateOrder(orderId, { status: newStatus });
            setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            toast.success(`Order updated to ${newStatus}`);
        } catch (err) {
            toast.error('Failed to update order');
        }
    };

    const handleUpdatePayment = async (orderId, newStatus) => {
        try {
            await medicationsAPI.updateOrder(orderId, { payment_status: newStatus });
            setOrders(orders.map(o => o.id === orderId ? { ...o, payment_status: newStatus } : o));
            toast.success(`Payment status: ${newStatus}`);
        } catch (err) {
            toast.error('Failed to update payment');
        }
    };

    const handleCancel = async (id) => {
        if (!confirm('Cancel this order?')) return;
        try {
            await medicationsAPI.cancelOrder(id);
            setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'cancelled' } : o));
            toast.success('Order cancelled');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Cannot cancel');
        }
    };

    const addItem = () => setForm(f => ({
        ...f,
        items: [...f.items, { medication_name: '', quantity: 1, unit_price: 10 }],
    }));

    const updateItem = (i, field, val) => setForm(f => {
        const items = [...f.items];
        items[i] = { ...items[i], [field]: val };
        return { ...f, items };
    });

    const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));

    const total = form.items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);

    const handleOrder = async (e) => {
        e.preventDefault();
        try {
            const res = await medicationsAPI.createOrder(form);
            setOrders(prev => [res.data.order, ...prev]);
            toast.success('Order placed successfully!');
            setShowForm(false);
            setForm({ delivery_address: user?.address || '', items: [{ medication_name: '', quantity: 1, unit_price: 10 }] });
        } catch (err) {
            toast.error(err.response?.data?.error || 'Order failed');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="section-header mb-0">🛒 {user?.role === 'pharmacy' ? 'Pharmacy Orders' : 'My Medication Orders'}</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        {user?.role === 'pharmacy' ? 'Manage and ship patient medication requests' : 'Track your prescribed medications and orders'}
                    </p>
                </div>
                {user?.role === 'patient' && (
                    <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
                        {showForm ? '✕ Close' : (<span>📦 New Order</span>)}
                    </button>
                )}
            </div>

            {showForm && (
                <div className="glass-card p-6 animate-slide-up">
                    <h3 className="text-lg font-bold text-white mb-6">Create New Order</h3>
                    <form onSubmit={handleOrder} className="space-y-6">
                        <div className="space-y-2">
                            <label className="input-label">Delivery Address</label>
                            <input className="input-field" placeholder="Enter full shipping address"
                                value={form.delivery_address} onChange={e => setForm({ ...form, delivery_address: e.target.value })} required />
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <label className="input-label mb-0">Medications to Order</label>
                                <button type="button" onClick={addItem} className="text-xs font-bold text-primary-400 hover:text-primary-300 uppercase tracking-wider">+ Add Medication</button>
                            </div>
                            <div className="space-y-3">
                                {form.items.map((item, i) => (
                                    <div key={i} className="flex gap-3 items-start p-4 rounded-xl bg-white/5 border border-white/5">
                                        <div className="flex-1 space-y-3">
                                            <input className="input-field text-sm" placeholder="Medication Name"
                                                value={item.medication_name} onChange={e => updateItem(i, 'medication_name', e.target.value)} required />
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Qty</p>
                                                    <input className="input-field text-sm" type="number" min="1"
                                                        value={item.quantity} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value))} />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Price ($)</p>
                                                    <input className="input-field text-sm" type="number" min="0" step="0.01"
                                                        value={item.unit_price} onChange={e => updateItem(i, 'unit_price', parseFloat(e.target.value))} />
                                                </div>
                                            </div>
                                        </div>
                                        {i > 0 && (
                                            <button type="button" onClick={() => removeItem(i)} className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg">✕</button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-2xl bg-primary-500/5 border border-primary-500/20">
                            <div>
                                <p className="text-xs text-slate-400">Total payable amount</p>
                                <p className="text-2xl font-bold text-white">${total.toFixed(2)}</p>
                            </div>
                            <button type="submit" className="btn-primary px-10">Place Order</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                    </div>
                ) : orders.length > 0 ? (
                    orders.map(order => (
                        <div key={order.id} className="glass-card overflow-hidden">
                            <div className="p-5 flex flex-col md:flex-row justify-between gap-6 border-b border-white/5">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl flex-shrink-0">📦</div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-lg text-white">Order #{order.id}</h3>
                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${STATUS_COLORS[order.status]}`}>
                                                {order.status}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1">Placed on {new Date(order.created_at).toLocaleDateString()} • {order.items?.length || 0} items</p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Grand Total</p>
                                        <p className="text-xl font-bold text-white">${order.total_amount?.toFixed(2)}</p>
                                    </div>
                                    <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold uppercase transition-all ${order.payment_status === 'paid' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'}`}>
                                        {order.payment_status}
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 flex flex-col md:flex-row gap-8">
                                <div className="flex-1 space-y-3">
                                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Order Items</p>
                                    <div className="space-y-2">
                                        {order.items?.map((item, i) => (
                                            <div key={i} className="flex justify-between items-center bg-white/5 p-2 px-3 rounded-lg border border-white/5">
                                                <span className="text-sm text-slate-300 font-medium">{item.medication_name} <span className="text-slate-500">×{item.quantity}</span></span>
                                                <span className="text-sm font-bold text-white">${item.total_price?.toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-white/5">
                                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Delivery Address</p>
                                        <p className="text-sm text-slate-300">📍 {order.delivery_address}</p>
                                    </div>
                                </div>

                                {user?.role === 'pharmacy' && (
                                    <div className="w-full md:w-64 space-y-4 pt-4 md:pt-0">
                                        <div className="space-y-2">
                                            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Update Status</p>
                                            <div className="flex flex-col gap-2">
                                                {STATUS_OPTIONS.map(opt => (
                                                    <button
                                                        key={opt}
                                                        onClick={() => handleUpdateStatus(order.id, opt)}
                                                        className={`text-left px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all border ${order.status === opt ? STATUS_COLORS[opt] + ' ring-1 ring-inset' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                                                    >
                                                        {opt}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="divider opacity-50 my-4" />
                                        <div className="space-y-2">
                                            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Payment</p>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleUpdatePayment(order.id, 'paid')}
                                                    className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase transition-all ${order.payment_status === 'paid' ? 'bg-emerald-500 text-white' : 'bg-white/5 border border-white/10 text-slate-400'}`}
                                                >
                                                    Mark Paid
                                                </button>
                                                <button
                                                    onClick={() => handleUpdatePayment(order.id, 'pending')}
                                                    className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase transition-all ${order.payment_status === 'pending' ? 'bg-amber-500 text-white' : 'bg-white/5 border border-white/10 text-slate-400'}`}
                                                >
                                                    Pending
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {user?.role === 'patient' && order.status === 'pending' && order.payment_status === 'pending' && (
                                    <div className="flex flex-col gap-3 justify-center">
                                        <button onClick={() => handleCancel(order.id)} className="btn-secondary py-2 px-6 text-xs text-rose-400 hover:text-rose-300 font-bold border-rose-500/20">
                                            Cancel Order
                                        </button>
                                        <button className="btn-primary py-2 px-6 text-xs font-bold uppercase">
                                            Pay Now
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="glass-card p-20 text-center opacity-50">
                        <div className="text-8xl mb-6">📦</div>
                        <h2 className="text-xl font-bold text-white">No orders found</h2>
                        <p className="text-sm text-slate-500">Your medication order history will appear here.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
