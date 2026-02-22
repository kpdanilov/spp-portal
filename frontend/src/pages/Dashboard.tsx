import { useEffect, useState } from 'react';
import { type Project, fetchProjects } from '../lib/api';
import { Zap, Clock } from 'lucide-react';

export default function Dashboard() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Pobiera wszystkie projekty oświetlenia dla MVP
        fetchProjects('lighting_calc')
            .then(data => {
                setProjects(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    return (
        <div className="animate-fade-in">
            <h1 style={{ marginBottom: '1rem' }}>Witaj w SPP-Portal</h1>
            <p style={{ marginBottom: '2rem' }}>Oto Twoje ostatnie projekty i wyliczenia zapisane w chmurze lokalnej.</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <p>Ładowanie projektów...</p>
                ) : projects.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', gridColumn: '1 / -1' }}>
                        <Zap size={48} color="var(--primary)" style={{ opacity: 0.5, marginBottom: '1rem' }} />
                        <h3>Brak Projektów</h3>
                        <p>Utwórz swój pierwszy projekt w narzędziach dostępnych w menu bocznym.</p>
                    </div>
                ) : (
                    projects.map((p: any) => (
                        <div key={p.id} className="card">
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <h3 style={{ margin: 0 }}>{p.name}</h3>
                                <span style={{ fontSize: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', padding: '0.2rem 0.6rem', borderRadius: '1rem', fontWeight: 600 }}>
                                    Zapisano {new Date(p.updated_at).toLocaleDateString()}
                                </span>
                            </div>
                            <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                <Clock size={16} />
                                Typ: Oświetlenie
                            </p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
