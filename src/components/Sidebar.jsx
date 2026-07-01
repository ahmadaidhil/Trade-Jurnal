import { useState } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  PlusCircle,
  BookOpen,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BarChart3,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/trades', label: 'Riwayat Trade', icon: TrendingUp },
  { path: '/add-trade', label: 'Tambah Trade', icon: PlusCircle },
  { path: '/journal', label: 'Jurnal Harian', icon: BookOpen },
  { path: '/profile', label: 'Profil', icon: User },
];

export default function Sidebar({ user, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
        {/* Brand */}
        <div className="sidebar__brand">
          <div className="sidebar__logo">
            <BarChart3 size={28} />
          </div>
          {!collapsed && (
            <div className="sidebar__brand-text">
              <span className="sidebar__brand-name">TradeJournal</span>
              <span className="sidebar__brand-tag">by Aidhil</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar__nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
              end={item.path === '/'}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={20} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="sidebar__footer">
          {!collapsed && user && (
            <div className="sidebar__user">
              <div className="sidebar__avatar">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="sidebar__user-info">
                <span className="sidebar__user-name">{user.name}</span>
                <span className="sidebar__user-type">{user.tradingType}</span>
              </div>
            </div>
          )}
          <button
            className="sidebar__logout btn btn-ghost btn-sm"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>

        {/* Collapse toggle */}
        <button
          className="sidebar__toggle"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="mobile-nav">
        {navItems.slice(0, 4).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''}`
            }
            end={item.path === '/'}
          >
            <item.icon size={20} />
            <span>{item.label.split(' ').pop()}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
