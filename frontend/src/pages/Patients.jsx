import { useState, useEffect } from 'react';
import { usersAPI, medicalHistoryAPI, diagnosticsAPI, profilesAPI, getUploadUrl } from '../services/api';
import toast from 'react-hot-toast';

function PatientStatCard({ label, value, icon, color }) {
    return (
        <div className={`p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-${color}-500/10 text-${color}-400`}>
                {icon}
            </div>
            <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{label}</p>
                <p className="text-lg font-bold text-white">{value}</p>
            </div>
        </div>
    );
}

export default function Patients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [history, setHistory] = useState([]);
    const [diagnostics, setDiagnostics] = useState([]);
    const [profile, setProfile] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);

    useEffect(() => {
        loadPatients();
    }, []);

    const loadPatients = async () => {
        setLoading(true);
        try {
            const res = await usersAPI.getPatients();
            setPatients(res.data);
        } catch (err) {
            toast.error('Failed to load patients list');
        } finally {
            setLoading(false);
        }
    };

    const handleSelectPatient = async (patient) => {
        setSelectedPatient(patient);
        setLoadingDetails(true);
        try {
            const [hRes, dRes, pRes] = await Promise.all([
                medicalHistoryAPI.getAll(patient.id),
                diagnosticsAPI.getHistory(patient.id),
                profilesAPI.getPatientProfile(patient.id)
            ]);
            setHistory(hRes.data);
            setDiagnostics(dRes.data);
            setProfile(pRes.data);
        } catch (err) {
            toast.error('Could not load patient details');
        } finally {
            setLoadingDetails(false);
        }
    };

    const filteredPatients = patients.filter(p =>
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
        p.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col lg:flex-row gap-6 animate-fade-in h-[calc(100vh-140px)]">
            {/* Left Column: Patient List */}
            <div className={`flex-1 flex flex-col gap-4 ${selectedPatient ? 'hidden lg:flex lg:w-1/3 flex-none' : 'w-full'}`}>
                <div className="flex items-center justify-between">
                    <h1 className="section-header mb-0">👥 Patient Database</h1>
                    <span className="badge badge-neutral">{patients.length} Total</span>
                </div>

                <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg">🔍</span>
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        className="input-field pl-12"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="glass-card flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-1">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                        </div>
                    ) : filteredPatients.length > 0 ? (
                        filteredPatients.map(p => (
                            <button
                                key={p.id}
                                onClick={() => handleSelectPatient(p)}
                                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${selectedPatient?.id === p.id ? 'bg-primary-500/20 border border-primary-500/30' : 'hover:bg-white/5 border border-transparent'}`}
                            >
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-800 flex-shrink-0">
                                    {p.profile_image ? (
                                        <img src={getUploadUrl(p.profile_image)} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-500">
                                            {p.first_name[0]}{p.last_name[0]}
                                        </div>
                                    )}
                                </div>
                                <div className="text-left min-w-0">
                                    <p className="font-bold text-white text-sm truncate">{p.first_name} {p.last_name}</p>
                                    <p className="text-[11px] text-slate-500 truncate">{p.email}</p>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="p-10 text-center text-slate-500 text-sm">No patients found</div>
                    )}
                </div>
            </div>

            {/* Right Column: Detail View */}
            <div className={`flex-[2] flex flex-col gap-6 overflow-hidden ${!selectedPatient ? 'hidden lg:flex items-center justify-center' : 'w-full'}`}>
                {selectedPatient ? (
                    <div className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar animate-slide-up">
                        {/* Detail Header */}
                        <div className="glass-card p-6 flex flex-col md:flex-row gap-6 sticky top-0 z-20">
                            <button
                                onClick={() => setSelectedPatient(null)}
                                className="lg:hidden absolute top-4 right-4 text-slate-500 hover:text-white"
                            >
                                ✕
                            </button>
                            <div className="w-24 h-24 rounded-3xl overflow-hidden ring-4 ring-white/10 shadow-xl bg-slate-800 flex-shrink-0">
                                {selectedPatient.profile_image ? (
                                    <img src={getUploadUrl(selectedPatient.profile_image)} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-slate-600">
                                        {selectedPatient.first_name[0]}{selectedPatient.last_name[0]}
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold text-white">{selectedPatient.first_name} {selectedPatient.last_name}</h2>
                                <p className="text-slate-400 text-sm mt-1">{selectedPatient.email} • {selectedPatient.phone || 'No phone'}</p>
                                <div className="flex gap-4 mt-4">
                                    <a href={`mailto:${selectedPatient.email}`} className="btn-secondary py-2 px-4 text-xs font-bold uppercase tracking-wider">Email Patient</a>
                                    <button className="btn-primary py-2 px-4 text-xs font-bold uppercase tracking-wider">Schedule Appointment</button>
                                </div>
                            </div>
                        </div>

                        {loadingDetails ? (
                            <div className="flex-1 flex justify-center py-20">
                                <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                            </div>
                        ) : (
                            <>
                                {/* Stats Row */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <PatientStatCard label="Analyses" value={diagnostics.length} icon="🤖" color="primary" />
                                    <PatientStatCard label="Records" value={history.filter(h => !h.is_archived).length} icon="📋" color="emerald" />
                                    <PatientStatCard label="Blood" value={profile?.blood_type || 'N/A'} icon="🩸" color="rose" />
                                </div>

                                {/* Medical Profile Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Medical Info */}
                                    <div className="glass-card p-6 space-y-4">
                                        <h3 className="font-bold text-white flex items-center gap-2">🩺 Medical Profile</h3>
                                        <div className="space-y-3">
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Allergies</p>
                                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                                    {profile?.allergies?.length > 0 ? profile.allergies.map((a, i) => (
                                                        <span key={i} className="px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-md text-[11px] font-medium">{a}</span>
                                                    )) : <span className="text-xs text-slate-600 italic">None reported</span>}
                                                </div>
                                            </div>
                                            <div className="divider opacity-50 my-2" />
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Chronic Conditions</p>
                                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                                    {profile?.chronic_conditions?.length > 0 ? profile.chronic_conditions.map((c, i) => (
                                                        <span key={i} className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-md text-[11px] font-medium">{c}</span>
                                                    )) : <span className="text-xs text-slate-600 italic">None reported</span>}
                                                </div>
                                            </div>
                                            <div className="divider opacity-50 my-2" />
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Insurance</p>
                                                <p className="text-sm text-white mt-1">{profile?.dental_insurance_provider || 'Self-pay'} {profile?.dental_insurance_number ? `(${profile.dental_insurance_number})` : ''}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* AI Diagnostics History */}
                                    <div className="glass-card p-6 space-y-4">
                                        <h3 className="font-bold text-white flex items-center gap-2">🤖 AI Analyses</h3>
                                        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                                            {diagnostics.length > 0 ? diagnostics.map(d => (
                                                <div key={d.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                                                    <div>
                                                        <p className="text-xs font-bold text-white">{d.primary_diagnosis || 'Unclassified'}</p>
                                                        <p className="text-[10px] text-slate-500">{new Date(d.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                    <span className={`severity-${d.overall_severity} scale-75 origin-right capitalize`}>{d.overall_severity}</span>
                                                </div>
                                            )) : <p className="text-xs text-slate-600 italic p-4 text-center">No AI history</p>}
                                        </div>
                                    </div>

                                    {/* Recent Records (Clinical Documents) */}
                                    <div className="glass-card p-6 md:col-span-2 space-y-4">
                                        <h3 className="font-bold text-white flex items-center gap-2">📋 Recent Medical Records</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2">
                                            {history.length > 0 ? history.filter(h => !h.is_archived).slice(0, 4).map(h => (
                                                <div key={h.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-start gap-3">
                                                    <span className="text-2xl opacity-50">
                                                        {h.record_type === 'xray' ? '🩻' : h.record_type === 'lab_result' ? '🧪' : '📝'}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold text-white truncate">{h.title}</p>
                                                        <p className="text-[10px] text-slate-500">{h.record_type.replace('_', ' ')} • {new Date(h.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                            )) : <p className="text-xs text-slate-600 italic md:col-span-2 p-10 text-center">No clinical records found</p>}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    <div className="glass-card p-20 flex flex-col items-center justify-center text-center opacity-50 grayscale">
                        <div className="text-8xl mb-6">📂</div>
                        <h2 className="text-2xl font-bold text-white">Select a Patient</h2>
                        <p className="text-slate-400 mt-2 max-w-xs">Select a patient from the database to view their full medical history and AI analysis records.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
