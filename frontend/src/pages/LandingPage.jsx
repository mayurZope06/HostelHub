import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  BedDouble,
  Receipt,
  Wrench,
  Users,
  CheckCircle2,
  ShieldCheck,
  BarChart3,
  Bell,
  KeyRound,
  GraduationCap,
  Home,
  Briefcase,
  Layers,
  Star,
  PhoneCall,
} from 'lucide-react';
import BrandMark from '../components/common/BrandMark';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../styles/entrata.css';

const OXP_TABS = [
  {
    id: 'allotment',
    label: 'Rooms & Allotment',
    eyebrow: 'INVENTORY & ALLOCATION',
    title: 'Real-time bed availability across every block.',
    description:
      'Configure single, double, triple, and dormitory rooms with amenities tracking. Assign, transfer, or vacate students with automatic capacity sync and instant invoicing.',
    bullets: [
      'Live bed status (Available, Partial, Occupied, Maintenance)',
      'One-click room transfers & resident checkouts',
      'Auto-generated semester rent invoices upon allotment',
      'Switch effortlessly between Card Grid & Table views',
    ],
    cta: 'Open Room Inventory',
    previewTitle: 'Live Block Occupancy',
    previewRows: [
      { label: 'Block A • Engineering Wing', meta: '18 / 20 beds', pct: 90, badge: '90%' },
      { label: 'Block B • Sciences Wing', meta: '14 / 16 beds', pct: 87, badge: '87%' },
      { label: 'Block C • Scholars Wing', meta: '10 / 16 beds', pct: 62, badge: '62%' },
      { label: 'Block D • Executive Suites', meta: '6 / 8 beds', pct: 75, badge: '75%' },
    ],
  },
  {
    id: 'fees',
    label: 'Fee & Ledger ERP',
    eyebrow: 'BILLING & RECEIPTS',
    title: 'Automated fee ledgers with official printable receipts.',
    description:
      'Issue hostel rent, mess, deposit, and maintenance invoices in seconds. Track full or partial payments via UPI, cards, net banking, or cash with instant PDF-ready vouchers.',
    bullets: [
      'Real-time invoiced vs. collected revenue dashboards',
      'Overdue balance tracking with clear status badges',
      'Official stamped fee receipts ready for Ctrl+P / PDF',
      'Complete payment transaction & reference history',
    ],
    cta: 'Explore Fee Management',
    previewTitle: 'Collection Ledger Snapshot',
    previewRows: [
      { label: 'Semester Hostel Rent', meta: '₹2,85,000 / ₹3,00,000', pct: 95, badge: 'Paid 95%' },
      { label: 'Mess & Dining Plan', meta: '₹1,08,000 / ₹1,20,000', pct: 90, badge: 'Paid 90%' },
      { label: 'Security Caution Deposit', meta: '₹64,000 / ₹80,000', pct: 80, badge: 'Paid 80%' },
      { label: 'Utility & Maintenance', meta: '₹22,500 / ₹30,000', pct: 75, badge: 'Paid 75%' },
    ],
  },
  {
    id: 'maintenance',
    label: 'Maintenance & AI',
    eyebrow: 'WORK ORDERS & TRIAGE',
    title: 'AI-classified tickets that reach the right technician fast.',
    description:
      'Students report faults across electrical, plumbing, Wi-Fi, furniture, and mess categories. HostelHub AI automatically scores category, urgency, and safety risk before staff even open the queue.',
    bullets: [
      'NVIDIA Perplexity Decider v1.3 auto-classification',
      'Urgency detection (Low / Medium / High / Urgent)',
      'Clear Pending → In Progress → Resolved lifecycle',
      'Staff resolution notes visible directly to residents',
    ],
    cta: 'View Maintenance Console',
    previewTitle: 'Smart Ticket Queue',
    previewRows: [
      { label: 'Spark in Room A-204 Switchboard', meta: 'Electrical • Auto-flagged', pct: 100, badge: 'Urgent' },
      { label: 'Washroom Tap Leakage • B-101', meta: 'Plumbing • In Progress', pct: 65, badge: 'High' },
      { label: '3rd Floor Wi-Fi Intermittent', meta: 'Internet / Wi-Fi', pct: 45, badge: 'Medium' },
      { label: 'Loose Study Chair Bolt', meta: 'Furniture • Scheduled', pct: 25, badge: 'Low' },
    ],
  },
  {
    id: 'resident',
    label: 'Resident Portal',
    eyebrow: 'RESIDENT EXPERIENCE',
    title: 'A modern self-service home for every student.',
    description:
      'Give residents one clean portal to view their assigned room and roommates, settle pending invoices, print official receipts, track grievances, and read pinned block notices.',
    bullets: [
      'Dedicated role-scoped student dashboard & profile',
      'Instant fee payment & downloadable receipt history',
      'Direct maintenance ticket filing with AI Auto-Classify',
      'Real-time pinned campus announcements & alerts',
    ],
    cta: 'Try Student Portal',
    previewTitle: 'Resident Self-Service',
    previewRows: [
      { label: 'Assigned Room & Roommates', meta: 'Room A-101 • Block A', pct: 100, badge: 'Active' },
      { label: 'Fee Clearance Status', meta: 'All semester dues verified', pct: 92, badge: 'Current' },
      { label: 'Open Maintenance Requests', meta: 'Real-time status tracking', pct: 70, badge: 'Live' },
      { label: 'Campus Notice Alerts', meta: 'Pinned rules & mess updates', pct: 85, badge: 'Synced' },
    ],
  },
];

const AI_SAMPLES = [
  {
    id: 'spark',
    prompt: 'Sparks coming from the fan switchboard in Room A-204',
    category: 'Electrical',
    priority: 'Urgent',
    emergency: true,
    confidence: '97%',
  },
  {
    id: 'leak',
    prompt: 'Bathroom tap is leaking heavily and flooding the floor',
    category: 'Plumbing',
    priority: 'High',
    emergency: false,
    confidence: '94%',
  },
  {
    id: 'wifi',
    prompt: 'Wi-Fi keeps disconnecting during evening study hours',
    category: 'Internet / Wi-Fi',
    priority: 'Medium',
    emergency: false,
    confidence: '92%',
  },
  {
    id: 'chair',
    prompt: 'One screw is slightly loose on my study desk drawer',
    category: 'Furniture',
    priority: 'Low',
    emergency: false,
    confidence: '89%',
  },
];

const SOLUTIONS = [
  {
    icon: GraduationCap,
    title: 'University Hostels',
    desc: 'Built for semester-based intakes, high-volume room allotments, and academic term fee cycles.',
  },
  {
    icon: Home,
    title: 'PG & Co-Living',
    desc: 'Streamline bed inventory, monthly billing, digital receipts, and housekeeping across floors.',
  },
  {
    icon: Building2,
    title: 'Boys & Girls Blocks',
    desc: 'Isolate blocks, wardens, occupancy reports, and targeted notice broadcasts cleanly.',
  },
  {
    icon: Briefcase,
    title: 'Executive Suites',
    desc: 'Manage premium single-occupancy rooms with amenity configurations and custom fee tiers.',
  },
  {
    icon: Users,
    title: 'Scholars Quarters',
    desc: 'Track visiting fellows, research residents, flexible stays, and automated checkout releases.',
  },
  {
    icon: Layers,
    title: 'Multi-Campus Groups',
    desc: 'Centralized operations command designed to scale seamlessly from one hostel to many.',
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role, login } = useAuth();
  const { addToast } = useToast();

  const [activeTabId, setActiveTabId] = useState('allotment');
  const [selectedSampleId, setSelectedSampleId] = useState('spark');
  const [isLaunchingDemo, setIsLaunchingDemo] = useState(false);

  const activeTab = OXP_TABS.find((t) => t.id === activeTabId) || OXP_TABS[0];
  const activeSample = AI_SAMPLES.find((s) => s.id === selectedSampleId) || AI_SAMPLES[0];

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLaunchDemo = async (targetRole = 'admin') => {
    if (isAuthenticated) {
      navigate(role === 'admin' ? '/' : '/portal');
      return;
    }

    setIsLaunchingDemo(true);
    try {
      const email = targetRole === 'admin' ? 'admin@hostel.com' : 'rahul@student.com';
      const password = targetRole === 'admin' ? 'admin123' : 'student123';
      const user = await login(email, password);
      addToast(`Signed in to live demo as ${user.name}`, 'success');
      navigate(targetRole === 'admin' ? '/' : '/portal');
    } catch {
      navigate('/login');
    } finally {
      setIsLaunchingDemo(false);
    }
  };

  return (
    <div className="eh-page">
      {/* Top Announcement Bar */}
      <div className="eh-announce">
        <span className="eh-announce-pill">2026 Release</span>
        <span>
          HostelHub Residence Platform — unified room allotment, fee ledgers, and smart ticket routing.
        </span>
        <button
          type="button"
          onClick={() => scrollTo('platform')}
          className="eh-announce-link"
        >
          See what&apos;s included <ArrowRight size={13} />
        </button>
      </div>

      {/* Sticky Top Navbar */}
      <header className="eh-nav">
        <div className="eh-nav-inner">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', cursor: 'pointer' }}
          >
            <BrandMark size={38} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 900, letterSpacing: '-0.03em', color: '#0b1221', lineHeight: 1 }}>
                HostelHub
              </div>
              <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b7280', marginTop: '2px' }}>
                Residence OXP
              </div>
            </div>
          </button>

          <nav className="eh-nav-links" aria-label="Main navigation">
            <span className="eh-nav-link" onClick={() => scrollTo('platform')}>Platform</span>
            <span className="eh-nav-link" onClick={() => scrollTo('layered-ai')}>Operations</span>
            <span className="eh-nav-link" onClick={() => scrollTo('solutions')}>Solutions</span>
            <span className="eh-nav-link" onClick={() => scrollTo('analytics')}>Reporting</span>
            <span className="eh-nav-link" onClick={() => scrollTo('reviews')}>Customers</span>
          </nav>

          <div className="eh-nav-actions">
            {isAuthenticated ? (
              <button
                type="button"
                className="eh-btn eh-btn-red"
                onClick={() => navigate(role === 'admin' ? '/' : '/portal')}
              >
                Open Console <ArrowRight size={16} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="eh-btn eh-btn-ghost"
                  onClick={() => navigate('/login')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="eh-btn eh-btn-red"
                  onClick={() => handleLaunchDemo('admin')}
                  disabled={isLaunchingDemo}
                >
                  {isLaunchingDemo ? 'Launching...' : 'Watch Live Demo'}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="eh-hero">
        <div className="eh-container">
          <div className="eh-eyebrow">
            Residence Operations Platform
          </div>

          <h1 className="eh-hero-title">
            The operating system for{' '}
            <span className="eh-hero-accent">campus</span> property management.
          </h1>

          <p className="eh-hero-subtitle">
            Manage room allotments, fee ledgers, printable receipts, and maintenance requests from one connected system built for wardens and residents.
          </p>

          <div className="eh-hero-ctas">
            <button
              type="button"
              className="eh-btn eh-btn-red"
              style={{ padding: '0.9rem 1.85rem', fontSize: '0.98rem' }}
              onClick={() => handleLaunchDemo('admin')}
              disabled={isLaunchingDemo}
            >
              {isLaunchingDemo ? 'Starting Demo...' : 'Launch Warden Demo'}
              <ArrowRight size={17} />
            </button>
            <button
              type="button"
              className="eh-btn eh-btn-dark-outline"
              style={{ padding: '0.9rem 1.75rem', fontSize: '0.98rem' }}
              onClick={() => handleLaunchDemo('student')}
            >
              Try Resident Portal
            </button>
          </div>

          {/* Interactive Browser-Framed Product Preview */}
          <div className="eh-mockup-frame">
            <div className="eh-mockup-bar">
              <span className="eh-dot" style={{ background: '#ef4444' }} />
              <span className="eh-dot" style={{ background: '#f59e0b' }} />
              <span className="eh-dot" style={{ background: '#10b981' }} />
              <span className="eh-mockup-url">app.hostelhub.campus / command-center</span>
            </div>

            <div className="eh-mockup-body">
              <div className="eh-mockup-sidebar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem', padding: '0 0.4rem' }}>
                  <BrandMark size={26} />
                  <span style={{ color: '#fff', fontWeight: 800, fontSize: '0.92rem' }}>HostelHub</span>
                </div>
                <div className="eh-mockup-nav-item active"><BarChart3 size={14} color="#ff5c61" /> Dashboard</div>
                <div className="eh-mockup-nav-item"><Users size={14} /> Residents</div>
                <div className="eh-mockup-nav-item"><BedDouble size={14} /> Hostel Rooms</div>
                <div className="eh-mockup-nav-item"><KeyRound size={14} /> Allotments</div>
                <div className="eh-mockup-nav-item"><Receipt size={14} /> Fee Ledger</div>
                <div className="eh-mockup-nav-item"><Wrench size={14} /> Maintenance</div>
                <div className="eh-mockup-nav-item"><Bell size={14} /> Notices</div>
              </div>

              <div className="eh-mockup-main">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0b1221' }}>Hostel Operations Command</div>
                    <div style={{ fontSize: '0.73rem', color: '#6b7280' }}>Academic Term 2025-26 • Real-time sync active</div>
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#047857', background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '0.25rem 0.65rem', borderRadius: '9999px' }}>
                    ● System Operational
                  </span>
                </div>

                <div className="eh-mockup-kpi-row">
                  <div className="eh-mockup-kpi">
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Bed Occupancy</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0b1221', marginTop: '0.2rem' }}>88.4%</div>
                    <div style={{ fontSize: '0.72rem', color: '#047857', fontWeight: 700 }}>↑ +6.2% this term</div>
                  </div>
                  <div className="eh-mockup-kpi" style={{ borderTopColor: '#0b1221' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Fees Collected</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0b1221', marginTop: '0.2rem' }}>₹4.8L</div>
                    <div style={{ fontSize: '0.72rem', color: '#374151', fontWeight: 600 }}>92% invoiced settled</div>
                  </div>
                  <div className="eh-mockup-kpi" style={{ borderTopColor: '#047857' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Open Requests</div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0b1221', marginTop: '0.2rem' }}>96%</div>
                    <div style={{ fontSize: '0.72rem', color: '#e42127', fontWeight: 700 }}>Auto-routed on intake</div>
                  </div>
                </div>

                <div className="eh-mockup-panel-row">
                  <div className="eh-mockup-card">
                    <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#0b1221', marginBottom: '0.75rem' }}>
                      Monthly Revenue Collection
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.6rem', height: '92px' }}>
                      {[46, 58, 72, 66, 86, 94].map((h, i) => (
                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem', height: '100%', justifyContent: 'flex-end' }}>
                          <div
                            style={{
                              width: '100%',
                              height: `${h}%`,
                              borderRadius: '6px 6px 0 0',
                              background: i === 5 ? '#e42127' : '#0b1221',
                              opacity: i === 5 ? 1 : 0.85,
                            }}
                          />
                          <span style={{ fontSize: '0.64rem', color: '#6b7280', fontWeight: 600 }}>
                            {['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'][i]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="eh-mockup-card">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.7rem' }}>
                      <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#0b1221' }}>Maintenance Queue</span>
                      <Wrench size={14} color="#e42127" />
                    </div>
                    {[
                      { title: 'Switchboard spark', tag: 'Urgent', col: '#e42127' },
                      { title: 'Washroom tap leak', tag: 'High', col: '#b45309' },
                      { title: 'Wi-Fi drop Floor 3', tag: 'Medium', col: '#0b1221' },
                    ].map((t) => (
                      <div key={t.title} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.42rem 0', borderBottom: '1px solid #f3f4f6', fontSize: '0.74rem' }}>
                        <span style={{ color: '#374151', fontWeight: 600 }}>{t.title}</span>
                        <span style={{ color: t.col, fontWeight: 800, fontSize: '0.68rem' }}>{t.tag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics / Trust Band */}
      <section className="eh-trust">
        <div className="eh-container">
          <div className="eh-metrics-grid">
            <div>
              <div className="eh-metric-val">4+</div>
              <div className="eh-metric-lbl">Integrated Residence Blocks</div>
            </div>
            <div>
              <div className="eh-metric-val">99.9%</div>
              <div className="eh-metric-lbl">Real-Time Bed Sync Accuracy</div>
            </div>
            <div>
              <div className="eh-metric-val">24/7</div>
              <div className="eh-metric-lbl">AI-Routed Ticket Classification</div>
            </div>
            <div>
              <div className="eh-metric-val">&lt; 2s</div>
              <div className="eh-metric-lbl">Official Fee Receipt Generation</div>
            </div>
          </div>
        </div>
      </section>

      {/* Operations Experience Platform (OXP) Tabbed Section */}
      <section id="platform" className="eh-section">
        <div className="eh-container">
          <div className="eh-section-header">
            <div className="eh-eyebrow">HostelHub OXP</div>
            <h2 className="eh-section-title">Everything your hostel runs on. One connected platform.</h2>
            <p className="eh-section-sub">
              Replace disconnected spreadsheets and paper registers with one streamlined operating system for staff and students.
            </p>
          </div>

          <div className="eh-tabs">
            {OXP_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`eh-tab ${activeTabId === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTabId(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="eh-tab-panel">
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#e42127', letterSpacing: '0.09em', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
                {activeTab.eyebrow}
              </div>
              <h3 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0b1221', lineHeight: 1.15, letterSpacing: '-0.03em', marginBottom: '0.85rem' }}>
                {activeTab.title}
              </h3>
              <p style={{ color: '#4b5563', fontSize: '0.98rem', lineHeight: 1.6, marginBottom: '1.35rem' }}>
                {activeTab.description}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.75rem' }}>
                {activeTab.bullets.map((b) => (
                  <div key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.91rem', color: '#1f2937', fontWeight: 500 }}>
                    <CheckCircle2 size={17} color="#e42127" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="eh-btn eh-btn-red"
                onClick={() => handleLaunchDemo(activeTab.id === 'resident' ? 'student' : 'admin')}
              >
                {activeTab.cta} <ArrowRight size={16} />
              </button>
            </div>

            <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '16px', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0b1221' }}>{activeTab.previewTitle}</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#e42127', background: '#fef2f2', padding: '0.2rem 0.6rem', borderRadius: '9999px' }}>
                  Live Preview
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                {activeTab.previewRows.map((row) => (
                  <div key={row.label} style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '0.9rem 1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0b1221' }}>{row.label}</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: row.badge === 'Urgent' ? '#e42127' : '#0b1221', background: row.badge === 'Urgent' ? '#fef2f2' : '#f3f4f6', padding: '0.18rem 0.55rem', borderRadius: '9999px' }}>
                        {row.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#6b7280', marginBottom: '0.45rem' }}>{row.meta}</div>
                    <div style={{ height: '6px', background: '#e5e7eb', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{ width: `${row.pct}%`, height: '100%', background: row.badge === 'Urgent' ? '#e42127' : '#0b1221', borderRadius: '9999px' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Operations Automation Section */}
      <section id="layered-ai" className="eh-section eh-section-dark">
        <div className="eh-container">
          <div className="eh-section-header">
            <div style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#ff5c61', marginBottom: '0.85rem' }}>
              Smart Operations
            </div>
            <h2 className="eh-section-title">Built-in automation for everyday hostel work.</h2>
            <p className="eh-section-sub">
              Route maintenance tickets by category and urgency, answer resident inquiries from live records, and flag overdue accounts automatically.
            </p>
          </div>

          <div className="eh-ai-grid">
            <div className="eh-ai-card">
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(228, 33, 39, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <Wrench size={20} color="#ff5c61" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.5rem' }}>Ticket Classification</h3>
              <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                Categorizes incoming complaints into Electrical, Plumbing, Wi-Fi, Furniture, or Mess with priority scoring.
              </p>
            </div>

            <div className="eh-ai-card">
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(228, 33, 39, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <Users size={20} color="#ff5c61" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.5rem' }}>Resident Help Desk</h3>
              <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                Answers student and warden questions directly from live room, fee, notice, and ticket records.
              </p>
            </div>

            <div className="eh-ai-card">
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(228, 33, 39, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <ShieldCheck size={20} color="#ff5c61" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.5rem' }}>Urgent Escalation</h3>
              <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                Identifies electrical hazards, leaks, or lockouts immediately so maintenance staff can respond first.
              </p>
            </div>
          </div>

          {/* Interactive Triage Preview */}
          <div className="eh-ai-demo">
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#ff8a8e', marginBottom: '0.55rem' }}>
                Live Ticket Routing Example
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.85rem' }}>
                Select a sample issue to see how HostelHub routes it:
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {AI_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setSelectedSampleId(sample.id)}
                    style={{
                      textAlign: 'left',
                      padding: '0.75rem 1rem',
                      borderRadius: '10px',
                      border: selectedSampleId === sample.id ? '1.5px solid #e42127' : '1px solid rgba(255,255,255,0.12)',
                      background: selectedSampleId === sample.id ? 'rgba(228, 33, 39, 0.18)' : 'rgba(255,255,255,0.04)',
                      color: '#f8fafc',
                      fontSize: '0.86rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    &ldquo;{sample.prompt}&rdquo;
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: '#0f182c', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '1.4rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#94a3b8' }}>
                  Routing Decision
                </span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#ff5c61' }}>Instant</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '0.9rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.8rem', borderRadius: '10px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Category</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff', marginTop: '0.2rem' }}>{activeSample.category}</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.8rem', borderRadius: '10px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Priority</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: activeSample.priority === 'Urgent' ? '#ff5c61' : '#ffffff', marginTop: '0.2rem' }}>
                    {activeSample.priority}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#cbd5e1', paddingTop: '0.5rem' }}>
                <span>Emergency flag: <strong style={{ color: activeSample.emergency ? '#ff5c61' : '#34d399' }}>{activeSample.emergency ? 'TRUE — Escalate' : 'FALSE'}</strong></span>
                <span>Confidence: <strong>{activeSample.confidence}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions Matrix Grid */}
      <section id="solutions" className="eh-section eh-section-muted">
        <div className="eh-container">
          <div className="eh-section-header">
            <div className="eh-eyebrow">Built For Every Campus</div>
            <h2 className="eh-section-title">One platform, tailored to every residence model.</h2>
            <p className="eh-section-sub">
              Whether managing a single college block or multi-campus student housing, HostelHub adapts to your occupancy and billing rules.
            </p>
          </div>

          <div className="eh-solutions-grid">
            {SOLUTIONS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="eh-sol-card">
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#fef2f2', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <Icon size={21} color="#e42127" />
                </div>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 800, color: '#0b1221', marginBottom: '0.45rem' }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: 1.55 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Analytics Split Section */}
      <section id="analytics" className="eh-section">
        <div className="eh-container">
          <div className="eh-split">
            <div>
              <div className="eh-eyebrow">Business Intelligence</div>
              <h2 className="eh-section-title" style={{ textAlign: 'left' }}>
                See every bed, rupee, and open ticket in real time.
              </h2>
              <p className="eh-section-sub" style={{ marginBottom: '1.6rem' }}>
                No more end-of-month manual reconciliation. HostelHub delivers live occupancy rates, revenue collection curves, and unresolved ticket bottlenecks right on your command dashboard.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.75rem' }}>
                {[
                  'One-click CSV export for student rosters and directories',
                  'Instant KPI tracking for vacant beds & overdue invoices',
                  'Complete dark and light mode across every screen',
                ].map((item) => (
                  <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.93rem', fontWeight: 600, color: '#111827' }}>
                    <CheckCircle2 size={17} color="#e42127" />
                    {item}
                  </div>
                ))}
              </div>
              <button type="button" className="eh-btn eh-btn-red" onClick={() => handleLaunchDemo('admin')}>
                Launch Analytics Dashboard <ArrowRight size={16} />
              </button>
            </div>

            <div style={{ background: '#0b1221', borderRadius: '20px', padding: '2rem', color: '#ffffff', boxShadow: '0 24px 48px -16px rgba(11,18,33,0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.4rem' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', fontWeight: 700 }}>
                    Portfolio Performance
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 900, marginTop: '0.2rem' }}>Live Campus Health</div>
                </div>
                <BarChart3 size={22} color="#ff5c61" />
              </div>

              {[
                { label: 'Bed Occupancy Rate', val: '88.4%', pct: 88, col: '#e42127' },
                { label: 'Fee Collection Progress', val: '92.0%', pct: 92, col: '#10b981' },
                { label: 'Tickets Resolved on Time', val: '84.5%', pct: 85, col: '#ffffff' },
              ].map((m) => (
                <div key={m.label} style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.45rem' }}>
                    <span style={{ color: '#cbd5e1', fontWeight: 600 }}>{m.label}</span>
                    <span style={{ fontWeight: 800, color: '#ffffff' }}>{m.val}</span>
                  </div>
                  <div style={{ height: '9px', background: 'rgba(255,255,255,0.1)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{ width: `${m.pct}%`, height: '100%', background: m.col, borderRadius: '9999px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial & Outcome Stats */}
      <section id="reviews" className="eh-section eh-section-muted">
        <div className="eh-container">
          <div style={{ maxWidth: '880px', margin: '0 auto', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '20px', padding: '2.75rem', textAlign: 'center', boxShadow: '0 14px 36px -18px rgba(11,18,33,0.12)' }}>
            <div style={{ display: 'inline-flex', gap: '4px', marginBottom: '1.1rem' }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={18} fill="#e42127" color="#e42127" />
              ))}
            </div>
            <blockquote style={{ fontSize: 'clamp(1.15rem, 2vw, 1.5rem)', fontWeight: 700, color: '#0b1221', lineHeight: 1.45, letterSpacing: '-0.02em', marginBottom: '1.4rem' }}>
              &ldquo;HostelHub cut our semester allotment and fee receipt workload from days down to minutes. Students love checking their rooms and filing smart maintenance tickets in one place.&rdquo;
            </blockquote>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0b1221' }}>Dr. Rajesh Kulkarni</div>
            <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '2rem' }}>Chief Warden • Campus Residence Operations</div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem' }}>
              <div>
                <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#e42127' }}>-68%</div>
                <div style={{ fontSize: '0.78rem', color: '#4b5563', fontWeight: 600 }}>Faster ticket triage</div>
              </div>
              <div>
                <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#0b1221' }}>3.2x</div>
                <div style={{ fontSize: '0.78rem', color: '#4b5563', fontWeight: 600 }}>Quicker fee collection</div>
              </div>
              <div>
                <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#047857' }}>100%</div>
                <div style={{ fontSize: '0.78rem', color: '#4b5563', fontWeight: 600 }}>Digital printable receipts</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Conversion CTA Band */}
      <section className="eh-section" style={{ paddingBottom: '1.5rem' }}>
        <div className="eh-container">
          <div className="eh-cta-band">
            <h2 style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.7rem)', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: '0.85rem' }}>
              Ready to modernize your hostel operations?
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.02rem', maxWidth: '580px', margin: '0 auto 2rem' }}>
              Step inside the live Warden Command Center or experience the Resident Portal immediately — zero setup required.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="eh-btn eh-btn-red"
                style={{ padding: '0.9rem 1.85rem' }}
                onClick={() => handleLaunchDemo('admin')}
              >
                Launch Warden Console <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="eh-btn eh-btn-white-outline"
                style={{ padding: '0.9rem 1.75rem' }}
                onClick={() => handleLaunchDemo('student')}
              >
                Open Resident Portal
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Comprehensive Multi-Column Footer */}
      <footer className="eh-footer">
        <div className="eh-container">
          <div className="eh-footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '1rem' }}>
                <BrandMark size={36} />
                <div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#ffffff', lineHeight: 1 }}>HostelHub</div>
                  <div style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', marginTop: '2px' }}>
                    Residence OXP
                  </div>
                </div>
              </div>
              <p style={{ fontSize: '0.86rem', lineHeight: 1.6, maxWidth: '280px', marginBottom: '1rem' }}>
                The unified operating platform for campus hostels, student housing, automated fee ledgers, and AI-routed maintenance.
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#ffffff', fontSize: '0.84rem', fontWeight: 600 }}>
                <PhoneCall size={14} color="#ff5c61" />
                +91 (0) 11 2345 6789
              </div>
            </div>

            <div>
              <div className="eh-footer-heading">Platform</div>
              <span className="eh-footer-link" onClick={() => scrollTo('platform')}>Room Inventory</span>
              <span className="eh-footer-link" onClick={() => scrollTo('platform')}>Smart Allotments</span>
              <span className="eh-footer-link" onClick={() => scrollTo('platform')}>Fee &amp; Ledger ERP</span>
              <span className="eh-footer-link" onClick={() => scrollTo('layered-ai')}>Layered AI Triage</span>
            </div>

            <div>
              <div className="eh-footer-heading">Solutions</div>
              <span className="eh-footer-link" onClick={() => scrollTo('solutions')}>University Hostels</span>
              <span className="eh-footer-link" onClick={() => scrollTo('solutions')}>PG &amp; Co-Living</span>
              <span className="eh-footer-link" onClick={() => scrollTo('solutions')}>Executive Suites</span>
              <span className="eh-footer-link" onClick={() => scrollTo('solutions')}>Scholars Quarters</span>
            </div>

            <div>
              <div className="eh-footer-heading">Resources</div>
              <span className="eh-footer-link" onClick={() => scrollTo('analytics')}>Live Analytics</span>
              <span className="eh-footer-link" onClick={() => scrollTo('reviews')}>Customer Stories</span>
              <span className="eh-footer-link" onClick={() => navigate('/register')}>Create Account</span>
            </div>

            <div>
              <div className="eh-footer-heading">Portals</div>
              <span className="eh-footer-link" onClick={() => handleLaunchDemo('admin')}>Warden Console</span>
              <span className="eh-footer-link" onClick={() => handleLaunchDemo('student')}>Resident Portal</span>
              <span className="eh-footer-link" onClick={() => navigate('/login')}>Sign In</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingTop: '1.75rem', fontSize: '0.8rem' }}>
            <span>© 2026 HostelHub Operations Platform. All rights reserved.</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#34d399', fontWeight: 600 }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#34d399' }} />
              All systems operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
