import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import LightingCalculator from './pages/LightingCalculator';
import './index.css'; // Wymuszenie globalnego użycia naszego pliku

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/calc/lighting" element={<LightingCalculator />} />
          <Route path="/calc/voltage" element={
            <div className="animate-fade-in">
              <h1>Kalkulator Spadków Napięć</h1>
              <p>W fazie implementacji (Faza 2)...</p>
            </div>
          } />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
