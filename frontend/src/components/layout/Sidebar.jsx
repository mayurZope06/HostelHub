import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BedDouble,
  UserCheck,
  Receipt,
  AlertCircle,
  Bell,
  LogOut,
  Building2,
  UserCheck2,
  X,
  PhoneCall,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandMark from '../common/BrandMark';

const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const { user, role, logout } = useAuth();
  const isAdmin = role === 'admin';

  const adminNavItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Residents Directory', path: '/students', icon: Users },
    { name: 'Hostel Rooms', path: '/rooms', icon: BedDouble },
    { name: 'Room Allotments', path: '/allocations', icon: UserCheck },
    { name: 'Fee & Invoicing', path: '/fees', icon: Receipt },
    { name: 'Maintenance Grievances', path: '/complaints', icon: AlertCircle },
    { name: 'Notice Board', path: '/notices', icon: Bell },
  ];

  const studentNavItems = [
    { name: 'My Profile & Room', path: '/portal', icon: UserCheck2 },
    { name: 'My Fee Invoices', path: '/fees', icon: Receipt },
    { name: 'Maintenance Tickets', path: '/complaints', icon: AlertCircle },
    { name: 'Notice Board', path: '/notices', icon: Bell },
  ];

  const navItems = isAdmin ? adminNavItems : studentNavItems;
  const extendedItems = [...navItems, { name: 'Public Website', path: '/home', icon: Globe }];

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.4)',
            backdropFilter: 'blur(6px)',
            zIndex: 35,
          }}
        />
      )}

      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <BrandMark size={38} />
            <div>
              <div className="brand-text-title">HostelHub</div>
              <div className="brand-text-subtitle">Residence OXP</div>
            </div>
          </div>
          {isMobileOpen && (
            <button
              onClick={onCloseMobile}
              className="btn-icon btn-sm"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">
            {isAdmin ? 'Administration Hub' : 'Resident Portal'}
          </div>

          {extendedItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onCloseMobile}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

          {/* Quick Hostel Helpline Widget */}
          <div
            style={{
              marginTop: 'auto',
              padding: '0.9rem',
              borderRadius: '10px',
              background: '#f9fafb',
              border: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#E42127', fontWeight: 700, fontSize: '0.76rem', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              <PhoneCall size={13} />
              24/7 Duty Desk
            </div>
            <div style={{ fontSize: '0.74rem', color: '#6b7280' }}>
              Emergency Warden Hotline
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.83rem', color: '#111827', marginTop: '0.18rem' }}>
              +91 (0) 11 2345 6789
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-mini-card">
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="user-avatar" />
            ) : (
              <div className="user-avatar-placeholder">
                {user?.name?.charAt(0) || 'U'}
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  color: '#111827',
                }}
              >
                {user?.name || 'User'}
              </div>
              <div
                style={{
                  fontSize: '0.71rem',
                  color: '#6b7280',
                  fontWeight: 600,
                  textTransform: 'capitalize',
                }}
              >
                {user?.role || 'Guest'} Account
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="btn-icon btn-sm"
              style={{
                width: '30px',
                height: '30px',
                color: '#E42127',
              }}
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
