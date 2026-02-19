import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { prescriptionsAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Prescriptions() {
    const { user } = useAuth();
    const [prescriptions, setPrescriptions] = useState([]);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState({
        patient_id: '', diagnosis: '', notes: '', status: 'draft',
        medications: [{ medication_name: '', dosage: '', frequency: '', duration: '', quantity: '' }],
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const [rxRes, pRes] = await Promise.all([
                    prescriptionsAPI.getAll(),
                    user?.role === 'doctor' ? usersAPI.getPatients() : Promise.resolve({ data: [] })
                ]);
                setPrescriptions(rxRes.data);
                setPatients(pRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    const addMed = () => setForm(f => ({
        ...f,
        medications: [...f.medications, { medication_name: '', dosage: '', frequency: '', duration: '', quantity: '' }],
    }));

    const updateMed = (i, field, val) => setForm(f => {
        const meds = [...f.medications];
        meds[i] = { ...meds[i], [field]: val };
        return { ...f, medications: meds };
    });

    const removeMed = (i) => setForm(f => ({
        ...f,
        medications: f.medications.filter((_, idx) => idx !== i),
    }));

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await prescriptionsAPI.create(form);
            setPrescriptions(prev => [res.data.prescription, ...prev]);
            toast.success('Prescription created!');
            setShowForm(false);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to create prescription');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this prescription draft?')) return;
        try {
            await prescriptionsAPI.delete(id);
            setPrescriptions(prev => prev.filter(p => p.id !== id));
            toast.success('Prescription deleted');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Cannot delete');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <h1 className="section-header mb-0">💊 Prescriptions</h1>
                {user?.role === 'doctor' && (
                    <button id="new-rx-btn" onClick={() => setShowForm(!showForm)} className="btn-primary">
                        {showForm ? '✕ Cancel' : '+ New Prescription'}
                    </button>
                )}
            </div>

            {showForm && user?.role === 'doctor' && (
                <div className="glass-card p-6 animate-slide-up">
                    <h3 className="text-lg font-semibold text-white mb-5">Create Prescription</h3>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Patient</label>
                                <select id="rx-patient-id" className="input-field" value={form.patient_id}
                                    onChange={e => setForm({ ...form, patient_id: e.target.value })} required>
                                    <option value="">Select Patient</option>
                                    {patients.map(p => (
                                        <option key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.email})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="input-label">Status</label>
                                <select id="rx-status" className="input-field" value={form.status}
                                    onChange={e => setForm({ ...form, status: e.target.value })}>
                                    <option value="draft">Draft</option>
                                    <option value="issued">Issue Now</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="input-label">Diagnosis</label>
                            <textarea id="rx-diagnosis" className="input-field" rows={2} placeholder="Clinical diagnosis..."
                                value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} required />
                        </div>
                        <div>
                            <label className="input-label">Notes</label>
                            <textarea id="rx-notes" className="input-field" rows={2} placeholder="Additional notes..."
                                value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                        </div>

                        {/* Medications */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <label className="input-label mb-0">Medications</label>
                                <button type="button" onClick={addMed} className="text-sm text-primary-400 hover:text-primary-300">+ Add Medication</button>
                            </div>
                            <div className="space-y-3">
                                {form.medications.map((med, i) => (
                                    <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 grid grid-cols-2 md:grid-cols-3 gap-3">
                                        <div className="col-span-2 md:col-span-3 flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-300">Medication {i + 1}</span>
                                            {i > 0 && (
                                                <button type="button" onClick={() => removeMed(i)} className="text-xs text-rose-400 hover:text-rose-300">Remove</button>
                                            )}
                                        </div>
                                        <input className="input-field text-sm" placeholder="Drug name" value={med.medication_name}
                                            onChange={e => updateMed(i, 'medication_name', e.target.value)} required />
                                        <input className="input-field text-sm" placeholder="Dosage (e.g. 500mg)" value={med.dosage}
                                            onChange={e => updateMed(i, 'dosage', e.target.value)} />
                                        <input className="input-field text-sm" placeholder="Frequency (e.g. 3x/day)" value={med.frequency}
                                            onChange={e => updateMed(i, 'frequency', e.target.value)} />
                                        <input className="input-field text-sm" placeholder="Duration (e.g. 7 days)" value={med.duration}
                                            onChange={e => updateMed(i, 'duration', e.target.value)} />
                                        <input className="input-field text-sm" type="number" placeholder="Qty" value={med.quantity}
                                            onChange={e => updateMed(i, 'quantity', e.target.value)} />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button id="rx-submit" type="submit" className="btn-primary">Create Prescription</button>
                            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Prescriptions list */}
            <div className="space-y-4">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="w-8 h-8 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                    </div>
                ) : prescriptions.length > 0 ? (
                    prescriptions.map(rx => (
                        <div key={rx.id} className="glass-card p-5">
                            <div className="flex items-start justify-between flex-wrap gap-3">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="text-2xl">💊</span>
                                        <div>
                                            <p className="font-semibold text-white">
                                                {user?.role === 'patient' ? `Dr. ${rx.doctor_name}` : rx.patient_name}
                                            </p>
                                            <p className="text-xs text-slate-400">{new Date(rx.created_at).toLocaleDateString()}</p>
                                        </div>
                                        <span className={`badge ${rx.status === 'issued' ? 'badge-success' : rx.status === 'dispensed' ? 'badge-info' : 'badge-neutral'}`}>
                                            {rx.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-300 mb-3"><strong className="text-slate-200">Diagnosis:</strong> {rx.diagnosis}</p>
                                    {rx.medications?.length > 0 && (
                                        <div className="space-y-1">
                                            {rx.medications.map((med, i) => (
                                                <div key={i} className="flex items-center gap-2 text-sm text-slate-400">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0" />
                                                    <span className="text-slate-300 font-medium">{med.medication_name}</span>
                                                    {med.dosage && <span>• {med.dosage}</span>}
                                                    {med.frequency && <span>• {med.frequency}</span>}
                                                    {med.duration && <span>• {med.duration}</span>}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                {user?.role === 'doctor' && rx.status === 'draft' && (
                                    <button onClick={() => handleDelete(rx.id)} className="text-xs text-rose-400 hover:text-rose-300 transition-colors">
                                        Delete Draft
                                    </button>
                                )}
                                {user?.role === 'patient' && rx.status === 'issued' && (
                                    <Link to={`/medications?rx=${rx.id}`} className="btn-primary py-1.5 px-4 text-xs">
                                        Order Medications
                                    </Link>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="glass-card p-12 text-center text-slate-500">
                        <p className="text-5xl mb-3">💊</p>
                        <p className="text-lg font-medium text-slate-400">No prescriptions yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}
