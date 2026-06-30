import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import VolunteerDashboard from './components/VolunteerDashboard';
import AdminDashboard from './components/AdminDashboard';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [view, setView] = useState('home');

  // Sync view based on auth state changes
  useEffect(() => {
    if (!loading) {
      if (user) {
        setView(user.role === 'admin' ? 'admin-dashboard' : 'volunteer-dashboard');
      } else {
        // If logged out, only redirect if they were on a dashboard
        if (view === 'volunteer-dashboard' || view === 'admin-dashboard') {
          setView('home');
        }
      }
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-main)'
      }}>
        <div style={{ 
          width: '50px', 
          height: '50px', 
          border: '4px solid var(--border-color)', 
          borderTopColor: 'var(--primary)', 
          borderRadius: '50%', 
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }} />
        <h4 style={{ fontFamily: 'Outfit', fontWeight: '600' }}>Initializing Volunteer System...</h4>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  const handleViewChange = (newView) => {
    // Route protection
    if ((newView === 'volunteer-dashboard' || newView === 'admin-dashboard') && !user) {
      setView('auth');
      return;
    }
    if (newView === 'admin-dashboard' && user?.role !== 'admin') {
      setView('volunteer-dashboard');
      return;
    }
    if (newView === 'volunteer-dashboard' && user?.role !== 'volunteer') {
      setView('admin-dashboard');
      return;
    }
    setView(newView);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar currentView={view} onViewChange={handleViewChange} />
      
      <main style={{ flex: 1 }}>
        {view === 'home' && <LandingPage onViewChange={handleViewChange} />}
        {view === 'auth' && <AuthPage onViewChange={handleViewChange} />}
        {view === 'volunteer-dashboard' && <VolunteerDashboard />}
        {view === 'admin-dashboard' && <AdminDashboard />}
      </main>

      {/* Footer */}
      <footer style={{ 
        textAlign: 'center', 
        padding: '30px', 
        borderTop: '1px solid var(--border-color)', 
        color: 'var(--text-muted)',
        fontSize: '0.85rem',
        background: 'rgba(11, 15, 25, 0.4)',
        marginTop: 'auto'
      }}>
        <p>&copy; {new Date().getFullYear()} Antigravity Volunteer Network. All rights reserved.</p>
        <p style={{ marginTop: '6px', fontSize: '0.75rem', opacity: 0.6 }}>Designed with glowing glassmorphism and custom SVG reports.</p>
      </footer>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
