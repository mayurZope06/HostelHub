import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandMark from '../components/common/BrandMark';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  User,
  KeyRound,
  Receipt,
  Wrench,
  CheckCircle2,
} from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const user = await login(email, password);
      addToast(`Welcome back, ${user.name}!`, 'success');
      if (user.role === 'admin') {
        navigate('/');
      } else {
        navigate('/portal');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Invalid email or password', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickLogin = (quickEmail, quickPassword) => {
    setEmail(quickEmail);
    setPassword(quickPassword);
  };

  return (
    <div className="entrata-auth-page">
      {/* Left Entrata-Style Midnight Navy Hero Showcase */}
      <section className="entrata-auth-hero">
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <BrandMark size={44} />
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, letterSpacing: '-0.03em', color: '#FFFFFF', lineHeight: 1.05 }}>
              HostelHub
            </div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#94a3b8' }}>
              Residence Operations Platform
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, maxWidth: '560px', margin: '3rem 0' }}>
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#ff5c61',
              marginBottom: '1rem',
            }}
          >
            HostelHub Platform
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.2rem, 3.6vw, 3.25rem)',
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: '-0.035em',
              color: '#FFFFFF',
              marginBottom: '1.15rem',
            }}
          >
            Property &amp; residence management,{' '}
            <span style={{ color: '#ff4d52' }}>unified</span>.
          </h1>

          <p style={{ fontSize: '1.02rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '2rem', maxWidth: '500px' }}>
            Manage room allotments, automated fee ledgers, printable receipts, and maintenance tickets in one place.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.85rem' }}>
            {[
              { icon: KeyRound, title: 'Room Allotment', sub: 'Live bed sync' },
              { icon: Receipt, title: 'Fee Ledgers', sub: 'Instant receipts' },
              { icon: Wrench, title: 'Maintenance', sub: 'Ticket tracking' },
            ].map(({ icon: Icon, title, sub }) => (
              <div
                key={title}
                style={{
                  padding: '0.95rem 1rem',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <Icon size={18} color="#ff5c61" style={{ marginBottom: '0.5rem' }} />
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#FFFFFF' }}>{title}</div>
                <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '0.15rem' }}>{sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: '1.4rem',
            flexWrap: 'wrap',
            fontSize: '0.8rem',
            color: '#94a3b8',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '1.25rem',
          }}
        >
          {['Role-Based Access', 'Real-Time Occupancy', '24/7 Duty Support'].map((item) => (
            <span key={item} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle2 size={14} color="#ff5c61" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Right Sign-In Card Panel */}
      <section className="entrata-auth-panel">
        <div
          className="card"
          style={{
            width: '100%',
            maxWidth: '440px',
            padding: '2.5rem',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-xl)',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
          }}
        >
          <div style={{ marginBottom: '1.75rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
              Sign in to HostelHub
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.3rem' }}>
              Enter your campus credentials or pick a demo account below.
            </p>
          </div>

          {/* 1-Click Demo Profiles */}
          <div
            style={{
              background: 'var(--bg-primary)',
              padding: '0.95rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              border: '1px solid var(--border-color)',
            }}
          >
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: '#E42127',
                marginBottom: '0.6rem',
              }}
            >
              Quick Demo Access
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.55rem' }}>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@hostel.com', 'admin123')}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.77rem', borderLeft: '3px solid #E42127', borderRadius: '8px' }}
              >
                <ShieldCheck size={14} color="#E42127" />
                Warden (Admin)
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('rahul@student.com', 'student123')}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.77rem', borderLeft: '3px solid #047857', borderRadius: '8px' }}
              >
                <User size={14} color="#047857" />
                Rahul (Resident)
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@hostel.com"
                    required
                    className="form-input"
                    style={{ paddingLeft: '2.6rem' }}
                  />
                  <Mail
                    size={17}
                    style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="form-input"
                    style={{ paddingLeft: '2.6rem' }}
                  />
                  <Lock
                    size={17}
                    style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary"
                style={{ padding: '0.88rem', width: '100%', fontSize: '0.95rem', marginTop: '0.35rem' }}
              >
                {isSubmitting ? 'Authenticating...' : 'Sign In'}
                <ArrowRight size={17} />
              </button>
            </div>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.65rem', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            New resident student?{' '}
            <Link to="/register" style={{ color: '#E42127', fontWeight: 700 }}>
              Create account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;
