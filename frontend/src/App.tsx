import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import LightingCalculator from './pages/LightingCalculator';
import FireProtectionCalculator from './pages/FireProtectionCalculator';
import { ThemeProvider } from './contexts/ThemeContext';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/calc/lighting" element={<LightingCalculator />} />
            <Route path="/calc/fire-protection" element={<FireProtectionCalculator />} />
            <Route path="/calc/voltage" element={
              <div className="animate-fade-in">
                <h1>Kalkulator Spadków Napięć</h1>
                <p>W fazie implementacji (Faza 2)...</p>
              </div>
            } />
          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

export default App;
