import { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Save, Calculator, CheckCircle, XCircle, AlertCircle, FolderOpen, FileText, Database, RotateCcw, Edit2, X, Filter, Search, AlertTriangle, Zap } from 'lucide-react';
import { fetchProjects, saveProject, deleteProject, type Project } from '../lib/api';
import { DB_VERSION, PREDEFINED_DEVICES, DEFAULT_POWER_SUPPLIES } from './FireProtectionData';
import { PrintTemplate } from './FireProtectionPrint';

/* --- UI HELPERS --- */
const Card = ({ title, children, className = "", action = null }: any) => (
    <div className={`card ${className}`} style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface-color)' }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>{title}</h3>
            {action && <div>{action}</div>}
        </div>
        <div style={{ padding: '1.5rem' }}>{children}</div>
    </div>
);

const InputGroup = ({ label, value, onChange, unit, type = "number", step = "1", placeholder = "" }: any) => (
    <div className="input-group">
        <label className="input-label" style={{ textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.05em' }}>{label}</label>
        <div style={{ position: 'relative' }}>
            <input
                type={type}
                step={step}
                value={value}
                onChange={(e) => onChange(type === 'number' ? (parseFloat(e.target.value) || 0) : e.target.value)}
                placeholder={placeholder}
                className="input-field"
                style={{ width: '100%', paddingRight: unit ? '2.5rem' : '1rem' }}
            />
            {unit && <span style={{ position: 'absolute', right: '0.75rem', top: '0.6rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{unit}</span>}
        </div>
    </div>
);

const Modal = ({ title, onClose, children, maxWidth = "500px" }: any) => (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div style={{ background: 'var(--surface-color)', borderRadius: '12px', width: '100%', maxWidth, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{title}</h3>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><XCircle size={24} /></button>
            </div>
            <div style={{ padding: '1.5rem', overflowY: 'auto' }}>{children}</div>
        </div>
    </div>
);

const Notification = ({ message, type = 'success', onClose }: any) => {
    if (!message) return null;
    return (
        <div style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 300, padding: '1rem 1.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'white', background: type === 'success' ? '#16a34a' : '#dc2626', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', animation: 'fadeIn 0.3s ease-out' }}>
            {type === 'success' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{message}</span>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', marginLeft: '0.5rem', opacity: 0.8 }}><X size={16} /></button>
        </div>
    );
};

/* --- GŁÓWNA APLIKACJA --- */
export default function FireProtectionCalculator() {
    const [showPrintPreview, setShowPrintPreview] = useState(false);
    const [showProjectsModal, setShowProjectsModal] = useState(false);
    const [showPsuDbModal, setShowPsuDbModal] = useState(false);
    const [saveStatus, setSaveStatus] = useState<string | null>(null);

    const [showAllPsus, setShowAllPsus] = useState(false);
    const [filterText, setFilterText] = useState("");
    const [notification, setNotification] = useState<any>(null);

    // --- BAZA ZASILACZY ---
    const [powerSupplies, setPowerSupplies] = useState<any[]>(() => {
        try {
            const savedVersion = localStorage.getItem('ppo_db_version');
            const savedDb = localStorage.getItem('ppo_psu_db');
            if (savedVersion !== DB_VERSION || !savedDb) return DEFAULT_POWER_SUPPLIES;
            return JSON.parse(savedDb);
        } catch { return DEFAULT_POWER_SUPPLIES; }
    });

    useEffect(() => {
        localStorage.setItem('ppo_psu_db', JSON.stringify(powerSupplies));
        localStorage.setItem('ppo_db_version', DB_VERSION);
    }, [powerSupplies]);

    const [newPsu, setNewPsu] = useState({ manufacturer: "", model: "", maxCurrent: 0, maxCapacity: 0, selfConsumption: 0 });
    const [editingId, setEditingId] = useState<string | null>(null);

    // --- STAN PROJEKTU ---
    const [projectInfo, setProjectInfo] = useState({
        projectName: "Nowy Projekt ZAS1",
        designer: "",
        license: "",
        specialty: "",
        hideOnPrint: false,
        selectedPsuId: null as string | null
    });
    const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

    const [params, setParams] = useState({ standbyTime: 72, alarmTime: 30, agingFactor: 25, kFactor: 1.0 });

    const [devices, setDevices] = useState([{ id: 1, ...PREDEFINED_DEVICES[0], quantity: 2 }]);
    const [newDevice, setNewDevice] = useState({ name: "", manufacturer: "", model: "", quantity: 1, currentStandby: 0, currentAlarm: 0 });

    const [projects, setProjects] = useState<Project[]>([]);

    useEffect(() => {
        if (showProjectsModal) loadProjectsList();
    }, [showProjectsModal]);

    const loadProjectsList = async () => {
        try {
            const projs = await fetchProjects('fire_protection');
            setProjects(projs);
        } catch (err) { console.error(err); }
    };

    // --- OBLICZENIA ---
    const devicesTotals = useMemo(() => {
        let standbyMA = 0, alarmMA = 0;
        devices.forEach((dev: any) => { standbyMA += dev.currentStandby * dev.quantity; alarmMA += dev.currentAlarm * dev.quantity; });
        return { standbyMA, alarmMA, standbyA: standbyMA / 1000, alarmA: alarmMA / 1000 };
    }, [devices]);

    const analyzedPSUs = useMemo(() => {
        return powerSupplies.map((psu: any) => {
            const totalStandbyA = devicesTotals.standbyA + (psu.selfConsumption || 0);
            const totalAlarmA = devicesTotals.alarmA + (psu.selfConsumption || 0);
            const capacityRaw = params.kFactor * ((totalStandbyA * params.standbyTime) + (totalAlarmA * (params.alarmTime / 60)));
            const requiredCapacity = capacityRaw * (1 + params.agingFactor / 100);
            return {
                ...psu,
                calculatedReqCapacity: requiredCapacity,
                isCompatible: psu.maxCapacity >= requiredCapacity && psu.maxCurrent >= totalAlarmA
            };
        }).sort((a: any, b: any) => a.isCompatible === b.isCompatible ? a.maxCapacity - b.maxCapacity : (a.isCompatible ? -1 : 1));
    }, [devicesTotals, params, powerSupplies]);

    const activePsu = useMemo(() => {
        let chosen = projectInfo.selectedPsuId ? analyzedPSUs.find((p: any) => p.id === projectInfo.selectedPsuId) : null;
        if (!chosen) chosen = analyzedPSUs.find((p: any) => p.isCompatible);
        return chosen || null;
    }, [projectInfo.selectedPsuId, analyzedPSUs]);

    const finalDisplayTotals = useMemo(() => {
        const psuSelf = activePsu ? (activePsu.selfConsumption || 0) : 0;
        const totalStandbyA = devicesTotals.standbyA + psuSelf;
        const totalAlarmA = devicesTotals.alarmA + psuSelf;
        const capacityRaw = params.kFactor * ((totalStandbyA * params.standbyTime) + (totalAlarmA * (params.alarmTime / 60)));
        return {
            devicesStandbyA: devicesTotals.standbyA, devicesAlarmA: devicesTotals.alarmA,
            totalStandbyA, totalAlarmA, capacityRaw, requiredCapacity: capacityRaw * (1 + params.agingFactor / 100)
        };
    }, [devicesTotals, activePsu, params]);

    // --- HANDLERS ---
    const showNotify = (message: string, type: 'success' | 'error' = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const performSave = async () => {
        if (!projectInfo.projectName.trim()) return showNotify("Wprowadź nazwę projektu!", "error");
        try {
            await saveProject({
                id: currentProjectId || undefined,
                name: projectInfo.projectName,
                tool_type: 'fire_protection',
                configuration: { projectInfo, params, devices }
            });
            setSaveStatus('success'); showNotify("Projekt został zapisany.");
            setTimeout(() => setSaveStatus(null), 3000);
            loadProjectsList();
        } catch (err) { showNotify("Błąd podczas zapisu", "error"); }
    };

    const performLoad = (proj: Project) => {
        if (!confirm(`Wczytać projekt "${proj.name}"? Niezapisane zmiany zostaną utracone.`)) return;
        setProjectInfo(proj.configuration.projectInfo);
        setParams(proj.configuration.params);
        setDevices(proj.configuration.devices || []);
        setCurrentProjectId(proj.id || null);
        setShowProjectsModal(false);
        showNotify(`Wczytano projekt: ${proj.name}`);
    };

    const handleDeleteProject = async (id: string) => {
        if (!confirm("Czy na pewno usunąć ten projekt?")) return;
        try { await deleteProject(id); loadProjectsList(); showNotify("Projekt usunięty."); } catch (err) { showNotify("Błąd usuwania", "error"); }
    };

    const handleSavePsu = () => {
        if (!newPsu.model) return;
        if (editingId) {
            setPowerSupplies(powerSupplies.map((p: any) => p.id === editingId ? { ...newPsu, id: editingId } : p));
            setEditingId(null);
        } else {
            setPowerSupplies([...powerSupplies, { ...newPsu, id: `psu-${Date.now()}` }]);
        }
        setNewPsu({ manufacturer: "", model: "", maxCurrent: 0, maxCapacity: 0, selfConsumption: 0 });
    };

    const handleDeletePsu = (id: string) => {
        if (!confirm("Usunąć zasilacz z bazy?")) return;
        setPowerSupplies(powerSupplies.filter((p: any) => p.id !== id));
        if (editingId === id) { setEditingId(null); setNewPsu({ manufacturer: "", model: "", maxCurrent: 0, maxCapacity: 0, selfConsumption: 0 }); }
    };

    const handleResetPsuDb = () => {
        if (!confirm("Przywrócić bazę domyślną? Stracisz własne zasilacze.")) return;
        setPowerSupplies(DEFAULT_POWER_SUPPLIES);
    };

    const addDevice = () => { if (!newDevice.name) return; setDevices([...devices, { ...newDevice, id: Date.now() }]); setNewDevice({ name: "", manufacturer: "", model: "", quantity: 1, currentStandby: 0, currentAlarm: 0 }); };
    const removeDevice = (id: number) => setDevices(devices.filter((d: any) => d.id !== id));
    const loadPreset = (preset: any) => setNewDevice({ ...newDevice, name: preset.name, manufacturer: preset.manufacturer, model: preset.model, currentStandby: preset.currentStandby, currentAlarm: preset.currentAlarm });

    return (
        <div style={{
            paddingBottom: '4rem',
            background: 'var(--bg-color)',
            color: 'var(--text-main)',
            minHeight: '100vh',
            transition: 'background-color 0.3s, color 0.3s',
            padding: '2rem'
        }}>
            <Notification message={notification?.message} type={notification?.type} onClose={() => setNotification(null)} />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '2rem' }}>
                <div style={{ flex: '1 1 300px' }}>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.8rem', margin: 0, color: 'var(--text-main)' }}>
                        <Zap color="var(--primary)" size={32} /> Bilans Energetyczny
                    </h1>
                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Zgodnie z normą PKN-CEN/TS 54-14 | {projectInfo.projectName}</p>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'nowrap', flexShrink: 0 }}>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'nowrap', flexShrink: 0 }}>
                        <button onClick={() => setShowPsuDbModal(true)} className="button button-outline" style={{ flexShrink: 0 }}>
                            <Database size={18} />
                            <span className="hidden-sm">Baza</span>
                        </button>
                        <button onClick={() => setShowProjectsModal(true)} className="button button-outline" style={{ flexShrink: 0 }}>
                            <FolderOpen size={18} />
                            <span className="hidden-sm">Otwórz</span>
                        </button>
                        <button
                            onClick={performSave}
                            className={saveStatus === 'success' ? 'button' : 'button button-primary'}
                            style={{
                                ...(saveStatus === 'success' ? { background: '#16a34a', color: 'white', border: 'none' } : {}),
                                flexShrink: 0
                            }}
                        >
                            {saveStatus === 'success' ? <CheckCircle size={18} /> : <Save size={18} />}
                            <span>{saveStatus === 'success' ? 'Zapisano!' : 'Zapisz'}</span>
                        </button>
                        <button
                            onClick={() => setShowPrintPreview(true)}
                            className="button button-primary"
                            style={{ background: '#3b82f6', flexShrink: 0 }}
                        >
                            <FileText size={18} />
                            <span>Podgląd</span>
                        </button>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
                {/* KOLUMNA 1 & 2: Urządzenia */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <Card title="Dodaj urządzenie do bilansu">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div className="input-group">
                                <label className="input-label" style={{ fontSize: '10px', textTransform: 'uppercase' }}>Wybierz z bazy</label>
                                <select className="input-field" onChange={(e) => { const dev = PREDEFINED_DEVICES.find(d => d.model === e.target.value); if (dev) loadPreset(dev); }}>
                                    <option value="">-- Wybierz urządzenie --</option>
                                    {PREDEFINED_DEVICES.map(d => (<option key={d.model} value={d.model}>{d.name} ({d.model})</option>))}
                                </select>
                            </div>
                            <InputGroup label="Nazwa urządzenia" type="text" value={newDevice.name} onChange={(v: any) => setNewDevice({ ...newDevice, name: v })} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '1rem', alignItems: 'end' }}>
                            <InputGroup label="Model / Typ" type="text" value={newDevice.model} onChange={(v: any) => setNewDevice({ ...newDevice, model: v })} />
                            <InputGroup label="Ilość" value={newDevice.quantity} onChange={(v: any) => setNewDevice({ ...newDevice, quantity: v })} />
                            <InputGroup label="I_doz [mA]" value={newDevice.currentStandby} onChange={(v: any) => setNewDevice({ ...newDevice, currentStandby: v })} />
                            <InputGroup label="I_alarm [mA]" value={newDevice.currentAlarm} onChange={(v: any) => setNewDevice({ ...newDevice, currentAlarm: v })} />
                            <button onClick={addDevice} className="button button-primary" style={{ height: '44px', width: '100%', marginBottom: '1.25rem' }}><Plus size={20} /></button>
                        </div>
                    </Card>

                    <Card title={`Lista odbiorników (${devices.length})`}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ background: 'var(--bg-color)', borderBottom: '1px solid var(--border)' }}>
                                        <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600 }}>Nazwa</th>
                                        <th style={{ padding: '0.75rem 1rem', textAlign: 'center', fontWeight: 600 }}>Ilość</th>
                                        <th style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 600 }}>Jedn. Dozór</th>
                                        <th style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 600 }}>Razem Alarm</th>
                                        <th style={{ padding: '0.75rem 1rem', textAlign: 'center', fontWeight: 600 }}>Akcja</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {devices.map((device: any) => (
                                        <tr key={device.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                            <td style={{ padding: '0.75rem 1rem' }}>
                                                <div style={{ fontWeight: 500 }}>{device.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{device.manufacturer} {device.model}</div>
                                            </td>
                                            <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                                                <input type="number" className="input-field" style={{ width: '60px', padding: '0.25rem', textAlign: 'center' }} value={device.quantity} onChange={(e) => { const newQty = parseInt(e.target.value) || 0; setDevices(devices.map((d: any) => d.id === device.id ? { ...d, quantity: newQty } : d)); }} />
                                            </td>
                                            <td style={{ padding: '0.75rem 1rem', textAlign: 'right', color: 'var(--text-muted)' }}>{device.currentStandby} mA</td>
                                            <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 500, color: '#ef4444' }}>{(device.currentAlarm * device.quantity).toFixed(0)} mA</td>
                                            <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                                                <button onClick={() => removeDevice(device.id)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr style={{ background: 'var(--bg-color)', fontWeight: 600 }}>
                                        <td style={{ padding: '0.75rem 1rem' }}>SUMA ODBIORNIKÓW</td>
                                        <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>{devices.reduce((acc: any, d: any) => acc + d.quantity, 0)}</td>
                                        <td></td>
                                        <td style={{ padding: '0.75rem 1rem', textAlign: 'right', color: '#ef4444' }}>{devicesTotals.alarmMA.toFixed(0)} mA</td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* KOLUMNA 3: Zarządzanie i Wyniki */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <Card title="Dane Projektu" className="border-l-4 border-primary">
                        <InputGroup label="Nazwa Projektu" type="text" value={projectInfo.projectName} onChange={(v: any) => setProjectInfo({ ...projectInfo, projectName: v })} />
                        <InputGroup label="Projektant" type="text" value={projectInfo.designer} onChange={(v: any) => setProjectInfo({ ...projectInfo, designer: v })} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <InputGroup label="Nr Uprawnień" type="text" value={projectInfo.license} onChange={(v: any) => setProjectInfo({ ...projectInfo, license: v })} />
                            <InputGroup label="Specjalność" type="text" value={projectInfo.specialty} onChange={(v: any) => setProjectInfo({ ...projectInfo, specialty: v })} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <input type="checkbox" id="hidePrint" checked={projectInfo.hideOnPrint} onChange={(e) => setProjectInfo({ ...projectInfo, hideOnPrint: e.target.checked })} />
                            <label htmlFor="hidePrint" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer' }}>Ukryj dane projektanta na wydruku</label>
                        </div>
                    </Card>

                    <Card title="Parametry Obliczeń">
                        <InputGroup label="Czas Czuwania [h]" value={params.standbyTime} onChange={(v: any) => setParams({ ...params, standbyTime: v })} />
                        <InputGroup label="Czas Alarmu [min]" value={params.alarmTime} onChange={(v: any) => setParams({ ...params, alarmTime: v })} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <InputGroup label="Wsp. Starzenia [%]" value={params.agingFactor} onChange={(v: any) => setParams({ ...params, agingFactor: v })} />
                            <InputGroup label="Wsp. k" value={params.kFactor} onChange={(v: any) => setParams({ ...params, kFactor: v })} step="0.01" />
                        </div>
                    </Card>

                    <div style={{ background: '#0b1120', borderRadius: '12px', padding: '1.5rem', color: 'white', border: '1px solid #1e293b' }}>
                        <h3 style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', color: '#94a3b8', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calculator size={16} /> Wynik końcowy</h3>
                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Całkowity prąd alarmowy (I_al)</div>
                            <div style={{ fontSize: '1.75rem', fontWeight: 700, fontFamily: 'monospace', color: '#ef4444' }}>{finalDisplayTotals.totalAlarmA.toFixed(4)} A</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Odbiorniki: {finalDisplayTotals.devicesAlarmA.toFixed(4)} A + Zasilacz: {(activePsu?.selfConsumption || 0).toFixed(4)} A</div>
                        </div>
                        <div style={{ height: '1px', background: '#1e293b', margin: '1rem 0' }}></div>
                        <div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Wymagana pojemność (Q + {params.agingFactor}%)</div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                                <span style={{ fontSize: '2.5rem', fontWeight: 700 }}>{finalDisplayTotals.requiredCapacity.toFixed(2)}</span>
                                <span style={{ fontSize: '1.25rem', color: '#94a3b8' }}>Ah</span>
                            </div>
                            {!activePsu && <div style={{ fontSize: '0.75rem', color: '#eab308', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><AlertCircle size={12} /> Brak zasilacza (bez prądu własnego)</div>}
                        </div>
                    </div>

                    <Card title="Dobór Zasilacza">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                            {projectInfo.selectedPsuId ? (
                                <button onClick={() => setProjectInfo({ ...projectInfo, selectedPsuId: null })} style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', background: 'var(--bg-color)', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text-main)', cursor: 'pointer' }}>Auto - dobór</button>
                            ) : (
                                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, padding: '0.25rem 0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '4px' }}>Tryb Automatyczny</span>
                            )}
                            <button onClick={() => setShowAllPsus(!showAllPsus)} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem', background: showAllPsus ? 'var(--bg-color)' : 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', borderRadius: '4px' }}>
                                <Filter size={12} /> {showAllPsus ? 'Wszystkie' : 'Tylko pasujące'}
                            </button>
                        </div>
                        <div style={{ maxHeight: '250px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {analyzedPSUs.filter((p: any) => showAllPsus || p.isCompatible || p.id === projectInfo.selectedPsuId).map((psu: any) => {
                                const isSelected = activePsu && activePsu.id === psu.id;
                                return (
                                    <div key={psu.id} onClick={() => setProjectInfo({ ...projectInfo, selectedPsuId: psu.id })}
                                        style={{ padding: '0.75rem', borderRadius: '8px', border: `1px solid ${isSelected ? (psu.isCompatible ? '#3b82f6' : '#ef4444') : 'var(--border)'}`, background: isSelected ? (psu.isCompatible ? 'rgba(59, 130, 246, 0.1)' : 'rgba(239, 68, 68, 0.1)') : 'var(--bg-color)', cursor: 'pointer', opacity: (!psu.isCompatible && !isSelected) ? 0.6 : 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{psu.manufacturer} <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>| {psu.model}</span></div>
                                            {!psu.isCompatible && <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 700, color: '#ef4444', border: '1px solid #ef4444', padding: '0 4px', borderRadius: '4px' }}>Za słaby</span>}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', justifyContent: 'space-between' }}>
                                            <span>Max: <strong>{psu.maxCapacity}Ah</strong></span>
                                            <span>I_wł: {psu.selfConsumption}A</span>
                                            <span>Wymagane: {psu.calculatedReqCapacity.toFixed(1)}Ah</span>
                                        </div>
                                    </div>
                                );
                            })}
                            {(analyzedPSUs.filter((p: any) => p.isCompatible).length === 0 && !showAllPsus) && (
                                <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Brak pasujących zasilaczy.<br /><button onClick={() => setShowAllPsus(true)} style={{ color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Pokaż wszystkie</button></div>
                            )}
                        </div>
                    </Card>
                </div>
            </div>

            {/* MODAL: Menedżer Projektów */}
            {showProjectsModal && (
                <Modal title="Zapisane Projekty" onClose={() => setShowProjectsModal(false)}>
                    {projects.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}><FolderOpen size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} /><p>Brak zapisanych projektów.</p></div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {projects.map((p: any) => (
                                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-color)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                                    <div>
                                        <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{p.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(p.created_at || Date.now()).toLocaleString()}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => performLoad(p)} className="button button-outline" style={{ padding: '0.5rem' }}><FolderOpen size={16} /></button>
                                        <button onClick={() => p.id && handleDeleteProject(p.id)} className="button button-outline" style={{ padding: '0.5rem', color: '#ef4444' }}><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Modal>
            )}

            {/* MODAL: Baza Zasilaczy */}
            {showPsuDbModal && (
                <Modal title="Baza Zasilaczy" onClose={() => setShowPsuDbModal(false)} maxWidth="700px">
                    <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
                        <h4 style={{ fontSize: '0.9rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>{editingId ? <Edit2 size={16} /> : <Plus size={16} />} {editingId ? "Edytuj zasilacz" : "Dodaj nowy zasilacz"}</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,2fr) minmax(0,1fr) minmax(0,1fr)', gap: '1rem', alignItems: 'end' }}>
                            <InputGroup label="Producent" type="text" value={newPsu.manufacturer} onChange={(v: any) => setNewPsu({ ...newPsu, manufacturer: v })} />
                            <InputGroup label="Model" type="text" value={newPsu.model} onChange={(v: any) => setNewPsu({ ...newPsu, model: v })} />
                            <InputGroup label="Max A" value={newPsu.maxCurrent} onChange={(v: any) => setNewPsu({ ...newPsu, maxCurrent: v })} />
                            <InputGroup label="Max Ah" value={newPsu.maxCapacity} onChange={(v: any) => setNewPsu({ ...newPsu, maxCapacity: v })} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '1rem', alignItems: 'end' }}>
                            <InputGroup label="Prąd własny [A]" value={newPsu.selfConsumption} onChange={(v: any) => setNewPsu({ ...newPsu, selfConsumption: v })} step="0.001" />
                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
                                {editingId && <button onClick={() => { setEditingId(null); setNewPsu({ manufacturer: "", model: "", maxCurrent: 0, maxCapacity: 0, selfConsumption: 0 }); }} className="button button-outline" style={{ flex: 1, padding: '0.5rem' }}><X size={16} /></button>}
                                <button onClick={handleSavePsu} className="button button-primary" style={{ flex: 2 }}>{editingId ? "Zapisz" : "Dodaj"}</button>
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h4 style={{ fontSize: '0.9rem', margin: 0 }}>Dostępne urządzenia ({powerSupplies.length})</h4>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={14} style={{ position: 'absolute', left: '0.5rem', top: '0.55rem', color: 'var(--text-muted)' }} />
                                <input type="text" placeholder="Szukaj..." value={filterText} onChange={(e) => setFilterText(e.target.value)} className="input-field" style={{ paddingLeft: '2rem', padding: '0.4rem 0.5rem 0.4rem 2rem', fontSize: '0.85rem' }} />
                            </div>
                            <button onClick={handleResetPsuDb} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}><RotateCcw size={12} /> Przywróć</button>
                        </div>
                    </div>
                    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
                        <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', fontSize: '0.85rem', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead style={{ background: 'var(--surface-color)', position: 'sticky', top: 0 }}>
                                    <tr>
                                        <th style={{ padding: '0.75rem' }}>Producent / Model</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'right' }}>Max A</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'right' }}>Max Ah</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'right' }}>Własny</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'center' }}>Akcje</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {powerSupplies.filter((p: any) => p.model.toLowerCase().includes(filterText.toLowerCase()) || p.manufacturer.toLowerCase().includes(filterText.toLowerCase())).map((psu: any) => (
                                        <tr key={psu.id} style={{ borderTop: '1px solid var(--border)', background: editingId === psu.id ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-color)' }}>
                                            <td style={{ padding: '0.75rem' }}><span style={{ fontWeight: 600 }}>{psu.manufacturer}</span> <span style={{ color: 'var(--text-muted)' }}>{psu.model}</span></td>
                                            <td style={{ padding: '0.75rem', textAlign: 'right' }}>{psu.maxCurrent}</td>
                                            <td style={{ padding: '0.75rem', textAlign: 'right' }}>{psu.maxCapacity}</td>
                                            <td style={{ padding: '0.75rem', textAlign: 'right', color: 'var(--text-muted)' }}>{psu.selfConsumption}</td>
                                            <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                                <button onClick={() => { setNewPsu(psu); setEditingId(psu.id); }} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '0 0.25rem' }}><Edit2 size={16} /></button>
                                                <button onClick={() => handleDeletePsu(psu.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0 0.25rem' }}><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </Modal>
            )}

            {showPrintPreview && <PrintTemplate data={{ devices, finalTotals: finalDisplayTotals, params, selectedPsu: activePsu, projectInfo }} onClose={() => setShowPrintPreview(false)} />}

            <style>{`
                    @media (max-width: 1024px) {
                        .hidden-sm { display: none; }
                    }
                    .dark select, .dark input { background-color: #0f172a !important; color: white !important; }
                    .light select, .light input { background-color: #ffffff !important; color: #0f172a !important; }
                `}</style>
        </div>
    );
}
