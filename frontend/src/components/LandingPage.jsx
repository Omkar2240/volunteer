import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Calendar, Clock, Users, ArrowRight, BookOpen, ShieldAlert, Sparkles } from 'lucide-react';

const LandingPage = ({ onViewChange }) => {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [signupMessage, setSignupMessage] = useState({ text: '', type: '' });

  const categories = ['All', 'Environment', 'Education', 'Health', 'Community', 'Disaster Relief'];

  useEffect(() => {
    fetchOpportunities();
  }, [selectedCategory]);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const data = await api.opportunities.getAll({
        category: selectedCategory === 'All' ? '' : selectedCategory,
      });
      setOpportunities(data);
    } catch (error) {
      console.error('Error fetching opportunities:', error.message);
    }
    setLoading(false);
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api.opportunities.getAll({
        category: selectedCategory === 'All' ? '' : selectedCategory,
        search: searchQuery,
      });
      setOpportunities(data);
    } catch (error) {
      console.error('Error searching opportunities:', error.message);
    }
    setLoading(false);
  };

  const handleSignUp = async (oppId) => {
    if (!user) {
      onViewChange('auth');
      return;
    }

    try {
      const res = await api.opportunities.signUp(oppId);
      setSignupMessage({ text: 'Successfully registered for this event!', type: 'success' });
      // Refresh details and list
      const updatedOpp = await api.opportunities.getById(oppId);
      setSelectedOpportunity(updatedOpp);
      fetchOpportunities();
    } catch (error) {
      setSignupMessage({ text: error.message || 'Failed to sign up', type: 'error' });
    }

    setTimeout(() => setSignupMessage({ text: '', type: '' }), 4000);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '80px' }}>
      {/* Hero Section */}
      <header style={{ 
        padding: '100px 40px 80px', 
        textAlign: 'center', 
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)',
          top: '-10%',
          left: '30%',
          zIndex: -1
        }} />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(99, 102, 241, 0.1)', padding: '8px 16px', borderRadius: '30px', border: '1px solid var(--border-color-glow)', marginBottom: '24px' }}>
          <Sparkles size={16} color="var(--primary)" />
          <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#a5b4fc', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Join the Movement</span>
        </div>

        <h1 style={{ fontSize: '3.5rem', lineHeight: '1.2', marginBottom: '20px', fontWeight: '800' }}>
          Be the Change. <br />
          <span style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Volunteer Today.
          </span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 40px', lineHeight: '1.7' }}>
          Connect with meaningful projects in your community. Log your hours, build your profile, and showcase your impact.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
          {user ? (
            <button 
              className="btn btn-primary" 
              onClick={() => onViewChange(user.role === 'admin' ? 'admin-dashboard' : 'volunteer-dashboard')}
            >
              Go to Dashboard <ArrowRight size={18} />
            </button>
          ) : (
            <>
              <button className="btn btn-primary" onClick={() => onViewChange('auth')}>
                Register as Volunteer
              </button>
              <button className="btn btn-outline" onClick={() => {
                const el = document.getElementById('explore-opportunities');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}>
                Explore Events
              </button>
            </>
          )}
        </div>
      </header>

      {/* Impact Stats */}
      <section style={{ maxWidth: '1200px', margin: '0 auto 80px', padding: '0 20px' }}>
        <div className="grid-container grid-3">
          <div className="glass-card glowing" style={{ padding: '30px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '2.5rem', color: 'var(--primary)', marginBottom: '10px' }}>1,200+</h3>
            <p style={{ fontWeight: '600', marginBottom: '6px' }}>Registered Volunteers</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Actively contributing to local communities.</p>
          </div>
          <div className="glass-card glowing" style={{ padding: '30px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '2.5rem', color: 'var(--secondary)', marginBottom: '10px' }}>4,500+</h3>
            <p style={{ fontWeight: '600', marginBottom: '6px' }}>Hours Contributed</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Approved hours logged by our volunteers.</p>
          </div>
          <div className="glass-card glowing" style={{ padding: '30px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '2.5rem', color: 'var(--accent)', marginBottom: '10px' }}>150+</h3>
            <p style={{ fontWeight: '600', marginBottom: '6px' }}>Community Events</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Successful campaigns in education, health & environment.</p>
          </div>
        </div>
      </section>

      {/* Search and Filters Section */}
      <section id="explore-opportunities" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <BookOpen color="var(--primary)" /> Explore Opportunities
        </h2>

        {/* Search Bar & Category Pill Filters */}
        <div className="glass-card" style={{ padding: '24px', marginBottom: '40px' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, position: 'relative', minWidth: '280px' }}>
              <Search style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-muted)' }} size={20} />
              <input
                type="text"
                placeholder="Search opportunities by title, description or location..."
                className="form-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '48px' }}
              />
            </div>
            <button type="submit" className="btn btn-primary">Search</button>
          </form>

          {/* Category Pill Filters */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`btn ${selectedCategory === cat ? 'btn-secondary' : 'btn-outline'}`}
                onClick={() => setSelectedCategory(cat)}
                style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '20px' }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Opportunities Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 20px' }} />
            <p style={{ color: 'var(--text-muted)' }}>Loading opportunities...</p>
          </div>
        ) : opportunities.length === 0 ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '1.1rem', marginBottom: '10px' }}>No opportunities found.</p>
            <p style={{ fontSize: '0.9rem' }}>Try clearing your filters or searching for a different keyword.</p>
          </div>
        ) : (
          <div className="grid-container grid-3">
            {opportunities.map((opp) => {
              const spotsFilled = opp.registeredVolunteers?.length || 0;
              const spotsRemaining = opp.spots - spotsFilled;
              const pct = (spotsFilled / opp.spots) * 100;
              const isFuture = new Date(opp.date) >= new Date();

              return (
                <div key={opp._id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ padding: '24px', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <span className={`tag ${
                        opp.category === 'Environment' ? 'tag-emerald' :
                        opp.category === 'Education' ? 'tag-indigo' :
                        opp.category === 'Health' ? 'tag-cyan' :
                        opp.category === 'Disaster Relief' ? 'tag-rose' : 'tag-purple'
                      }`}>
                        {opp.category}
                      </span>
                      {!isFuture && <span className="tag tag-warning">Past Event</span>}
                    </div>

                    <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', lineHeight: '1.4' }}>{opp.title}</h3>
                    <p style={{ 
                      color: 'var(--text-muted)', 
                      fontSize: '0.9rem', 
                      marginBottom: '20px',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      height: '4.2em'
                    }}>
                      {opp.description}
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Calendar size={14} color="var(--primary)" />
                        <span>{formatDate(opp.date)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Clock size={14} color="var(--primary)" />
                        <span>{opp.time}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={14} color="var(--primary)" />
                        <span>{opp.location}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)', borderRadius: '0 0 var(--border-radius-md) var(--border-radius-md)' }}>
                    {isFuture && (
                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Spots Remaining:</span>
                          <span style={{ fontWeight: 'bold', color: spotsRemaining > 0 ? 'var(--secondary)' : 'var(--danger)' }}>
                            {spotsRemaining} / {opp.spots}
                          </span>
                        </div>
                        <div className="progress-bar-container">
                          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )}
                    
                    <button 
                      className="btn btn-outline" 
                      style={{ width: '100%' }}
                      onClick={() => setSelectedOpportunity(opp)}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Details Modal */}
      {selectedOpportunity && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(5, 8, 16, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }} onClick={() => setSelectedOpportunity(null)}>
          <div className="glass-card animate-fade-in" style={{
            maxWidth: '650px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '36px',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <span className={`tag ${
                selectedOpportunity.category === 'Environment' ? 'tag-emerald' :
                selectedOpportunity.category === 'Education' ? 'tag-indigo' :
                selectedOpportunity.category === 'Health' ? 'tag-cyan' :
                selectedOpportunity.category === 'Disaster Relief' ? 'tag-rose' : 'tag-purple'
              }`}>
                {selectedOpportunity.category}
              </span>
              <button 
                onClick={() => setSelectedOpportunity(null)}
                style={{ background: 'transparent', border: 0, color: 'var(--text-muted)', fontSize: '1.5rem', cursor: 'pointer', outline: 'none' }}
              >
                &times;
              </button>
            </div>

            <h2 style={{ fontSize: '1.8rem', marginBottom: '16px' }}>{selectedOpportunity.title}</h2>
            
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '24px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '180px' }}>
                <Calendar size={16} color="var(--primary)" />
                <span><strong>Date:</strong> {formatDate(selectedOpportunity.date)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '180px' }}>
                <Clock size={16} color="var(--primary)" />
                <span><strong>Time:</strong> {selectedOpportunity.time}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '180px' }}>
                <MapPin size={16} color="var(--primary)" />
                <span><strong>Location:</strong> {selectedOpportunity.location}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '180px' }}>
                <Users size={16} color="var(--primary)" />
                <span><strong>Organizer:</strong> {selectedOpportunity.organizer}</span>
              </div>
            </div>

            <h4 style={{ marginBottom: '10px', color: 'var(--text-main)' }}>About this opportunity:</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
              {selectedOpportunity.description}
            </p>

            <h4 style={{ marginBottom: '10px', color: 'var(--text-main)' }}>Required Skills:</h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '32px' }}>
              {selectedOpportunity.requiredSkills?.length > 0 ? (
                selectedOpportunity.requiredSkills.map((skill, index) => (
                  <span key={index} className="tag tag-indigo" style={{ textTransform: 'none' }}>{skill}</span>
                ))
              ) : (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>No specific skills required. Everyone is welcome!</span>
              )}
            </div>

            {signupMessage.text && (
              <div style={{ 
                padding: '12px 16px', 
                borderRadius: '8px', 
                marginBottom: '20px', 
                background: signupMessage.type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                color: signupMessage.type === 'success' ? '#34d399' : '#fb7185',
                border: signupMessage.type === 'success' ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(244,63,94,0.3)',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <ShieldAlert size={16} />
                {signupMessage.text}
              </div>
            )}

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setSelectedOpportunity(null)}>
                Close
              </button>
              
              {new Date(selectedOpportunity.date) >= new Date() && (
                <button 
                  className="btn btn-primary"
                  onClick={() => handleSignUp(selectedOpportunity._id)}
                  disabled={
                    user && selectedOpportunity.registeredVolunteers?.some(v => v._id === user._id)
                  }
                >
                  {user && selectedOpportunity.registeredVolunteers?.some(v => v._id === user._id)
                    ? 'Registered'
                    : 'Sign Up Now'}
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
