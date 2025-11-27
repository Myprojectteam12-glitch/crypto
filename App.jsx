import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import {
  Activity,
  TrendingUp,
  Newspaper,
  Brain,
  RefreshCw,
  Shield,
  BarChart3,
  Bell,
  Wallet,
  Zap,
  AlertTriangle,
  User,
  HeartPulse,
  LayoutDashboard,
  LucideTrendingUpDown,
  Move3D,
  CrosshairIcon,
  BadgeDollarSign,
  ChartCandlestick,
  ArrowUpDown,
  ActivityIcon,
  Coins,
  FileEditIcon,
  Trash2,
  CheckCircle,
  BellRing,
  X,
  ChevronRight,
  Gauge,
  Clock,
  CloudOff,
  Target,
  LineChart,
  Cpu,
} from 'lucide-react';

// --- Configuration ---
const COINS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', color: '#F7931A' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', color: '#627EEA' },
  { id: 'solana', symbol: 'SOL', name: 'Solana', color: '#14F195' },
];

// --- Utilities ---
const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

// Utility to format timestamp (input expected in seconds)
const formatTimeAgo = (timestamp) => {
  const seconds = Math.floor((new Date() - timestamp * 1000) / 1000);
  let interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + 'h ago';
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + 'm ago';
  return Math.floor(seconds) + 's ago';
};

// Naive Sentiment Analysis for Real-Time News
const analyzeSentiment = (text) => {
  const t = text.toLowerCase();
  const positive = [
    'surge',
    'jump',
    'gain',
    'high',
    'bull',
    'adoption',
    'launch',
    'approve',
    'record',
    'etf',
    'rally',
    'soars',
    'buy',
  ];
  const negative = [
    'crash',
    'drop',
    'fall',
    'bear',
    'ban',
    'regulation',
    'hack',
    'scam',
    'sell',
    'down',
    'loss',
    'risk',
    'sue',
  ];

  if (positive.some((w) => t.includes(w))) return 'positive';
  if (negative.some((w) => t.includes(w))) return 'negative';
  return 'neutral';
};

// --- NEW: Impact Score for News (High / Medium / Low) ---
const impactScore = (title) => {
  const t = (title || '').toLowerCase();
  if (!t) return 'Low Impact';

  if (
    t.includes('etf') ||
    t.includes('approval') ||
    t.includes('ban') ||
    t.includes('lawsuit') ||
    t.includes('regulation') ||
    t.includes('hack') ||
    t.includes('hacked') ||
    t.includes('partnership') ||
    t.includes('acquisition') ||
    t.includes('merger')
  ) {
    return 'High Impact';
  }

  if (
    t.includes('upgrade') ||
    t.includes('update') ||
    t.includes('integration') ||
    t.includes('listing') ||
    t.includes('launch')
  ) {
    return 'Medium Impact';
  }

  return 'Low Impact';
};

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: '#0f172a',
          border: '1px solid #334155',
          padding: '12px',
          borderRadius: '8px',
        }}
      >
        <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>{label}</p>
        {payload.map((entry, index) => (
          <div
            key={index}
            style={{
              fontSize: '14px',
              color: entry.color || entry.stroke,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: entry.color || entry.stroke,
              }}
            ></span>
            {entry.name}: {formatCurrency(entry.value)}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// --- Auth Modal Component ---
const AuthModal = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(5px)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        className="glass-card"
        style={{
          padding: '2rem',
          width: '400px',
          maxWidth: '90vw',
          background:
            'linear-gradient(145deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.95))',
          border: '1px solid var(--accent-blue)',
          boxShadow: '0 10px 30px rgba(99, 102, 241, 0.3)',
          position: 'relative',
          transform: 'scale(1)',
          animation: 'fadeIn 0.3s ease-out',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '15px',
            right: '15px',
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '5px',
          }}
        >
          <X size={20} />
        </button>

        <h2
          style={{
            fontSize: '1.5rem',
            fontWeight: 700,
            margin: '0 0 1rem 0',
            color: 'white',
          }}
        >
          {isLogin ? 'Welcome Back !  ' : 'Create Account'}
        </h2>
        <p
          style={{
            color: 'var(--text-secondary)',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
          }}
        >
          {isLogin
            ? 'Sign in to access Cryptocurrency predictor feature.'
            : 'Join our platform today!'}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input type="email" className="cyber-input" placeholder="Email Address" required />
          <input type="password" className="cyber-input" placeholder="Password" required />
          {!isLogin && (
            <input
              type="password"
              className="cyber-input"
              placeholder="Confirm Password"
              required
            />
          )}

          <button
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', marginTop: '0.5rem' }}
            onClick={onClose}
          >
            <User size={16} /> {isLogin ? 'Login' : 'Sign Up'}
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent-blue)',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

// --- Model Health Component ---
const ModelHealthTab = ({ metrics, isConnected, systemDiagnostics }) => {
  const parseAccuracy = parseFloat(metrics.accuracy.replace('%', '')) / 100;

  // Calculate Overall Health Status
  const healthStatus = useMemo(() => {
    if (!isConnected) return { label: 'Disconnected', color: '#ef4444', icon: CloudOff };
    if (parseAccuracy > 0.9) return { label: 'Optimal', color: '#10b981', icon: CheckCircle };
    if (parseAccuracy > 0.75) return { label: 'Good', color: '#f59e0b', icon: AlertTriangle };
    return { label: 'Needs Retraining', color: '#ef4444', icon: Brain };
  }, [parseAccuracy, isConnected]);

  // LIVE DIAGNOSTICS LOGIC
  const liveDiagnostics = useMemo(() => {
    const { latency, driftStatus, lastSync } =
      systemDiagnostics || { latency: 0, driftStatus: 'Unknown', lastSync: Date.now() };

    // Calculate "Load" based on latency
    let loadStatus = 'Optimal';
    let loadColor = '#10b981'; // Green
    if (latency > 1500) {
      loadStatus = 'High Load';
      loadColor = '#ef4444';
    } else if (latency > 500) {
      loadStatus = 'Moderate';
      loadColor = '#f59e0b';
    }

    // Determine Drift Color
    const driftColor =
      driftStatus === 'Stable'
        ? '#10b981'
        : driftStatus === 'High Drift'
        ? '#ef4444'
        : '#f59e0b';

    return [
      {
        label: 'Data Latency',
        value: `${latency}ms`,
        icon: Clock,
        color: latency < 500 ? '#06b6d4' : '#f59e0b',
      },
      {
        label: 'System Load',
        value: loadStatus,
        icon: Cpu,
        color: loadColor,
      },
      {
        label: 'Data Drift Check',
        value: driftStatus,
        icon: Target,
        color: driftColor,
      },
      {
        label: 'Last Sync',
        value: formatTimeAgo(lastSync / 1000),
        icon: RefreshCw,
        color: '#6366f1',
      },
    ];
  }, [systemDiagnostics]);

  const performanceMetrics = [
    {
      label: 'RMSE (Root Mean Square Error)',
      value: metrics.rmse,
      icon: Zap,
      color: '#ef4444',
    },
    { label: 'MAE (Mean Absolute Error)', value: metrics.mae, icon: BarChart3, color: '#F7931A' },
    {
      label: 'Prediction Accuracy',
      value: metrics.accuracy,
      icon: Shield,
      color: healthStatus.color,
    },
  ];

  // --- NEW: Retraining Advisor ---
  const retrainAdvice = useMemo(() => {
    const driftVal = parseFloat(systemDiagnostics?.driftValue ?? 0);
    const accPct = parseFloat(metrics.accuracy);

    if (!isConnected) {
      return 'Model offline: verify API, data pipeline and credentials.';
    }

    if (driftVal > 5 || accPct < 70) {
      return '⚠ High drift / low accuracy — schedule full retraining on recent market data.';
    }

    if (driftVal > 2 || accPct < 80) {
      return '🟡 Moderate drift — monitor closely and consider partial retraining.';
    }

    return '✅ Model healthy — no immediate retraining required.';
  }, [systemDiagnostics, metrics, isConnected]);

  return (
    <div
      className="glass-card"
      style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column' }}
    >
      <h2
        style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          margin: '0 0 2rem 0',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: 'white',
        }}
      >
        <HeartPulse color={healthStatus.color} /> AI Model Health Status
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '2rem' }}>
        {/* Overall Status & Core Stats */}
        <div
          className="glass-card"
          style={{
            background: 'rgba(30, 41, 59, 0.9)',
            padding: '1.5rem',
            borderLeft: `4px solid ${healthStatus.color}`,
            cursor: 'default',
          }}
        >
          <h3
            style={{
              color: healthStatus.color,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              margin: '0 0 1.5rem 0',
              fontWeight: 700,
            }}
          >
            <healthStatus.icon size={24} /> {healthStatus.label}
          </h3>

          <div style={{ padding: '1rem 0', borderBottom: '1px solid #1e293b' }}>
            <div className="stat-label-small">Current Model Accuracy</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'white' }}>
              {metrics.accuracy}
            </div>
          </div>

          <div style={{ paddingTop: '1rem' }}>
            <div className="stat-label-small">Status Check</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 600, color: '#94a3b8' }}>
              {isConnected ? 'Operational' : 'Offline'}
            </div>
          </div>
        </div>

        {/* Detailed Metrics Grid */}
        <div>
          <h3 style={{ color: 'white', marginBottom: '1rem' }}>Performance Metrics</h3>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {performanceMetrics.map((item, index) => (
              <div
                key={index}
                className="glass-card"
                style={{ padding: '1rem', cursor: 'default' }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: item.color,
                    marginBottom: '0.5rem',
                  }}
                >
                  <item.icon size={16} />{' '}
                  <span className="stat-label-small">{item.label}</span>
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 600, color: 'white' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <h3 style={{ color: 'white', marginTop: '2rem', marginBottom: '1rem' }}>
            System Diagnostics (Live)
          </h3>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {liveDiagnostics.map((item, index) => (
              <div
                key={index}
                className="glass-card"
                style={{ padding: '1rem', cursor: 'default' }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: item.color,
                    marginBottom: '0.5rem',
                  }}
                >
                  <item.icon size={16} />{' '}
                  <span className="stat-label-small">{item.label}</span>
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'white' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div
        style={{
          marginTop: 'auto',
          borderTop: '1px solid #1e293b',
          paddingTop: '1.5rem',
        }}
      >
        <p
          style={{
            fontSize: '0.9rem',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <LineChart size={16} />
          Metrics update in real-time. Data drift is calculated as the deviation between live
          price and predicted trajectory:
          <span
            style={{
              color: 'white',
              fontFamily: 'monospace',
              marginLeft: '5px',
            }}
          >
            |Price - Prediction| / Price
          </span>
        </p>
        <p
          style={{
            fontSize: '0.9rem',
            marginTop: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: healthStatus.color,
          }}
        >
          <Brain size={16} />
          {retrainAdvice}
        </p>
      </div>
    </div>
  );
};

// --- Embedded CSS ---
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');

  :root {
    --bg-dark: #0f172a;
    --card-bg: rgba(30, 41, 59, 0.7);
    --card-border: rgba(148, 163, 184, 0.1);
    --text-primary: #f8fafc;
    --text-secondary: #94a3b8;
    --accent-blue: #6366f1;
    --accent-cyan: #06b6d4;
    --accent-green: #10b981;
    --accent-red: #ef4444;
  }

  body {
    background-color: #000000;
    color: var(--text-primary);
    font-family: 'Inter', sans-serif;
    margin: 0;
    overflow-x: hidden;
  }

  .dashboard-container {
    max-width: 100%;
    margin: 0 auto;
    padding: 1rem;
    min-height: 100vh;
  }

  .navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    background: #151D29;
    backdrop-filter: blur(12px);
    border-radius: 16px;
    border: 1px solid var(--card-border);
    margin-bottom: 1.5rem;
  }

  .brand {
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-weight: 700;
    font-size: 1.25rem;
    color: white;
  }

  .brand-icon {
    background: #6366f1; 
    padding: 6px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .nav-actions {
    display: flex;
    gap: 1rem;
    align-items: center;
    position: relative;
  }

  .nav-actions button {
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-weight: 500;
    cursor: pointer;
    padding: 0.5rem 1rem;
    border-radius: 8px;
    transition: all 0.2s;
    display: flex; 
    align-items: center;
    gap: 0.5rem;
    position: relative;
  }

  .nav-actions button.active, .nav-actions button:hover {
    color: white;
    background: rgba(255, 255, 255, 0.1);
  }

  .btn-primary {
    background: var(--accent-blue) !important;
    color: white !important;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    border: none;
    border-radius: 8px;
    padding: 0.5rem 1rem;
    font-weight: 500;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .glass-card {
    background: var(--card-bg);
    backdrop-filter: blur(12px);
    border: 1px solid var(--card-border);
    border-radius: 16px;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }

  .stat-label {
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .stat-value {
    font-size: 1.5rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .trend-tag {
    font-size: 0.75rem;
    padding: 2px 8px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 600;
  }

  .trend-up {
    background: rgba(16, 185, 129, 0.2);
    color: var(--accent-green);
  }
  
  .trend-down {
    background: rgba(239, 68, 68, 0.2);
    color: var(--accent-red);
  }

  .cyber-select, .cyber-input {
    width: 100%;
    background: rgba(0,0,0,0.2);
    border: 1px solid var(--card-border);
    color: white;
    padding: 0.75rem;
    border-radius: 8px;
    outline: none;
    font-size: 0.95rem;
    cursor: pointer;
    transition: border-color 0.2s;
  }
  .cyber-select:focus, .cyber-input:focus {
    border-color: var(--accent-blue);
  }
  .cyber-input {
    cursor: text;
  }

  .main-grid {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 1.5rem;
  }
  
  .simulator-grid {
    display: grid;
    grid-template-columns: 300px 1fr;
    gap: 1.5rem;
    min-height: 70vh;
  }
  
  .simulator-controls {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .simulator-stats-card {
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid var(--card-border);
    border-radius: 12px;
    padding: 1rem;
  }
  
  .stat-label-small {
    font-size: 0.75rem;
    color: var(--text-secondary);
    text-transform: uppercase;
    margin-bottom: 0.25rem;
  }
  
  .stat-value-large {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
  }

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
  }

  .time-selector {
    background: rgba(0,0,0,0.2);
    padding: 4px;
    border-radius: 8px;
    display: flex;
    gap: 4px;
  }

  .time-btn {
    background: transparent;
    border: none;
    color: var(--text-secondary);
    padding: 4px 12px;
    border-radius: 6px;
    font-size: 0.875rem;
    cursor: pointer;
    transition: background 0.2s;
  }

  .time-btn.active {
    background: var(--card-border);
    color: white;
  }

  .metrics-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin-top: 1.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--card-border);
  }

  .metric-item {
    text-align: center;
  }

  .gauge-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 1.5rem 0;
  }

  .sentiment-score {
    text-align: center;
    margin-top: -40px;
    z-index: 10;
  }

  .sentiment-details {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .detail-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.875rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }

  .news-card {
    cursor:pointer;
    padding: 1rem;
    background: rgba(255,255,255,0.02);
    border-radius: 8px;
    margin-bottom: 0.75rem;
    border-left: 3px solid var(--card-border);
    transition: transform 0.2s;
  }
  
  .news-card:hover {
    cursor: pointer;
    transform: translateX(4px);
    background: rgba(255,255,255,0.04);
  }

  .news-card.positive { border-left-color: var(--accent-green); }
  .news-card.negative { border-left-color: var(--accent-red); }
  .news-card.neutral { border-left-color: #f59e0b; }

  .news-meta {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .full-news-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
  }

  .alerts-layout {
    display: grid;
    grid-template-columns: 320px 1fr;
    gap: 1.5rem;
  }

  .alert-card {
    background: rgba(30, 41, 59, 0.5);
    border: 1px solid var(--card-border);
    padding: 1rem 1.25rem;
    border-radius: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    transition: all 0.2s;
    border-left-width: 4px; 
  }
  
  .alert-card.triggered {
    border-color: var(--accent-green);
    background: rgba(16, 185, 129, 0.05);
  }

  .delete-btn {
    background: rgba(239, 68, 68, 0.1);
    color: var(--accent-red);
    border: none;
    padding: 8px;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .delete-btn:hover {
    background: rgba(239, 68, 68, 0.3);
  }

  .alert-form-section {
    margin-bottom: 1.25rem;
  }
  
  .alert-form-header {
    font-size: 0.8rem;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.5rem;
    font-weight: 600;
  }

  .toast-container {
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .toast {
    background: #1e293b;
    border-left: 4px solid var(--accent-blue);
    color: white;
    padding: 16px;
    border-radius: 8px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 300px;
    animation: slideIn 0.3s ease-out;
  }
  
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: scale(0.95); }
    to { opacity: 1; transform: scale(1); }
  }

  @media (max-width: 1024px) {
    .main-grid {
      grid-template-columns: 1fr;
    }
    .simulator-grid {
      grid-template-columns: 1fr;
    }
    .nav-actions > :nth-child(n+4) {
        display: none; 
    }
  }
  
  @media (max-width: 640px) {
    .navbar {
        flex-direction: column;
        align-items: flex-start;
        padding: 1rem;
    }
    .nav-actions {
        margin-top: 1rem;
        gap: 0.5rem;
        flex-wrap: wrap;
    }
    .nav-actions button {
        padding: 0.5rem 0.75rem;
    }
    .nav-actions > :nth-child(n+3) {
        display: none; 
    }
  }

  @media (max-width: 768px) {
    .alerts-layout { grid-template-columns: 1fr; }
  }
`;

export default function App() {
  const [selectedCoin, setSelectedCoin] = useState(COINS[0]);
  const [timeframe, setTimeframe] = useState('30');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // State for Backend Data
  const [historyData, setHistoryData] = useState([]);
  const [predictionData, setPredictionData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [sentimentScore, setSentimentScore] = useState(50);
  const [sentimentData, setSentimentData] = useState({
    label: 'Neutral',
    twitter_vol: '-',
    reddit_growth: '-',
    whale_flow: '-',
  });
  const [news, setNews] = useState([]);
  const [metrics, setMetrics] = useState({ rmse: 0.0, mae: 0.0, accuracy: '0%' });

  // --- NEW STATE: System Diagnostics ---
  const [systemDiagnostics, setSystemDiagnostics] = useState({
    latency: 0,
    lastSync: Date.now(),
    driftStatus: 'Calculating...',
    driftValue: 0,
  });

  // --- Simulator States ---
  const [simCapital, setSimCapital] = useState(10000);
  const [simStrategy, setSimStrategy] = useState('ma_crossover');
  const [simShortMA, setSimShortMA] = useState(10);
  const [simLongMA, setSimLongMA] = useState(30);
  const [simulationResult, setSimulationResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simError, setSimError] = useState(null);

  // --- Alerts State ---
  const [alerts, setAlerts] = useState([]);
  const [alertInput, setAlertInput] = useState({
    price: '',
    type: 'above',
    coinId: COINS[0].id,
  });
  const [notifications, setNotifications] = useState([]);

  // --- Alerts Logic ---
  const handleAddAlert = () => {
    if (!alertInput.price || alertInput.price <= 0) return;
    const targetCoin = COINS.find((c) => c.id === alertInput.coinId) || COINS[0];
    const newAlert = {
      id: Date.now(),
      coinId: targetCoin.id,
      coinSymbol: targetCoin.symbol,
      coinName: targetCoin.name,
      color: targetCoin.color,
      targetPrice: parseFloat(alertInput.price),
      type: alertInput.type,
      active: true,
      triggered: false,
    };
    setAlerts((prev) => [...prev, newAlert]);
    setAlertInput((prev) => ({ ...prev, price: '' }));
  };

  const handleDeleteAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleToggleAlert = (id) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id ? { ...alert, active: !alert.active, triggered: false } : alert
      )
    );
  };

  const handleResetAlert = (id) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id ? { ...alert, active: true, triggered: false
        ))};