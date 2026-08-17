// Dashboard.jsx - Shows stats and analytics

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './dashboard.css';

const COLORS = ['#22c55e', '#f59e0b', '#ef4444'];


const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await API.get('/dashboard');
        setData(res.data);
      } catch (err) {
        console.error('Error loading dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="empty-state"><p>Loading dashboard...</p></div>;

  // Helper: pick score badge class
  const scoreCls = (score) =>
    score <= 30 ? 'score-safe' : score <= 70 ? 'score-medium' : 'score-phishing';

  // Helper: pick result badge class
  const badgeCls = (result) =>
    result === 'Safe' ? 'badge-safe' : result === 'Medium Risk' ? 'badge-medium' : 'badge-phishing';

  return (
    <div className="dashboard-page">

      {/* ── Top Navigation ── */}
      <div className="topbar">
        <div className="topbar-logo">
          <div className="topbar-logo-icon">
            <svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <span className="topbar-logo-text">PhishAlert</span>
        </div>
        <div className="topbar-right">
          <div className="user-chip">
  <div className="user-avatar">
    {JSON.parse(localStorage.getItem("user"))?.name
      ?.split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase() || "U"}
  </div>

  <span className="user-name">
    {JSON.parse(localStorage.getItem("user"))?.name || "User"}
  </span>
</div>
          <button className="nav-link" onClick={() => navigate('/home')}>Home</button>
          <button className="nav-link active">Dashboard</button>
          <button className="nav-link" onClick={() => navigate('/history')}>History</button>
          <div className="nav-divider" />
          <button className="nav-link nav-logout" onClick={() => { logout(); navigate('/login'); }}>
            Sign out
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="dashboard-body">

        {/* Page Header */}
        <div className="dashboard-header">
          <div>
            <div className="dashboard-title">Analytics Dashboard</div>
            <div className="dashboard-subtitle">Your URL scanning overview</div>
          </div>
          <div className="dashboard-date">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
          </div>
        </div>

        {/* ── Stats Cards ── */}
        <div className="stats-grid">

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-box icon-blue">
                <svg viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>
              <span className="stat-trend trend-up">All time</span>
            </div>
            <div className="stat-number">{data?.total || 0}</div>
            <div className="stat-label">Total scanned</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-box icon-green">
                <svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
              <span className="stat-trend trend-up">+{data?.safe || 0}</span>
            </div>
            <div className="stat-number clr-green">{data?.safe || 0}</div>
            <div className="stat-label">Safe URLs</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-box icon-amber">
                <svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
              <span className="stat-trend trend-neu">Medium</span>
            </div>
            <div className="stat-number clr-amber">{data?.medium || 0}</div>
            <div className="stat-label">Medium risk</div>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon-box icon-red">
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <span className="stat-trend trend-down">{data?.phishing || 0} found</span>
            </div>
            <div className="stat-number clr-red">{data?.phishing || 0}</div>
            <div className="stat-label">Phishing blocked</div>
          </div>

        </div>

        {/* ── Charts Row ── */}
        <div className="charts-grid">

          {/* Pie / Donut Chart */}
          <div className="chart-card">
            <div className="chart-card-title">Risk distribution</div>
            <div className="donut-container">
              <svg className="donut-svg" width="120" height="120" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="45" fill="none" stroke="#F1F5F9" strokeWidth="22"/>
                <circle cx="60" cy="60" r="45" fill="none" stroke="#22C55E" strokeWidth="22"
                  strokeDasharray={`${(data?.safe / data?.total) * 283 || 0} 283`}
                  strokeDashoffset="70" />
                <circle cx="60" cy="60" r="45" fill="none" stroke="#F59E0B" strokeWidth="22"
                  strokeDasharray={`${(data?.medium / data?.total) * 283 || 0} 283`}
                  strokeDashoffset={`${70 - (data?.safe / data?.total) * 283 || 70}`} />
                <circle cx="60" cy="60" r="45" fill="none" stroke="#EF4444" strokeWidth="22"
                  strokeDasharray={`${(data?.phishing / data?.total) * 283 || 0} 283`}
                  strokeDashoffset={`${70 - ((data?.safe + data?.medium) / data?.total) * 283 || 70}`} />
                <text x="60" y="56" textAnchor="middle" fontSize="16" fontWeight="600" fill="#0F172A">{data?.total}</text>
                <text x="60" y="70" textAnchor="middle" fontSize="10" fill="#94A3B8">total</text>
              </svg>

              <div className="donut-legend">
                <div className="legend-item">
                  <div className="legend-left">
                    <div className="legend-dot" style={{ background: '#22C55E' }}/>
                    Safe
                  </div>
                  <div className="legend-right">
                    <span className="legend-count">{data?.safe || 0}</span>
                    <span className="legend-pct">
                      {data?.total ? Math.round((data.safe / data.total) * 100) : 0}%
                    </span>
                  </div>
                </div>
                <div className="legend-item">
                  <div className="legend-left">
                    <div className="legend-dot" style={{ background: '#F59E0B' }}/>
                    Medium
                  </div>
                  <div className="legend-right">
                    <span className="legend-count">{data?.medium || 0}</span>
                    <span className="legend-pct">
                      {data?.total ? Math.round((data.medium / data.total) * 100) : 0}%
                    </span>
                  </div>
                </div>
                <div className="legend-item">
                  <div className="legend-left">
                    <div className="legend-dot" style={{ background: '#EF4444' }}/>
                    Phishing
                  </div>
                  <div className="legend-right">
                    <span className="legend-count">{data?.phishing || 0}</span>
                    <span className="legend-pct">
                      {data?.total ? Math.round((data.phishing / data.total) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="chart-card">
            <div className="chart-card-title">Scan counts by level</div>
            <div className="bar-chart-list">
              <div className="bar-row">
                <div className="bar-label">Safe</div>
                <div className="bar-track">
                  <div className="bar-fill bar-safe"
                    style={{ width: `${data?.total ? (data.safe / data.total) * 100 : 0}%` }}/>
                </div>
                <div className="bar-value">{data?.safe || 0}</div>
              </div>
              <div className="bar-row">
                <div className="bar-label">Medium</div>
                <div className="bar-track">
                  <div className="bar-fill bar-medium"
                    style={{ width: `${data?.total ? (data.medium / data.total) * 100 : 0}%` }}/>
                </div>
                <div className="bar-value">{data?.medium || 0}</div>
              </div>
              <div className="bar-row">
                <div className="bar-label">Phishing</div>
                <div className="bar-track">
                  <div className="bar-fill bar-phishing"
                    style={{ width: `${data?.total ? (data.phishing / data.total) * 100 : 0}%` }}/>
                </div>
                <div className="bar-value">{data?.phishing || 0}</div>
              </div>
            </div>
          </div>

        </div>

        {/* ── Recent Activity ── */}
        <div className="activity-card">
          <div className="activity-header">
            <div className="activity-title">Recent activity</div>
            <button className="view-all-btn" onClick={() => navigate('/history')}>
              View all →
            </button>
          </div>

          {data?.recent?.length === 0 ? (
            <div className="empty-state"><p>No scans yet. Go scan some URLs!</p></div>
          ) : (
            <table className="activity-table">
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Score</th>
                  <th>Result</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data?.recent?.map((scan) => (
                  <tr key={scan._id}>
                    <td>
                      <span className="url-mono" title={scan.url}>
                        {scan.url.length > 55 ? scan.url.slice(0, 55) + '...' : scan.url}
                      </span>
                    </td>
                    <td>
                      <span className={`score-pill ${scoreCls(scan.riskScore)}`}>
                        {scan.riskScore}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${badgeCls(scan.result)}`}>{scan.result}</span>
                    </td>
                    <td style={{ color: '#94A3B8', fontSize: '12px' }}>
                      {new Date(scan.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;