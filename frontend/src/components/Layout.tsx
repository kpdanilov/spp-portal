import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Zap, ActivitySquare } from 'lucide-react';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    return (
        <div className="app-container">
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <Zap size={28} color="var(--primary)" />
                    SSP-Portal
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <NavLink
                        to="/"
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        end
                    >
                        <LayoutDashboard size={20} />
                        Dashboard
                    </NavLink>

                    <div style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', fontWeight: 600 }}>Narzędzia</span>
                    </div>

                    <NavLink
                        to="/calc/lighting"
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    >
                        <Zap size={20} />
                        Kalkulator Oświetlenia
                    </NavLink>

                    <NavLink
                        to="/calc/voltage"
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    >
                        <ActivitySquare size={20} />
                        Spadki Napięć
                    </NavLink>
                </nav>
            </aside>

            <main className="main-content">
                {children}
            </main>
        </div>
    );
}
