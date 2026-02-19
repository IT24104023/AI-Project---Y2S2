import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { appointmentsAPI, diagnosticsAPI, prescriptionsAPI } from '../services/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const SEVERITY_COLORS = {
    none: '#10b981',
    mild: '#f59e0b',
    moderate: '#f97316',
    severe: '#ef4444',
};

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [recentDiagnostics, setRecentDiagnostics] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            diagnosticsAPI.getStats(),
            appointmentsAPI.getAll(),
            diagnosticsAPI.getHistory(),
        ]).then(([statsRes, apptRes, diagRes]) => {
            setStats(statsRes.data);
            setAppointments(apptRes.data.slice(0, 5));
            setRecentDiagnostics(diagRes.data.slice(0, 5));
        }).catch(console.error).finally(() => setLoading(false));
    }, []);

    const severityData = stats ? Object.entries(stats.severity_distribution).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        color: SEVERITY_COLORS[name],
    })) : [];

    const conditionsData = stats ? [
        { name: 'Caries', count: stats.conditions_detected.caries },
        { name: 'Wounds', count: stats.conditions_detected.wounds },
        { name: 'Calculus', count: stats.conditions_detected.calculus },
    ] : [];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-400">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Welcome header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold font-display text-white">
                        Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
                        <span className="gradient-text">{user?.first_name}</span> 👋
                    </h1>
                    <p className="text-slate-400 mt-1">Here's your dental health overview</p>
                </div>
                <Link to="/diagnostics" className="btn-primary hidden sm:flex items-center gap-2">
                    <span>🤖</span> New Analysis
                </Link>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Analyses', value: stats?.total_analyses ?? 0, icon: '🔬', color: 'from-primary-600 to-primary-500' },
                    { label: 'Caries Found', value: stats?.conditions_detected?.caries ?? 0, icon: '🦷', color: 'from-amber-600 to-amber-500' },
                    { label: 'Wounds Detected', value: stats?.conditions_detected?.wounds ?? 0, icon: '🩹', color: 'from-rose-600 to-rose-500' },
                    user?.role === 'doctor'
                        ? { label: 'Total Patients', value: stats?.total_patients ?? 0, icon: '👥', color: 'from-emerald-600 to-emerald-500' }
                        : { label: 'Calculus Cases', value: stats?.conditions_detected?.calculus ?? 0, icon: '🔴', color: 'from-orange-600 to-orange-500' },
                ].map(stat => (
                    <div key={stat.label} className="glass-card p-5">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-lg mb-3`}>
                            {stat.icon}
                        </div>
                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                        <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Severity distribution chart */}
                <div className="glass-card p-6 lg:col-span-1">
                    <h3 className="text-lg font-semibold text-white mb-4">Severity Distribution</h3>
                    {severityData.some(d => d.value > 0) ? (
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie data={severityData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                                    {severityData.map((entry, index) => (
                                        <Cell key={index} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-48 flex items-center justify-center text-slate-500">
                            <div className="text-center">
                                <p className="text-4xl mb-2">📊</p>
                                <p className="text-sm">No data yet</p>
                            </div>
                        </div>
                    )}
                    <div className="space-y-2 mt-2">
                        {severityData.map(item => (
                            <div key={item.name} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                                    <span className="text-slate-400">{item.name}</span>
                                </div>
                                <span className="text-white font-medium">{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent appointments */}
                <div className="glass-card p-6 lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-white">Recent Appointments</h3>
                        <Link to="/appointments" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">View all →</Link>
                    </div>
                    {appointments.length > 0 ? (
                        <div className="space-y-3">
                            {appointments.map(appt => (
                                <div key={appt.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center text-lg">📅</div>
                                        <div>
                                            <p className="text-sm font-medium text-white">
                                                {user?.role === 'patient' ? `Dr. ${appt.doctor_name}` : appt.patient_name}
                                            </p>
                                            <p className="text-xs text-slate-400">{appt.appointment_date} at {appt.appointment_time}</p>
                                        </div>
                                    </div>
                                    <span className={`badge ${appt.status === 'confirmed' ? 'badge-success' :
                                        appt.status === 'pending' ? 'badge-warning' :
                                            appt.status === 'cancelled' ? 'badge-danger' : 'badge-neutral'
                                        }`}>
                                        {appt.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-40 flex items-center justify-center text-slate-500">
                            <div className="text-center">
                                <p className="text-4xl mb-2">📅</p>
                                <p className="text-sm">No appointments yet</p>
                                <Link to="/appointments" className="text-primary-400 text-sm hover:underline mt-1 block">Book one now</Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Recent diagnostics */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Recent AI Diagnostics</h3>
                    <Link to="/diagnostics" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">View all →</Link>
                </div>
                {recentDiagnostics.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-slate-400 border-b border-white/10">
                                    <th className="text-left pb-3 font-medium">Date</th>
                                    <th className="text-left pb-3 font-medium">Type</th>
                                    <th className="text-left pb-3 font-medium">Caries</th>
                                    <th className="text-left pb-3 font-medium">Malocclusion</th>
                                    <th className="text-left pb-3 font-medium">Severity</th>
                                    <th className="text-left pb-3 font-medium">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {recentDiagnostics.map(d => (
                                    <tr key={d.id} className="hover:bg-white/5 transition-colors">
                                        <td className="py-3 text-slate-300">{new Date(d.created_at).toLocaleDateString()}</td>
                                        <td className="py-3 text-slate-300 capitalize">{d.image_type}</td>
                                        <td className="py-3">
                                            <span className={d.caries?.detected ? 'badge-danger badge' : 'badge-success badge'}>
                                                {d.caries?.detected ? `${d.caries.severity}` : 'None'}
                                            </span>
                                        </td>
                                        <td className="py-3 text-slate-300 text-xs">{d.malocclusion?.class}</td>
                                        <td className="py-3">
                                            <span className={`severity-${d.overall_severity}`}>{d.overall_severity}</span>
                                        </td>
                                        <td className="py-3 text-slate-400">{d.inference_time_ms?.toFixed(0)}ms</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="h-32 flex items-center justify-center text-slate-500">
                        <div className="text-center">
                            <p className="text-4xl mb-2">🤖</p>
                            <p className="text-sm">No diagnostics yet</p>
                            <Link to="/diagnostics" className="text-primary-400 text-sm hover:underline mt-1 block">Run your first analysis</Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
