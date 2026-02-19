import { useEffect, useState } from 'react';
import {
    diagnosticsAPI, appointmentsAPI, prescriptionsAPI,
    feedbackAPI, medicationsAPI
} from '../services/api';
import toast from 'react-hot-toast';

const PRIORITY_COLORS = {
    urgent: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
};

export default function Reports() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({ diagnostics: [], appointments: [], prescriptions: [] });
    const [activeReport, setActiveReport] = useState('diagnostics');
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        Promise.all([
            diagnosticsAPI.getHistory(),
            appointmentsAPI.getAll(),
            prescriptionsAPI.getAll(),
        ]).then(([d, a, p]) => {
            setData({ diagnostics: d.data, appointments: a.data, prescriptions: p.data });
        }).catch(() => toast.error('Failed to load report data'))
            .finally(() => setLoading(false));
    }, []);

    const exportCSV = (rows, filename) => {
        if (!rows.length) return toast.error('No data to export');
        setExporting(true);
        try {
            const keys = Object.keys(rows[0]);
            const csv = [keys.join(','), ...rows.map(r => keys.map(k => JSON.stringify(r[k] ?? '')).join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = filename;
            a.click(); URL.revokeObjectURL(url);
            toast.success(`Exported ${rows.length} records`);
        } finally { setExporting(false); }
    };

    const reports = [
        { id: 'diagnostics', label: 'AI Diagnostics', icon: '🤖', count: data.diagnostics.length },
        { id: 'appointments', label: 'Appointments', icon: '📅', count: data.appointments.length },
        { id: 'prescriptions', label: 'Prescriptions', icon: '💊', count: data.prescriptions.length },
    ];

    const exportMap = {
        diagnostics: () => exportCSV(data.diagnostics, 'dentai_diagnostics.csv'),
        appointments: () => exportCSV(data.appointments, 'dentai_appointments.csv'),
        prescriptions: () => exportCSV(data.prescriptions, 'dentai_prescriptions.csv'),
    };

    return (
        <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Reports & Export</h1>
                    <p className="text-slate-400 mt-1 text-sm">Generate and download clinical data reports</p>
                </div>
                <button
                    onClick={exportMap[activeReport]}
                    disabled={exporting}
                    className="btn-primary flex items-center gap-2 disabled:opacity-50"
                >
                    📤 {exporting ? 'Exporting…' : 'Export CSV'}
                </button>
            </div>

            {/* Report Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {reports.map(r => (
                    <button key={r.id}
                        onClick={() => setActiveReport(r.id)}
                        className={`glass-card p-5 text-left transition-all border ${activeReport === r.id ? 'border-primary-500/50 bg-primary-500/10' : 'border-white/5 hover:border-white/20'}`}
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">{r.icon}</span>
                            <div>
                                <p className="font-bold text-white">{r.label}</p>
                                <p className="text-xs text-slate-500">{r.count} records</p>
                            </div>
                        </div>
                        {activeReport === r.id && (
                            <div className="text-xs font-black text-primary-400 uppercase tracking-widest">▶ Currently Viewing</div>
                        )}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                </div>
            ) : (
                <>
                    {/* Diagnostics Report */}
                    {activeReport === 'diagnostics' && (
                        <div className="glass-card overflow-hidden border-white/5">
                            <div className="p-5 border-b border-white/5 flex items-center justify-between">
                                <h3 className="font-black text-white">AI Diagnostic Records</h3>
                                <span className="text-xs text-slate-500">{data.diagnostics.length} total records</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-white/5">
                                            {['ID', 'Date', 'Type', 'Caries', 'Wounds', 'Calculus', 'Severity', 'Urgency', 'Time (ms)'].map(h => (
                                                <th key={h} className="px-5 py-3 text-left text-xs font-black text-slate-400 uppercase tracking-wider">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {data.diagnostics.map(d => (
                                            <tr key={d.id} className="hover:bg-white/5 transition-colors">
                                                <td className="px-5 py-3 text-slate-500">#{d.id}</td>
                                                <td className="px-5 py-3 text-slate-300">{new Date(d.created_at).toLocaleDateString()}</td>
                                                <td className="px-5 py-3 text-slate-300 capitalize">{d.image_type}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`badge ${d.caries_detected ? 'badge-danger' : 'badge-success'}`}>
                                                        {d.caries_detected ? `${d.caries_severity}` : '✓ Clear'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className={`badge ${d.wounds_detected ? 'badge-warning' : 'badge-success'}`}>
                                                        {d.wounds_detected ? `${d.wound_count} found` : '✓ Clear'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className={`badge ${d.calculus_detected ? 'badge-warning' : 'badge-success'}`}>
                                                        {d.calculus_detected ? d.calculus_density : '✓ Clear'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className={`severity-${d.overall_severity} badge`}>{d.overall_severity}</span>
                                                </td>
                                                <td className="px-5 py-3 text-slate-400 text-xs">{d.inference_time_ms?.toFixed(0)}ms</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {data.diagnostics.length === 0 && (
                                    <div className="text-center py-16 text-slate-500">
                                        <p className="text-4xl mb-2">🤖</p>
                                        <p>No diagnostic records yet</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Appointments Report */}
                    {activeReport === 'appointments' && (
                        <div className="glass-card overflow-hidden border-white/5">
                            <div className="p-5 border-b border-white/5 flex items-center justify-between">
                                <h3 className="font-black text-white">Appointment Records</h3>
                                <span className="text-xs text-slate-500">{data.appointments.length} total</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-white/5">
                                            {['ID', 'Date', 'Time', 'Patient', 'Doctor', 'Type', 'Status', 'Fee'].map(h => (
                                                <th key={h} className="px-5 py-3 text-left text-xs font-black text-slate-400 uppercase tracking-wider">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {data.appointments.map(a => (
                                            <tr key={a.id} className="hover:bg-white/5 transition-colors">
                                                <td className="px-5 py-3 text-slate-500">#{a.id}</td>
                                                <td className="px-5 py-3 text-slate-300">{a.appointment_date}</td>
                                                <td className="px-5 py-3 text-slate-300">{a.appointment_time}</td>
                                                <td className="px-5 py-3 text-white font-medium">{a.patient_name || `Patient #${a.patient_id}`}</td>
                                                <td className="px-5 py-3 text-slate-300">{a.doctor_name || `Dr. #${a.doctor_id}`}</td>
                                                <td className="px-5 py-3 text-slate-300 capitalize">{a.appointment_type}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`badge ${a.status === 'confirmed' ? 'badge-success' : a.status === 'pending' ? 'badge-warning' : a.status === 'cancelled' ? 'badge-danger' : 'badge-neutral'}`}>
                                                        {a.status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-slate-300">${a.fee || '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {data.appointments.length === 0 && (
                                    <div className="text-center py-16 text-slate-500">
                                        <p className="text-4xl mb-2">📅</p>
                                        <p>No appointment records</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Prescriptions Report */}
                    {activeReport === 'prescriptions' && (
                        <div className="glass-card overflow-hidden border-white/5">
                            <div className="p-5 border-b border-white/5 flex items-center justify-between">
                                <h3 className="font-black text-white">Prescription Records</h3>
                                <span className="text-xs text-slate-500">{data.prescriptions.length} total</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-white/5">
                                            {['ID', 'Date', 'Patient', 'Doctor', 'Diagnosis', 'Status'].map(h => (
                                                <th key={h} className="px-5 py-3 text-left text-xs font-black text-slate-400 uppercase tracking-wider">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {data.prescriptions.map(p => (
                                            <tr key={p.id} className="hover:bg-white/5 transition-colors">
                                                <td className="px-5 py-3 text-slate-500">#{p.id}</td>
                                                <td className="px-5 py-3 text-slate-300">{new Date(p.created_at).toLocaleDateString()}</td>
                                                <td className="px-5 py-3 text-white font-medium">{p.patient_name || `#${p.patient_id}`}</td>
                                                <td className="px-5 py-3 text-slate-300">{p.doctor_name || `Dr. #${p.doctor_id}`}</td>
                                                <td className="px-5 py-3 text-slate-300 truncate max-w-xs">{p.diagnosis}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`badge ${p.is_active ? 'badge-success' : 'badge-neutral'}`}>
                                                        {p.is_active ? 'Active' : 'Expired'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {data.prescriptions.length === 0 && (
                                    <div className="text-center py-16 text-slate-500">
                                        <p className="text-4xl mb-2">💊</p>
                                        <p>No prescription records</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
