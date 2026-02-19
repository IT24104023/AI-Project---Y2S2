import { useEffect, useState } from 'react';
import { feedbackAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function StarRating({ value, onChange, readonly = false, size = 'text-2xl' }) {
    const [hover, setHover] = useState(0);
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(star => (
                <button
                    key={star}
                    type="button"
                    disabled={readonly}
                    onClick={() => !readonly && onChange && onChange(star)}
                    onMouseEnter={() => !readonly && setHover(star)}
                    onMouseLeave={() => !readonly && setHover(0)}
                    className={`${size} transition-transform ${!readonly ? 'hover:scale-110 cursor-pointer' : 'cursor-default'}`}
                >
                    <span className={star <= (hover || value) ? 'text-amber-400' : 'text-slate-600'}>★</span>
                </button>
            ))}
        </div>
    );
}

export default function Feedback() {
    const { user } = useAuth();
    const [feedbacks, setFeedbacks] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingFeedback, setEditingFeedback] = useState(null);
    const [form, setForm] = useState({ rating: 0, review: '', category: 'doctor', is_anonymous: false });

    useEffect(() => {
        loadFeedback();
    }, []);

    const loadFeedback = async () => {
        setLoading(true);
        try {
            const [fbRes, sumRes] = await Promise.all([
                feedbackAPI.getAll(),
                feedbackAPI.getSummary(),
            ]);
            setFeedbacks(fbRes.data);
            setSummary(sumRes.data);
        } catch (err) {
            toast.error('Failed to load feedback');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.rating) { toast.error('Please select a rating'); return; }
        try {
            if (editingFeedback) {
                const res = await feedbackAPI.update(editingFeedback.id, form);
                setFeedbacks(prev => prev.map(f => f.id === editingFeedback.id ? res.data.feedback : f));
                toast.success('Feedback updated!');
            } else {
                const res = await feedbackAPI.create(form);
                setFeedbacks(prev => [res.data.feedback, ...prev]);
                toast.success('Feedback submitted!');
            }
            setShowForm(false);
            setEditingFeedback(null);
            setForm({ rating: 0, review: '', category: 'doctor', is_anonymous: false });
            loadFeedback(); // Refresh summary
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to submit');
        }
    };

    const handleEdit = (fb) => {
        // Can only edit within 7 days (logic handled by backend too)
        const diff = new Date() - new Date(fb.created_at);
        const sevenDays = 7 * 24 * 60 * 60 * 1000;
        if (diff > sevenDays) {
            toast.error('This feedback is too old to edit');
            return;
        }
        setEditingFeedback(fb);
        setForm({
            rating: fb.rating,
            review: fb.review,
            category: fb.category,
            is_anonymous: fb.is_anonymous
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this feedback?')) return;
        try {
            await feedbackAPI.delete(id);
            setFeedbacks(prev => prev.filter(f => f.id !== id));
            toast.success('Feedback deleted');
            loadFeedback(); // Refresh summary
        } catch { toast.error('Failed to delete'); }
    };

    return (
        <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="section-header mb-0">⭐ Patient Feedback</h1>
                    <p className="text-slate-400 text-sm mt-1">Real reviews and ratings from our dental community</p>
                </div>
                {user?.role === 'patient' && !showForm && (
                    <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
                        <span>✍️ Leave Feedback</span>
                    </button>
                )}
            </div>

            {/* Summary card */}
            {summary && (
                <div className="glass-card p-8 border-primary-500/20 bg-gradient-to-br from-primary-500/5 to-transparent">
                    <div className="flex flex-col md:flex-row items-center gap-10">
                        <div className="text-center md:border-r border-white/10 md:pr-10">
                            <p className="text-6xl font-bold gradient-text">{summary.average_rating}</p>
                            <div className="flex justify-center my-2">
                                <StarRating value={Math.round(summary.average_rating)} readonly size="text-3xl" />
                            </div>
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">{summary.total_reviews} Total Reviews</p>
                        </div>
                        <div className="flex-1 w-full space-y-3">
                            {[5, 4, 3, 2, 1].map(star => (
                                <div key={star} className="flex items-center gap-4">
                                    <div className="flex items-center gap-1 w-8">
                                        <span className="text-sm font-bold text-white">{star}</span>
                                        <span className="text-amber-400 text-xs text-[10px]">★</span>
                                    </div>
                                    <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-1000"
                                            style={{ width: summary.total_reviews > 0 ? `${(summary.rating_distribution[star] / summary.total_reviews) * 100}%` : '0%' }}
                                        />
                                    </div>
                                    <span className="text-xs font-bold text-slate-500 w-8 text-right">{summary.rating_distribution[star]}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Feedback form */}
            {showForm && (
                <div className="glass-card p-6 border-white/20 animate-slide-up">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        {editingFeedback ? '📝 Edit Your Feedback' : '✍️ Share Your Dental Experience'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="input-label mb-1">How would you rate your visit?</label>
                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl inline-block">
                                    <StarRating value={form.rating} onChange={r => setForm({ ...form, rating: r })} size="text-4xl" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="input-label mb-1">What are you reviewing?</label>
                                <select className="input-field" value={form.category}
                                    onChange={e => setForm({ ...form, category: e.target.value })}>
                                    <option value="doctor">Doctor Consultation</option>
                                    <option value="facility">Clinic Facility</option>
                                    <option value="app">Mobile App Experience</option>
                                    <option value="emergency">Emergency Response</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="input-label mb-1">Tell us more details</label>
                            <textarea className="input-field min-h-[120px]" placeholder="Explain what happened during your visit..."
                                value={form.review} onChange={e => setForm({ ...form, review: e.target.value })} />
                        </div>

                        <div className="flex items-center gap-3 p-4 bg-white/5 border border-white/5 rounded-2xl w-fit">
                            <input id="feedback-anon" type="checkbox" className="w-5 h-5 rounded-lg border-white/20 bg-transparent text-primary-500 focus:ring-primary-500/50"
                                checked={form.is_anonymous} onChange={e => setForm({ ...form, is_anonymous: e.target.checked })} />
                            <label htmlFor="feedback-anon" className="text-sm font-medium text-slate-300">Submit review anonymously</label>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button type="submit" className="btn-primary py-3 px-10">
                                {editingFeedback ? 'Update Feedback' : 'Submit Review'}
                            </button>
                            <button type="button" onClick={() => { setShowForm(false); setEditingFeedback(null); }} className="btn-secondary py-3 px-8">Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* List of reviews */}
            <div className="space-y-6">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                    </div>
                ) : feedbacks.length > 0 ? (
                    feedbacks.map(fb => (
                        <div key={fb.id} className="glass-card-hover p-6 border-white/5 group">
                            <div className="flex flex-col md:flex-row gap-6">
                                <div className="flex gap-4 flex-1">
                                    <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center text-white font-bold text-lg ${fb.is_anonymous ? 'bg-slate-700/50 border border-slate-600/30' : 'bg-gradient-to-br from-primary-500 to-dental-teal'}`}>
                                        {fb.is_anonymous ? '?' : 'P'}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h4 className="font-bold text-white mb-0.5">
                                                {fb.is_anonymous ? 'Verified Patient' : `Patient #${fb.patient_id}`}
                                            </h4>
                                            <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] uppercase font-bold text-slate-500">{fb.category}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <StarRating value={fb.rating} readonly size="text-sm" />
                                            <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{new Date(fb.created_at).toLocaleDateString()}</span>
                                        </div>
                                        {fb.review && <p className="text-sm text-slate-300 mt-4 leading-relaxed">{fb.review}</p>}
                                    </div>
                                </div>
                                <div className="flex flex-row md:flex-col gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                    {(user?.id === fb.patient_id) && (
                                        <>
                                            <button onClick={() => handleEdit(fb)} className="p-2 px-4 rounded-xl text-xs font-bold text-primary-400 hover:bg-primary-500/10 border border-transparent hover:border-primary-500/20 transition-all">Edit</button>
                                            <button onClick={() => handleDelete(fb.id)} className="p-2 px-4 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all">Delete</button>
                                        </>
                                    )}
                                    {user?.role === 'admin' && user?.id !== fb.patient_id && (
                                        <button onClick={() => handleDelete(fb.id)} className="p-2 px-4 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all">Moderate</button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="glass-card p-20 text-center opacity-50 grayscale">
                        <div className="text-8xl mb-6">🏜️</div>
                        <h2 className="text-xl font-bold text-white">No reviews yet</h2>
                        <p className="text-sm text-slate-400 max-w-xs mx-auto mt-2">Be the first to share your experience with our community!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
