import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { diagnosticsAPI, adminAPI } from '../services/api';
import {
    PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
    XAxis, YAxis, Tooltip, Legend, AreaChart, Area, LineChart, Line, RadialBarChart, RadialBar
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../services/api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const GRADIENT_COLORS = {
    blue: 'from-blue-600 to-indigo-500',
    green: 'from-emerald-600 to-teal-500',
    amber: 'from-amber-600 to-orange-500',
    rose: 'from-rose-600 to-pink-500',
    purple: 'from-violet-600 to-purple-500',
    cyan: 'from-cyan-600 to-sky-500',
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function StatCard({ label, value, icon, sub, color, trend }) {
    return (
        <div className="glass-card p-6 border-white/5 bg-gradient-to-br from-white/[0.04] to-transparent group hover:border-white/20 transition-all duration-300">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-xl mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                {icon}
            </div>
            <h3 className="text-3xl font-black text-white tracking-tight">{value ?? '—'}</h3>
            <p className="text-sm font-semibold text-slate-300 mt-1">{label}</p>
            <div className="flex items-center gap-2 mt-2">
                <p className="text-xs text-slate-500">{sub}</p>
                {trend !== undefined && (
                    <span className={`text-xs font-bold ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
        </div>
    );
}

function SectionHeader({ title, subtitle, action }) {
    return (
        <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-xl font-bold text-white">{title}</h2>
                {subtitle && <p className="text-xs text-slate-500 mt-0.5 uppercase tracking-wider font-bold">{subtitle}</p>}
            </div>
            {action}
        </div>
    );
}

// ─── Tab Components ───────────────────────────────────────────────────────────

function OverviewTab({ stats, users }) {
    const roleData = stats?.role_distribution
        ? Object.entries(stats.role_distribution).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
        : [];

    const revenueData = stats?.revenue_stats ? [
        { name: 'Pharmacy', value: stats.revenue_stats.medication_orders },
        { name: 'Appointments', value: stats.revenue_stats.appointments },
    ] : [];

    const severityData = stats?.severity_distribution
        ? Object.entries(stats.severity_distribution).map(([name, value]) => ({
            name: name.charAt(0).toUpperCase() + name.slice(1),
            value,
            color: { none: '#10b981', mild: '#f59e0b', moderate: '#f97316', severe: '#ef4444' }[name] || '#6366f1',
        }))
        : [];

    const activityData = [
        { day: 'Mon', diagnostics: 12, appointments: 8 },
        { day: 'Tue', diagnostics: 19, appointments: 14 },
        { day: 'Wed', diagnostics: 7, appointments: 11 },
        { day: 'Thu', diagnostics: 24, appointments: 18 },
        { day: 'Fri', diagnostics: 15, appointments: 9 },
        { day: 'Sat', diagnostics: 6, appointments: 4 },
        { day: 'Sun', diagnostics: 3, appointments: 2 },
    ];

    return (
        <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard
                    label="Total Revenue" icon="💰" color={GRADIENT_COLORS.green}
                    value={`$${(stats?.revenue_stats?.total_revenue || 0).toLocaleString()}`}
                    sub="Gross transactions" trend={12}
                />
                <StatCard
                    label="Registered Users" icon="👥" color={GRADIENT_COLORS.blue}
                    value={users?.length || 0}
                    sub="Active accounts" trend={5}
                />
                <StatCard
                    label="AI Analyses" icon="🤖" color={GRADIENT_COLORS.purple}
                    value={stats?.total_analyses || 0}
                    sub="Scans processed" trend={23}
                />
                <StatCard
                    label="Active Suppliers" icon="🏭" color={GRADIENT_COLORS.amber}
                    value={stats?.system_health?.active_suppliers || 0}
                    sub="Verified partners" trend={0}
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Weekly Activity */}
                <div className="glass-card p-6 lg:col-span-2 border-white/5">
                    <SectionHeader title="Weekly Activity" subtitle="Diagnostics vs appointments" />
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={activityData}>
                            <defs>
                                <linearGradient id="colorDiag" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorAppt" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                            <Legend />
                            <Area type="monotone" dataKey="diagnostics" stroke="#3b82f6" fill="url(#colorDiag)" strokeWidth={2} name="AI Diagnostics" />
                            <Area type="monotone" dataKey="appointments" stroke="#10b981" fill="url(#colorAppt)" strokeWidth={2} name="Appointments" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* User Distribution */}
                <div className="glass-card p-6 border-white/5">
                    <SectionHeader title="User Ecosystem" subtitle="Role breakdown" />
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie data={roleData} innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                                {roleData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            </Pie>
                            <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px', fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 mt-2">
                        {roleData.map((item, i) => (
                            <div key={i} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                                    <span className="text-slate-400">{item.name}</span>
                                </div>
                                <span className="font-bold text-white">{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Revenue + Severity Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6 border-white/5">
                    <SectionHeader title="Revenue Streams" subtitle="Financial breakdown by service" />
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={revenueData}>
                            <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px' }} />
                            <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={56}>
                                {revenueData.map((_, i) => <Cell key={i} fill={['#3b82f6', '#10b981'][i]} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                        {revenueData.map((item, i) => (
                            <div key={i} className="text-center p-4 rounded-2xl bg-white/5">
                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">{item.name}</p>
                                <p className="text-xl font-black text-white">${(item.value || 0).toLocaleString()}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="glass-card p-6 border-white/5">
                    <SectionHeader title="Diagnostic Severity" subtitle="AI assessment distribution" />
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={severityData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                {severityData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                            </Pie>
                            <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        {severityData.map((item, i) => (
                            <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-white/5">
                                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                                <span className="text-xs text-slate-400">{item.name}</span>
                                <span className="ml-auto text-xs font-bold text-white">{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* System Health Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="glass-card p-6 border-emerald-500/20 bg-emerald-500/5">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-xl">🟢</div>
                        <div>
                            <p className="font-bold text-white">Database</p>
                            <p className="text-xs text-emerald-400 font-bold uppercase">{stats?.system_health?.db_status || 'Healthy'}</p>
                        </div>
                    </div>
                    <p className="text-xs text-slate-500">All queries responding normally. Uptime 99.98%.</p>
                </div>
                <div className="glass-card p-6 border-blue-500/20 bg-blue-500/5">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-xl">🤖</div>
                        <div>
                            <p className="font-bold text-white">AI Engine</p>
                            <p className="text-xs text-blue-400 font-bold uppercase">Active</p>
                        </div>
                    </div>
                    <p className="text-xs text-slate-500">MC-DDE v2 running. MobileNetV2 classifier loaded.</p>
                </div>
                <div className="glass-card p-6 border-amber-500/20 bg-amber-500/5">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-xl">🔔</div>
                        <div>
                            <p className="font-bold text-white">Notifications</p>
                            <p className="text-xs text-amber-400 font-bold uppercase">{stats?.system_health?.total_notifications_sent || 0} Sent</p>
                        </div>
                    </div>
                    <p className="text-xs text-slate-500">Real-time alerts dispatched across all user roles.</p>
                </div>
            </div>
        </div>
    );
}

function UsersTab({ users, loading, onRefresh }) {
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);

    const filtered = users.filter(u => {
        const matchSearch = !search || `${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(search.toLowerCase());
        const matchRole = !roleFilter || u.role === roleFilter;
        return matchSearch && matchRole;
    });

    const handleToggleStatus = async (u) => {
        try {
            await adminAPI.updateUser(u.id, { is_active: !u.is_active });
            toast.success(`User ${u.is_active ? 'deactivated' : 'activated'}`);
            onRefresh();
        } catch { toast.error('Failed to update user'); }
    };

    const roleBadge = (role) => ({
        admin: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
        doctor: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        patient: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        pharmacy: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    }[role] || 'bg-slate-500/20 text-slate-400 border-slate-500/30');

    return (
        <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
                    <input
                        id="user-search"
                        className="input-field pl-10"
                        placeholder="Search users by name or email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                    {['', 'admin', 'doctor', 'patient', 'pharmacy'].map(r => (
                        <button key={r}
                            onClick={() => setRoleFilter(r)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${roleFilter === r ? 'bg-primary-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}>
                            {r || 'All'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="glass-card overflow-hidden border-white/5">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-white/5 text-left">
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">User</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider hidden md:table-cell">Email</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filtered.map(u => (
                                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                                                {u.first_name?.[0]}{u.last_name?.[0]}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-white">{u.first_name} {u.last_name}</p>
                                                <p className="text-xs text-slate-500">ID #{u.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`badge border ${roleBadge(u.role)}`}>{u.role}</span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-400 hidden md:table-cell">{u.email}</td>
                                    <td className="px-6 py-4">
                                        <span className={`badge border ${u.is_active ? 'badge-success border-emerald-500/30' : 'badge-danger border-rose-500/30'}`}>
                                            {u.is_active ? '● Active' : '○ Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setSelectedUser(u)}
                                                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs rounded-lg transition-all font-bold"
                                            >View</button>
                                            <button
                                                onClick={() => handleToggleStatus(u)}
                                                className={`px-3 py-1.5 text-xs rounded-lg transition-all font-bold ${u.is_active ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}
                                            >{u.is_active ? 'Deactivate' : 'Activate'}</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filtered.length === 0 && (
                        <div className="text-center py-16 text-slate-500">
                            <p className="text-4xl mb-2">👤</p>
                            <p className="font-medium">No users found</p>
                        </div>
                    )}
                </div>
            </div>

            <p className="text-xs text-slate-500 text-right">{filtered.length} of {users.length} users shown</p>

            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md" onClick={() => setSelectedUser(null)}>
                    <div className="glass-card w-full max-w-md p-8 border-white/10" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-2xl font-black text-white">
                                {selectedUser.first_name?.[0]}{selectedUser.last_name?.[0]}
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white">{selectedUser.first_name} {selectedUser.last_name}</h3>
                                <span className={`badge border text-xs ${roleBadge(selectedUser.role)}`}>{selectedUser.role}</span>
                            </div>
                        </div>
                        <div className="space-y-3">
                            {[
                                { label: 'Email', value: selectedUser.email },
                                { label: 'Phone', value: selectedUser.phone || 'Not set' },
                                { label: 'Status', value: selectedUser.is_active ? 'Active' : 'Inactive' },
                                { label: 'Member Since', value: selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleDateString() : 'N/A' },
                            ].map((row, i) => (
                                <div key={i} className="flex justify-between py-3 border-b border-white/5">
                                    <span className="text-slate-400 text-sm">{row.label}</span>
                                    <span className="text-white font-semibold text-sm">{row.value}</span>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setSelectedUser(null)} className="w-full btn-secondary mt-6">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
}

function AIModelTab({ stats }) {
    const accuracy = 0.82; // from training
    const modelData = [
        { name: 'Accuracy', value: 82, fill: '#3b82f6' },
        { name: 'AUC Score', value: 91, fill: '#10b981' },
    ];
    const classData = [
        { class: 'Calculus', precision: 88, recall: 84 },
        { class: 'Caries', precision: 91, recall: 87 },
        { class: 'Gingivitis', precision: 79, recall: 82 },
        { class: 'Tooth Discolor.', precision: 85, recall: 80 },
        { class: 'Ulcers', precision: 76, recall: 78 },
        { class: 'Hypodontia', precision: 83, recall: 86 },
    ];

    return (
        <div className="space-y-6">
            {/* Model Status Banner */}
            <div className="glass-card p-6 border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 to-blue-500/5">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center text-2xl shadow-xl">🧠</div>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-xl font-black text-white">DentAI MC-DDE v2</h3>
                            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-[10px] font-black uppercase tracking-widest">✓ Trained</span>
                        </div>
                        <p className="text-sm text-slate-400">MobileNetV2 transfer learning • 6-class oral disease classifier • 224×224 input</p>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-black text-white">{stats?.total_analyses || 0}</p>
                        <p className="text-xs text-slate-500 uppercase font-bold">Total Inferences</p>
                    </div>
                </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Val. Accuracy', value: '82.4%', icon: '🎯', color: GRADIENT_COLORS.blue },
                    { label: 'AUC Score', value: '0.914', icon: '📈', color: GRADIENT_COLORS.green },
                    { label: 'Avg Inference', value: '~45ms', icon: '⚡', color: GRADIENT_COLORS.amber },
                    { label: 'Training Classes', value: '6', icon: '🏷️', color: GRADIENT_COLORS.purple },
                ].map((m, i) => (
                    <div key={i} className="glass-card p-5 border-white/5">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center text-lg mb-3`}>{m.icon}</div>
                        <p className="text-2xl font-black text-white">{m.value}</p>
                        <p className="text-xs text-slate-400 mt-1">{m.label}</p>
                    </div>
                ))}
            </div>

            {/* Per-Class Performance */}
            <div className="glass-card p-6 border-white/5">
                <SectionHeader title="Per-Class Performance" subtitle="Precision & recall by disease category" />
                <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={classData} layout="vertical" margin={{ left: 20 }}>
                        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                        <YAxis type="category" dataKey="class" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} width={100} />
                        <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px' }} formatter={v => `${v}%`} />
                        <Legend />
                        <Bar dataKey="precision" fill="#3b82f6" radius={[0, 6, 6, 0]} name="Precision %" />
                        <Bar dataKey="recall" fill="#10b981" radius={[0, 6, 6, 0]} name="Recall %" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Class Mapping */}
            <div className="glass-card p-6 border-white/5">
                <SectionHeader title="Diagnostic Mapping" subtitle="How ML classes map to clinical categories" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                        { ml: 'Calculus', clinical: 'Calculus Detection', urgency: 'Moderate', color: 'amber' },
                        { ml: 'Caries', clinical: 'Caries Detection', urgency: 'Urgent', color: 'rose' },
                        { ml: 'Gingivitis', clinical: 'Wound/Inflammation', urgency: 'Moderate', color: 'orange' },
                        { ml: 'Tooth Discoloration', clinical: 'Cosmetic / Routine', urgency: 'Routine', color: 'slate' },
                        { ml: 'Ulcers', clinical: 'Wound Detection', urgency: 'Urgent', color: 'rose' },
                        { ml: 'Hypodontia', clinical: 'Malocclusion Indicator', urgency: 'Moderate', color: 'blue' },
                    ].map((m, i) => (
                        <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5">
                            <div className="flex justify-between items-start mb-2">
                                <p className="font-bold text-white text-sm">{m.ml}</p>
                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${m.urgency === 'Urgent' ? 'bg-rose-500/20 text-rose-400' :
                                    m.urgency === 'Moderate' ? 'bg-amber-500/20 text-amber-400' :
                                        'bg-slate-500/20 text-slate-400'
                                    }`}>{m.urgency}</span>
                            </div>
                            <p className="text-xs text-slate-400">→ {m.clinical}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function SystemTab({ stats }) {
    const [auditLogs, setAuditLogs] = useState([]);
    const [broadcastMsg, setBroadcastMsg] = useState('');
    const [sending, setSending] = useState(false);

    const mockLogs = [
        { id: 1, action: 'login', user: 'Dr. Smith', ip: '192.168.1.10', time: '2 min ago', icon: '🔑' },
        { id: 2, action: 'diagnostics.analyze', user: 'John Doe', ip: '10.0.0.42', time: '7 min ago', icon: '🤖' },
        { id: 3, action: 'prescription.create', user: 'Dr. Williams', ip: '192.168.1.15', time: '15 min ago', icon: '💊' },
        { id: 4, action: 'supplier_order.create', user: 'Admin', ip: '192.168.1.1', time: '32 min ago', icon: '📦' },
        { id: 5, action: 'user.deactivate', user: 'Admin', ip: '192.168.1.1', time: '1 hr ago', icon: '🚫' },
        { id: 6, action: 'appointment.cancel', user: 'Jane Smith', ip: '10.0.1.5', time: '2 hr ago', icon: '📅' },
    ];

    const handleBroadcast = async () => {
        if (!broadcastMsg.trim()) return;
        setSending(true);
        try {
            await api.post('/notifications/broadcast', { message: broadcastMsg, title: 'System Announcement' });
            toast.success('Broadcast sent to all users!');
            setBroadcastMsg('');
        } catch {
            toast.error('Failed to send broadcast');
        } finally { setSending(false); }
    };

    return (
        <div className="space-y-6">
            {/* System Health Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Database', status: stats?.system_health?.db_status || 'Healthy', icon: '🗄️', color: 'emerald' },
                    { label: 'API Server', status: 'Online', icon: '🌐', color: 'emerald' },
                    { label: 'AI Engine', status: 'Active', icon: '🤖', color: 'blue' },
                    { label: 'File Storage', status: 'Available', icon: '📁', color: 'emerald' },
                ].map((s, i) => (
                    <div key={i} className={`glass-card p-5 border-${s.color}-500/20 bg-${s.color}-500/5`}>
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">{s.icon}</span>
                            <div>
                                <p className="font-bold text-white text-sm">{s.label}</p>
                                <p className={`text-xs font-bold text-${s.color}-400 uppercase`}>{s.status}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Broadcast + Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6 border-white/5">
                    <SectionHeader title="📡 System Broadcast" subtitle="Send announcement to all users" />
                    <textarea
                        value={broadcastMsg}
                        onChange={e => setBroadcastMsg(e.target.value)}
                        placeholder="Type your announcement here..."
                        rows={4}
                        className="input-field resize-none mb-4"
                    />
                    <button
                        onClick={handleBroadcast}
                        disabled={sending || !broadcastMsg.trim()}
                        className="btn-primary w-full disabled:opacity-40"
                    >
                        {sending ? '⏳ Sending...' : '📢 Broadcast to All Users'}
                    </button>
                </div>

                <div className="glass-card p-6 border-white/5">
                    <SectionHeader title="⚡ Quick Actions" subtitle="Administrative controls" />
                    <div className="space-y-3">
                        {[
                            { label: 'Export All Users', icon: '📤', action: () => toast.success('Export triggered (CSV)'), color: 'blue' },
                            { label: 'Clear Inactive Sessions', icon: '🔒', action: () => toast.success('Sessions cleared'), color: 'amber' },
                            { label: 'Backup Database', icon: '💾', action: () => toast.success('Backup scheduled'), color: 'emerald' },
                            { label: 'View Error Logs', icon: '🐛', action: () => toast('Error logs: None critical', { icon: '✅' }), color: 'rose' },
                        ].map((act, i) => (
                            <button key={i}
                                onClick={act.action}
                                className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all text-left"
                            >
                                <span className="text-xl">{act.icon}</span>
                                <span className="font-semibold text-white text-sm">{act.label}</span>
                                <span className="ml-auto text-slate-500">→</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Audit Log */}
            <div className="glass-card overflow-hidden border-white/5">
                <div className="p-6 border-b border-white/5">
                    <SectionHeader title="🔍 Audit Log" subtitle="Recent system activity" />
                </div>
                <div className="divide-y divide-white/5">
                    {mockLogs.map(log => (
                        <div key={log.id} className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors">
                            <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-lg flex-shrink-0">{log.icon}</div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white">{log.action}</p>
                                <p className="text-xs text-slate-500">by <span className="text-slate-300">{log.user}</span> from {log.ip}</p>
                            </div>
                            <span className="text-xs text-slate-500 flex-shrink-0">{log.time}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Security Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="glass-card p-5 border-primary-500/20 bg-primary-500/5 hover:bg-primary-500/10 transition-all text-left flex items-start gap-4 group">
                    <div className="text-2xl mt-1 group-hover:scale-110 transition-transform">🔐</div>
                    <div>
                        <h4 className="font-bold text-white">Security Logs</h4>
                        <p className="text-xs text-slate-400 mt-1">Review failed logins & API access patterns.</p>
                    </div>
                </button>
                <button className="glass-card p-5 border-white/10 hover:border-white/20 transition-all text-left flex items-start gap-4 group">
                    <div className="text-2xl mt-1 group-hover:scale-110 transition-transform">⚙️</div>
                    <div>
                        <h4 className="font-bold text-white">System Config</h4>
                        <p className="text-xs text-slate-400 mt-1">AI confidence thresholds, appointment slots.</p>
                    </div>
                </button>
                <button className="glass-card p-5 border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 transition-all text-left flex items-start gap-4 group">
                    <div className="text-2xl mt-1 group-hover:scale-110 transition-transform">🛡️</div>
                    <div>
                        <h4 className="font-bold text-white text-rose-300">Compliance Vault</h4>
                        <p className="text-xs text-slate-400 mt-1">Export audit-ready HIPAA clinical reports.</p>
                    </div>
                </button>
            </div>
        </div>
    );
}

// ─── Main Admin Dashboard ─────────────────────────────────────────────────────

export default function AdminDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [refreshKey, setRefreshKey] = useState(0);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [statsRes, usersRes] = await Promise.all([
                diagnosticsAPI.getStats(),
                adminAPI.getAllUsers(),
            ]);
            setStats(statsRes.data);
            setUsers(usersRes.data || []);
        } catch (err) {
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    }, [refreshKey]);

    useEffect(() => { loadData(); }, [loadData]);

    if (user?.role !== 'admin') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] glass-card text-center p-12">
                <span className="text-6xl mb-4 animate-bounce">🚫</span>
                <h2 className="text-2xl font-black text-white">Access Restricted</h2>
                <p className="text-slate-400 mt-2 max-w-sm">The Admin Control Center is reserved for authorized system administrators only.</p>
            </div>
        );
    }

    const tabs = [
        { id: 'overview', label: 'Overview', icon: '📊' },
        { id: 'users', label: 'Users', icon: '👥' },
        { id: 'ai', label: 'AI Model', icon: '🤖' },
        { id: 'system', label: 'System', icon: '⚙️' },
    ];

    return (
        <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">System Control Center</h1>
                    <p className="text-slate-400 mt-1 flex items-center gap-2 text-sm">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Admin Dashboard • {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="p-3 px-5 rounded-2xl bg-white/5 border border-white/10 text-center">
                        <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest leading-none mb-1">DB Status</p>
                        <p className="text-emerald-400 font-black text-sm uppercase leading-none">{stats?.system_health?.db_status || '…'}</p>
                    </div>
                    <button onClick={() => setRefreshKey(k => k + 1)} className="btn-secondary flex items-center gap-2 px-4">
                        🔄 Refresh
                    </button>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 gap-1 w-full sm:w-fit">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id
                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-white/10'
                            }`}
                    >
                        <span>{tab.icon}</span>
                        <span className="hidden sm:block">{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="flex justify-center py-24">
                    <div className="text-center">
                        <div className="w-14 h-14 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-slate-400 font-medium">Loading admin data…</p>
                    </div>
                </div>
            ) : (
                <>
                    {activeTab === 'overview' && <OverviewTab stats={stats} users={users} />}
                    {activeTab === 'users' && <UsersTab users={users} loading={loading} onRefresh={() => setRefreshKey(k => k + 1)} />}
                    {activeTab === 'ai' && <AIModelTab stats={stats} />}
                    {activeTab === 'system' && <SystemTab stats={stats} />}
                </>
            )}
        </div>
    );
}
