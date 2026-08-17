import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import './home.css';

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleScan = async () => {
    if (!url.trim()) {
      setError('Please enter a URL to scan.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const response = await API.post('/scan-url', { url });
      setResult(response.data);
    } catch (err) {
      setError('Failed to scan URL. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getResultClass = (res) => {
    if (res === 'Safe') return 'result-card result-safe';
    if (res === 'Medium Risk') return 'result-card result-medium';
    return 'result-card result-phishing';
  };

  const getFillClass = (res) => {
    if (res === 'Safe') return 'score-bar-fill fill-safe';
    if (res === 'Medium Risk') return 'score-bar-fill fill-medium';
    return 'score-bar-fill fill-phishing';
  };

  const getResultIcon = (res) => {
    if (res === 'Safe') return (
      <div className="result-verdict-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="#22C55E" strokeWidth="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
    );
    if (res === 'Medium Risk') return (
      <div className="result-verdict-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="#F59E0B" strokeWidth="3">
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
    );
    return (
      <div className="result-verdict-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="#EF4444" strokeWidth="3">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </div>
    );
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className="home-page">

      {/* TOPBAR */}
      <div className="topbar">
        <div className="topbar-logo">
          <div className="topbar-logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <span className="topbar-logo-text">PhishAlert</span>
        </div>

        <div className="topbar-right">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <span className="user-name">{user?.name}</span>
          </div>
          <button className="nav-link active">Home</button>
          <button className="nav-link" onClick={() => navigate('/dashboard')}>Dashboard</button>
          <button className="nav-link" onClick={() => navigate('/history')}>History</button>
          <div className="nav-divider" />
          <button className="nav-link nav-logout" onClick={handleLogout}>Sign out</button>
        </div>
      </div>

      {/* PAGE BODY */}
      <div className="home-body">

        {/* Scanner Hero */}
        <div className="scanner-hero">
          <div style={{ marginBottom: '22px' }}>
            <h2>Scan a URL for phishing risk</h2>
            <p>
              Paste any URL below — we analyze it using 7 detection rules
              + VirusTotal (70+ engines) and give you an instant risk score.
            </p>
          </div>

          <div className="url-input-row">
            <input
              type="text"
              className="url-input"
              placeholder="https://example.com/login"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
            />
            <button className="btn-scan" onClick={handleScan} disabled={loading}>
              {loading ? (
                <span className="btn-loading">
                  <span className="spinner" />
                  Scanning...
                </span>
              ) : (
                'Scan URL'
              )}
            </button>
          </div>

          <div className="quick-pills">
            <span className="quick-label">Try:</span>
            <button className="quick-pill" onClick={() => setUrl('https://google.com')}>
              google.com — safe
            </button>
            <button className="quick-pill"
              onClick={() => setUrl('http://192.168.1.1/@secure-bank-login/verify')}>
              IP address attack
            </button>
            <button className="quick-pill"
              onClick={() => setUrl('http://paypal-secure.verify-login.update.com/account')}>
              multi-subdomain
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="scan-loading">
            <div className="loading-bar">
              <div className="loading-bar-fill" />
            </div>
            <p className="loading-text">
              Analyzing with 7 rules + VirusTotal 70+ engines...
            </p>
          </div>
        )}

        {/* Error */}
        {error && <div className="scan-error">{error}</div>}

        {/* Result Card */}
        {result && !loading && (
          <div className={getResultClass(result.result)}>

            <div className="result-top-row">
              <div>
                <div className="result-label-tag">Scan Result</div>
                <div className="result-verdict">
                  {getResultIcon(result.result)}
                  {result.result}
                </div>
              </div>
              <div className="result-score-box">
                <div className="score-number">{result.riskScore}</div>
                <div className="score-label">out of 100</div>
              </div>
            </div>

            <div className="score-bar-track">
              <div
                className={getFillClass(result.result)}
                style={{ width: `${result.riskScore}%` }}
              />
            </div>

            {/* Show score breakdown if VT changed the score */}
            {result.ruleScore !== undefined &&
              result.ruleScore !== result.riskScore && (
              <div className="score-breakdown">
                <span>Rule score: <strong>{result.ruleScore}</strong></span>
                <span className="score-arrow">→</span>
                <span>After VirusTotal: <strong>{result.riskScore}</strong></span>
              </div>
            )}

            {/* Reasons */}
            <div className="reasons-section">
              {result.reasons && result.reasons.length > 0 ? (
                <>
                  <div className="reasons-title">Why this was flagged:</div>
                  {result.reasons.map((reason, i) => (
                    <div className="reason-item" key={i}>
                      <div className="reason-dot" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </>
              ) : (
                <div className="reasons-title">
                  No suspicious patterns detected by rules.
                </div>
              )}
            </div>

            {/* VirusTotal Results */}
            {result.virusTotal && result.virusTotal.available && (
              <div className="vt-section">
                <div className="vt-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" width="14" height="14">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                  VirusTotal — {result.virusTotal.totalEngines} engines scanned
                  <span className={`vt-verdict-badge ${
                    result.virusTotal.verdict === 'Dangerous' ? 'vt-badge-danger' :
                    result.virusTotal.verdict === 'Suspicious' ? 'vt-badge-warn' :
                    'vt-badge-safe'
                  }`}>
                    {result.virusTotal.verdict}
                  </span>
                </div>

                <div className="vt-stats">
                  <div className="vt-stat vt-danger">
                    <span className="vt-num">{result.virusTotal.malicious}</span>
                    <span className="vt-lbl">Malicious</span>
                  </div>
                  <div className="vt-stat vt-warn">
                    <span className="vt-num">{result.virusTotal.suspicious}</span>
                    <span className="vt-lbl">Suspicious</span>
                  </div>
                  <div className="vt-stat vt-safe">
                    <span className="vt-num">{result.virusTotal.harmless}</span>
                    <span className="vt-lbl">Harmless</span>
                  </div>
                  <div className="vt-stat vt-neutral">
                    <span className="vt-num">
                      {result.virusTotal.totalEngines
                        - result.virusTotal.malicious
                        - result.virusTotal.suspicious
                        - result.virusTotal.harmless}
                    </span>
                    <span className="vt-lbl">Undetected</span>
                  </div>
                </div>

                {result.virusTotal.link && (
                  <a
                    href={result.virusTotal.link}
                    target="_blank"
                    rel="noreferrer"
                    className="vt-link"
                  >
                    View full VirusTotal report →
                  </a>
                )}
              </div>
            )}

            {result.virusTotal && !result.virusTotal.available && (
              <div className="vt-unavailable">
                VirusTotal check unavailable —{' '}
                {result.virusTotal.reason || 'showing rule-based score only'}
              </div>
            )}

          </div>
        )}

        {/* How Scoring Works */}
        <div className="section-title">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4l3 3"/>
          </svg>
          How the scorer works
        </div>

        <div className="rules-grid">

          <div className="rule-tile">
            <div className="rule-icon">
              <svg viewBox="0 0 24 24">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                <polyline points="13 2 13 9 20 9"/>
              </svg>
            </div>
            <div className="rule-content">
              <div className="rule-name">URL Length</div>
              <div className="rule-pts">Very long URLs hide the real domain from victims.</div>
              <span className="rule-badge">+20 pts if &gt;75 chars</span>
            </div>
          </div>

          <div className="rule-tile">
            <div className="rule-icon">
              <svg viewBox="0 0 24 24">
                <rect x="2" y="3" width="20" height="14" rx="2"/>
                <path d="m8 21 4-4 4 4"/>
                <path d="M12 17v4"/>
              </svg>
            </div>
            <div className="rule-content">
              <div className="rule-name">IP Address</div>
              <div className="rule-pts">Real websites use domain names, not raw IPs.</div>
              <span className="rule-badge">+25 pts if IP found</span>
            </div>
          </div>

          <div className="rule-tile">
            <div className="rule-icon">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="4"/>
                <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>
              </svg>
            </div>
            <div className="rule-content">
              <div className="rule-name">@ Symbol</div>
              <div className="rule-pts">Browsers ignore everything before @ symbol.</div>
              <span className="rule-badge">+20 pts if @ found</span>
            </div>
          </div>

          <div className="rule-tile">
            <div className="rule-icon">
              <svg viewBox="0 0 24 24">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
              </svg>
            </div>
            <div className="rule-content">
              <div className="rule-name">Subdomains</div>
              <div className="rule-pts">Too many subdomains signal a fake lookalike domain.</div>
              <span className="rule-badge">+15 pts if &gt;4 parts</span>
            </div>
          </div>

          <div className="rule-tile">
            <div className="rule-icon">
              <svg viewBox="0 0 24 24">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <div className="rule-content">
              <div className="rule-name">HTTP Only</div>
              <div className="rule-pts">Secure websites always use HTTPS, not HTTP.</div>
              <span className="rule-badge">+10 pts if no HTTPS</span>
            </div>
          </div>

          <div className="rule-tile">
            <div className="rule-icon">
              <svg viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div className="rule-content">
              <div className="rule-name">Keywords</div>
              <div className="rule-pts">login, verify, bank, secure are phishing bait words.</div>
              <span className="rule-badge">+5 pts per keyword</span>
            </div>
          </div>

        </div>

        {/* VirusTotal info banner */}
        <div className="vt-info-card">
          <div className="vt-info-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div>
            <div className="vt-info-title">Also checked with VirusTotal</div>
            <div className="vt-info-desc">
              Every scanned URL is verified against 70+ security engines
              including Google, Kaspersky, and Bitdefender for maximum accuracy.
            </div>
          </div>
        </div>

        {/* Risk Legend */}
        <div className="risk-legend">
          <span className="risk-legend-label">Risk levels:</span>
          <span className="risk-chip chip-safe">0 – 30 &nbsp; Safe</span>
          <span className="risk-chip chip-medium">31 – 70 &nbsp; Medium</span>
          <span className="risk-chip chip-phishing">71 – 100 &nbsp; Phishing</span>
        </div>

      </div>
    </div>
  );
};

export default Home;