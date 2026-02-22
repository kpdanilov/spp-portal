import { type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Zap, ActivitySquare, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const { isDarkMode, toggleTheme } = useTheme();

    return (
        <div className={`app-container ${isDarkMode ? 'dark' : 'light'}`}>
            <aside className="sidebar">
                <div className="sidebar-logo" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Zap size={28} color="var(--primary)" />
                        SPP-Portal
                    </div>
                    <button
                        onClick={toggleTheme}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', padding: '0.5rem' }}
                        title={isDarkMode ? 'Przełącz na tryb jasny' : 'Przełącz na tryb ciemny'}
                    >
                        {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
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
                        to="/calc/fire-protection"
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    >
                        <Zap size={20} />
                        Bilans Energetyczny PPOŻ
                    </NavLink>

                    <NavLink
                        to="/calc/voltage"
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    >
                        <ActivitySquare size={20} />
                        Spadki Napięć
                    </NavLink>
                </nav>

                {/* Sidebar footer removed as toggle is now at the top */}
            </aside>

            <main className="main-content">
                {children}
            </main>
        </div>
    );
}
