import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BrandMark from '../components/common/BrandMark';
import { User, Mail, Lock, Phone, ArrowRight, CheckCircle2 } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'student',
    studentRegistrationNumber: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      addToast('Passwords do not match', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await register(formData);
      addToast(`Account created successfully! Welcome, ${user.name}`, 'success');
      if (user.role === 'admin') {
        navigate('/');
      } else {
        navigate('/portal');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="entrata-auth-page">
      {/* Left Entrata-Style Midnight Navy Hero */}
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

        <div style={{ position: 'relative', zIndex: 2, maxWidth: '520px', margin: '3rem 0' }}>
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
            Resident Onboarding
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.1rem, 3.4vw, 3rem)',
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: '-0.035em',
              color: '#FFFFFF',
              marginBottom: '1rem',
            }}
          >
            Get started with{' '}
            <span style={{ color: '#ff4d52' }}>seamless</span> hostel living.
          </h1>
          <p style={{ fontSize: '1rem', color: '#cbd5e1', lineHeight: 1.6 }}>
            Access your allotted room details, pay invoices online, download official fee receipts, and submit maintenance tickets in seconds.
          </p>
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
          {['Instant Portal Access', 'Printable Receipts', 'AI Ticket Routing'].map((item) => (
            <span key={item} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle2 size={14} color="#ff5c61" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Right Register Panel */}
      <section className="entrata-auth-panel">
        <div
          className="card"
          style={{
            width: '100%',
            maxWidth: '500px',
            padding: '2.35rem',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-xl)',
          }}
        >
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Create Account</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
              Register to manage your campus residence and services.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Rahul Sharma"
                    required
                    className="form-input"
                    style={{ paddingLeft: '2.5rem' }}
                  />
                  <User size={17} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@university.edu"
                    required
                    className="form-input"
                    style={{ paddingLeft: '2.5rem' }}
                  />
                  <Mail size={17} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className="form-input"
                      style={{ paddingLeft: '2.5rem' }}
                    />
                    <Phone size={17} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Account Role</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="student">Resident Student</option>
                    <option value="admin">Hostel Warden / Admin</option>
                  </select>
                </div>
              </div>

              {formData.role === 'student' && (
                <div className="form-group">
                  <label className="form-label">Student Reg Number (Optional)</label>
                  <input
                    type="text"
                    name="studentRegistrationNumber"
                    value={formData.studentRegistrationNumber}
                    onChange={handleChange}
                    placeholder="e.g. HST-2025-001"
                    className="form-input"
                  />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min 6 chars"
                      required
                      minLength={6}
                      className="form-input"
                      style={{ paddingLeft: '2.5rem' }}
                    />
                    <Lock size={17} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repeat password"
                      required
                      minLength={6}
                      className="form-input"
                      style={{ paddingLeft: '2.5rem' }}
                    />
                    <Lock size={17} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary"
                style={{ padding: '0.85rem', width: '100%', fontSize: '0.95rem', marginTop: '0.6rem' }}
              >
                {isSubmitting ? 'Registering...' : 'Create Account'}
                <ArrowRight size={17} />
              </button>
            </div>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#E42127', fontWeight: 700 }}>
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Register;
