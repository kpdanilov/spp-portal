import { useState, useEffect, useMemo } from 'react';
import {
  Printer, Settings, FileText,
  Save, FolderOpen, Trash2, X,
  Clock
} from 'lucide-react';
import { fetchProjects, saveProject, deleteProject, type Project } from '../lib/api';

// --- BAZA DANYCH NORM ---
const DATA: any = {
  categories: {
    M: {
      label: 'Klasa M (Ruch zmotoryzowany)',
      base: 6,
      description: 'Dla dróg, na których decydującym kryterium jest luminancja jezdni.',
      params: [
        {
          id: 'speed',
          label: 'Zaprojektowana prędkość lub ograniczenie',
          options: [
            { label: 'Bardzo wysoka (v > 100 km/h)', value: 2 },
            { label: 'Wysoka (70 < v ≤ 100 km/h)', value: 1 },
            { label: 'Średnia (40 < v ≤ 70 km/h)', value: -1 },
            { label: 'Niska (v ≤ 40 km/h)', value: -2 },
          ]
        },
        {
          id: 'volume',
          label: 'Natężenie użytkowania',
          options: [
            { label: 'Wysokie (>65% max przepustowości)', value: 1 },
            { label: 'Umiarkowane (35-65% max przepustowości)', value: 0 },
            { label: 'Niskie (<35% max przepustowości)', value: -1 },
          ]
        },
        {
          id: 'traffic_mix',
          label: 'Rodzaj ruchu',
          options: [
            { label: 'Mieszany z dużym udziałem niemotoryzowanych', value: 2 },
            { label: 'Mieszany', value: 1 },
            { label: 'Tylko zmotoryzowani', value: 0 },
          ]
        },
        { id: 'separation', label: 'Oddzielenie jezdni', options: [{ label: 'Nie', value: 1 }, { label: 'Tak', value: 0 }] },
        { id: 'junctions', label: 'Gęstość skrzyżowań', options: [{ label: 'Wysoka (>3 na km)', value: 1 }, { label: 'Umiarkowana (≤3 na km)', value: 0 }] },
        { id: 'parked', label: 'Zaparkowane samochody', options: [{ label: 'Występują', value: 1 }, { label: 'Nie występują', value: 0 }] },
        { id: 'ambient', label: 'Jasność otoczenia', options: [{ label: 'Wysoka (sklepy, reklamy)', value: 1 }, { label: 'Umiarkowana', value: 0 }, { label: 'Niska', value: -1 }] },
        { id: 'navigation', label: 'Trudność nawigacji', options: [{ label: 'Trudna', value: 2 }, { label: 'Skomplikowana', value: 1 }, { label: 'Łatwa', value: 0 }] },
      ],
      requirements: {
        'M1': { lav: '2.00', u0: '0.40', ui: '0.70', ti: '10', sr: '0.35' },
        'M2': { lav: '1.50', u0: '0.40', ui: '0.70', ti: '10', sr: '0.35' },
        'M3': { lav: '1.00', u0: '0.40', ui: '0.60', ti: '15', sr: '0.30' },
        'M4': { lav: '0.75', u0: '0.40', ui: '0.60', ti: '15', sr: '0.30' },
        'M5': { lav: '0.50', u0: '0.35', ui: '0.60', ti: '15', sr: '0.30' },
        'M6': { lav: '0.30', u0: '0.35', ui: '0.60', ti: '20', sr: '0.30' },
      }
    },
    C: {
      label: 'Klasa C (Miejsca konfliktowe)',
      base: 6,
      description: 'Miejsca, gdzie krzyżują się strumienie ruchu.',
      params: [
        {
          id: 'speed',
          label: 'Prędkość lub ograniczenie',
          options: [
            { label: 'Bardzo wysoka (v > 100 km/h)', value: 3 },
            { label: 'Wysoka (70 < v ≤ 100 km/h)', value: 2 },
            { label: 'Średnia (40 < v ≤ 70 km/h)', value: 0 },
            { label: 'Niska (v ≤ 40 km/h)', value: -1 },
          ]
        },
        { id: 'volume', label: 'Natężenie użytkowania', options: [{ label: 'Wysokie', value: 1 }, { label: 'Umiarkowane', value: 0 }, { label: 'Niskie', value: -1 }] },
        { id: 'traffic_mix', label: 'Rodzaj ruchu', options: [{ label: 'Mieszany (niemotoryzowani)', value: 2 }, { label: 'Mieszany', value: 1 }, { label: 'Tylko zmotoryzowani', value: 0 }] },
        { id: 'parked', label: 'Zaparkowane samochody', options: [{ label: 'Występują', value: 1 }, { label: 'Nie występują', value: 0 }] },
        { id: 'ambient', label: 'Jasność otoczenia', options: [{ label: 'Wysoka', value: 1 }, { label: 'Umiarkowana', value: 0 }, { label: 'Niska', value: -1 }] },
        { id: 'navigation', label: 'Trudność nawigacji', options: [{ label: 'Trudna', value: 2 }, { label: 'Skomplikowana', value: 1 }, { label: 'Łatwa', value: 0 }] },
      ],
      requirements: {
        'C0': { e_avg: '50', u0: '0.40', fti: '15' },
        'C1': { e_avg: '30', u0: '0.40', fti: '15' },
        'C2': { e_avg: '20', u0: '0.40', fti: '15' },
        'C3': { e_avg: '15', u0: '0.40', fti: '20' },
        'C4': { e_avg: '10', u0: '0.40', fti: '20' },
        'C5': { e_avg: '7.5', u0: '0.40', fti: '20' },
      }
    },
    P: {
      label: 'Klasa P (Piesi i rowerzyści)',
      base: 6,
      description: 'Dla ciągów pieszych i stref wolnego ruchu.',
      params: [
        { id: 'travel_speed', label: 'Prędkość podróżowania', options: [{ label: 'Niska (v ≤ 40 km/h)', value: 1 }, { label: 'Bardzo niska (chodu)', value: 0 }] },
        { id: 'usage', label: 'Natężenie użytkowania', options: [{ label: 'Duża zajętość', value: 1 }, { label: 'Normalna', value: 0 }, { label: 'Niska zajętość', value: -1 }] },
        { id: 'traffic_type', label: 'Rodzaj ruchu', options: [{ label: 'Mieszany', value: 2 }, { label: 'Tylko piesi', value: 0 }] },
        { id: 'parked', label: 'Zaparkowane samochody', options: [{ label: 'Występują', value: 1 }, { label: 'Nie występują', value: 0 }] },
        { id: 'ambient', label: 'Jasność otoczenia', options: [{ label: 'Wysoka', value: 1 }, { label: 'Umiarkowana', value: 0 }] },
        { id: 'face_rec', label: 'Rozpoznawanie twarzy', options: [{ label: 'Nie potrzebna', value: 0 }, { label: 'Potrzebne', value: 'req' }] }
      ],
      requirements: {
        'P1': { eh_avg: '15.0', eh_min: '3.0', ev_min: '5.0', esc_min: '5.0' },
        'P2': { eh_avg: '10.0', eh_min: '2.0', ev_min: '3.0', esc_min: '2.0' },
        'P3': { eh_avg: '7.5', eh_min: '1.5', ev_min: '2.5', esc_min: '1.5' },
        'P4': { eh_avg: '5.0', eh_min: '1.0', ev_min: '1.5', esc_min: '1.0' },
        'P5': { eh_avg: '3.0', eh_min: '0.6', ev_min: '1.0', esc_min: '0.6' },
        'P6': { eh_avg: '2.0', eh_min: '0.4', ev_min: '0.5', esc_min: '0.2' },
      }
    }
  }
};

const calculateClassInternal = (category: string, selections: any, categoryData: any) => {
  let sumVWS = 0;
  let facialRecRequired = false;

  categoryData.params.forEach((p: any) => {
    const selected = selections[p.id] || p.options[0];
    if (selected.value === 'req') {
      facialRecRequired = true;
    } else {
      sumVWS += (typeof selected.value === 'number' ? selected.value : 0);
    }
  });

  const base = categoryData.base;
  const resultIndex = base - sumVWS;

  const clamp = (val: number) => {
    if (category === 'M') return Math.min(Math.max(val, 1), 6);
    if (category === 'C') return Math.min(Math.max(val, 0), 5);
    if (category === 'P') return Math.min(Math.max(val, 1), 6);
    return val;
  }

  const mainIndex = clamp(resultIndex);
  const nightIndex = clamp(resultIndex + 1);

  return {
    sumVWS,
    className: `${category}${mainIndex}`,
    nightClassName: `${category}${nightIndex}`,
    facialRecRequired
  };
};

/* ── inline style helpers ── */
const s = {
  inputField: {
    fontSize: 13, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 4,
    fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' as const,
    background: 'var(--bg-color)', color: 'var(--text-main)',
  },
  selectField: {
    fontSize: 12, padding: '7px 8px', border: '1px solid var(--border)', borderRadius: 4,
    fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' as const,
    background: 'var(--bg-color)', color: 'var(--text-main)',
  },
  sectionLabel: {
    fontSize: 10, fontWeight: 700, textTransform: 'uppercase' as const,
    color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: 4,
  },
  whiteCard: {
    background: 'var(--surface-color)', border: '1px solid var(--border)', borderRadius: 8, padding: 20,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  },
};

export default function LightingCalculator() {
  const [category, setCategory] = useState('M');
  const [enableDimming, setEnableDimming] = useState(false);
  const [contextData, setContextData] = useState<any>({
    roadName: 'Ulica Główna',
    speed: '50 km/h',
    trafficSign: 'B-33 (50), Samochody',
    userMain: 'Ruch motorowy',
    userOther: 'Piesi, rowerzyści',
    userExcluded: 'Brak',
  });

  const [selections, setSelections] = useState<any>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

  useEffect(() => {
    loadProjectsList();
  }, []);

  const loadProjectsList = async () => {
    try {
      const projs = await fetchProjects('lighting_calc');
      setProjects(projs);
    } catch (err) {
      console.error(err);
    }
  };

  const currentCategoryData = DATA.categories[category];
  const calculated = useMemo(() => calculateClassInternal(category, selections, currentCategoryData), [category, selections, currentCategoryData]);

  const getJustification = () => {
    const paramsList = currentCategoryData.params.map((p: any) => {
      const sel = selections[p.id] || p.options[0];
      return `${p.label.toLowerCase()}: ${sel.label}`;
    }).join(', ');

    return `Na podstawie analizy parametrów drogi "${contextData.roadName}" (m.in. ${paramsList}), zgodnie z wytycznymi normy PN-EN 13201-1:2016, wyznaczono klasę oświetleniową ${calculated.className}. Dobór uwzględnia kryteria bezpieczeństwa ruchu oraz charakterystykę otoczenia drogi.`;
  };

  const handleSave = async () => {
    let name = projectName;
    if (!name) {
      const input = prompt('Podaj nazwę projektu:');
      if (!input) return;
      name = input;
      setProjectName(name);
    }

    try {
      await saveProject({
        id: currentProjectId || undefined,
        name,
        tool_type: 'lighting_calc',
        configuration: {
          category,
          contextData,
          selections,
          calculated,
          enableDimming,
          justification: getJustification()
        }
      });
      alert('Projekt zapisany!');
      loadProjectsList();
    } catch (err) {
      console.error(err);
      alert('Błąd zapisu.');
    }
  };

  const handleLoad = (proj: Project) => {
    const config = proj.configuration;
    setCategory(config.category || 'M');
    setContextData(config.contextData || {});
    setSelections(config.selections || {});
    setEnableDimming(config.enableDimming || false);
    setProjectName(proj.name);
    setCurrentProjectId(proj.id || null);
    setIsLoadModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Usunąć projekt?')) return;
    try {
      await deleteProject(id);
      loadProjectsList();
      if (currentProjectId === id) setCurrentProjectId(null);
    } catch (err) {
      console.error(err);
    }
  };

  /* ════════════════════════════════════════════
     REPORT (right column – white A4-like card)
     ════════════════════════════════════════════ */
  const renderReport = () => {
    const reqs = currentCategoryData.requirements[calculated.className] || {};
    const classBgColor = category === 'P' ? '#059669' : category === 'C' ? '#f97316' : '#0070c0';

    return (
      <div id="printable-report" style={{
        background: '#fff', padding: 48, width: '100%', maxWidth: '210mm',
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)', color: '#000',
        fontSize: 11, lineHeight: 1.45, fontFamily: "'Inter', sans-serif",
        border: '1px solid #e5e7eb',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, borderBottom: '2px solid #1e293b', paddingBottom: 4 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '-0.02em', color: '#0a2540', margin: 0 }}>
            RAPORT DOBORU KLASY OŚWIETLENIA
          </h2>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: 9, fontWeight: 700, color: '#9ca3af', display: 'block', textTransform: 'uppercase' }}>NORMA ODNIESIENIA</span>
            <span style={{ fontWeight: 700, fontSize: 12 }}>PN-EN 13201-1:2016</span>
          </div>
        </div>

        {/* SYTUACJA DROGOWA */}
        <h3 style={{ textTransform: 'uppercase', fontWeight: 700, color: '#374151', fontSize: 12, marginBottom: 12, borderBottom: '1px solid #d1d5db', paddingBottom: 4 }}>SYTUACJA DROGOWA</h3>
        <table style={{ width: '100%', marginBottom: 24, borderCollapse: 'collapse' }}>
          <tbody>
            {[
              { label: 'Typ drogi', value: contextData.roadName, bold: true, big: true },
              { label: 'Typowe prędkości głównych użytkowników', value: contextData.speed },
              { label: 'Znak drogowy dotyczący prędkości oraz użytkownik', value: contextData.trafficSign },
              { label: 'Główny użytkownik', value: contextData.userMain },
              { label: 'Inni dopuszczeni użytkownicy', value: contextData.userOther },
              { label: 'Wykluczeni użytkownicy', value: contextData.userExcluded },
              { label: 'Sytuacja oświetleniowa', value: category, bold: true },
            ].map((row, i) => (
              <tr key={i} style={{ borderBottom: i === 0 ? '1px solid #000' : '1px solid #d1d5db' }}>
                <td style={{ padding: '8px 4px', fontWeight: row.bold ? 700 : 400, width: '40%', fontSize: row.big ? 12 : 11 }}>{row.label}</td>
                <td style={{ padding: '8px 4px', fontWeight: row.bold ? 700 : 400, fontSize: row.big ? 16 : 11 }}>{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* WYBÓR KLASY */}
        <h3 style={{ textTransform: 'uppercase', fontWeight: 700, color: '#374151', fontSize: 12, marginBottom: 12, borderBottom: '1px solid #d1d5db', paddingBottom: 4 }}>WYBÓR KLASY OŚWIETLENIOWEJ {category}</h3>
        <table style={{ width: '100%', marginBottom: 24, fontSize: 11, borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #000' }}>
              <th style={{ textAlign: 'left', padding: '8px 4px', width: '45%' }}>Parametr</th>
              <th style={{ textAlign: 'left', padding: '8px 4px' }}>Opcja</th>
              <th style={{ textAlign: 'right', padding: '8px 4px', width: 80 }}>Wartość VW</th>
            </tr>
          </thead>
          <tbody>
            {currentCategoryData.params.map((p: any) => {
              const sel = selections[p.id] || p.options[0];
              return (
                <tr key={p.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '8px 4px' }}>{p.label}</td>
                  <td style={{ padding: '8px 4px', fontStyle: 'italic', color: '#374151' }}>{sel.label}</td>
                  <td style={{ padding: '8px 4px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700 }}>
                    {sel.value === 'req' ? 'Wym.' : (sel.value >= 0 ? '+' : '') + sel.value}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* SUMA VWS BOX */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 32 }}>
          <div style={{ width: 256, border: '2px solid #000' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 12px', background: '#f9fafb', borderBottom: '1px solid #000' }}>
              <span style={{ fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Suma VWS</span>
              <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: 2 }}>{calculated.sumVWS}</span>
            </div>
            <div style={{ display: 'flex', height: 80 }}>
              <div style={{ flex: '0 0 40%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderRight: '1px solid #000', background: '#fafafa' }}>
                <span style={{ fontSize: 10, color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700 }}>Formuła</span>
                <span style={{ fontWeight: 700, fontSize: 12 }}>{currentCategoryData.base} - VWS</span>
              </div>
              <div style={{ flex: '0 0 60%', display: 'flex', justifyContent: 'center', alignItems: 'center', background: classBgColor, color: '#fff' }}>
                <span style={{ fontSize: 36, fontWeight: 900, letterSpacing: 4 }}>{calculated.className}</span>
              </div>
            </div>
            <div style={{ background: '#f9fafb', fontSize: 10, textAlign: 'center', padding: 6, fontStyle: 'italic', borderTop: '1px solid #000', lineHeight: 1.3 }}>
              {currentCategoryData.description}
            </div>
          </div>
        </div>

        {/* WYMAGANIA + PORY DNIA */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 32, marginBottom: 32 }}>
          <div>
            <h3 style={{ textTransform: 'uppercase', fontWeight: 700, color: '#374151', fontSize: 11, marginBottom: 12 }}>WYMAGANIA DLA KLASY {calculated.className}</h3>
            {category === 'M' ? (
              <table style={{ width: '100%', border: '2px solid #000', textAlign: 'center', fontSize: 10, borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f3f4f6', borderBottom: '2px solid #000', fontWeight: 700 }}>
                    <th colSpan={3} style={{ borderRight: '2px solid #000', padding: 8 }}>Parametry (suche)</th>
                    <th style={{ borderRight: '2px solid #000', padding: 8 }}>Olśnienie</th>
                    <th style={{ padding: 8 }}>Otoczenie</th>
                  </tr>
                  <tr style={{ background: '#f3f4f6', borderBottom: '1px solid #000', fontSize: 9, textTransform: 'uppercase', fontWeight: 700, color: '#6b7280' }}>
                    <td style={{ borderRight: '1px solid #d1d5db', padding: 4 }}>L<sub>avg</sub></td>
                    <td style={{ borderRight: '1px solid #d1d5db', padding: 4 }}>U<sub>0</sub></td>
                    <td style={{ borderRight: '2px solid #000', padding: 4 }}>U<sub>l</sub></td>
                    <td style={{ borderRight: '2px solid #000', padding: 4 }}>f<sub>TI</sub></td>
                    <td style={{ padding: 4 }}>R<sub>EI</sub></td>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ fontWeight: 700, fontSize: 18, fontFamily: 'monospace' }}>
                    <td style={{ padding: 8, borderRight: '1px solid #d1d5db' }}>{reqs.lav}</td>
                    <td style={{ borderRight: '1px solid #d1d5db', padding: 8 }}>{reqs.u0}</td>
                    <td style={{ borderRight: '2px solid #000', padding: 8 }}>{reqs.ui}</td>
                    <td style={{ borderRight: '2px solid #000', padding: 8 }}>{reqs.ti}</td>
                    <td style={{ padding: 8 }}>{reqs.sr}</td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <div style={{ padding: 16, border: '2px dashed #d1d5db', textAlign: 'center', textTransform: 'uppercase', fontWeight: 700, color: '#9ca3af' }}>
                Specyfikacja {category} poniżej...
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ color: '#d1d5db' }}><Clock size={56} strokeWidth={1} /></div>
            <div style={{ flexGrow: 1, borderLeft: '2px solid #000', paddingLeft: 12, paddingTop: 4, paddingBottom: 4 }}>
              <h4 style={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', lineHeight: 1.2, marginBottom: 12, color: '#374151' }}>
                Dobór klasy oświetleniowej<br />zgodnie z sytuacją drogową<br />zależną od pory dnia
              </h4>
              <div>
                {['06:00 - 21:00', '21:00 - 23:00', '23:00 - 05:00', '05:00 - 06:00'].map(t => (
                  <div key={t} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, borderBottom: '1px solid #f3f4f6', paddingBottom: 2, marginBottom: 4 }}>
                    <span style={{ color: '#6b7280', fontFamily: 'monospace' }}>{t}</span>
                    <span style={{ fontWeight: 700, fontSize: 16, marginLeft: 8 }}>
                      {t.includes('23:00 - 05:00') && enableDimming ? calculated.nightClassName : calculated.className}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ZALECENIA */}
        <div style={{ borderTop: '4px solid #000', paddingTop: 20 }}>
          <div style={{ position: 'relative' }}>
            <h3 style={{ position: 'absolute', top: -14, left: 0, background: '#fff', padding: '0 4px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>ZALECENIA PROJEKTOWE</h3>
            <div style={{ border: '1px solid #e5e7eb', padding: 16, fontSize: 11, marginTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', paddingBottom: 8, marginBottom: 8 }}>
                <div>
                  <span style={{ fontWeight: 700, display: 'block', color: '#6b7280', fontSize: 10, textTransform: 'uppercase' }}>Barwa światła:</span>
                  <span style={{ fontWeight: 600 }}>3000K (lub wg specyfikacji lokalnej)</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontWeight: 700, display: 'block', color: '#6b7280', fontSize: 10, textTransform: 'uppercase' }}>Wskaźnik oddawania barw (Ra):</span>
                  <span style={{ fontWeight: 600 }}>≥ 70 (dla M), ≥ 80 (często dla P)</span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ fontWeight: 700, display: 'block', color: '#6b7280', fontSize: 10, textTransform: 'uppercase' }}>Oprawa:</span>
                  <span style={{ fontWeight: 600 }}>Rozsył uliczny</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontWeight: 700, display: 'block', color: '#6b7280', fontSize: 10, textTransform: 'uppercase' }}>Redukcja mocy:</span>
                  <span style={{ fontWeight: 600 }}>{enableDimming ? 'Zastosowano ' + calculated.nightClassName : 'Brak wymagań'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /* ════════════════════════════════
     MAIN RENDER
     ════════════════════════════════ */
  return (
    <div>
      <style>{`
        @media print {
          .print-hidden { display: none !important; }
          .main-content { padding: 0 !important; margin: 0 !important; background: white !important; }
          .app-container { display: block !important; }
          .sidebar { display: none !important; }
        }
        .dark select, .dark input { background-color: var(--bg-color) !important; color: white !important; }
        .light select, .light input { background-color: #ffffff !important; color: #1e293b !important; }
      `}</style>

      {/* HEADER */}
      <header className="print-hidden" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 20px', background: '#0B1528', color: '#fff',
        borderBottom: '1px solid #1a2a44',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Printer size={20} color="#60a5fa" />
          <h1 style={{ fontWeight: 700, fontSize: 18, margin: 0, color: '#fff' }}>Kalkulator Oświetlenia Drogowego</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => setIsLoadModalOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', fontSize: 14, background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', borderRadius: 4, cursor: 'pointer' }}>
            <FolderOpen size={16} /> Projekty
          </button>
          <div style={{ display: 'flex', background: '#1e293b', padding: 4, borderRadius: 4, gap: 4 }}>
            {['M', 'C', 'P'].map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={{
                  padding: '4px 16px', fontSize: 14, fontWeight: 700, borderRadius: 4, border: 'none', cursor: 'pointer',
                  background: category === cat ? '#3b82f6' : 'transparent',
                  color: category === cat ? '#fff' : '#94a3b8',
                }}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* BODY */}
      <div style={{
        display: 'flex', gap: 24, padding: 24, maxWidth: 1600, margin: '0 auto', minHeight: '100vh',
        background: 'var(--bg-color)', color: 'var(--text-main)',
        transition: 'all 0.3s ease'
      }}>
        {/* LEFT COLUMN */}
        <div className="print-hidden" style={{ width: 450, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Instruction */}
          <div style={{ background: 'var(--surface-color)', borderLeft: '3px solid #3b82f6', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', padding: '12px 16px', fontSize: 12, color: 'var(--text-main)', borderRadius: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontWeight: 700, display: 'block', color: 'var(--primary)', marginBottom: 4 }}>Instrukcja:</span>
              Wybierz parametry ręcznie poniżej.
            </div>
            <button onClick={handleSave} title="Zapisz projekt" style={{ background: 'var(--bg-color)', border: '1px solid var(--border)', borderRadius: 4, padding: 6, cursor: 'pointer', color: '#3b82f6', display: 'flex' }}>
              <Save size={16} />
            </button>
          </div>

          {/* DANE KONTEKSTOWE */}
          <section style={s.whiteCard}>
            <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
              <FileText size={14} /> DANE KONTEKSTOWE
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { label: 'Nazwa / Typ drogi', key: 'roadName', span: 2 },
                { label: 'Typowe prędkości', key: 'speed' },
                { label: 'Znak drogowy dot. prędkości oraz użytkownik', key: 'trafficSign' },
                { label: 'Główny użytkownik', key: 'userMain' },
                { label: 'Inni dopuszczeni użytkownicy', key: 'userOther' },
                { label: 'Wykluczeni użytkownicy', key: 'userExcluded' },
              ].map(field => (
                <div key={field.key} style={{ display: 'flex', flexDirection: 'column', gap: 4, gridColumn: field.span ? `span ${field.span}` : undefined }}>
                  <label style={s.sectionLabel}>{field.label}</label>
                  <input
                    style={s.inputField}
                    value={contextData[field.key]}
                    onChange={e => setContextData({ ...contextData, [field.key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* PARAMETRY DOBORU */}
          <section style={s.whiteCard}>
            <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
              <Settings size={14} /> PARAMETRY DOBORU (KLASA {category})
            </h3>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 20 }}>
              <input
                type="checkbox"
                checked={enableDimming}
                onChange={e => setEnableDimming(e.target.checked)}
                style={{ marginTop: 3, width: 16, height: 16, accentColor: '#3b82f6' }}
              />
              <div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#3b82f6' }}>Zastosuj redukcję nocną (harmonogram)</span>
                <p style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>Automatycznie obniża klasę o 1 poziom w godzinach 23:00 - 05:00.</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {currentCategoryData.params.map((p: any) => (
                <div key={p.id} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-main)', width: '50%', lineHeight: 1.3 }}>{p.label}</label>
                  <select
                    style={{ ...s.selectField, width: '50%' }}
                    value={JSON.stringify(selections[p.id] || p.options[0])}
                    onChange={e => setSelections({ ...selections, [p.id]: JSON.parse(e.target.value) })}
                  >
                    {p.options.map((o: any, i: number) => (
                      <option key={i} value={JSON.stringify(o)}>{o.label} ({typeof o.value === 'number' ? (o.value >= 0 ? '+' : '') + o.value : 'P'})</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>

          {/* Print button */}
          <button
            onClick={() => window.print()}
            style={{
              width: '100%', padding: '14px 0', fontWeight: 700, fontSize: 14,
              background: '#1e293b', color: '#fff', border: 'none', borderRadius: 6,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}>
            <Printer size={18} /> Podgląd Wydruku
          </button>
        </div>

        {/* RIGHT COLUMN: REPORT */}
        <div style={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', overflow: 'auto' }}>
          {renderReport()}
        </div>
      </div>

      {/* LOAD MODAL */}
      {isLoadModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32,
        }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', boxShadow: '0 24px 48px rgba(0,0,0,0.4)', maxWidth: 500, width: '100%', borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottom: '1px solid #334155', background: '#0f172a' }}>
              <h2 style={{ fontWeight: 700, fontSize: 18, display: 'flex', alignItems: 'center', gap: 8, color: '#f1f5f9', margin: 0 }}>
                <FolderOpen size={20} color="#60a5fa" /> Zapisane Projekty
              </h2>
              <button onClick={() => setIsLoadModalOpen(false)} style={{ background: '#334155', border: 'none', borderRadius: '50%', padding: 6, cursor: 'pointer', color: '#e2e8f0', display: 'flex' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ maxHeight: 400, overflowY: 'auto', padding: 16 }}>
              {projects.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, opacity: 0.3, textAlign: 'center', color: '#e2e8f0' }}>
                  <FileText size={48} style={{ marginBottom: 8 }} />
                  <p style={{ fontStyle: 'italic' }}>Brak zapisanych projektów.</p>
                </div>
              ) : projects.map(p => (
                <div key={p.id} style={{ padding: 16, border: '1px solid #334155', borderRadius: 12, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', cursor: 'pointer' }}>
                  <div style={{ flexGrow: 1 }} onClick={() => handleLoad(p)}>
                    <div style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>{p.name}</div>
                    <div style={{ fontSize: 10, opacity: 0.5, display: 'flex', alignItems: 'center', gap: 12, color: '#e2e8f0' }}>
                      <Clock size={10} /> {new Date(p.created_at!).toLocaleString()}
                      <span style={{ padding: '2px 8px', background: '#334155', borderRadius: 4, color: '#93c5fd', fontWeight: 700, border: '1px solid #475569' }}>
                        {p.configuration.calculated?.className || p.configuration.className}
                      </span>
                    </div>
                  </div>
                  <button onClick={() => p.id && handleDelete(p.id)} title="Usuń projekt"
                    style={{ color: '#64748b', background: 'none', border: 'none', padding: 8, cursor: 'pointer', borderRadius: 8 }}>
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
            <div style={{ padding: 20, borderTop: '1px solid #334155', background: '#0f172a', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setIsLoadModalOpen(false)} style={{ padding: '8px 32px', background: 'transparent', color: '#e2e8f0', border: '1px solid #475569', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit' }}>
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
