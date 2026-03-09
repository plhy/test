import { NavLink } from 'react-router-dom';
import './Navigation.css';

export default function Navigation() {
  return (
    <nav className="nav">
      <div className="nav-brand">Kotel Simulace</div>
      <div className="nav-links">
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/nastaveni">Nastavení</NavLink>
        <NavLink to="/predikce">Predikce</NavLink>
        <NavLink to="/grafy">Grafy</NavLink>
      </div>
    </nav>
  );
}
