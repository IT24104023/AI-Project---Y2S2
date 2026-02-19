import { useEffect, useState } from 'react';
import { emergencyContactsAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function EmergencyContacts() {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', relationship: '', phone: '', email: '', address: '', is_primary: false });

    useEffect(() => {
        emergencyContactsAPI.getAll()
            .then(res => setContacts(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const resetForm = () => {
        setForm({ name: '', relationship: '', phone: '', email: '', address: '', is_primary: false });
        setEditing(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                const res = await emergencyContactsAPI.update(editing.id, form);
                setContacts(prev => prev.map(c => c.id === editing.id ? res.data.contact : c));
                toast.success('Contact updated!');
            } else {
                const res = await emergencyContactsAPI.create(form);
                setContacts(prev => [res.data.contact, ...prev]);
                toast.success('Contact added!');
            }
            resetForm();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to save contact');
        }
    };

    const handleEdit = (contact) => {
        setEditing(contact);
        setForm({ name: contact.name, relationship: contact.relationship || '', phone: contact.phone, email: contact.email || '', address: contact.address || '', is_primary: contact.is_primary });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Remove this emergency contact?')) return;
        try {
            await emergencyContactsAPI.delete(id);
            setContacts(prev => prev.filter(c => c.id !== id));
            toast.success('Contact removed');
        } catch { toast.error('Failed to remove'); }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <h1 className="section-header mb-0">🚨 Emergency Contacts</h1>
                <button id="add-contact-btn" onClick={() => { resetForm(); setShowForm(!showForm); }} className="btn-primary">
                    {showForm && !editing ? '✕ Cancel' : '+ Add Contact'}
                </button>
            </div>

            {showForm && (
                <div className="glass-card p-6 animate-slide-up">
                    <h3 className="text-lg font-semibold text-white mb-5">{editing ? 'Edit Contact' : 'Add Emergency Contact'}</h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="input-label">Full Name *</label>
                            <input id="contact-name" type="text" className="input-field" placeholder="Contact name"
                                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                        </div>
                        <div>
                            <label className="input-label">Relationship</label>
                            <select id="contact-relationship" className="input-field" value={form.relationship}
                                onChange={e => setForm({ ...form, relationship: e.target.value })}>
                                <option value="">Select relationship</option>
                                {['Spouse', 'Parent', 'Child', 'Sibling', 'Friend', 'Guardian', 'Other'].map(r => (
                                    <option key={r} value={r.toLowerCase()}>{r}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="input-label">Phone *</label>
                            <input id="contact-phone" type="tel" className="input-field" placeholder="+94 71 234 5678"
                                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                        </div>
                        <div>
                            <label className="input-label">Email</label>
                            <input id="contact-email" type="email" className="input-field" placeholder="contact@email.com"
                                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                        </div>
                        <div className="md:col-span-2">
                            <label className="input-label">Address</label>
                            <input id="contact-address" type="text" className="input-field" placeholder="Home address"
                                value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                        </div>
                        <div className="md:col-span-2 flex items-center gap-3">
                            <input id="contact-primary" type="checkbox" className="w-4 h-4 accent-primary-500"
                                checked={form.is_primary} onChange={e => setForm({ ...form, is_primary: e.target.checked })} />
                            <label htmlFor="contact-primary" className="text-sm text-slate-300">Set as primary emergency contact</label>
                        </div>
                        <div className="md:col-span-2 flex gap-3">
                            <button id="contact-submit" type="submit" className="btn-primary">{editing ? 'Update Contact' : 'Add Contact'}</button>
                            <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {loading ? (
                    <div className="col-span-2 flex justify-center py-12">
                        <div className="w-8 h-8 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                    </div>
                ) : contacts.length > 0 ? (
                    contacts.map(contact => (
                        <div key={contact.id} className={`glass-card p-5 ${contact.is_primary ? 'border border-primary-500/30' : ''}`}>
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
                                        {contact.name[0]}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white">{contact.name}</p>
                                        <p className="text-sm text-slate-400 capitalize">{contact.relationship || 'Contact'}</p>
                                    </div>
                                </div>
                                {contact.is_primary && <span className="badge badge-info">Primary</span>}
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-slate-300">
                                    <span>📞</span> {contact.phone}
                                </div>
                                {contact.email && (
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <span>✉️</span> {contact.email}
                                    </div>
                                )}
                                {contact.address && (
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <span>📍</span> {contact.address}
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-2 mt-4">
                                <button onClick={() => handleEdit(contact)} className="text-xs text-primary-400 hover:text-primary-300 transition-colors">Edit</button>
                                <span className="text-slate-600">•</span>
                                <button onClick={() => handleDelete(contact.id)} className="text-xs text-rose-400 hover:text-rose-300 transition-colors">Remove</button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-2 glass-card p-12 text-center text-slate-500">
                        <p className="text-5xl mb-3">🚨</p>
                        <p className="text-lg font-medium text-slate-400">No emergency contacts added</p>
                        <p className="text-sm mt-1">Add contacts who should be notified in case of emergency</p>
                    </div>
                )}
            </div>
        </div>
    );
}
