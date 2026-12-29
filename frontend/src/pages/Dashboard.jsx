import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardService, allocationService } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/common/StatCard';
import Badge from '../components/common/Badge';

import {
  Users,
  BedDouble,
  Receipt,
  AlertCircle,
  Plus,
  Bell,
  Building2,
  ArrowRight,
  KeyRound,
  BarChart3,
  Globe,
} from 'lucide-react';

// Modals
import StudentFormModal from '../components/forms/StudentFormModal';
import RoomFormModal from '../components/forms/RoomFormModal';
import AllocationFormModal from '../components/forms/AllocationFormModal';
import FeePaymentModal from '../components/forms/FeePaymentModal';
import NoticeFormModal from '../components/forms/NoticeFormModal';

const WORKSPACE_TABS = [
  { id: 'overview', label: 'Command Overview' },
  { id: 'blocks', label: 'Blocks & Rooms' },
  { id: 'ledger', label: 'Revenue Ledger' },
  { id: 'ai-triage', label: 'Maintenance Queue' },
];

const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Modals state
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [isAllocationModalOpen, setIsAllocationModalOpen] = useState(false);
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    setIsLoading(true);
    try {
      const res = await dashboardService.getMetrics();
      setMetrics(res.data.data);
    } catch {
      addToast('Error loading dashboard analytics', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckoutAllocation = async (id, roomNumber) => {
    if (!window.confirm(`Checkout student from Room ${roomNumber}? This will release the bed immediately.`)) return;
    try {
      await allocationService.vacate(id, { remarks: 'Checked out from operations dashboard' });
      addToast('Student checked out successfully', 'success');
      fetchMetrics();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error checking out', 'error');
    }
  };

  if (isLoading || !metrics) {
    return (
      <div style={{ padding: '4.5rem 2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          Loading Hostel Operations Command...
        </div>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
          Pulling live occupancy, fee ledgers, and ticket queues
        </p>
      </div>
    );
  }

  const {
    students,
    rooms,
    fees,
    complaints,
    recentAllocations = [],
    recentComplaints = [],
    recentNotices = [],
    monthlyStats = [],
  } = metrics;

  const maxMonthlyTotal = Math.max(
    1,
    ...monthlyStats.map((item) => (item.collected || 0) + (item.pending || 0))
  );

  const openTicketCount = (complaints.pending || 0) + (complaints.inProgress || 0);
  const collectionPct = Number(fees.collectionPercentage || 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Clean White Enterprise Operations Header Card */}
      <section
        className="card"
        style={{
          padding: '1.65rem 1.85rem',
          borderRadius: '14px',
          borderLeft: '4px solid #E42127',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#E42127',
                marginBottom: '0.35rem',
              }}
            >
              HostelHub Operations
            </div>
            <h1
              style={{
                fontSize: 'clamp(1.5rem, 2.3vw, 1.95rem)',
                fontWeight: 900,
                letterSpacing: '-0.03em',
                lineHeight: 1.12,
                color: '#111827',
                marginBottom: '0.35rem',
              }}
            >
              Operations Command Center
            </h1>
            <p style={{ color: '#4b5563', fontSize: '0.92rem', lineHeight: 1.5 }}>
              Managing <strong style={{ color: '#111827' }}>{students.allocated} active residents</strong> across{' '}
              <strong style={{ color: '#111827' }}>{rooms.total} rooms</strong> — live occupancy is{' '}
              <strong style={{ color: '#E42127' }}>{rooms.occupancyRate}%</strong> with{' '}
              <strong style={{ color: '#111827' }}>{openTicketCount} open ticket(s)</strong>.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.55rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => setIsAllocationModalOpen(true)}
                className="btn btn-primary"
              >
                <KeyRound size={15} />
                Allot Room
              </button>
              <button
                onClick={() => setIsStudentModalOpen(true)}
                className="btn btn-secondary"
              >
                <Plus size={15} />
                Add Student
              </button>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button onClick={() => setIsFeeModalOpen(true)} className="btn btn-secondary btn-sm">
                <Receipt size={13} />
                Issue Invoice
              </button>
              <button onClick={() => setIsNoticeModalOpen(true)} className="btn btn-secondary btn-sm">
                <Bell size={13} />
                Post Notice
              </button>
              <button onClick={() => navigate('/home')} className="btn btn-secondary btn-sm">
                <Globe size={13} />
                Website
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Entrata-Style Pill Workspace Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {WORKSPACE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '0.55rem 1.15rem',
                  borderRadius: '9999px',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.16s ease',
                  border: active ? '1px solid #0b1221' : '1px solid var(--border-color)',
                  background: active ? '#0b1221' : 'var(--bg-surface)',
                  color: active ? '#ffffff' : 'var(--text-secondary)',
                  boxShadow: active ? '0 8px 18px -8px rgba(11, 18, 33, 0.5)' : 'var(--shadow-xs)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: 'var(--success)',
            background: 'var(--success-bg)',
            border: '1px solid var(--success-border)',
            padding: '0.3rem 0.75rem',
            borderRadius: '9999px',
          }}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)' }} />
          Real-time sync active
        </span>
      </div>

      {/* Primary KPI Grid (Always Visible) */}
      <div className="stats-grid" style={{ marginBottom: 0 }}>
        <StatCard
          title="Bed Occupancy"
          value={`${rooms.occupancyRate}%`}
          subtext={`${rooms.occupiedBeds} occupied • ${rooms.vacantBeds} vacant beds`}
          icon={BedDouble}
          color="#E42127"
          trend="+6.2%"
        />
        <StatCard
          title="Campus Residents"
          value={students.total}
          subtext={`${students.allocated} allotted • ${students.unallocated} awaiting`}
          icon={Users}
          color="#0b1221"
          trend="+14%"
        />
        <StatCard
          title="Revenue Collected"
          value={`₹${(fees.totalCollected / 1000).toFixed(1)}k`}
          subtext={`${collectionPct}% of ₹${(fees.totalInvoiced / 1000).toFixed(1)}k invoiced`}
          icon={Receipt}
          color="#047857"
          trend="+8.5%"
        />
        <StatCard
          title="Open Tickets"
          value={openTicketCount}
          subtext={`${complaints.pending} pending • ${complaints.resolved} resolved`}
          icon={AlertCircle}
          color="#d97706"
        />
      </div>

      {/* OVERVIEW & LEDGER: Vertical Revenue Chart + Dark Layered AI Queue */}
      {(activeTab === 'overview' || activeTab === 'ledger' || activeTab === 'ai-triage') && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              activeTab === 'overview' ? 'repeat(auto-fit, minmax(360px, 1fr))' : '1fr',
            gap: '1.35rem',
          }}
        >
          {/* Revenue Velocity Column Chart */}
          {(activeTab === 'overview' || activeTab === 'ledger') && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="card-header" style={{ marginBottom: 0, paddingBottom: '0.85rem' }}>
                <div>
                  <div className="card-title" style={{ fontSize: '1.08rem' }}>
                    <BarChart3 size={19} color="#E42127" />
                    <span>Monthly Revenue Collection</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    Invoiced vs. settled fee velocity across recent sessions
                  </div>
                </div>
                <button onClick={() => navigate('/fees')} className="btn btn-secondary btn-sm">
                  Fee Ledger <ArrowRight size={13} />
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '0.85rem',
                }}
              >
                <div
                  style={{
                    padding: '0.9rem 1.05rem',
                    background: 'var(--bg-primary)',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ fontSize: '0.69rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                    Total Collected
                  </div>
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--success)', marginTop: '0.15rem', fontVariantNumeric: 'tabular-nums' }}>
                    ₹{Number(fees.totalCollected || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div
                  style={{
                    padding: '0.9rem 1.05rem',
                    background: 'var(--bg-primary)',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ fontSize: '0.69rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                    Pending &amp; Overdue
                  </div>
                  <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#E42127', marginTop: '0.15rem', fontVariantNumeric: 'tabular-nums' }}>
                    ₹{Number((fees.totalPending || 0) + (fees.totalOverdue || 0)).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Crisp Vertical Bar Chart matching Entrata Landing Mockup */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '0.85rem',
                  height: '185px',
                  padding: '0.75rem 0.5rem 0.25rem',
                  borderBottom: '1px solid var(--border-color)',
                }}
              >
                {monthlyStats.map((item, idx) => {
                  const total = (item.collected || 0) + (item.pending || 0);
                  const collectedH = Math.max(8, Math.round(((item.collected || 0) / maxMonthlyTotal) * 100));
                  const isLatest = idx === monthlyStats.length - 1;
                  return (
                    <div
                      key={item.month}
                      style={{
                        flex: 1,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '0.35rem',
                      }}
                    >
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                        ₹{((item.collected || 0) / 1000).toFixed(0)}k
                      </span>
                      <div
                        title={`${item.month}: ₹${(item.collected || 0).toLocaleString()} collected / ₹${total.toLocaleString()} total`}
                        style={{
                          width: '100%',
                          maxWidth: '48px',
                          height: `${collectedH}%`,
                          borderRadius: '8px 8px 0 0',
                          background: isLatest ? '#E42127' : '#0b1221',
                          transition: 'height 0.5s ease',
                          boxShadow: isLatest ? '0 8px 18px -6px rgba(228, 33, 39, 0.45)' : 'none',
                        }}
                      />
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: isLatest ? 800 : 600,
                          color: isLatest ? '#E42127' : 'var(--text-muted)',
                        }}
                      >
                        {item.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Clean White Maintenance Queue Card */}
          {(activeTab === 'overview' || activeTab === 'ai-triage') && (
            <div
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.1rem',
              }}
            >
              <div>
                <div className="card-header" style={{ marginBottom: '1rem', paddingBottom: '0.85rem' }}>
                  <div>
                    <div className="card-title" style={{ fontSize: '1.08rem' }}>
                      <AlertCircle size={19} color="#E42127" />
                      <span>Maintenance Queue</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      Latest resident tickets ordered by recency
                    </div>
                  </div>
                  <button
                    onClick={() => navigate('/complaints')}
                    className="btn btn-secondary btn-sm"
                  >
                    Open Queue <ArrowRight size={13} />
                  </button>
                </div>

                {recentComplaints.length === 0 ? (
                  <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    No active maintenance complaints right now.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {recentComplaints.slice(0, activeTab === 'ai-triage' ? 6 : 4).map((c) => {
                      const isUrgent = c.priority === 'Urgent';
                      const isHigh = c.priority === 'High';
                      return (
                        <div
                          key={c._id}
                          onClick={() => navigate('/complaints')}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                            padding: '0.8rem 0.95rem',
                            borderRadius: '10px',
                            background: 'var(--bg-primary)',
                            border: isUrgent
                              ? '1px solid #fecaca'
                              : '1px solid var(--border-color)',
                            borderLeft: isUrgent ? '3.5px solid #E42127' : '1px solid var(--border-color)',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '0.86rem',
                                fontWeight: 700,
                                color: '#111827',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {c.title}
                            </div>
                            <div style={{ fontSize: '0.73rem', color: '#6b7280', marginTop: '0.15rem' }}>
                              Room {c.roomNumber} • {c.category} • {c.status}
                            </div>
                          </div>
                          <span
                            style={{
                              flexShrink: 0,
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              padding: '0.22rem 0.6rem',
                              borderRadius: '9999px',
                              background: isUrgent
                                ? '#fef2f2'
                                : isHigh
                                ? '#fffbeb'
                                : '#f3f4f6',
                              color: isUrgent ? '#E42127' : isHigh ? '#b45309' : '#374151',
                              border: `1px solid ${isUrgent ? '#fecaca' : isHigh ? '#fde68a' : '#e5e7eb'}`,
                            }}
                          >
                            {c.priority}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '0.8rem',
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.74rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span>{complaints.pending} pending • {complaints.inProgress} in progress</span>
                <span style={{ color: '#047857', fontWeight: 700 }}>{complaints.resolved} resolved</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BLOCKS & ROOM HEALTH */}
      {(activeTab === 'overview' || activeTab === 'blocks') && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title" style={{ fontSize: '1.08rem' }}>
                <Building2 size={20} color="#E42127" />
                <span>Residential Blocks &amp; Room Status</span>
              </div>
              <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Live bed distribution across {rooms.total} rooms ({rooms.totalCapacity} total beds)
              </div>
            </div>
            <button onClick={() => navigate('/rooms')} className="btn btn-secondary btn-sm">
              Manage Rooms <ArrowRight size={13} />
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.9rem',
              marginBottom: '1.25rem',
            }}
          >
            {[
              { label: 'Available (Vacant)', count: rooms.breakdown?.available || 0, sub: 'Ready for check-in', accent: '#047857' },
              { label: 'Partially Occupied', count: rooms.breakdown?.partial || 0, sub: 'Open beds remain', accent: '#d97706' },
              { label: 'Fully Occupied', count: rooms.breakdown?.full || 0, sub: 'At 100% capacity', accent: '#0b1221' },
              { label: 'Maintenance', count: rooms.breakdown?.maintenance || 0, sub: 'Offline for repair', accent: '#E42127' },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  padding: '1rem 1.15rem',
                  borderRadius: '12px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderLeft: `3.5px solid ${item.accent}`,
                }}
              >
                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1.1, margin: '0.25rem 0' }}>
                  {item.count}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{item.sub}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1rem',
            }}
          >
            {[
              { name: 'Block A', sub: 'North Wing • 4 Rooms', cap: '8 Beds (A-101 to A-202)', pct: 45, col: '#E42127', status: 'Operational', note: 'AC / Single / Twin' },
              { name: 'Block B', sub: 'South Wing • 4 Rooms', cap: '10 Beds (B-101 to B-202)', pct: 30, col: '#047857', status: 'Operational', note: 'Twin / Triple / Dorm' },
              { name: 'Block C', sub: 'Courtyard Wing • 4 Rooms', cap: '8 Beds (C-101 to C-202)', pct: 25, col: '#d97706', status: '1 Maintenance', note: 'Executive / Deluxe' },
            ].map((block) => (
              <div
                key={block.name}
                style={{
                  padding: '1.15rem',
                  borderRadius: '12px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>{block.name}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{block.sub}</div>
                  </div>
                  <span className={`badge ${block.status === 'Operational' ? 'badge-success' : 'badge-warning'}`}>
                    {block.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.55rem' }}>
                  Capacity: <strong>{block.cap}</strong>
                </div>
                <div className="progress-bar-container" style={{ height: '7px' }}>
                  <div className="progress-bar-fill" style={{ width: `${block.pct}%`, background: block.col }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', marginTop: '0.4rem', color: 'var(--text-muted)' }}>
                  <span>{block.note}</span>
                  <strong style={{ color: block.col }}>{block.pct}% filled</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BOTTOM: Recent Room Allotments & Announcements */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.35rem' }}>
          {/* Recent Allocations Table */}
          <div className="table-card">
            <div style={{ padding: '1.2rem 1.45rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Recent Room Allotments</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Latest check-ins and active assignments</p>
              </div>
              <button onClick={() => navigate('/allocations')} className="btn btn-secondary btn-sm">
                View All <ArrowRight size={13} />
              </button>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Resident</th>
                    <th>Room</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAllocations.slice(0, 5).map((alloc) => (
                    <tr key={alloc._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                          {alloc.student?.avatar ? (
                            <img
                              src={alloc.student.avatar}
                              alt=""
                              style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '50%',
                                background: '#0b1221',
                                color: '#ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.8rem',
                                fontWeight: 800,
                              }}
                            >
                              {alloc.student?.firstName?.charAt(0) || 'S'}
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.87rem' }}>
                              {alloc.student?.firstName} {alloc.student?.lastName}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              {alloc.student?.registrationNumber}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span style={{ fontWeight: 800, color: '#E42127', fontSize: '0.86rem' }}>
                          Room {alloc.room?.roomNumber}
                        </span>
                        <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                          {alloc.room?.block}
                        </div>
                      </td>

                      <td>
                        <Badge status={alloc.status} />
                      </td>

                      <td>
                        {alloc.status === 'Active' && (
                          <button
                            onClick={() => handleCheckoutAllocation(alloc._id, alloc.room?.roomNumber)}
                            className="btn btn-secondary btn-sm"
                            style={{ color: 'var(--danger)', fontSize: '0.73rem', padding: '0.28rem 0.65rem' }}
                          >
                            Checkout
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Campus Announcements Card */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title" style={{ fontSize: '1.05rem' }}>
                  <Bell size={18} color="#E42127" />
                  <span>Campus Announcements</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                  Pinned alerts and resident broadcasts
                </div>
              </div>
              <button onClick={() => navigate('/notices')} className="btn btn-secondary btn-sm">
                All Notices <ArrowRight size={13} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentNotices.map((n) => (
                <div
                  key={n._id}
                  style={{
                    padding: '0.95rem 1.05rem',
                    borderRadius: '12px',
                    background: n.isPinned ? 'var(--primary-50)' : 'var(--bg-primary)',
                    border: n.isPinned ? '1px solid var(--primary-200)' : '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                      {n.isPinned && (
                        <span
                          style={{
                            fontSize: '0.64rem',
                            background: '#E42127',
                            color: '#ffffff',
                            padding: '0.12rem 0.45rem',
                            borderRadius: '9999px',
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          PINNED
                        </span>
                      )}
                      <span style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                        {n.title}
                      </span>
                    </div>
                    <Badge status={n.category} text={n.category} />
                  </div>
                  <p style={{ fontSize: '0.81rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    {n.content?.substring(0, 115)}
                    {n.content?.length > 115 ? '...' : ''}
                  </p>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                    {n.postedBy || 'Hostel Admin'} • {new Date(n.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <StudentFormModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        onSuccess={fetchMetrics}
      />

      <RoomFormModal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        onSuccess={fetchMetrics}
      />

      <AllocationFormModal
        isOpen={isAllocationModalOpen}
        onClose={() => setIsAllocationModalOpen(false)}
        onSuccess={fetchMetrics}
      />

      <FeePaymentModal
        isOpen={isFeeModalOpen}
        onClose={() => setIsFeeModalOpen(false)}
        onSuccess={fetchMetrics}
      />

      <NoticeFormModal
        isOpen={isNoticeModalOpen}
        onClose={() => setIsNoticeModalOpen(false)}
        onSuccess={fetchMetrics}
      />
    </div>
  );
};

export default Dashboard;
