import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { BarChart, DonutChart, HorizontalBarChart } from './CustomCharts';
import { BarChart2, Calendar, Clock, Plus, Trash2, Edit, Check, X, ShieldAlert, User, Search, MapPin } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);
  
  // Dashboard Data
  const [stats, setStats] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [pendingLogs, setPendingLogs] = useState([]);

  // Search filter for Volunteer Directory
  const [volunteerSearch, setVolunteerSearch] = useState('');

  // Event Manage Form State
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventCategory, setEventCategory] = useState('Environment');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventSkills, setEventSkills] = useState('');
  const [eventOrganizer, setEventOrganizer] = useState('');
  const [eventSpots, setEventSpots] = useState('');
  const [eventFormError, setEventFormError] = useState('');

  // Hour Approval Notes State
  const [approvalNotes, setApprovalNotes] = useState({});

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'stats') {
        const statsData = await api.admin.getStats();
        setStats(statsData);
      } else if (activeTab === 'events') {
        const oppsData = await api.opportunities.getAll();
        setOpportunities(oppsData);
      } else if (activeTab === 'approvals') {
        const pendingData = await api.admin.getPendingHours();
        setPendingLogs(pendingData);
      } else if (activeTab === 'directory') {
        const volunteersData = await api.admin.getVolunteers();
        setVolunteers(volunteersData);
      }
    } catch (error) {
      console.error('Error fetching admin dashboard data:', error.message);
    }
    setLoading(false);
  };

  // Create or Update Event
  const handleEventSubmit = async (e) => {
    e.preventDefault();
    setEventFormError('');

    const parsedSkills = eventSkills
      ? eventSkills.split(',').map(s => s.trim()).filter(s => s.length > 0)
      : [];

    const eventData = {
      title: eventTitle,
      description: eventDesc,
      category: eventCategory,
      date: new Date(eventDate),
      time: eventTime,
      location: eventLocation,
      requiredSkills: parsedSkills,
      organizer: eventOrganizer,
      spots: parseInt(eventSpots),
    };

    try {
      if (editingEventId) {
        await api.opportunities.update(editingEventId, eventData);
      } else {
        await api.opportunities.create(eventData);
      }
      // Reset form
      resetEventForm();
      setShowEventModal(false);
      fetchAdminData();
    } catch (error) {
      setEventFormError(error.message || 'Failed to save opportunity');
    }
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventTitle('');
    setEventDesc('');
    setEventCategory('Environment');
    setEventDate('');
    setEventTime('');
    setEventLocation('');
    setEventSkills('');
    setEventOrganizer('');
    setEventSpots('');
    setEventFormError('');
  };

  const handleEditEventClick = (event) => {
    setEditingEventId(event._id);
    setEventTitle(event.title);
    setEventDesc(event.description);
    setEventCategory(event.category);
    setEventDate(new Date(event.date).toISOString().split('T')[0]);
    setEventTime(event.time);
    setEventLocation(event.location);
    setEventSkills(event.requiredSkills?.join(', ') || '');
    setEventOrganizer(event.organizer);
    setEventSpots(event.spots.toString());
    setShowEventModal(true);
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this opportunity? This cannot be undone.')) return;
    try {
      await api.opportunities.delete(id);
      fetchAdminData();
    } catch (error) {
      alert(error.message || 'Failed to delete opportunity');
    }
  };

  // Approve Hours
  const handleApprove = async (id) => {
    try {
      const notes = approvalNotes[id] || '';
      await api.admin.approveHours(id, notes);
      // Remove from local list
      setPendingLogs(prev => prev.filter(log => log._id !== id));
      // Reset note
      setApprovalNotes(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    } catch (error) {
      alert(error.message || 'Failed to approve');
    }
  };

  // Reject Hours
  const handleReject = async (id) => {
    try {
      const notes = approvalNotes[id] || '';
      await api.admin.rejectHours(id, notes);
      // Remove from local list
      setPendingLogs(prev => prev.filter(log => log._id !== id));
      // Reset note
      setApprovalNotes(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    } catch (error) {
      alert(error.message || 'Failed to reject');
    }
  };

  const handleNotesChange = (id, val) => {
    setApprovalNotes(prev => ({
      ...prev,
      [id]: val,
    }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Filter volunteers based on search query
  const filteredVolunteers = volunteers.filter(v => 
    v.name.toLowerCase().includes(volunteerSearch.toLowerCase()) ||
    v.email.toLowerCase().includes(volunteerSearch.toLowerCase()) ||
    v.skills.some(s => s.toLowerCase().includes(volunteerSearch.toLowerCase()))
  );

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>Admin Control Center</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Manage volunteering opportunities, verify logged hours, and view analytics.</p>
        </div>
        
        {activeTab === 'events' && (
          <button className="btn btn-primary" onClick={() => { resetEventForm(); setShowEventModal(true); }}>
            <Plus size={18} /> Add Opportunity
          </button>
        )}
      </div>

      {/* Admin Sub Nav */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', marginBottom: '30px', paddingBottom: '10px', flexWrap: 'wrap' }}>
        <button 
          className={`btn-text ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
          style={{ fontSize: '1rem', fontWeight: '600', borderBottom: activeTab === 'stats' ? '2px solid var(--primary)' : 'none', borderRadius: 0, color: activeTab === 'stats' ? 'var(--text-main)' : 'var(--text-muted)' }}
        >
          Reports & Insights
        </button>
        <button 
          className={`btn-text ${activeTab === 'events' ? 'active' : ''}`}
          onClick={() => setActiveTab('events')}
          style={{ fontSize: '1rem', fontWeight: '600', borderBottom: activeTab === 'events' ? '2px solid var(--primary)' : 'none', borderRadius: 0, color: activeTab === 'events' ? 'var(--text-main)' : 'var(--text-muted)' }}
        >
          Manage Events
        </button>
        <button 
          className={`btn-text ${activeTab === 'approvals' ? 'active' : ''}`}
          onClick={() => setActiveTab('approvals')}
          style={{ fontSize: '1rem', fontWeight: '600', borderBottom: activeTab === 'approvals' ? '2px solid var(--primary)' : 'none', borderRadius: 0, color: activeTab === 'approvals' ? 'var(--text-main)' : 'var(--text-muted)' }}
        >
          Hours Approvals
        </button>
        <button 
          className={`btn-text ${activeTab === 'directory' ? 'active' : ''}`}
          onClick={() => setActiveTab('directory')}
          style={{ fontSize: '1rem', fontWeight: '600', borderBottom: activeTab === 'directory' ? '2px solid var(--primary)' : 'none', borderRadius: 0, color: activeTab === 'directory' ? 'var(--text-main)' : 'var(--text-muted)' }}
        >
          Volunteer Directory
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
          <div style={{ width: '30px', height: '30px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        </div>
      ) : (
        <>
          {/* TAB: STATS & REPORTS */}
          {activeTab === 'stats' && stats && (
            <div>
              {/* Stat Cards */}
              <div className="grid-container grid-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', marginBottom: '40px' }}>
                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '8px' }}>{stats.metrics.totalVolunteers}</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Volunteers</span>
                </div>
                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '2rem', color: 'var(--secondary)', marginBottom: '8px' }}>{stats.metrics.totalApprovedHours}h</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Approved Hours</span>
                </div>
                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '2rem', color: 'var(--accent)', marginBottom: '8px' }}>{stats.metrics.totalOpportunities}</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Events</span>
                </div>
                <div className="glass-card" style={{ padding: '20px', textAlign: 'center', border: stats.metrics.pendingHoursCount > 0 ? '1px solid var(--border-glow)' : '1px solid var(--border-color)' }}>
                  <h3 style={{ fontSize: '2rem', color: 'var(--warning)', marginBottom: '8px' }}>{stats.metrics.pendingHoursCount}</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pending Logs</span>
                </div>
              </div>

              {/* Chart Layout */}
              <div className="grid-container grid-2" style={{ marginBottom: '40px' }}>
                <div className="glass-card" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><BarChart2 size={18} color="var(--primary)" /> Monthly Approved Hours</h3>
                  <BarChart data={stats.charts.monthlyHoursBreakdown} />
                </div>
                <div className="glass-card" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><BarChart2 size={18} color="var(--secondary)" /> Events by Category</h3>
                  <DonutChart data={stats.charts.categoriesBreakdown} />
                </div>
              </div>

              <div className="glass-card" style={{ padding: '24px', maxWidth: '600px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><BarChart2 size={18} color="var(--accent)" /> Top Volunteer Skills</h3>
                <HorizontalBarChart data={stats.charts.skillsDistribution} />
              </div>
            </div>
          )}

          {/* TAB: MANAGE EVENTS */}
          {activeTab === 'events' && (
            <div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {opportunities.map(opp => {
                  const registered = opp.registeredVolunteers?.length || 0;
                  const isFuture = new Date(opp.date) >= new Date();
                  return (
                    <div key={opp._id} style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                          <span className="tag tag-indigo">{opp.category}</span>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registered: <strong>{registered} / {opp.spots}</strong></span>
                        </div>
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{opp.title}</h4>
                        <div style={{ display: 'flex', gap: '16px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <span>📅 {formatDate(opp.date)}</span>
                          <span>📍 {opp.location}</span>
                          <span>👤 Organizer: {opp.organizer}</span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-outline" onClick={() => handleEditEventClick(opp)} style={{ padding: '8px 12px' }}>
                          <Edit size={14} />
                        </button>
                        <button className="btn btn-danger" onClick={() => handleDeleteEvent(opp._id)} style={{ padding: '8px 12px' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: HOURS APPROVALS */}
          {activeTab === 'approvals' && (
            <div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Pending Hours Verification ({pendingLogs.length})</h3>
              {pendingLogs.length === 0 ? (
                <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <p>All volunteer hours have been reviewed! No pending approvals.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {pendingLogs.map(log => (
                    <div key={log._id} style={{ padding: '24px', border: '1px solid var(--border-glow)', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.02)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                            <span className="tag tag-cyan" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><User size={12} /> {log.volunteer?.name}</span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({log.volunteer?.email})</span>
                          </div>
                          <h4 style={{ fontSize: '1.15rem' }}>{log.opportunity?.title || 'Unknown Event'}</h4>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Category: {log.opportunity?.category}</p>
                        </div>
                        
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--secondary)', background: 'rgba(6, 182, 212, 0.1)', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(6, 182, 212, 0.2)' }}>
                          {log.hours} hrs
                        </div>
                      </div>

                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                        <strong>Logged Date:</strong> {formatDate(log.date)}
                        {log.adminNotes && (
                          <div style={{ marginTop: '8px', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid var(--primary)', borderRadius: '4px' }}>
                            <strong>Volunteer Description:</strong> {log.adminNotes}
                          </div>
                        )}
                      </div>

                      {/* Approval controls */}
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                          <input 
                            type="text" 
                            placeholder="Add review feedback notes (optional)..."
                            className="form-input"
                            value={approvalNotes[log._id] || ''}
                            onChange={(e) => handleNotesChange(log._id, e.target.value)}
                            style={{ height: '38px', fontSize: '0.9rem' }}
                          />
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn btn-secondary" onClick={() => handleApprove(log._id)} style={{ padding: '8px 16px', fontSize: '0.85rem', height: '38px' }}>
                            <Check size={14} /> Approve
                          </button>
                          <button className="btn btn-danger" onClick={() => handleReject(log._id)} style={{ padding: '8px 16px', fontSize: '0.85rem', height: '38px' }}>
                            <X size={14} /> Reject
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: VOLUNTEER DIRECTORY */}
          {activeTab === 'directory' && (
            <div>
              <div style={{ position: 'relative', marginBottom: '24px', maxWidth: '400px' }}>
                <Search style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} size={16} />
                <input 
                  type="text" 
                  placeholder="Search by name, email, or skills..."
                  className="form-input"
                  value={volunteerSearch}
                  onChange={(e) => setVolunteerSearch(e.target.value)}
                  style={{ paddingLeft: '38px', height: '42px', fontSize: '0.9rem' }}
                />
              </div>

              <div className="glass-card" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.01)' }}>
                      <th style={{ padding: '16px 24px' }}>Name</th>
                      <th style={{ padding: '16px 24px' }}>Email</th>
                      <th style={{ padding: '16px 24px' }}>Skills</th>
                      <th style={{ padding: '16px 24px', textAlign: 'right' }}>Approved Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVolunteers.map(v => (
                      <tr key={v._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '16px 24px', fontWeight: '500' }}>{v.name}</td>
                        <td style={{ padding: '16px 24px', color: 'var(--text-muted)' }}>{v.email}</td>
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            {v.skills?.length > 0 ? (
                              v.skills.map((skill, index) => (
                                <span key={index} className="tag tag-indigo" style={{ textTransform: 'none', fontSize: '0.7rem', padding: '2px 6px' }}>{skill}</span>
                              ))
                            ) : (
                              <span style={{ color: 'var(--text-dark)', fontSize: '0.8rem', fontStyle: 'italic' }}>None listed</span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px', textAlign: 'right', fontWeight: 'bold', color: 'var(--secondary)' }}>{v.totalHours}h</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* EVENT FORM MODAL (CREATE / EDIT) */}
      {showEventModal && (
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
        }} onClick={() => setShowEventModal(false)}>
          <div className="glass-card animate-fade-in" style={{
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '36px',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.5rem' }}>{editingEventId ? 'Edit Opportunity' : 'Create New Opportunity'}</h2>
              <button 
                onClick={() => setShowEventModal(false)}
                style={{ background: 'transparent', border: 0, color: 'var(--text-muted)', fontSize: '1.5rem', cursor: 'pointer', outline: 'none' }}
              >
                &times;
              </button>
            </div>

            {eventFormError && (
              <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(244,63,94,0.15)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.3)', fontSize: '0.9rem', marginBottom: '20px' }}>
                {eventFormError}
              </div>
            )}

            <form onSubmit={handleEventSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Opportunity Title</label>
                <input 
                  type="text" 
                  className="form-input"
                  required
                  placeholder="e.g. Winter Clothes Drive"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  rows="3"
                  className="form-input"
                  required
                  placeholder="Describe the volunteering goals and duties..."
                  value={eventDesc}
                  onChange={(e) => setEventDesc(e.target.value)}
                  style={{ fontFamily: 'inherit', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select 
                    className="form-select"
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value)}
                  >
                    <option value="Environment">Environment</option>
                    <option value="Education">Education</option>
                    <option value="Health">Health</option>
                    <option value="Community">Community</option>
                    <option value="Disaster Relief">Disaster Relief</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Total Spots (Capacity)</label>
                  <input 
                    type="number" 
                    min="1"
                    className="form-input"
                    required
                    placeholder="e.g. 15"
                    value={eventSpots}
                    onChange={(e) => setEventSpots(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input 
                    type="date" 
                    className="form-input"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time Frame</label>
                  <input 
                    type="text" 
                    className="form-input"
                    required
                    placeholder="e.g. 10:00 AM - 02:00 PM"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input 
                    type="text" 
                    className="form-input"
                    required
                    placeholder="e.g. Central Library, Sector 12"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Organizer</label>
                  <input 
                    type="text" 
                    className="form-input"
                    required
                    placeholder="e.g. Red Cross"
                    value={eventOrganizer}
                    onChange={(e) => setEventOrganizer(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Required Skills (Comma separated)</label>
                <input 
                  type="text" 
                  className="form-input"
                  placeholder="e.g. Physical Labor, First Aid, Teaching"
                  value={eventSkills}
                  onChange={(e) => setEventSkills(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowEventModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEventId ? 'Save Changes' : 'Create Event'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      <style>{`
        th, td {
          border-bottom: 1px solid var(--border-color);
        }
        tr:hover td {
          background: rgba(255,255,255,0.01);
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
