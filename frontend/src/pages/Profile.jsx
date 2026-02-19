import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI, profilesAPI, getUploadUrl } from '../services/api';
import toast from 'react-hot-toast';

function TabButton({ id, active, label, icon, onClick }) {
    return (
        <button
            onClick={() => onClick(id)}
            className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-all duration-200 font-medium ${active === id
                ? 'border-primary-500 text-primary-400 bg-primary-500/5'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
                }`}
        >
            <span>{icon}</span>
            {label}
        </button>
    );
}

function ListInput({ label, items, onAdd, onRemove, placeholder }) {
    const [val, setVal] = useState('');
    const handleAdd = () => {
        if (!val.trim()) return;
        onAdd(val.trim());
        setVal('');
    };
    return (
        <div className="space-y-2">
            <label className="input-label">{label}</label>
            <div className="flex gap-2">
                <input
                    className="input-field"
                    placeholder={placeholder}
                    value={val}
                    onChange={e => setVal(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
                />
                <button
                    type="button"
                    onClick={handleAdd}
                    className="px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
                >
                    Add
                </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
                {items?.map((item, i) => (
                    <span key={i} className="flex items-center gap-1.5 px-3 py-1 bg-white/10 text-slate-300 rounded-full text-sm border border-white/5">
                        {item}
                        <button type="button" onClick={() => onRemove(i)} className="hover:text-rose-400 text-xs ml-1">✕</button>
                    </span>
                ))}
                {(!items || items.length === 0) && <p className="text-xs text-slate-500 italic">None listed</p>}
            </div>
        </div>
    );
}

export default function Profile() {
    const { user, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState('personal');
    const [loading, setLoading] = useState(false);
    const [extendedLoading, setExtendedLoading] = useState(true);
    const [uploadingImg, setUploadingImg] = useState(false);
    const fileRef = useRef();

    const [form, setForm] = useState({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        phone: user?.phone || '',
        gender: user?.gender || '',
        address: user?.address || '',
        specialization: user?.specialization || '',
        license_number: user?.license_number || '',
        years_experience: user?.years_experience || '',
        consultation_fee: user?.consultation_fee || '',
    });

    const [extendedProfile, setExtendedProfile] = useState({});

    useEffect(() => {
        loadExtendedProfile();
    }, []);

    const loadExtendedProfile = async () => {
        setExtendedLoading(true);
        try {
            let res;
            if (user?.role === 'doctor') {
                res = await profilesAPI.getDoctorProfile(user.id);
            } else {
                res = await profilesAPI.getPatientProfile(user.id);
            }
            setExtendedProfile(res.data || {});
        } catch (err) {
            console.error('Failed to load extended profile');
        } finally {
            setExtendedLoading(false);
        }
    };

    const handleSavePersonal = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        try {
            const res = await usersAPI.updateUser(user.id, form);
            updateUser(res.data.user);
            toast.success('Basic info saved');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to update');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveExtended = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        try {
            if (user?.role === 'doctor') {
                await profilesAPI.updateDoctorProfile(user.id, extendedProfile);
            } else {
                await profilesAPI.updatePatientProfile(user.id, extendedProfile);
            }
            toast.success('Medical profile saved');
        } catch (err) {
            toast.error('Failed to save extended profile');
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingImg(true);
        try {
            const formData = new FormData();
            formData.append('image', file);
            const res = await usersAPI.uploadProfileImage(user.id, formData);
            updateUser({ ...user, profile_image: res.data.image_url });
            toast.success('Photo updated!');
        } catch (err) {
            toast.error('Upload failed');
        } finally {
            setUploadingImg(false);
        }
    };

    const toggleList = (field, item, action) => {
        const current = extendedProfile[field] || [];
        if (action === 'add') {
            setExtendedProfile({ ...extendedProfile, [field]: [...current, item] });
        } else {
            setExtendedProfile({ ...extendedProfile, [field]: current.filter((_, i) => i !== item) });
        }
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
            <h1 className="section-header">👤 Profile & Settings</h1>

            {/* Profile Header Card */}
            <div className="glass-card p-6 overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 text-primary-500/10 text-8xl font-bold select-none capitalize">
                    {user?.role}
                </div>
                <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                    <div className="relative group">
                        <div className="w-28 h-28 rounded-3xl overflow-hidden ring-4 ring-white/10 shadow-2xl transition-all duration-300 transform group-hover:scale-105 group-hover:ring-primary-500/30">
                            {user?.profile_image ? (
                                <img
                                    src={getUploadUrl(user.profile_image)}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-primary-600 to-dental-purple flex items-center justify-center text-4xl font-bold text-white uppercase">
                                    {user?.first_name?.[0]}{user?.last_name?.[0]}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => fileRef.current?.click()}
                            className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary-500 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-primary-600 transition-colors"
                            title="Change photo"
                        >
                            📷
                        </button>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        {uploadingImg && (
                            <div className="absolute inset-0 bg-black/60 rounded-3xl flex items-center justify-center">
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            </div>
                        )}
                    </div>
                    <div className="text-center md:text-left">
                        <h2 className="text-2xl font-bold text-white">{user?.first_name} {user?.last_name}</h2>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-2">
                            <span className="badge badge-info capitalize px-3 py-1">{user?.role}</span>
                            <span className="text-slate-500 text-sm">{user?.email}</span>
                            {user?.phone && <span className="text-slate-500 text-sm">📞 {user.phone}</span>}
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs Navigation */}
            <div className="glass-card p-0 flex flex-wrap border-white/5 bg-white/5">
                <TabButton id="personal" active={activeTab} label="Basic Info" icon="📝" onClick={setActiveTab} />
                <TabButton
                    id="medical"
                    active={activeTab}
                    label={user?.role === 'doctor' ? 'Practice Info' : 'Medical Profile'}
                    icon={user?.role === 'doctor' ? '🏥' : '🩺'}
                    onClick={setActiveTab}
                />
                <TabButton id="security" active={activeTab} label="Account Security" icon="🛡️" onClick={setActiveTab} />
            </div>

            {/* Tab Contents */}
            {activeTab === 'personal' && (
                <div className="glass-card p-8 animate-slide-up">
                    <h3 className="text-lg font-bold text-white mb-6">Personal Details</h3>
                    <form onSubmit={handleSavePersonal} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="input-label">First Name</label>
                                <input className="input-field" value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="input-label">Last Name</label>
                                <input className="input-field" value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="input-label">Phone Number</label>
                                <input className="input-field" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="input-label">Gender</label>
                                <select className="input-field" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="input-label">Home Address</label>
                            <textarea className="input-field min-h-[80px]" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                        </div>

                        {user?.role === 'doctor' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
                                <div className="space-y-2">
                                    <label className="input-label">Main Specialization</label>
                                    <input className="input-field" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className="input-label">License ID</label>
                                    <input className="input-field" value={form.license_number} onChange={e => setForm({ ...form, license_number: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className="input-label">Years of Experience</label>
                                    <input className="input-field" type="number" value={form.years_experience} onChange={e => setForm({ ...form, years_experience: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className="input-label">Consultation Fee ($)</label>
                                    <input className="input-field" type="number" value={form.consultation_fee} onChange={e => setForm({ ...form, consultation_fee: e.target.value })} />
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end pt-4">
                            <button type="submit" disabled={loading} className="btn-primary px-8 py-3">
                                {loading ? 'Saving...' : 'Update Basic Info'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {activeTab === 'medical' && !extendedLoading && (
                <div className="glass-card p-8 animate-slide-up">
                    <h3 className="text-lg font-bold text-white mb-6">
                        {user?.role === 'doctor' ? 'Professional Portfolio' : 'Comprehensive Medical Profile'}
                    </h3>
                    <form onSubmit={handleSaveExtended} className="space-y-8">
                        {user?.role === 'patient' ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="input-label">Blood Type</label>
                                        <select className="input-field" value={extendedProfile.blood_type || ''} onChange={e => setExtendedProfile({ ...extendedProfile, blood_type: e.target.value })}>
                                            <option value="">Select</option>
                                            {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="input-label">Smoking Status</label>
                                        <select className="input-field" value={extendedProfile.smoking_status || ''} onChange={e => setExtendedProfile({ ...extendedProfile, smoking_status: e.target.value })}>
                                            <option value="never">Never Smoked</option>
                                            <option value="former">Former Smoker</option>
                                            <option value="current">Current Smoker</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="input-label">Last Dental Visit</label>
                                        <input className="input-field" type="date" value={extendedProfile.last_dental_visit || ''} onChange={e => setExtendedProfile({ ...extendedProfile, last_dental_visit: e.target.value })} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <ListInput
                                        label="Allergies"
                                        placeholder="e.g. Penicillin, Latex"
                                        items={extendedProfile.allergies}
                                        onAdd={item => toggleList('allergies', item, 'add')}
                                        onRemove={i => toggleList('allergies', i, 'remove')}
                                    />
                                    <ListInput
                                        label="Chronic Conditions"
                                        placeholder="e.g. Diabetes, Hypertension"
                                        items={extendedProfile.chronic_conditions}
                                        onAdd={item => toggleList('chronic_conditions', item, 'add')}
                                        onRemove={i => toggleList('chronic_conditions', i, 'remove')}
                                    />
                                    <ListInput
                                        label="Current Medications"
                                        placeholder="Add medication name"
                                        items={extendedProfile.current_medications}
                                        onAdd={item => toggleList('current_medications', item, 'add')}
                                        onRemove={i => toggleList('current_medications', i, 'remove')}
                                    />
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Insurance Information</h4>
                                        <div className="grid grid-cols-1 gap-4">
                                            <input className="input-field" placeholder="Insurance Provider" value={extendedProfile.dental_insurance_provider || ''} onChange={e => setExtendedProfile({ ...extendedProfile, dental_insurance_provider: e.target.value })} />
                                            <input className="input-field" placeholder="Member ID / Policy #" value={extendedProfile.dental_insurance_number || ''} onChange={e => setExtendedProfile({ ...extendedProfile, dental_insurance_number: e.target.value })} />
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <ListInput
                                        label="Specializations"
                                        placeholder="e.g. Implantology"
                                        items={extendedProfile.specializations}
                                        onAdd={item => toggleList('specializations', item, 'add')}
                                        onRemove={i => toggleList('specializations', i, 'remove')}
                                    />
                                    <ListInput
                                        label="Qualifications"
                                        placeholder="e.g. BDS, MDS"
                                        items={extendedProfile.qualifications}
                                        onAdd={item => toggleList('qualifications', item, 'add')}
                                        onRemove={i => toggleList('qualifications', i, 'remove')}
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="input-label">Professional Biography</label>
                                    <textarea
                                        className="input-field min-h-[150px]"
                                        placeholder="Tell patients about your background, approach to care, and achievements..."
                                        value={extendedProfile.biography || ''}
                                        onChange={e => setExtendedProfile({ ...extendedProfile, biography: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="input-label">Clinic Name</label>
                                        <input className="input-field" value={extendedProfile.clinic_name || ''} onChange={e => setExtendedProfile({ ...extendedProfile, clinic_name: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="input-label">Clinic Phone</label>
                                        <input className="input-field" value={extendedProfile.clinic_phone || ''} onChange={e => setExtendedProfile({ ...extendedProfile, clinic_phone: e.target.value })} />
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="flex justify-end pt-4">
                            <button type="submit" disabled={loading} className="btn-primary px-8 py-3">
                                {loading ? 'Saving...' : 'Update Detailed Profile'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {activeTab === 'security' && (
                <div className="glass-card p-8 animate-slide-up space-y-8">
                    <div>
                        <h3 className="text-lg font-bold text-white mb-2">Password Management</h3>
                        <p className="text-sm text-slate-400 mb-6">Ensure your account is using a long, random password to stay secure.</p>
                        <button className="px-6 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-colors font-medium">
                            Change Password
                        </button>
                    </div>

                    <div className="divider" />

                    <div>
                        <h3 className="text-lg font-bold text-white mb-2">Account Status</h3>
                        <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                            <div>
                                <p className="text-sm font-bold text-emerald-400 uppercase tracking-wide">Identity Verified</p>
                                <p className="text-xs text-slate-400 mt-0.5">Your email and role verification is complete.</p>
                            </div>
                            <span className="text-2xl">✅</span>
                        </div>
                    </div>

                    <div className="divider" />

                    <div>
                        <h3 className="text-lg font-bold text-rose-400 mb-2">Danger Zone</h3>
                        <p className="text-sm text-slate-400 mb-4">Deleting your account will remove all your data, including medical history and AI analyses.</p>
                        <button className="px-6 py-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl hover:bg-rose-500 hover:text-white transition-all font-medium">
                            Permanently Delete Account
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
