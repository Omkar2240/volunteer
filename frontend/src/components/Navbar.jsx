import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Heart, LogOut, User, LayoutDashboard, Home, Calendar } from 'lucide-react';

const Navbar = ({ currentView, onViewChange }) => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="nav-logo" style={{ cursor: 'pointer' }} onClick={() => onViewChange('home')}>
        <Heart size={28} color="#6366f1" fill="#6366f1" />
        <span>Antigravity Volunteers</span>
      </div>

      <div className="nav-links">
        <span 
          className={`nav-link ${currentView === 'home' ? 'active' : ''}`}
          onClick={() => onViewChange('home')}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Home size={16} /> Home
          </span>
        </span>

        {user && user.role === 'volunteer' && (
          <>
            <span 
              className={`nav-link ${currentView === 'volunteer-dashboard' ? 'active' : ''}`}
              onClick={() => onViewChange('volunteer-dashboard')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <LayoutDashboard size={16} /> Dashboard
              </span>
            </span>
          </>
        )}

        {user && user.role === 'admin' && (
          <span 
            className={`nav-link ${currentView === 'admin-dashboard' ? 'active' : ''}`}
            onClick={() => onViewChange('admin-dashboard')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <LayoutDashboard size={16} /> Admin Panel
            </span>
          </span>
        )}

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginLeft: '12px' }}>
            <div 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                background: 'rgba(255,255,255,0.05)',
                padding: '6px 12px',
                borderRadius: '20px',
                border: '1px solid var(--border-color)',
                fontSize: '0.9rem'
              }}
            >
              <User size={14} color="#06b6d4" />
              <span style={{ fontWeight: 500 }}>{user.name}</span>
              <span className={`tag ${user.role === 'admin' ? 'tag-rose' : 'tag-cyan'}`} style={{ padding: '2px 6px', fontSize: '0.65rem' }}>
                {user.role}
              </span>
            </div>
            <button 
              className="btn btn-outline" 
              onClick={() => {
                logout();
                onViewChange('home');
              }}
              style={{ padding: '8px 14px', fontSize: '0.85rem' }}
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <button 
            className="btn btn-primary" 
            onClick={() => onViewChange('auth')}
            style={{ padding: '10px 20px', fontSize: '0.9rem' }}
          >
            Join as Volunteer
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
