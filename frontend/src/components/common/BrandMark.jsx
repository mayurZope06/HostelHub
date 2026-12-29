import React from 'react';

const BrandMark = ({ size = 40 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: Math.round(size * 0.24),
      background: '#E42127',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 8px 20px -4px rgba(228, 33, 39, 0.45)',
      flexShrink: 0,
    }}
  >
    <svg
      width={Math.round(size * 0.58)}
      height={Math.round(size * 0.58)}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Stylized H + key emblem inspired by Entrata's geometric property mark */}
      <path d="M5 4V20" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M19 4V20" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M5 12H19" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="12" cy="6.2" r="2.1" fill="#FFFFFF" />
    </svg>
  </div>
);

export default BrandMark;
