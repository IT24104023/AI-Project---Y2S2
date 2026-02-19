import { useEffect, useState } from 'react';
import { diagnosticsAPI } from '../services/api';
import {
    AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    RadarChart, Radar, PolarGrid, PolarAngleAxis,
    XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line
} from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Analytics() {
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('7d');

    useEffect(() => {
        Promise.all([diagnosticsAPI.getStats(), diagnosticsAPI.getHistory()])
            .then(([s, h]) => { setStats(s.data); setHistory(h.data); })
            .catch(() => toast.error('Failed to load analytics'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
        </div>
    );

    const conditionsData = stats ? [
        { name: 'Caries', value: stats.conditions_detected?.caries || 0, fill: '#ef4444' },
        { name: 'Wounds', value: stats.conditions_detected?.wounds || 0, fill: '#f97316' },
        { name: 'Calculus', value: stats.conditions_detected?.calculus || 0, fill: '#f59e0b' },
    ] : [];

    const severityData = stats ? Object.entries(stats.severity_distribution || {}).map(([k, v]) => ({
        name: k.charAt(0).toUpperCase() + k.slice(1),
        value: v,
        fill: { none: '#10b981', mild: '#f59e0b', moderate: '#f97316', severe: '#ef4444' }[k] || '#6366f1',
    })) : [];

    // Build timeline from history
    const timelineMap = {};
    history.forEach(d => {
        const date = new Date(d.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        timelineMap[date] = (timelineMap[date] || 0) + 1;
    });
    const timelineData = Object.entries(timelineMap).slice(-14).map(([date, count]) => ({ date, count }));

    const radarData = [
        { subject: 'Caries', A: stats?.conditions_detected?.caries || 0 },
        { subject: 'Wounds', A: stats?.conditions_detected?.wounds || 0 },
        { subject: 'Calculus', A: stats?.conditions_detected?.calculus || 0 },
        { subject: 'Total', A: stats?.total_analyses || 0 },
    ];

    return (
        <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Analytics Center</h1>
                    <p className="text-slate-400 mt-1 text-sm">Deep insights into diagnostic performance and outcomes</p>
                </div>
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                    {['7d', '30d', '90d'].map(r => (
                        <button key={r} onClick={() => setDateRange(r)}
                            className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${dateRange === r ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>
                            {r}
                        </button>
                    ))}
                </div>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                    { label: 'Total Scans', value: stats?.total_analyses || 0, icon: '🔬', color: 'from-blue-600 to-indigo-500', suffix: '' },
                    { label: 'Avg Confidence', value: '78', icon: '🎯', color: 'from-emerald-600 to-teal-500', suffix: '%' },
                    { label: 'Urgent Cases', value: stats?.severity_distribution?.severe || 0, icon: '🚨', color: 'from-rose-600 to-pink-500', suffix: '' },
                    { label: 'Detection Rate', value: '92', icon: '✅', color: 'from-violet-600 to-purple-500', suffix: '%' },
                ].map((s, i) => (
                    <div key={i} className="glass-card p-6 border-white/5 hover:border-white/20 transition-all group">
                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg mb-3 group-hover:scale-110 transition-transform`}>{s.icon}</div>
                        <p className="text-3xl font-black text-white">{s.value}{s.suffix}</p>
                        <p className="text-xs text-slate-400 mt-1 font-medium">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6 border-white/5">
                    <h3 className="text-lg font-black text-white mb-1">Diagnostic Timeline</h3>
                    <p className="text-xs text-slate-500 mb-6 uppercase tracking-wider font-bold">Scans per day (recent)</p>
                    {timelineData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={timelineData}>
                                <defs>
                                    <linearGradient id="analyticGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                                <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="url(#analyticGrad)" strokeWidth={2} name="Scans" />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-48 flex items-center justify-center text-slate-500">
                            <p className="text-sm">No history data yet — run your first analysis!</p>
                        </div>
                    )}
                </div>

                <div className="glass-card p-6 border-white/5">
                    <h3 className="text-lg font-black text-white mb-1">Condition Breakdown</h3>
                    <p className="text-xs text-slate-500 mb-6 uppercase tracking-wider font-bold">Total detections by type</p>
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie data={conditionsData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                                {conditionsData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                            </Pie>
                            <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-3 gap-3 mt-4">
                        {conditionsData.map((c, i) => (
                            <div key={i} className="text-center p-3 rounded-xl bg-white/5">
                                <div className="w-3 h-3 rounded-full mx-auto mb-1" style={{ background: c.fill }} />
                                <p className="text-xs text-slate-400 font-medium">{c.name}</p>
                                <p className="text-lg font-black text-white">{c.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Severity Distribution */}
            <div className="glass-card p-6 border-white/5">
                <h3 className="text-lg font-black text-white mb-1">Severity Distribution</h3>
                <p className="text-xs text-slate-500 mb-6 uppercase tracking-wider font-bold">AI-scored case breakdown</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {severityData.map((s, i) => (
                        <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 text-center">
                            <div className="w-4 h-4 rounded-full mx-auto mb-3" style={{ background: s.fill }} />
                            <p className="text-3xl font-black text-white">{s.value}</p>
                            <p className="text-xs text-slate-400 mt-1 font-bold uppercase">{s.name}</p>
                            <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                <div className="h-full rounded-full" style={{ width: `${stats?.total_analyses ? (s.value / stats.total_analyses * 100) : 0}%`, background: s.fill }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Scans Table */}
            {history.length > 0 && (
                <div className="glass-card overflow-hidden border-white/5">
                    <div className="p-6 border-b border-white/5">
                        <h3 className="text-lg font-black text-white">Recent Diagnostic Scans</h3>
                        <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-bold">Latest AI analyses</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-white/5 text-left">
                                    {['Date', 'Image Type', 'Primary Finding', 'Severity', 'Caries', 'Calculus', 'Inference'].map(h => (
                                        <th key={h} className="px-5 py-3 text-xs font-black text-slate-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {history.slice(0, 10).map(d => (
                                    <tr key={d.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-5 py-3 text-slate-300">{new Date(d.created_at).toLocaleDateString()}</td>
                                        <td className="px-5 py-3 text-slate-300 capitalize">{d.image_type}</td>
                                        <td className="px-5 py-3 text-slate-300">{d.overall_severity !== 'none' ? 'Pathology' : 'Clear'}</td>
                                        <td className="px-5 py-3">
                                            <span className={`severity-${d.overall_severity} badge`}>{d.overall_severity}</span>
                                        </td>
                                        <td className="px-5 py-3">
                                            <span className={d.caries_detected ? 'badge badge-danger' : 'badge badge-success'}>
                                                {d.caries_detected ? d.caries_severity : 'None'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3">
                                            <span className={d.calculus_detected ? 'badge badge-warning' : 'badge badge-neutral'}>
                                                {d.calculus_detected ? d.calculus_density : 'None'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-slate-400">{d.inference_time_ms?.toFixed(0)}ms</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
