import { useEffect, useState } from 'react';
import { medicalHistoryAPI, UPLOADS_BASE } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TYPE_ICONS = {
    xray: '🩻',
    photo: '📸',
    lab_result: '🧪',
    clinical_note: '📝',
    document: '📄',
};

export default function MedicalHistory() {
    const { user } = useAuth();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', record_type: 'clinical_note' });
    const [file, setFile] = useState(null);

    useEffect(() => {
        medicalHistoryAPI.getAll()
            .then(res => setRecords(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            if (file) {
                const formData = new FormData();
                formData.append('file', file);
                formData.append('title', form.title);
                formData.append('record_type', form.record_type);
                const res = await medicalHistoryAPI.uploadFile(formData);
                setRecords(prev => [res.data.record, ...prev]);
            } else {
                const res = await medicalHistoryAPI.create(form);
                setRecords(prev => [res.data.record, ...prev]);
            }
            toast.success('Record added!');
            setShowForm(false);
            setForm({ title: '', description: '', record_type: 'clinical_note' });
            setFile(null);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to add record');
        }
    };

    const handleArchive = async (id) => {
        if (!confirm('Archive this record?')) return;
        try {
            await medicalHistoryAPI.archive(id);
            setRecords(prev => prev.filter(r => r.id !== id));
            toast.success('Record archived');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Cannot archive');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <h1 className="section-header mb-0">📋 Medical History</h1>
                <button id="add-record-btn" onClick={() => setShowForm(!showForm)} className="btn-primary">
                    {showForm ? '✕ Cancel' : '+ Add Record'}
                </button>
            </div>

            {showForm && (
                <div className="glass-card p-6 animate-slide-up">
                    <h3 className="text-lg font-semibold text-white mb-5">Add Medical Record</h3>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Title *</label>
                                <input id="record-title" type="text" className="input-field" placeholder="Record title"
                                    value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                            </div>
                            <div>
                                <label className="input-label">Type</label>
                                <select id="record-type" className="input-field" value={form.record_type}
                                    onChange={e => setForm({ ...form, record_type: e.target.value })}>
                                    <option value="clinical_note">Clinical Note</option>
                                    <option value="xray">X-Ray</option>
                                    <option value="photo">Photo</option>
                                    <option value="lab_result">Lab Result</option>
                                    <option value="document">Document</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="input-label">Description</label>
                            <textarea id="record-description" className="input-field" rows={3} placeholder="Record details..."
                                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div>
                            <label className="input-label">Attach File (optional)</label>
                            <input id="record-file" type="file" className="input-field cursor-pointer"
                                onChange={e => setFile(e.target.files[0])} />
                        </div>
                        <div className="flex gap-3">
                            <button id="record-submit" type="submit" className="btn-primary">Save Record</button>
                            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Records grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {loading ? (
                    <div className="col-span-2 flex justify-center py-12">
                        <div className="w-8 h-8 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                    </div>
                ) : records.length > 0 ? (
                    records.map(record => (
                        <div key={record.id} className="glass-card-hover p-5">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center text-2xl flex-shrink-0">
                                    {TYPE_ICONS[record.record_type] || '📄'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-white truncate">{record.title}</p>
                                    <p className="text-xs text-slate-400 capitalize mt-0.5">{record.record_type?.replace('_', ' ')} • {new Date(record.created_at).toLocaleDateString()}</p>
                                    {record.description && (
                                        <p className="text-sm text-slate-400 mt-2 line-clamp-2">{record.description}</p>
                                    )}
                                    {record.file_path && (
                                        <a href={`${UPLOADS_BASE}${record.file_path}`} target="_blank" rel="noopener noreferrer"
                                            className="text-xs text-primary-400 hover:text-primary-300 mt-2 inline-flex items-center gap-1">
                                            📎 View File
                                        </a>
                                    )}
                                </div>
                            </div>
                            {user?.role !== 'patient' && (
                                <div className="mt-3 pt-3 border-t border-white/10">
                                    <button onClick={() => handleArchive(record.id)} className="text-xs text-slate-500 hover:text-rose-400 transition-colors">
                                        Archive
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="col-span-2 glass-card p-12 text-center text-slate-500">
                        <p className="text-5xl mb-3">📋</p>
                        <p className="text-lg font-medium text-slate-400">No medical records yet</p>
                    </div>
                )}
            </div>
        </div>
    );
}
