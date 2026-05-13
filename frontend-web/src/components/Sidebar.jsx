import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  FileText,
  BarChart3,
  DollarSign,
  TrendingUp,
  HardDrive,
  Download
} from 'lucide-react';
import { useSelector } from 'react-redux';

export default function Sidebar() {
  const location = useLocation();
  const { sidebarOpen } = useSelector(state => state.ui);

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/clientes', label: 'Clientes', icon: Users },
    { path: '/ventas', label: 'Ventas', icon: ShoppingCart },
    { path: '/notas', label: 'Notas de Remisión', icon: FileText },
    { path: '/pagos', label: 'Pagos', icon: DollarSign },
    { path: '/reportes/ventas-detallado', label: 'Reporte de Ventas', icon: TrendingUp },
    { path: '/reportes', label: 'Reportes', icon: BarChart3 },
    { path: '/exportar-registro', label: 'Exportar Registro', icon: Download },
    { path: '/backups', label: 'Backups', icon: HardDrive }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <aside
      className={`bg-slate-800 border-r border-slate-700 transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      <nav className="p-4 space-y-2">
        {navItems.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive(path)
                ? 'bg-blue-600/20 text-blue-400 border-l-2 border-blue-600'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
            title={label}
          >
            <Icon size={20} />
            {sidebarOpen && <span>{label}</span>}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
