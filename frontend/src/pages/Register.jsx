import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
    const [form, setForm] = useState({
        first_name: '', last_name: '', email: '', password: '',
        phone: '', gender: '', role: 'patient',
    });
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        setLoading(true);
        try {
            await register(form);
            toast.success('Account created successfully!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
            {/* Back to home */}
            <div className="absolute top-6 left-6 z-10">
                <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm font-medium transition-colors duration-200 group">
                    <svg className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to Home
                </Link>
            </div>
            <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-dental-teal/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-primary-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-lg animate-fade-in">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-dental-teal mb-4">
                        <svg className="w-9 h-9 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold font-display gradient-text">Join DentAI</h1>
                    <p className="text-slate-400 mt-1">Create your account to get started</p>
                </div>

                <div className="glass-card p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Role selector */}
                        <div>
                            <label className="input-label">I am a</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {['patient', 'doctor', 'pharmacy'].map(role => (
                                    <button
                                        key={role}
                                        type="button"
                                        onClick={() => update('role', role)}
                                        className={`py-3 rounded-xl border font-medium capitalize transition-all duration-200 ${form.role === role
                                            ? 'bg-primary-600/30 border-primary-500/60 text-primary-300'
                                            : 'bg-white/5 border-white/20 text-slate-400 hover:bg-white/10'
                                            }`}
                                    >
                                        {role === 'patient' ? '🦷 Patient' : role === 'doctor' ? '👨‍⚕️ Doctor' : '💊 Pharmacy'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">First Name</label>
                                <input id="reg-first-name" type="text" className="input-field" placeholder="John"
                                    value={form.first_name} onChange={e => update('first_name', e.target.value)} required />
                            </div>
                            <div>
                                <label className="input-label">Last Name</label>
                                <input id="reg-last-name" type="text" className="input-field" placeholder="Doe"
                                    value={form.last_name} onChange={e => update('last_name', e.target.value)} required />
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Email address</label>
                            <input id="reg-email" type="email" className="input-field" placeholder="you@example.com"
                                value={form.email} onChange={e => update('email', e.target.value)} required />
                        </div>

                        <div>
                            <label className="input-label">Password</label>
                            <input id="reg-password" type="password" className="input-field" placeholder="Min. 6 characters"
                                value={form.password} onChange={e => update('password', e.target.value)} required />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Phone</label>
                                <input id="reg-phone" type="tel" className="input-field" placeholder="+94 71 234 5678"
                                    value={form.phone} onChange={e => update('phone', e.target.value)} />
                            </div>
                            <div>
                                <label className="input-label">Gender</label>
                                <select id="reg-gender" className="input-field" value={form.gender} onChange={e => update('gender', e.target.value)}>
                                    <option value="">Select</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>

                        <button id="reg-submit" type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                            {loading ? (
                                <>
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Creating account...
                                </>
                            ) : 'Create Account'}
                        </button>
                    </form>

                    <div className="divider" />
                    <p className="text-center text-slate-400 text-sm">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
