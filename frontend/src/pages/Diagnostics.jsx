import { useState, useRef } from 'react';
import { diagnosticsAPI } from '../services/api';
import toast from 'react-hot-toast';

const PRIORITY_COLORS = {
    urgent: 'border-rose-500/50 bg-rose-500/10',
    high: 'border-orange-500/50 bg-orange-500/10',
    medium: 'border-amber-500/50 bg-amber-500/10',
    low: 'border-emerald-500/50 bg-emerald-500/10',
};

const PRIORITY_ICONS = { urgent: '🚨', high: '⚠️', medium: '📋', low: '✅' };

function ConfidenceBar({ value, color = 'bg-primary-500' }) {
    return (
        <div className="confidence-bar">
            <div className={`confidence-fill ${color}`} style={{ width: `${(value * 100).toFixed(0)}%` }} />
        </div>
    );
}

function ResultCard({ title, icon, data, children }) {
    return (
        <div className="glass-card p-5">
            <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{icon}</span>
                <h3 className="font-semibold text-white">{title}</h3>
                {data?.detected !== undefined && (
                    <span className={`ml-auto badge ${data.detected ? 'badge-danger' : 'badge-success'}`}>
                        {data.detected ? 'Detected' : 'Clear'}
                    </span>
                )}
            </div>
            {children}
        </div>
    );
}

function UrgencyBanner({ urgency, hospitals }) {
    if (!urgency) return null;
    const colors = {
        urgent: 'bg-rose-500/20 border-rose-500/60 text-rose-200',
        moderate: 'bg-orange-500/20 border-orange-500/60 text-orange-200',
        routine: 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200',
    };
    const icons = { urgent: '🚨', moderate: '⚠️', routine: '✅' };
    return (
        <div className={`rounded-2xl border p-5 ${colors[urgency.level]}`}>
            <div className="flex items-start gap-3">
                <span className="text-3xl">{icons[urgency.level]}</span>
                <div className="flex-1">
                    <p className="font-bold text-lg capitalize">{urgency.level} — {urgency.message}</p>
                    {urgency.reasons?.length > 0 && (
                        <ul className="mt-2 space-y-1">
                            {urgency.reasons.map((r, i) => (
                                <li key={i} className="text-sm opacity-80">• {r}</li>
                            ))}
                        </ul>
                    )}
                    {urgency.is_urgent && hospitals?.length > 0 && (
                        <div className="mt-4">
                            <p className="text-sm font-semibold mb-2">📍 Nearby Dental Clinics / Hospitals:</p>
                            <div className="space-y-2">
                                {hospitals.map((h, i) => (
                                    <a
                                        key={i}
                                        href={h.maps_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-sm"
                                    >
                                        <span>🏥</span>
                                        <span className="truncate">{h.name}</span>
                                        <span className="ml-auto text-xs opacity-60">Open Maps →</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                    {urgency.is_urgent && !hospitals?.length && (
                        <p className="text-sm mt-2 opacity-70">
                            💡 Enable location access to find nearby dental hospitals.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Diagnostics() {
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageType, setImageType] = useState('photo');
    const [analyzing, setAnalyzing] = useState(false);
    const [results, setResults] = useState(null);
    const [urgency, setUrgency] = useState(null);
    const [primaryDiagnosis, setPrimaryDiagnosis] = useState(null);
    const [hospitals, setHospitals] = useState([]);
    const [history, setHistory] = useState([]);
    const [activeTab, setActiveTab] = useState('analyze');
    const fileRef = useRef();

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setImage(file);
        setResults(null);
        setUrgency(null);
        setPrimaryDiagnosis(null);
        setHospitals([]);
        const reader = new FileReader();
        reader.onload = (ev) => setImagePreview(ev.target.result);
        reader.readAsDataURL(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            setImage(file);
            setResults(null);
            setUrgency(null);
            const reader = new FileReader();
            reader.onload = (ev) => setImagePreview(ev.target.result);
            reader.readAsDataURL(file);
        }
    };

    const getUserLocation = () => new Promise((resolve) => {
        if (!navigator.geolocation) { resolve(null); return; }
        navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
            () => resolve(null),
            { timeout: 5000 }
        );
    });

    const handleAnalyze = async () => {
        if (!image) { toast.error('Please select an image first'); return; }
        setAnalyzing(true);
        try {
            const formData = new FormData();
            formData.append('image', image);
            formData.append('image_type', imageType);

            // Try to get user location for hospital lookup
            const location = await getUserLocation();
            if (location) {
                formData.append('latitude', location.lat);
                formData.append('longitude', location.lon);
            }

            const res = await diagnosticsAPI.analyze(formData);
            setResults(res.data.results);
            setUrgency(res.data.urgency);
            setPrimaryDiagnosis(res.data.primary_diagnosis);
            setHospitals(res.data.nearby_hospitals || []);

            if (res.data.urgency?.is_urgent) {
                toast.error('⚠️ Urgent condition detected! Please seek immediate dental care.', { duration: 6000 });
            } else {
                toast.success('Analysis complete!');
            }
        } catch (err) {
            toast.error(err.response?.data?.error || 'Analysis failed');
        } finally {
            setAnalyzing(false);
        }
    };

    const loadHistory = async () => {
        try {
            const res = await diagnosticsAPI.getHistory();
            setHistory(res.data);
        } catch {
            toast.error('Failed to load history');
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === 'history') loadHistory();
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="section-header flex items-center gap-3">
                    <span className="text-3xl">🤖</span>
                    AI Dental Diagnostics
                    <span className="badge badge-info text-xs">MC-DDE v2</span>
                </h1>
                <p className="text-slate-400 -mt-4">Upload a dental photo or X-ray for instant AI analysis with urgency classification</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/10">
                {['analyze', 'history'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => handleTabChange(tab)}
                        className={`px-5 py-2.5 text-sm font-medium rounded-t-xl transition-all duration-200 capitalize ${activeTab === tab
                            ? 'bg-primary-600/30 text-primary-300 border border-b-0 border-primary-500/30'
                            : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        {tab === 'analyze' ? '🔬 New Analysis' : '📜 History'}
                    </button>
                ))}
            </div>

            {activeTab === 'analyze' && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* Upload panel */}
                    <div className="space-y-4">
                        {/* Image type */}
                        <div className="glass-card p-4">
                            <p className="text-sm font-medium text-slate-300 mb-3">Image Type</p>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { value: 'photo', label: '📸 Clinical Photo', desc: 'Intraoral/extraoral photo' },
                                    { value: 'xray', label: '🩻 Dental X-Ray', desc: 'Periapical/bitewing' },
                                ].map(opt => (
                                    <button
                                        key={opt.value}
                                        onClick={() => setImageType(opt.value)}
                                        className={`p-3 rounded-xl border text-left transition-all duration-200 ${imageType === opt.value
                                            ? 'border-primary-500/60 bg-primary-500/20 text-primary-300'
                                            : 'border-white/20 bg-white/5 text-slate-400 hover:bg-white/10'
                                            }`}
                                    >
                                        <p className="font-medium text-sm">{opt.label}</p>
                                        <p className="text-xs mt-0.5 opacity-70">{opt.desc}</p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Drop zone */}
                        <div
                            className={`glass-card border-2 border-dashed transition-all duration-200 cursor-pointer ${imagePreview ? 'border-primary-500/40' : 'border-white/20 hover:border-primary-500/40'}`}
                            onDrop={handleDrop}
                            onDragOver={e => e.preventDefault()}
                            onClick={() => fileRef.current?.click()}
                        >
                            <input ref={fileRef} id="diagnostic-image-input" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                            {imagePreview ? (
                                <div className="relative">
                                    <img src={imagePreview} alt="Preview" className="w-full h-64 object-cover rounded-2xl" />
                                    {analyzing && (
                                        <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
                                            <div className="text-center">
                                                <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-3" />
                                                <p className="text-white font-medium">Analyzing with AI...</p>
                                                <p className="text-slate-400 text-sm mt-1">Running diagnostic models</p>
                                            </div>
                                        </div>
                                    )}
                                    <button
                                        onClick={e => { e.stopPropagation(); setImage(null); setImagePreview(null); setResults(null); setUrgency(null); }}
                                        className="absolute top-3 right-3 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                                    >✕</button>
                                </div>
                            ) : (
                                <div className="p-12 text-center">
                                    <div className="text-6xl mb-4">🦷</div>
                                    <p className="text-white font-medium">Drop your dental image here</p>
                                    <p className="text-slate-400 text-sm mt-1">or click to browse</p>
                                    <p className="text-slate-500 text-xs mt-3">Supports: JPG, PNG, WEBP, BMP</p>
                                </div>
                            )}
                        </div>

                        <button
                            id="analyze-btn"
                            onClick={handleAnalyze}
                            disabled={!image || analyzing}
                            className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base"
                        >
                            {analyzing ? (
                                <>
                                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Analyzing...
                                </>
                            ) : <>🔬 Run AI Analysis</>}
                        </button>

                        {/* Model info */}
                        <div className="glass-card p-4">
                            <p className="text-xs font-medium text-slate-400 mb-3 uppercase tracking-wider">AI Pipeline</p>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { name: 'Caries', model: 'MobileNetV2', icon: '🦷' },
                                    { name: 'Malocclusion', model: 'Structural Analysis', icon: '😬' },
                                    { name: 'Wounds/Ulcers', model: 'Lesion Detector', icon: '🩹' },
                                    { name: 'Calculus', model: 'Tartar Assessor', icon: '🔴' },
                                ].map(m => (
                                    <div key={m.name} className="flex items-center gap-2 p-2 rounded-lg bg-white/5">
                                        <span>{m.icon}</span>
                                        <div>
                                            <p className="text-xs font-medium text-white">{m.name}</p>
                                            <p className="text-xs text-slate-500">{m.model}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Results panel */}
                    <div className="space-y-4">
                        {results ? (
                            <>
                                {/* Urgency Banner */}
                                <UrgencyBanner urgency={urgency} hospitals={hospitals} />

                                {/* Primary Diagnosis */}
                                {primaryDiagnosis && (
                                    <div className="glass-card p-5">
                                        <p className="text-sm text-slate-400 mb-2">Primary AI Diagnosis</p>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xl font-bold text-white">{primaryDiagnosis.class}</p>
                                                <p className="text-sm text-slate-400 mt-0.5">
                                                    Confidence: {(primaryDiagnosis.confidence * 100).toFixed(1)}%
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-slate-500 mb-1">All Classes</p>
                                                <div className="space-y-1">
                                                    {Object.entries(primaryDiagnosis.all_probabilities || {})
                                                        .sort(([, a], [, b]) => b - a)
                                                        .slice(0, 3)
                                                        .map(([cls, prob]) => (
                                                            <div key={cls} className="flex items-center gap-2 text-xs">
                                                                <span className="text-slate-400 w-24 truncate text-right">{cls}</span>
                                                                <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                                    <div className="h-full bg-primary-500 rounded-full" style={{ width: `${(prob * 100).toFixed(0)}%` }} />
                                                                </div>
                                                                <span className="text-white w-8">{(prob * 100).toFixed(0)}%</span>
                                                            </div>
                                                        ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Overall severity */}
                                <div className={`glass-card p-5 border ${results.overall_severity === 'severe' ? 'border-rose-500/40' :
                                    results.overall_severity === 'moderate' ? 'border-orange-500/40' :
                                        results.overall_severity === 'mild' ? 'border-amber-500/40' : 'border-emerald-500/40'}`}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-slate-400">Overall Assessment</p>
                                            <p className="text-2xl font-bold text-white capitalize mt-1">{results.overall_severity} Severity</p>
                                            <p className="text-xs text-slate-500 mt-1">Inference: {results.inference_time_ms?.toFixed(0)}ms</p>
                                        </div>
                                        <div className="text-5xl">
                                            {results.overall_severity === 'none' ? '✅' :
                                                results.overall_severity === 'mild' ? '⚠️' :
                                                    results.overall_severity === 'moderate' ? '🔶' : '🚨'}
                                        </div>
                                    </div>
                                </div>

                                {/* 4 condition cards */}
                                <ResultCard title="Caries Detection" icon="🦷" data={results.caries}>
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">Severity</span>
                                            <span className="text-white capitalize">{results.caries.severity}</span>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-400">Confidence</span>
                                                <span className="text-white">{(results.caries.confidence * 100).toFixed(1)}%</span>
                                            </div>
                                            <ConfidenceBar value={results.caries.confidence} color="bg-amber-500" />
                                        </div>
                                        {results.caries.locations?.length > 0 && (
                                            <div className="flex flex-wrap gap-1">
                                                {results.caries.locations.map((loc, i) => (
                                                    <span key={i} className="text-xs bg-white/10 text-slate-300 px-2 py-0.5 rounded-full">{loc.tooth}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </ResultCard>

                                <ResultCard title="Malocclusion Classification" icon="😬">
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">Classification</span>
                                            <span className="text-white font-medium">{results.malocclusion.class}</span>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-400">Confidence</span>
                                                <span className="text-white">{(results.malocclusion.confidence * 100).toFixed(1)}%</span>
                                            </div>
                                            <ConfidenceBar value={results.malocclusion.confidence} color="bg-dental-purple" />
                                        </div>
                                    </div>
                                </ResultCard>

                                <ResultCard title="Oral Wound / Lesion Detection" icon="🩹" data={results.wounds}>
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">Lesions Found</span>
                                            <span className="text-white font-medium">{results.wounds.count}</span>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-400">Confidence</span>
                                                <span className="text-white">{(results.wounds.confidence * 100).toFixed(1)}%</span>
                                            </div>
                                            <ConfidenceBar value={results.wounds.confidence} color="bg-rose-500" />
                                        </div>
                                    </div>
                                </ResultCard>

                                <ResultCard title="Calculus Assessment" icon="🔴" data={results.calculus}>
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-400">Deposit Density</span>
                                            <span className="text-white capitalize font-medium">{results.calculus.density}</span>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-400">Confidence</span>
                                                <span className="text-white">{(results.calculus.confidence * 100).toFixed(1)}%</span>
                                            </div>
                                            <ConfidenceBar value={results.calculus.confidence} color="bg-orange-500" />
                                        </div>
                                    </div>
                                </ResultCard>

                                {/* Recommendations */}
                                <div className="glass-card p-5">
                                    <h3 className="font-semibold text-white mb-4">💡 Treatment Recommendations</h3>
                                    <div className="space-y-3">
                                        {results.treatment_recommendations?.map((rec, i) => (
                                            <div key={i} className={`p-4 rounded-xl border ${PRIORITY_COLORS[rec.priority]}`}>
                                                <div className="flex items-start gap-3">
                                                    <span className="text-xl flex-shrink-0">{PRIORITY_ICONS[rec.priority]}</span>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-sm font-semibold text-white">{rec.condition}</span>
                                                            <span className={`badge text-xs capitalize ${rec.priority === 'urgent' ? 'badge-danger' :
                                                                rec.priority === 'high' ? 'badge-warning' :
                                                                    rec.priority === 'medium' ? 'badge-info' : 'badge-success'}`}>
                                                                {rec.priority}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-slate-300">{rec.recommendation}</p>
                                                        <p className="text-xs text-slate-500 mt-1">⏱ {rec.timeframe}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="glass-card p-12 text-center h-full flex flex-col items-center justify-center min-h-96">
                                <div className="text-6xl mb-4">🔬</div>
                                <h3 className="text-xl font-semibold text-white mb-2">Ready for Analysis</h3>
                                <p className="text-slate-400 text-sm max-w-xs">
                                    Upload a dental image and click "Run AI Analysis" to get instant results with urgency classification and nearby hospital recommendations.
                                </p>
                                <div className="mt-6 grid grid-cols-2 gap-3 w-full max-w-xs">
                                    {['Caries Detection', 'Malocclusion', 'Wound Detection', 'Calculus'].map(item => (
                                        <div key={item} className="p-3 rounded-xl bg-white/5 text-center">
                                            <p className="text-xs text-slate-400">{item}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'history' && (
                <div className="glass-card p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Diagnostic History</h3>
                    {history.length > 0 ? (
                        <div className="space-y-3">
                            {history.map(d => (
                                <div key={d.id} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                                    <div className="flex items-center justify-between flex-wrap gap-3">
                                        <div>
                                            <p className="text-sm font-medium text-white">{new Date(d.created_at).toLocaleString()}</p>
                                            <p className="text-xs text-slate-400 capitalize mt-0.5">{d.image_type} • {d.inference_time_ms?.toFixed(0)}ms</p>
                                        </div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            {d.caries?.detected && <span className="badge badge-warning">Caries: {d.caries.severity}</span>}
                                            {d.wounds?.detected && <span className="badge badge-danger">Wounds: {d.wounds.count}</span>}
                                            {d.calculus?.detected && <span className="badge badge-info">Calculus: {d.calculus.density}</span>}
                                            <span className={`badge ${d.overall_severity === 'severe' ? 'badge-danger' : d.overall_severity === 'moderate' ? 'badge-warning' : 'badge-success'}`}>
                                                {d.overall_severity}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-slate-500">
                            <p className="text-4xl mb-3">📜</p>
                            <p>No diagnostic history yet</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
