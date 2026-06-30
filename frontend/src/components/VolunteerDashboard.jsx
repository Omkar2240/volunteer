import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, MapPin, Award, CheckCircle, FileText, User, PlusCircle, Trash2, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

const VolunteerDashboard = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('schedule');
  const [opportunities, setOpportunities] = useState([]);
  const [myLogs, setMyLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Hours Log Form
  const [logOppId, setLogOppId] = useState('');
  const [logHours, setLogHours] = useState('');
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [logNotes, setLogNotes] = useState('');
  const [logMessage, setLogMessage] = useState({ text: '', type: '' });

  // Profile Edit
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileSkills, setProfileSkills] = useState(user?.skills?.join(', ') || '');
  const [selectedInterests, setSelectedInterests] = useState(user?.interests || []);
  const [selectedAvailability, setSelectedAvailability] = useState(user?.availability || []);
  const [profileMessage, setProfileMessage] = useState({ text: '', type: '' });

  const interestsList = ['Environment', 'Education', 'Health', 'Community', 'Disaster Relief'];
  const availabilityList = ['Weekdays', 'Weekends', 'Evenings', 'Mornings', 'Flexible'];

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const oppsData = await api.opportunities.getAll();
      setOpportunities(oppsData);

      const logsData = await api.admin.getMyHours();
      setMyLogs(logsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error.message);
    }
    setLoading(false);
  };

  // Filter opportunities the volunteer has signed up for
  const registeredOpps = opportunities.filter(opp => 
    opp.registeredVolunteers?.some(v => v._id === user?._id)
  );

  // Separate upcoming and past registered events
  const today = new Date();
  const upcomingOpps = registeredOpps.filter(opp => new Date(opp.date) >= today);
  const pastOpps = registeredOpps.filter(opp => new Date(opp.date) < today);

  // Recommendations: score opportunities based on matching skills and interests
  const recommendedOpps = opportunities
    .filter(opp => !opp.registeredVolunteers?.some(v => v._id === user?._id) && new Date(opp.date) >= today)
    .map(opp => {
      let score = 0;
      // Match category to interests
      if (user?.interests?.includes(opp.category)) score += 3;
      // Match skills
      opp.requiredSkills?.forEach(skill => {
        if (user?.skills?.some(s => s.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(s.toLowerCase()))) {
          score += 2;
        }
      });
      return { opp, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.opp)
    .slice(0, 3); // top 3 recommendations

  const handleWithdraw = async (oppId) => {
    if (!window.confirm('Are you sure you want to withdraw from this opportunity?')) return;
    try {
      await api.opportunities.withdraw(oppId);
      fetchDashboardData();
    } catch (error) {
      alert(error.message || 'Failed to withdraw');
    }
  };

  const handleLogHoursSubmit = async (e) => {
    e.preventDefault();
    setLogMessage({ text: '', type: '' });

    if (!logOppId) {
      setLogMessage({ text: 'Please select an opportunity', type: 'error' });
      return;
    }

    try {
      await api.admin.logHours({
        opportunityId: logOppId,
        hours: parseFloat(logHours),
        date: new Date(logDate),
        notes: logNotes,
      });
      setLogMessage({ text: 'Hours logged successfully and sent for approval!', type: 'success' });
      // Reset form
      setLogOppId('');
      setLogHours('');
      setLogNotes('');
      fetchDashboardData();
    } catch (error) {
      setLogMessage({ text: error.message || 'Failed to log hours', type: 'error' });
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMessage({ text: '', type: '' });

    try {
      const skills = profileSkills
        ? profileSkills.split(',').map(s => s.trim()).filter(s => s.length > 0)
        : [];

      await updateProfile({
        name: profileName,
        email: profileEmail,
        skills,
        interests: selectedInterests,
        availability: selectedAvailability,
      });
      setProfileMessage({ text: 'Profile updated successfully!', type: 'success' });
    } catch (error) {
      setProfileMessage({ text: error.message || 'Failed to update profile', type: 'error' });
    }
  };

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

  // Metrics calculations
  const approvedHours = myLogs
    .filter(log => log.status === 'approved')
    .reduce((sum, log) => sum + log.hours, 0);

  const pendingHours = myLogs
    .filter(log => log.status === 'pending')
    .reduce((sum, log) => sum + log.hours, 0);

  // Badges system
  const getBadge = (hours) => {
    if (hours >= 30) return { name: 'Community Hero', desc: 'Completed 30+ approved hours!', icon: '🏆', color: 'var(--accent)' };
    if (hours >= 15) return { name: 'Change Maker', desc: 'Completed 15+ approved hours!', icon: '✨', color: 'var(--secondary)' };
    if (hours >= 5) return { name: 'Local Catalyst', desc: 'Completed 5+ approved hours!', icon: '🔥', color: 'var(--primary)' };
    return { name: 'Community Seedling', desc: 'Logging your first hours!', icon: '🌱', color: 'var(--success)' };
  };

  const currentBadge = getBadge(approvedHours);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
      
      {/* Header Profile Section */}
      <div className="glass-card glowing" style={{ padding: '30px', marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ 
            width: '60px', 
            height: '60px', 
            borderRadius: '50%', 
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            boxShadow: '0 0 16px var(--primary-glow)'
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>Welcome back, {user?.name}!</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Keep up the amazing work! You are currently ranked as a <strong>{currentBadge.name}</strong>.
            </p>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ textAlign: 'center', padding: '10px 20px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{approvedHours}h</span>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Approved Hours</p>
          </div>
          <div style={{ textAlign: 'center', padding: '10px 20px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--warning)' }}>{pendingHours}h</span>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pending Hours</p>
          </div>
        </div>
      </div>

      {/* Main Layout: Sidebar navigation + Tab Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '30px' }}>
        
        {/* Sidebar Nav */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button 
            className={`btn ${activeTab === 'schedule' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start', width: '100%' }}
            onClick={() => setActiveTab('schedule')}
          >
            <Calendar size={18} /> My Schedule
          </button>
          <button 
            className={`btn ${activeTab === 'explore' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start', width: '100%' }}
            onClick={() => setActiveTab('explore')}
          >
            <Sparkles size={18} /> Recommended & Explore
          </button>
          <button 
            className={`btn ${activeTab === 'log' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start', width: '100%' }}
            onClick={() => setActiveTab('log')}
          >
            <PlusCircle size={18} /> Log Hours
          </button>
          <button 
            className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start', width: '100%' }}
            onClick={() => setActiveTab('history')}
          >
            <Award size={18} /> Hours & Badges
          </button>
          <button 
            className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start', width: '100%' }}
            onClick={() => setActiveTab('profile')}
          >
            <User size={18} /> My Profile
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="glass-card" style={{ padding: '36px', minHeight: '400px' }}>
          
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
              <div style={{ width: '30px', height: '30px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : (
            <>
              {/* TAB: MY SCHEDULE */}
              {activeTab === 'schedule' && (
                <div>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>My Schedule</h3>
                  
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--secondary)' }}>Upcoming Registered Events ({upcomingOpps.length})</h4>
                  {upcomingOpps.length === 0 ? (
                    <div style={{ padding: '24px', border: '1px dashed var(--border-color)', borderRadius: '8px', color: 'var(--text-muted)', marginBottom: '32px', fontSize: '0.9rem' }}>
                      You have no upcoming events. Head to the <strong>Recommended & Explore</strong> tab to find opportunities!
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
                      {upcomingOpps.map(opp => (
                        <div key={opp._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', flexWrap: 'wrap', gap: '16px' }}>
                          <div>
                            <span className="tag tag-indigo" style={{ marginBottom: '8px' }}>{opp.category}</span>
                            <h4 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{opp.title}</h4>
                            <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Calendar size={12} /> {formatDate(opp.date)}</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> {opp.time}</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} /> {opp.location}</span>
                            </div>
                          </div>
                          <button className="btn btn-danger" onClick={() => handleWithdraw(opp._id)} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                            <Trash2 size={14} /> Withdraw
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <h4 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--text-muted)' }}>Past Events ({pastOpps.length})</h4>
                  {pastOpps.length === 0 ? (
                    <div style={{ padding: '24px', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.9rem', background: 'rgba(255,255,255,0.01)' }}>
                      No past events registered.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {pastOpps.map(opp => {
                        const logged = myLogs.some(log => log.opportunity?._id === opp._id);
                        return (
                          <div key={opp._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px', opacity: 0.8 }}>
                            <div>
                              <h5 style={{ fontSize: '1rem', marginBottom: '6px' }}>{opp.title}</h5>
                              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Completed on {formatDate(opp.date)}</p>
                            </div>
                            {logged ? (
                              <span className="tag tag-emerald" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <CheckCircle size={12} /> Hours Logged
                              </span>
                            ) : (
                              <button 
                                className="btn btn-secondary" 
                                onClick={() => {
                                  setLogOppId(opp._id);
                                  setActiveTab('log');
                                }}
                                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                              >
                                Log Hours
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: RECOMMENDED & EXPLORE */}
              {activeTab === 'explore' && (
                <div>
                  {recommendedOpps.length > 0 && (
                    <div style={{ marginBottom: '40px' }}>
                      <h4 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Sparkles size={18} /> Recommended For You
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {recommendedOpps.map(opp => (
                          <div key={opp._id} style={{ padding: '20px', background: 'rgba(99, 102, 241, 0.05)', border: '1px solid var(--border-color-glow)', borderRadius: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                              <div>
                                <span className="tag tag-indigo" style={{ marginRight: '8px' }}>{opp.category}</span>
                                <span className="tag tag-cyan" style={{ fontSize: '0.65rem' }}>Matched Skill/Interest</span>
                              </div>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Spots: {opp.spots - (opp.registeredVolunteers?.length || 0)} left</span>
                            </div>
                            <h4 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{opp.title}</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>{opp.description}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                <span>📅 {formatDate(opp.date)}</span>
                                <span>📍 {opp.location}</span>
                              </div>
                              <button 
                                className="btn btn-primary" 
                                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                onClick={async () => {
                                  try {
                                    await api.opportunities.signUp(opp._id);
                                    alert('Successfully registered!');
                                    fetchDashboardData();
                                  } catch (err) {
                                    alert(err.message);
                                  }
                                }}
                              >
                                Register
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <h3 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>All Opportunities</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {opportunities.filter(o => new Date(o.date) >= today).map(opp => {
                      const isSignedUp = opp.registeredVolunteers?.some(v => v._id === user?._id);
                      return (
                        <div key={opp._id} style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                          <div>
                            <span className="tag tag-purple" style={{ marginBottom: '8px' }}>{opp.category}</span>
                            <h4 style={{ fontSize: '1.1rem', marginBottom: '6px' }}>{opp.title}</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '10px' }}>{opp.description}</p>
                            <div style={{ display: 'flex', gap: '16px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              <span>📅 {formatDate(opp.date)}</span>
                              <span>📍 {opp.location}</span>
                            </div>
                          </div>
                          
                          <button 
                            className={`btn ${isSignedUp ? 'btn-outline' : 'btn-primary'}`}
                            disabled={isSignedUp}
                            style={{ padding: '8px 16px', fontSize: '0.85rem', minWidth: '110px' }}
                            onClick={async () => {
                              try {
                                await api.opportunities.signUp(opp._id);
                                alert('Successfully registered!');
                                fetchDashboardData();
                              } catch (err) {
                                alert(err.message);
                              }
                            }}
                          >
                            {isSignedUp ? 'Registered' : 'Sign Up'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB: LOG HOURS */}
              {activeTab === 'log' && (
                <div>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <PlusCircle color="var(--primary)" /> Log Volunteer Hours
                  </h3>

                  {logMessage.text && (
                    <div style={{ 
                      padding: '12px 16px', 
                      borderRadius: '8px', 
                      background: logMessage.type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)', 
                      color: logMessage.type === 'success' ? '#34d399' : '#fb7185', 
                      border: logMessage.type === 'success' ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(244,63,94,0.3)',
                      fontSize: '0.9rem',
                      marginBottom: '24px'
                    }}>
                      {logMessage.text}
                    </div>
                  )}

                  <form onSubmit={handleLogHoursSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label">Volunteering Opportunity</label>
                      <select 
                        className="form-select"
                        value={logOppId}
                        onChange={(e) => setLogOppId(e.target.value)}
                        required
                      >
                        <option value="">-- Select Event --</option>
                        {/* We allow logging hours for any event they registered for */}
                        {registeredOpps.map(opp => (
                          <option key={opp._id} value={opp._id}>
                            {opp.title} ({opp.category})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div className="form-group">
                        <label className="form-label">Hours Completed</label>
                        <input 
                          type="number" 
                          step="0.5" 
                          min="0.5"
                          placeholder="e.g. 4.5"
                          className="form-input"
                          value={logHours}
                          onChange={(e) => setLogHours(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Date Completed</label>
                        <input 
                          type="date" 
                          className="form-input"
                          value={logDate}
                          onChange={(e) => setLogDate(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Activity Description & Notes</label>
                      <textarea 
                        rows="4"
                        placeholder="Describe what you did during this volunteering session..."
                        className="form-input"
                        value={logNotes}
                        onChange={(e) => setLogNotes(e.target.value)}
                        style={{ fontFamily: 'inherit', resize: 'vertical' }}
                      />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                      Submit Hours for Approval
                    </button>
                  </form>
                </div>
              )}

              {/* TAB: HOURS & BADGES */}
              {activeTab === 'history' && (
                <div>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Hours & Impact Badges</h3>
                  
                  {/* Badges Display */}
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--secondary)' }}>Impact Badge Unlocked</h4>
                  <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '24px', background: 'linear-gradient(135deg, rgba(99,102,241,0.05) 0%, rgba(6,182,212,0.05) 100%)', border: '1px solid var(--border-color-glow)', marginBottom: '40px' }}>
                    <div style={{ 
                      width: '80px', 
                      height: '80px', 
                      borderRadius: '50%', 
                      background: 'rgba(255,255,255,0.03)',
                      border: `2px solid ${currentBadge.color}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '3rem',
                      boxShadow: `0 0 20px ${currentBadge.color}33`
                    }}>
                      {currentBadge.icon}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1.25rem', color: currentBadge.color, marginBottom: '4px' }}>{currentBadge.name}</h4>
                      <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500', marginBottom: '4px' }}>{currentBadge.desc}</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Approved Hours: {approvedHours} hrs. Keep going to unlock the next milestone!</p>
                    </div>
                  </div>

                  {/* Hours Log History */}
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Hours History Logs</h4>
                  {myLogs.length === 0 ? (
                    <div style={{ padding: '24px', border: '1px dashed var(--border-color)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      You haven't logged any hours yet.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {myLogs.map(log => (
                        <div key={log._id} style={{ padding: '20px', border: '1px solid var(--border-color)', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                            <h4 style={{ fontSize: '1rem' }}>{log.opportunity?.title || 'Unknown Event'}</h4>
                            <span className={`tag ${
                              log.status === 'approved' ? 'tag-emerald' :
                              log.status === 'rejected' ? 'tag-rose' : 'tag-warning'
                            }`}>
                              {log.status}
                            </span>
                          </div>
                          
                          <div style={{ display: 'flex', gap: '20px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                            <span><strong>Hours:</strong> {log.hours} hrs</span>
                            <span><strong>Date:</strong> {formatDate(log.date)}</span>
                          </div>
                          
                          {log.adminNotes && (
                            <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid var(--primary)', borderRadius: '0 6px 6px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              <strong>Notes:</strong> {log.adminNotes}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: MY PROFILE */}
              {activeTab === 'profile' && (
                <div>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>My Profile & Preferences</h3>

                  {profileMessage.text && (
                    <div style={{ 
                      padding: '12px 16px', 
                      borderRadius: '8px', 
                      background: profileMessage.type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)', 
                      color: profileMessage.type === 'success' ? '#34d399' : '#fb7185', 
                      border: profileMessage.type === 'success' ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(244,63,94,0.3)',
                      fontSize: '0.9rem',
                      marginBottom: '24px'
                    }}>
                      {profileMessage.text}
                    </div>
                  )}

                  <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input 
                          type="text" 
                          className="form-input"
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input 
                          type="email" 
                          className="form-input"
                          value={profileEmail}
                          onChange={(e) => setProfileEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Skills (Comma separated)</label>
                      <input 
                        type="text" 
                        className="form-input"
                        placeholder="e.g. Graphic Design, First Aid, Teaching"
                        value={profileSkills}
                        onChange={(e) => setProfileSkills(e.target.value)}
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

                    <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                      Update Profile
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* Helper styles for checkboxes in profile */}
      <style>{`
        .form-group svg {
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
};

// Simple icon implementations for fallback in case of import lag
const CheckSquare = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 11 12 14 22 4"></polyline>
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
  </svg>
);

const Square = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
  </svg>
);

export default VolunteerDashboard;
