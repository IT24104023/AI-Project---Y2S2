import { useEffect, useState } from 'react';
import { appointmentsAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
    pending: 'badge-warning',
    confirmed: 'badge-success',
    completed: 'badge-neutral',
    cancelled: 'badge-danger',
    rescheduled: 'badge-info',
};

export default function Appointments() {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [slots, setSlots] = useState([]);
    const [form, setForm] = useState({
        doctor_id: '', appointment_date: '', appointment_time: '',
        appointment_type: 'consultation', reason: '',
    });

    useEffect(() => {
        Promise.all([
            appointmentsAPI.getAll(),
            usersAPI.getDoctors(),
        ]).then(([apptRes, docRes]) => {
            setAppointments(apptRes.data);
            setDoctors(docRes.data);
        }).catch(console.error).finally(() => setLoading(false));
    }, []);

    const loadSlotsFor = async (doctorId, date) => {
        if (!doctorId || !date) {
            setSlots([]);
            return;
        }
        try {
            const res = await appointmentsAPI.getAvailableSlots(doctorId, date);
            setSlots(res.data);
        } catch { setSlots([]); }
    };

    const handleBook = async (e) => {
        e.preventDefault();
        try {
            const res = await appointmentsAPI.create(form);
            setAppointments(prev => [res.data.appointment, ...prev]);
            toast.success('Appointment booked!');
            setShowForm(false);
            setSlots([]);
            setForm({ doctor_id: '', appointment_date: '', appointment_time: '', appointment_type: 'consultation', reason: '' });
        } catch (err) {
            toast.error(err.response?.data?.error || 'Booking failed');
        }
    };

    const handleCancel = async (id) => {
        if (!confirm('Cancel this appointment?')) return;
        try {
            await appointmentsAPI.cancel(id);
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a));
            toast.success('Appointment cancelled');
        } catch {
            toast.error('Failed to cancel');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <h1 className="section-header mb-0">📅 Appointments</h1>
                {user?.role === 'patient' && (
                    <button id="book-appt-btn" onClick={() => setShowForm(!showForm)} className="btn-primary">
                        {showForm ? '✕ Cancel' : '+ Book Appointment'}
                    </button>
                )}
            </div>

            {/* Booking form */}
            {showForm && (
                <div className="glass-card p-6 animate-slide-up">
                    <h3 className="text-lg font-semibold text-white mb-5">Book New Appointment</h3>
                    <form onSubmit={handleBook} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="input-label">Doctor</label>
                            <select id="appt-doctor" className="input-field" value={form.doctor_id}
                                onChange={e => {
                                    const dId = e.target.value;
                                    setForm(f => ({ ...f, doctor_id: dId }));
                                    loadSlotsFor(dId, form.appointment_date);
                                }} required>
                                <option value="">Select a doctor</option>
                                {doctors.map(d => (
                                    <option key={d.id} value={d.id}>
                                        Dr. {d.first_name} {d.last_name} {d.specialization ? `- ${d.specialization}` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="input-label">Date</label>
                            <input id="appt-date" type="date" className="input-field"
                                min={new Date().toISOString().split('T')[0]}
                                value={form.appointment_date}
                                onChange={e => {
                                    const d = e.target.value;
                                    setForm(f => ({ ...f, appointment_date: d }));
                                    loadSlotsFor(form.doctor_id, d);
                                }} required />
                        </div>
                        <div>
                            <label className="input-label">Time Slot</label>
                            <div className="grid grid-cols-4 gap-2 max-h-32 overflow-y-auto">
                                {slots.length > 0 ? slots.map(slot => (
                                    <button
                                        key={slot.time}
                                        type="button"
                                        disabled={!slot.available}
                                        onClick={() => setForm({ ...form, appointment_time: slot.time })}
                                        className={`py-2 text-xs rounded-lg border transition-all ${form.appointment_time === slot.time
                                            ? 'bg-primary-600/40 border-primary-500/60 text-primary-300'
                                            : slot.available
                                                ? 'bg-white/5 border-white/20 text-slate-300 hover:bg-white/10'
                                                : 'bg-white/5 border-white/10 text-slate-600 cursor-not-allowed line-through'
                                            }`}
                                    >
                                        {slot.time}
                                    </button>
                                )) : (
                                    <p className="col-span-4 text-slate-500 text-sm py-2">
                                        {form.doctor_id && form.appointment_date ? 'No slots available' : 'Select doctor and date first'}
                                    </p>
                                )}
                            </div>
                        </div>
                        <div>
                            <label className="input-label">Type</label>
                            <select id="appt-type" className="input-field" value={form.appointment_type}
                                onChange={e => setForm({ ...form, appointment_type: e.target.value })}>
                                <option value="consultation">Consultation</option>
                                <option value="follow-up">Follow-up</option>
                                <option value="emergency">Emergency</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label className="input-label">Reason (optional)</label>
                            <textarea id="appt-reason" className="input-field" rows={2} placeholder="Describe your concern..."
                                value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
                        </div>
                        <div className="md:col-span-2 flex gap-3">
                            <button id="appt-submit" type="submit" className="btn-primary">Confirm Booking</button>
                            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Appointments list */}
            <div className="glass-card p-6">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="w-8 h-8 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                    </div>
                ) : appointments.length > 0 ? (
                    <div className="space-y-3">
                        {appointments.map(appt => (
                            <div key={appt.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex-wrap gap-3">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center text-xl flex-shrink-0">📅</div>
                                    <div>
                                        <p className="font-medium text-white">
                                            {user?.role === 'patient' ? `Dr. ${appt.doctor_name}` : appt.patient_name}
                                        </p>
                                        <p className="text-sm text-slate-400">{appt.appointment_date} at {appt.appointment_time}</p>
                                        <p className="text-xs text-slate-500 capitalize">{appt.appointment_type} • {appt.reason || 'No reason specified'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`badge ${STATUS_COLORS[appt.status] || 'badge-neutral'}`}>{appt.status}</span>
                                    {appt.fee && <span className="text-sm text-slate-400">${appt.fee}</span>}
                                    {user?.role === 'patient' && appt.status === 'pending' && (
                                        <button onClick={() => handleCancel(appt.id)} className="text-xs text-rose-400 hover:text-rose-300 transition-colors">
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 text-slate-500">
                        <p className="text-5xl mb-3">📅</p>
                        <p className="text-lg font-medium text-slate-400">No appointments yet</p>
                        {user?.role === 'patient' && (
                            <button onClick={() => setShowForm(true)} className="btn-primary mt-4">Book Your First Appointment</button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
