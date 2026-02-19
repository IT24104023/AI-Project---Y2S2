import { useState, useEffect } from 'react';
import { notificationsAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [unreadOnly, setUnreadOnly] = useState(false);

    useEffect(() => {
        loadNotifications();
    }, [unreadOnly]);

    const loadNotifications = async () => {
        setLoading(true);
        try {
            const res = await notificationsAPI.getAll(unreadOnly);
            setNotifications(res.data.notifications);
        } catch (err) {
            toast.error('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkRead = async (id) => {
        try {
            await notificationsAPI.markRead(id);
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (err) {
            toast.error('Failed to update notification');
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationsAPI.markAllRead();
            setNotifications(notifications.map(n => ({ ...n, is_read: true })));
            toast.success('All marked as read');
        } catch (err) {
            toast.error('Failed to update notifications');
        }
    };

    const handleDelete = async (id) => {
        try {
            await notificationsAPI.delete(id);
            setNotifications(notifications.filter(n => n.id !== id));
            toast.success('Notification deleted');
        } catch (err) {
            toast.error('Failed to delete notification');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="section-header">🔔 Notifications</h1>
                    <p className="text-slate-400 -mt-4">Stay updated with your dental health activities</p>
                </div>
                <button
                    onClick={handleMarkAllRead}
                    className="text-sm font-medium text-primary-400 hover:text-primary-300 transition-colors"
                >
                    Mark all as read
                </button>
            </div>

            <div className="flex gap-2">
                <button
                    onClick={() => setUnreadOnly(false)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!unreadOnly ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                >
                    All
                </button>
                <button
                    onClick={() => setUnreadOnly(true)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${unreadOnly ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                >
                    Unread
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                </div>
            ) : notifications.length > 0 ? (
                <div className="space-y-3">
                    {notifications.map(notif => (
                        <div
                            key={notif.id}
                            className={`glass-card p-4 transition-all flex gap-4 ${!notif.is_read ? 'border-primary-500/30 bg-primary-500/5' : 'hover:bg-white/5'}`}
                        >
                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-xl flex-shrink-0">
                                {notif.type === 'appointment' ? '📅' :
                                    notif.type === 'prescription' ? '💊' :
                                        notif.type === 'diagnostic' ? '🤖' :
                                            notif.type === 'payment' ? '💰' : '🔔'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className={`font-bold text-sm ${!notif.is_read ? 'text-white' : 'text-slate-300'}`}>
                                        {notif.title}
                                    </h3>
                                    <span className="text-[10px] text-slate-500 whitespace-nowrap">
                                        {new Date(notif.created_at).toLocaleString()}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                                    {notif.content}
                                </p>
                                <div className="flex items-center gap-4 mt-3">
                                    {!notif.is_read && (
                                        <button
                                            onClick={() => handleMarkRead(notif.id)}
                                            className="text-xs font-bold text-primary-400 hover:text-primary-300 uppercase tracking-wider"
                                        >
                                            Mark read
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(notif.id)}
                                        className="text-xs font-bold text-slate-500 hover:text-rose-400 uppercase tracking-wider"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                            {!notif.is_read && (
                                <div className="w-2 h-2 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="glass-card p-12 text-center">
                    <p className="text-4xl mb-3">📭</p>
                    <h3 className="text-white font-bold">No notifications</h3>
                    <p className="text-slate-400 text-sm">You're all caught up!</p>
                </div>
            )}
        </div>
    );
}
