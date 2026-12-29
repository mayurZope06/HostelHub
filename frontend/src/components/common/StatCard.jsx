import React from 'react';

const StatCard = ({ title, value, subtext, icon: Icon, color = '#E42127', trend }) => {
  const rgb = color.startsWith('#') ? hexToRgb(color) : '228, 33, 39';
  const isPositive = trend && trend.startsWith('+');

  return (
    <div
      className="stat-card"
      style={{
        '--accent-bar': color,
        padding: '1.35rem 1.45rem',
        borderRadius: '14px',
      }}
    >
      <div className="stat-header" style={{ marginBottom: '0.65rem' }}>
        <span
          className="stat-label"
          style={{
            fontSize: '0.7rem',
            fontWeight: 800,
            letterSpacing: '0.07em',
          }}
        >
          {title}
        </span>
        <div
          className="stat-icon"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: `rgba(${rgb}, 0.1)`,
            color,
          }}
        >
          {Icon && <Icon size={19} />}
        </div>
      </div>

      <div>
        <div
          className="stat-value"
          style={{
            fontSize: '2rem',
            fontWeight: 900,
            letterSpacing: '-0.035em',
            fontVariantNumeric: 'tabular-nums',
            marginBottom: '0.4rem',
          }}
        >
          {value}
        </div>
        {subtext && (
          <div className="stat-subtext" style={{ fontSize: '0.79rem', flexWrap: 'wrap', gap: '0.45rem' }}>
            {trend && (
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  padding: '0.14rem 0.5rem',
                  borderRadius: '9999px',
                  background: isPositive ? 'var(--success-bg)' : 'var(--danger-bg)',
                  color: isPositive ? 'var(--success)' : 'var(--danger)',
                  border: `1px solid ${isPositive ? 'var(--success-border)' : 'var(--danger-border)'}`,
                }}
              >
                {trend}
              </span>
            )}
            <span style={{ color: 'var(--text-muted)' }}>{subtext}</span>
          </div>
        )}
      </div>
    </div>
  );
};

function hexToRgb(hex) {
  let c = hex.substring(1);
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const num = parseInt(c, 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export default StatCard;
