import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Nastaveni from './pages/Nastaveni';
import Predikce from './pages/Predikce';
import Grafy from './pages/Grafy';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <Navigation />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/nastaveni" element={<Nastaveni />} />
          <Route path="/predikce" element={<Predikce />} />
          <Route path="/grafy" element={<Grafy />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
