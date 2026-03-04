import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI } from '../services/api';
import toast from 'react-hot-toast';

const patientNav = [
    { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/diagnostics', icon: '🤖', label: 'AI Diagnostics' },
    { path: '/appointments', icon: '📅', label: 'Appointments' },
    { path: '/prescriptions', icon: '💊', label: 'Prescriptions' },
    { path: '/medications', icon: '🛒', label: 'Medications' },
    { path: '/medical-history', icon: '📋', label: 'Medical History' },
    { path: '/emergency-contacts', icon: '🚨', label: 'Emergency Contacts' },
    { path: '/feedback', icon: '⭐', label: 'Feedback' },
    { path: '/notifications', icon: '🔔', label: 'Notifications' },
    { path: '/profile', icon: '👤', label: 'Profile' },
];

const doctorNav = [
    { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/diagnostics', icon: '🤖', label: 'AI Diagnostics', badge: 'AI' },
    { path: '/appointments', icon: '📅', label: 'Appointments' },
    { path: '/patients', icon: '👥', label: 'Patients' },
    { path: '/prescriptions', icon: '💊', label: 'Prescriptions' },
    { path: '/medical-history', icon: '📋', label: 'Patient Records' },
    { path: '/analytics', icon: '📈', label: 'Analytics' },
    { path: '/suppliers', icon: '🏭', label: 'Suppliers' },
    { path: '/feedback', icon: '⭐', label: 'Reviews' },
    { path: '/notifications', icon: '🔔', label: 'Notifications' },
    { path: '/profile', icon: '👤', label: 'Profile' },
];

const pharmacyNav = [
    { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/medications', icon: '🛒', label: 'Orders' },
    { path: '/suppliers', icon: '🏭', label: 'Inventory' },
    { path: '/notifications', icon: '🔔', label: 'Notifications' },
    { path: '/profile', icon: '👤', label: 'Profile' },
];

const adminNav = [
    { path: '/admin-dashboard', icon: '🛡️', label: 'Admin Center' },
    { path: '/analytics', icon: '📈', label: 'Analytics' },
    { path: '/reports', icon: '📄', label: 'Reports & Export' },
    { path: '/patients', icon: '👥', label: 'Users & Patients' },
    { path: '/appointments', icon: '📅', label: 'All Appointments' },
    { path: '/prescriptions', icon: '💊', label: 'All Prescriptions' },
    { path: '/medications', icon: '📦', label: 'Pharmacy Orders' },
    { path: '/suppliers', icon: '🏭', label: 'Suppliers' },
    { path: '/medical-history', icon: '📋', label: 'Medical Vault' },
    { path: '/feedback', icon: '⭐', label: 'Ratings & Reviews' },
    { path: '/notifications', icon: '🔔', label: 'System Alerts' },
    { path: '/profile', icon: '👤', label: 'Admin Settings' },
];

export default function Layout({ children }) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const fetchCount = async () => {
            try {
                const res = await notificationsAPI.getAll(true);
                setUnreadCount(res.data.unread_count);
            } catch {
                console.error('Failed to fetch notifications');
            }
        };
        fetchCount();
        const interval = setInterval(fetchCount, 30000);
        return () => clearInterval(interval);
    }, []);

    const navItems = user?.role === 'admin' ? adminNav : (user?.role === 'doctor' ? doctorNav : (user?.role === 'pharmacy' ? pharmacyNav : patientNav));

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 z-20 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col
        bg-slate-900/95 backdrop-blur-xl border-r border-white/10
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
                {/* Logo */}
                <div className="p-6 border-b border-white/10">
                    <Link to="/dashboard" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-dental-teal flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="font-bold font-display text-white text-lg leading-none group-hover:text-primary-400 transition-colors">DentAI</h1>
                            <p className="text-xs text-slate-400 mt-0.5 group-hover:text-slate-300 transition-colors">Dental Diagnostics</p>
                        </div>
                    </Link>
                </div>

                {/* User info */}
                <div className="px-4 py-4 border-b border-white/10">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-dental-purple flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                            {user?.first_name?.[0]}{user?.last_name?.[0]}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user?.first_name} {user?.last_name}</p>
                            <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                    {navItems.map(item => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setSidebarOpen(false)}
                            className={isActive(item.path) ? 'nav-item-active' : 'nav-item'}
                        >
                            <span className="text-lg">{item.icon}</span>
                            <span className="text-sm">{item.label}</span>
                            {item.badge && (
                                <span className="ml-auto text-xs bg-primary-500/30 text-primary-300 px-2 py-0.5 rounded-full">{item.badge}</span>
                            )}
                            {item.path === '/notifications' && unreadCount > 0 && (
                                <span className="ml-auto w-5 h-5 bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-white/10">
                    <button
                        id="logout-btn"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span className="text-sm">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top bar */}
                <header className="h-16 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6 flex-shrink-0">
                    <button
                        className="lg:hidden text-slate-400 hover:text-white transition-colors"
                        onClick={() => setSidebarOpen(true)}
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>

                    <div className="flex items-center gap-4 ml-auto">
                        <Link to="/notifications" className="relative p-2 text-slate-400 hover:text-primary-400 transition-colors">
                            <span className="text-xl">🔔</span>
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-slate-900">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </Link>

                        <div className="h-8 w-[1px] bg-white/10 mx-2 hidden sm:block" />

                        <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 hidden sm:block">
                                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </span>
                            <div className="flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Live</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-6 animate-in fade-in duration-500">
                    {children}
                </main>
            </div>
        </div>
    );
}
