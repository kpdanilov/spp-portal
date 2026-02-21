import { useState } from 'react';
import { saveProject } from '../lib/api';
import { Save, FileCheck, Copy } from 'lucide-react';

const PRESETS = [
    { id: 'm2', label: 'Klasa M2', speed: '> 90', traffic: 'Wysokie' },
    { id: 'm3', label: 'Klasa M3', speed: '70-90', traffic: 'Średnie' },
    { id: 'm4', label: 'Klasa M4', speed: '< 70', traffic: 'Niskie' },
    { id: 'c3', label: 'Klasa C3', desc: 'Skrzyżowania', traffic: 'Średnie / Wysokie' }
];

export default function LightingCalculator() {
    const [name, setName] = useState('');
    const [roadName, setRoadName] = useState('');
    const [selectedPreset, setSelectedPreset] = useState<any>(null);
    const [saved, setSaved] = useState(false);

    // Template string zamiast AI Justification
    const generatedDesc = selectedPreset
        ? `Dla projektu "${roadName || 'Nienazwana Inwestycja'}" dobrano klasę oświetleniową ${selectedPreset.label} na podstawie wprowadzonych weryfikatorów: natężenie ruchu = ${selectedPreset.traffic}${selectedPreset.speed ? `, prędkość przelotowa = ${selectedPreset.speed} km/h` : ''}. Analiza wykonana z użyciem SSP-Portal.`
        : '';

    const handleSave = async () => {
        if (!name || !selectedPreset) {
            alert('Podaj nazwę projektu i wybierz klasę oświetleniową.');
            return;
        }

        try {
            await saveProject({
                name,
                tool_type: 'lighting_calc',
                configuration: {
                    category: selectedPreset.id,
                    selections: {
                        speed: { value: selectedPreset.speed, label: selectedPreset.speed ? 'Prędkość' : 'N/A' },
                        traffic: { value: selectedPreset.traffic, label: 'Natężenie ruchu' }
                    },
                    contextData: { roadName },
                    generatedDesc
                }
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            console.error(err);
            alert('Nie udało się zapisać.');
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1>Kalkulator Oświetlenia (Moduł T)</h1>
                    <p>Kalkulator klas oświetleniowych oparty o stałe algorytmy decyzyjne i template stringi.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="button button-outline" onClick={handlePrint}>
                        <Copy size={18} /> Drukuj Raport (PDF)
                    </button>
                    <button className="button button-primary" onClick={handleSave}>
                        {saved ? <FileCheck size={18} /> : <Save size={18} />}
                        {saved ? 'Zapisano!' : 'Zapisz Projekt'}
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '2rem' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <section className="card">
                        <h3>Dane Inwestycji</h3>
                        <div className="input-group" style={{ marginTop: '1rem' }}>
                            <label className="input-label">Nazwa Projektu / Identyfikator w SSP</label>
                            <input
                                type="text"
                                className="input-field"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="np. Wymiana Słupów, ETAP I"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Lokalizacja obiektu (Ulica/Droga)</label>
                            <input
                                type="text"
                                className="input-field"
                                value={roadName}
                                onChange={(e) => setRoadName(e.target.value)}
                                placeholder="np. ulica Krakowska, Warszawa"
                            />
                        </div>
                    </section>

                    <section className="card">
                        <h3>Wybór Szybkiego Presetu (Zamiast Magic Config)</h3>
                        <p style={{ margin: '0.5rem 0 1rem 0' }}>Wybierz klasyfikację aby automatycznie dobrać parametry:</p>
                        <div className="preset-grid">
                            {PRESETS.map((p) => (
                                <div
                                    key={p.id}
                                    className={`preset-card ${selectedPreset?.id === p.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedPreset(p)}
                                >
                                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                                        {p.label}
                                    </strong>
                                    <span style={{ fontSize: '0.85rem' }}>{p.desc || `V: ${p.speed}km/h`}</span>
                                    <br />
                                    <span style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>Ruch: {p.traffic}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <div style={{ width: '400px' }}>
                    <div className="card" style={{ position: 'sticky', top: '2rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FileCheck size={20} color="var(--primary)" />
                            Generowany Raport (Justification)
                        </h3>
                        <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)', marginTop: '1rem', minHeight: '150px' }}>
                            {selectedPreset ? (
                                <p style={{ color: 'var(--text-main)', fontStyle: 'italic', lineHeight: 1.6 }}>
                                    {generatedDesc}
                                </p>
                            ) : (
                                <p style={{ textAlign: 'center', marginTop: '3rem', opacity: 0.5 }}>
                                    Wybierz preset aby wygenerować algorytmiczne uzasadnienie...
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}
