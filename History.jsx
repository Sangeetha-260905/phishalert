// History.jsx - Shows all past URL scans for the logged-in user

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

import './history.css';

const History = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await API.get('/history');
        setHistory(res.data);
      } catch (err) {
        console.error('Error fetching history');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // ✅ DOWNLOAD CSV
  const downloadCSV = () => {
    if (!filtered.length) return;

    const headers = ["URL", "Score", "Result", "Date", "Time"];

    const rows = filtered.map((scan) => [
      scan.url,
      scan.riskScore,
      scan.result,
      new Date(scan.createdAt).toLocaleDateString(),
      new Date(scan.createdAt).toLocaleTimeString()
    ]);

    let csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map(e => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `history_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helpers
  const badgeCls = (result) =>
    result === 'Safe' ? 'badge-safe' :
    result === 'Medium Risk' ? 'badge-medium' :
    'badge-phishing';

  const scoreCls = (score) =>
    score <= 30 ? 'score-safe' :
    score <= 70 ? 'score-medium' :
    'score-phishing';

  const filtered = history.filter((scan) => {
    const matchSearch = scan.url.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || scan.result === filter;
    return matchSearch && matchFilter;
  });

  const counts = {
    safe: history.filter(s => s.result === 'Safe').length,
    medium: history.filter(s => s.result === 'Medium Risk').length,
    phishing: history.filter(s => s.result === 'Phishing').length,
  };

  if (loading) return <div className="empty-state"><p>Loading history...</p></div>;

  return (
    <div className="history-page">

      {/* ── Topbar ── */}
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
          <button className="nav-link" onClick={() => navigate('/dashboard')}>Dashboard</button>
          <button className="nav-link active">History</button>

          <div className="nav-divider" />

          {/* ✅ LOGOUT FIX */}
          <button
            className="nav-link nav-logout"
            onClick={() => {
              localStorage.removeItem("user");
              localStorage.removeItem("token");
              navigate('/login');
            }}
          >
            Sign out
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="history-body">

        {/* Header */}
        <div className="history-header">
          <div className="history-title-block">
            <div className="history-title">Scan History</div>
            <div className="history-subtitle">{history.length} total scans recorded</div>
          </div>

          <div className="history-summary">
            <div className="summary-chip chip-total">{history.length} Total</div>
            <div className="summary-chip chip-safe"><div className="chip-dot"/> {counts.safe} Safe</div>
            <div className="summary-chip chip-medium"><div className="chip-dot"/> {counts.medium} Medium</div>
            <div className="summary-chip chip-phish"><div className="chip-dot"/> {counts.phishing} Phishing</div>
          </div>

          {/* ✅ DOWNLOAD BUTTON */}
          <button className="download-btn" onClick={downloadCSV}>
            ⬇ Download CSV
          </button>
        </div>

        {/* Toolbar */}
        <div className="history-toolbar">
          <div className="search-box">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="search-input"
              placeholder="Search URLs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-group">
            {['All', 'Safe', 'Medium Risk', 'Phishing'].map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="history-table-card">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-title">No results found</div>
            </div>
          ) : (
            <table className="history-table">
              <colgroup>
                <col className="col-num"/>
                <col className="col-url"/>
                <col className="col-score"/>
                <col className="col-result"/>
                <col className="col-date"/>
                <col className="col-time"/>
              </colgroup>

              <thead>
                <tr>
                  <th>#</th>
                  <th>URL</th>
                  <th>Score</th>
                  <th>Result</th>
                  <th>Date</th>
                  <th>Time</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((scan, index) => (
                  <tr key={scan._id}>
                    <td>{index + 1}</td>

                    <td>
                      {scan.url.length > 60
                        ? scan.url.slice(0, 60) + '...'
                        : scan.url}
                    </td>

                    <td>
                      <span className={`score-badge ${scoreCls(scan.riskScore)}`}>
                        {scan.riskScore}/100
                      </span>
                    </td>

                    <td>
                      <span className={`result-badge ${badgeCls(scan.result)}`}>
                        {scan.result}
                      </span>
                    </td>

                    {/* ✅ DATE */}
                    <td>
                      {new Date(scan.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>

                    {/* ✅ TIME */}
                    <td>
                      {new Date(scan.createdAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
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

export default History;