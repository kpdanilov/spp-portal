import { Printer, ArrowLeft } from 'lucide-react';

export const PrintTemplate = ({ data, onClose }: any) => {
    if (!data) return null;
    const { devices, finalTotals, params, selectedPsu, projectInfo } = data;
    const handlePrint = () => window.print();
    const currentDate = new Date().toLocaleDateString('pl-PL');
    const formulaString = "Q = k * ((I_doz * t_doz) + (I_al * t_al))";

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(30,41,59,0.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'auto' }} className="print:bg-white print:block print:h-auto print:static">
            {/* Toolbar */}
            <div style={{ width: '100%', background: '#0f172a', color: 'white', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 50 }} className="print:hidden">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={onClose} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'transparent', color: 'white', border: 'none', cursor: 'pointer' }}>
                        <ArrowLeft size={20} /> Powrót
                    </button>
                    <span style={{ color: '#475569' }}>|</span>
                    <span style={{ fontWeight: 600 }}>Podgląd wydruku</span>
                </div>
                <button onClick={handlePrint} className="button button-primary">
                    <Printer size={20} /> Drukuj / Zapisz PDF
                </button>
            </div>

            {/* A4 Sheet */}
            <div style={{ background: 'white', color: 'black', width: '210mm', minHeight: '297mm', padding: '15mm', margin: '2rem 0', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', position: 'relative', display: 'flex', flexDirection: 'column' }} className="print:shadow-none print:m-0 print:w-full print:h-auto print:min-h-0">
                <div style={{ flexGrow: 1 }}>
                    <div style={{ borderBottom: '2px solid #1e293b', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <div>
                            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#0f172a', margin: 0 }}>Bilans Energetyczny</h1>
                            <p style={{ fontSize: '0.875rem', color: '#475569', marginTop: '0.25rem' }}>Zgodnie z normą PKN-CEN/TS 54-14</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>{projectInfo.projectName || "Bez nazwy"}</p>
                            <p style={{ fontSize: '0.875rem', fontWeight: 500, marginTop: '0.25rem' }}>Data: {currentDate}</p>
                        </div>
                    </div>

                    {/* 1. Parametry */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', borderLeft: '4px solid #3b82f6', paddingLeft: '0.5rem', marginBottom: '1rem', color: '#334155' }}>1. Założenia projektowe</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
                            <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', border: '1px solid #f1f5f9' }}>
                                <span style={{ display: 'block', color: '#64748b', fontSize: '0.75rem' }}>Czas czuwania</span>
                                <span style={{ fontWeight: 600 }}>{params.standbyTime} h</span>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', border: '1px solid #f1f5f9' }}>
                                <span style={{ display: 'block', color: '#64748b', fontSize: '0.75rem' }}>Czas alarmu</span>
                                <span style={{ fontWeight: 600 }}>{params.alarmTime} min</span>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', border: '1px solid #f1f5f9' }}>
                                <span style={{ display: 'block', color: '#64748b', fontSize: '0.75rem' }}>Wsp. starzenia</span>
                                <span style={{ fontWeight: 600 }}>{params.agingFactor} %</span>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', border: '1px solid #f1f5f9' }}>
                                <span style={{ display: 'block', color: '#64748b', fontSize: '0.75rem' }}>Współczynnik k</span>
                                <span style={{ fontWeight: 600 }}>{params.kFactor}</span>
                            </div>
                        </div>
                    </div>

                    {/* 2. Odbiorniki */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', borderLeft: '4px solid #3b82f6', paddingLeft: '0.5rem', marginBottom: '1rem', color: '#334155' }}>2. Zestawienie odbiorników</h2>
                        <table style={{ width: '100%', fontSize: '0.75rem', textAlign: 'left', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                                    <th style={{ padding: '0.5rem', border: '1px solid #e2e8f0' }}>Urządzenie / Model</th>
                                    <th style={{ padding: '0.5rem', border: '1px solid #e2e8f0', textAlign: 'center' }}>Ilość</th>
                                    <th style={{ padding: '0.5rem', border: '1px solid #e2e8f0', textAlign: 'right' }}>I doz [mA]</th>
                                    <th style={{ padding: '0.5rem', border: '1px solid #e2e8f0', textAlign: 'right' }}>I al [mA]</th>
                                    <th style={{ padding: '0.5rem', border: '1px solid #e2e8f0', textAlign: 'right' }}>Suma Dozór</th>
                                    <th style={{ padding: '0.5rem', border: '1px solid #e2e8f0', textAlign: 'right' }}>Suma Alarm</th>
                                </tr>
                            </thead>
                            <tbody>
                                {devices.map((dev: any, i: number) => (
                                    <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '0.5rem', borderRight: '1px solid #e2e8f0', fontWeight: 500 }}>
                                            {dev.name}<br />
                                            <span style={{ color: '#64748b', fontWeight: 400 }}>{dev.model}</span>
                                        </td>
                                        <td style={{ padding: '0.5rem', borderRight: '1px solid #e2e8f0', textAlign: 'center' }}>{dev.quantity}</td>
                                        <td style={{ padding: '0.5rem', borderRight: '1px solid #e2e8f0', textAlign: 'right' }}>{dev.currentStandby}</td>
                                        <td style={{ padding: '0.5rem', borderRight: '1px solid #e2e8f0', textAlign: 'right' }}>{dev.currentAlarm}</td>
                                        <td style={{ padding: '0.5rem', borderRight: '1px solid #e2e8f0', textAlign: 'right', fontWeight: 600 }}>{(dev.currentStandby * dev.quantity).toFixed(0)}</td>
                                        <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 600 }}>{(dev.currentAlarm * dev.quantity).toFixed(0)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr style={{ background: '#f1f5f9', fontWeight: 700 }}>
                                    <td style={{ padding: '0.5rem', borderTop: '1px solid #cbd5e1', textAlign: 'right' }} colSpan={4}>SUMA ODBIORNIKÓW:</td>
                                    <td style={{ padding: '0.5rem', borderTop: '1px solid #cbd5e1', textAlign: 'right' }}>{(finalTotals.devicesStandbyA * 1000).toFixed(0)} mA</td>
                                    <td style={{ padding: '0.5rem', borderTop: '1px solid #cbd5e1', textAlign: 'right' }}>{(finalTotals.devicesAlarmA * 1000).toFixed(0)} mA</td>
                                </tr>
                                {selectedPsu && (
                                    <tr style={{ background: 'white', color: '#475569' }}>
                                        <td style={{ padding: '0.5rem', borderTop: '1px solid #e2e8f0', textAlign: 'right', fontSize: '0.625rem', fontStyle: 'italic' }} colSpan={4}>
                                            + PRĄD WŁASNY ZASILACZA ({selectedPsu.manufacturer} {selectedPsu.model}):
                                        </td>
                                        <td style={{ padding: '0.5rem', borderTop: '1px solid #e2e8f0', textAlign: 'right', fontSize: '0.625rem' }}>
                                            {(selectedPsu.selfConsumption * 1000).toFixed(0)} mA
                                        </td>
                                        <td style={{ padding: '0.5rem', borderTop: '1px solid #e2e8f0', textAlign: 'right', fontSize: '0.625rem' }}>
                                            {(selectedPsu.selfConsumption * 1000).toFixed(0)} mA
                                        </td>
                                    </tr>
                                )}
                                <tr style={{ background: '#e2e8f0', fontWeight: 700, borderTop: '2px solid #94a3b8' }}>
                                    <td style={{ padding: '0.5rem', textAlign: 'right' }} colSpan={4}>SUMA CAŁKOWITA (I):</td>
                                    <td style={{ padding: '0.5rem', textAlign: 'right', color: '#1e40af' }}>{(finalTotals.totalStandbyA * 1000).toFixed(0)} mA</td>
                                    <td style={{ padding: '0.5rem', textAlign: 'right', color: '#991b1b' }}>{(finalTotals.totalAlarmA * 1000).toFixed(0)} mA</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* 3. Wyniki */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
                        <div>
                            <h2 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', borderLeft: '4px solid #3b82f6', paddingLeft: '0.5rem', marginBottom: '1rem', color: '#334155' }}>3. Wyniki obliczeń</h2>
                            <div style={{ fontSize: '0.875rem', border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '4px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Pojemność z dozorowania i alarmu:</span>
                                    <span>{((finalTotals.totalStandbyA * params.standbyTime) + (finalTotals.totalAlarmA * (params.alarmTime / 60))).toFixed(3)} Ah</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic', marginTop: '0.25rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f1f5f9' }}>
                                    <span>Wzór: {formulaString}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 500, paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                                    <span>Pojemność po uwzgl. k={params.kFactor}:</span>
                                    <span>{finalTotals.capacityRaw.toFixed(2)} Ah</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.125rem', paddingTop: '0.5rem', borderTop: '1px solid #cbd5e1', marginTop: '0.5rem' }}>
                                    <span>Pojemność wymagana (+{params.agingFactor}%):</span>
                                    <span>{finalTotals.requiredCapacity.toFixed(2)} Ah</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <h2 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', borderLeft: '4px solid #16a34a', paddingLeft: '0.5rem', marginBottom: '1rem', color: '#334155' }}>4. Dobór urządzenia</h2>
                            <div style={{ border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '4px', background: '#f0fdf4' }}>
                                {selectedPsu ? (
                                    <>
                                        <div style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '0.25rem' }}>Wybrany zasilacz:</div>
                                        <div style={{ fontWeight: 700, fontSize: '1.125rem', color: '#1e293b' }}>{selectedPsu.manufacturer}</div>
                                        <div style={{ fontWeight: 500, fontSize: '1rem', marginBottom: '0.5rem' }}>{selectedPsu.model}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                            <div>Max Aku: <b>{selectedPsu.maxCapacity} Ah</b></div>
                                            <div>Wydajność: <b>{selectedPsu.maxCurrent} A</b></div>
                                            <div>Prąd własny: <b>{selectedPsu.selfConsumption} A</b></div>
                                        </div>
                                    </>
                                ) : (
                                    <div style={{ color: '#dc2626', fontWeight: 700, fontSize: '0.875rem' }}>Nie wybrano zasilacza lub żaden nie spełnia wymagań.</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Stopka */}
                    <div style={{ marginTop: '2rem', paddingTop: '1rem' }}>
                        {!projectInfo.hideOnPrint ? (
                            <div style={{ borderTop: '2px solid #1e293b', paddingTop: '1rem' }}>
                                <h3 style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: '1rem' }}>Projektant Systemu</h3>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                    <div>
                                        <p style={{ fontWeight: 700, fontSize: '1.125rem', margin: 0 }}>{projectInfo.designer || "..................................................."}</p>
                                        {(projectInfo.license || projectInfo.specialty) && (
                                            <div style={{ fontSize: '0.875rem', color: '#475569', marginTop: '0.25rem' }}>
                                                {projectInfo.license && <div>Nr upr: {projectInfo.license}</div>}
                                                {projectInfo.specialty && <div>Spec: {projectInfo.specialty}</div>}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ textAlign: 'right', width: '256px' }}>
                                        <div style={{ borderBottom: '1px dotted #94a3b8', height: '32px', marginBottom: '0.25rem' }}></div>
                                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', textAlign: 'center', margin: 0 }}>Podpis</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '0.5rem', textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8' }}>
                                Wygenerowano automatycznie w aplikacji Bilans PPOŻ
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
