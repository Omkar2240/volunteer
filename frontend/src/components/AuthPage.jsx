import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Mail, Lock, User, CheckSquare, Square, Info } from 'lucide-react';

const AuthPage = ({ onViewChange }) => {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('volunteer');
  const [skillsInput, setSkillsInput] = useState('');
  
  // Custom Checkboxes
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [selectedAvailability, setSelectedAvailability] = useState([]);

  const interestsList = ['Environment', 'Education', 'Health', 'Community', 'Disaster Relief'];
  const availabilityList = ['Weekdays', 'Weekends', 'Evenings', 'Mornings', 'Flexible'];

  const toggleInterest = (interest) => {
    setSelectedInterests(prev => 
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const toggleAvailability = (avail) => {
    setSelectedAvailability(prev => 
      prev.includes(avail) ? prev.filter(a => a !== avail) : [...prev, avail]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    try {
      if (isRegister) {
        // Parse skills
        const skills = skillsInput
          ? skillsInput.split(',').map(s => s.trim()).filter(s => s.length > 0)
          : [];

        await register({
          name,
          email,
          password,
          role,
          skills,
          interests: selectedInterests,
          availability: selectedAvailability
        });
        
        onViewChange(role === 'admin' ? 'admin-dashboard' : 'volunteer-dashboard');
      } else {
        const user = await login(email, password);
        onViewChange(user.role === 'admin' ? 'admin-dashboard' : 'volunteer-dashboard');
      }
    } catch (err) {
      setFormError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ 
      maxWidth: '1000px', 
      margin: '60px auto', 
      padding: '0 20px',
      display: 'grid',
      gridTemplateColumns: '1.1fr 1.2fr',
      gap: '40px',
      alignItems: 'center'
    }}>
      {/* Brand Column */}
      <div style={{ padding: '20px' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '20px', lineHeight: '1.2' }}>
          Connect with <br />
          <span style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Opportunities
          </span>
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '30px', lineHeight: '1.6' }}>
          Create an account to start tracking your community hours, apply for events, and make a measurable impact.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.15)', padding: '10px', borderRadius: '12px', color: 'var(--primary)', border: '1px solid var(--border-color-glow)' }}>
              <User size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '1rem', marginBottom: '4px' }}>Personalized Profile</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Highlight your skills and match with opportunities that need your talent.</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ background: 'rgba(6, 182, 212, 0.15)', padding: '10px', borderRadius: '12px', color: 'var(--secondary)', border: '1px solid var(--border-color-glow)' }}>
              <LogIn size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '1rem', marginBottom: '4px' }}>Hours Tracking & Reports</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Submit hours for completed events, track your history, and generate reports.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <div className="glass-card glowing" style={{ padding: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
          <h3 
            style={{ 
              fontSize: '1.4rem', 
              cursor: 'pointer',
              color: !isRegister ? 'var(--text-main)' : 'var(--text-muted)',
              borderBottom: !isRegister ? '2px solid var(--primary)' : '2px solid transparent',
              paddingBottom: '8px',
              transition: 'var(--transition-fast)'
            }}
            onClick={() => { setIsRegister(false); setFormError(''); }}
          >
            Sign In
          </h3>
          <h3 
            style={{ 
              fontSize: '1.4rem', 
              cursor: 'pointer',
              color: isRegister ? 'var(--text-main)' : 'var(--text-muted)',
              borderBottom: isRegister ? '2px solid var(--primary)' : '2px solid transparent',
              paddingBottom: '8px',
              transition: 'var(--transition-fast)'
            }}
            onClick={() => { setIsRegister(true); setFormError(''); }}
          >
            Create Account
          </h3>
        </div>

        {formError && (
          <div style={{ 
            padding: '12px 16px', 
            borderRadius: '8px', 
            background: 'rgba(244, 63, 94, 0.15)', 
            color: '#fb7185', 
            border: '1px solid rgba(244, 63, 94, 0.3)',
            fontSize: '0.9rem',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Info size={16} />
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {isRegister && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ paddingLeft: '44px' }}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: 'var(--text-muted)' }} />
              <input
                type="email"
                required
                placeholder="john@example.com"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: 'var(--text-muted)' }} />
              <input
                type="password"
                required
                placeholder="••••••••"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          {isRegister && (
            <>
              <div className="form-group">
                <label className="form-label">Role Type</label>
                <select 
                  className="form-select" 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="volunteer">Volunteer (Regular Access)</option>
                  <option value="admin">Administrator (Full Control)</option>
                </select>
              </div>

              {role === 'volunteer' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Skills (Comma separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. First Aid, Teaching, Coding, Event Planning"
                      className="form-input"
                      value={skillsInput}
                      onChange={(e) => setSkillsInput(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Interests</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 0' }}>
                      {interestsList.map((interest) => {
                        const checked = selectedInterests.includes(interest);
                        return (
                          <div 
                            key={interest} 
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                            onClick={() => toggleInterest(interest)}
                          >
                            {checked ? <CheckSquare size={18} color="var(--secondary)" /> : <Square size={18} color="var(--text-muted)" />}
                            <span style={{ fontSize: '0.9rem', color: checked ? 'var(--text-main)' : 'var(--text-muted)' }}>{interest}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Availability</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 0' }}>
                      {availabilityList.map((avail) => {
                        const checked = selectedAvailability.includes(avail);
                        return (
                          <div 
                            key={avail} 
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                            onClick={() => toggleAvailability(avail)}
                          >
                            {checked ? <CheckSquare size={18} color="var(--secondary)" /> : <Square size={18} color="var(--text-muted)" />}
                            <span style={{ fontSize: '0.9rem', color: checked ? 'var(--text-main)' : 'var(--text-muted)' }}>{avail}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '10px', height: '48px' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : isRegister ? 'Register Now' : 'Sign In'}
          </button>
        </form>
      </div>
      
      <style>{`
        @media (max-width: 768px) {
          div {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AuthPage;
