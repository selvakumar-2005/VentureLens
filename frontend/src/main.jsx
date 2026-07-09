import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownToLine,
  BarChart3,
  BriefcaseBusiness,
  Check,
  CircleAlert,
  Compass,
  FileText,
  Gauge,
  Lightbulb,
  Loader2,
  LogOut,
  Rocket,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  User,
  X
} from "lucide-react";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const sampleIdea =
  "AI-powered inventory management for pharmacies with offline support, WhatsApp ordering, regional language interface, expiry alerts, and voice-based stock updates.";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("venturelens_token") || "");
  const [user, setUser] = useState(() => readLocalUser());
  const [authMode, setAuthMode] = useState("signup");
  const [authForm, setAuthForm] = useState({ name: "Demo Founder", email: "demo@venturelens.app", password: "demo1234" });
  const [idea, setIdea] = useState(sampleIdea);
  const [result, setResult] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState("");
  const [authError, setAuthError] = useState("");
  const [apiStatus, setApiStatus] = useState("checking");
  const [storageMode, setStorageMode] = useState("checking");

  const authHeaders = useMemo(() => token ? { Authorization: `Bearer ${token}` } : {}, [token]);
  const reportUrl = useMemo(() => (result ? `${API_URL}/api/report/${result.id}` : "#"), [result]);

  useEffect(() => {
    async function checkApi() {
      try {
        const response = await fetch(`${API_URL}/api/health`);
        const data = await response.json();
        setApiStatus(response.ok ? "online" : "offline");
        setStorageMode(data.storage || "unknown");
      } catch {
        setApiStatus("offline");
        setStorageMode("offline");
      }
    }
    checkApi();
  }, []);

  useEffect(() => {
    if (token) loadReports();
  }, [token]);

  async function submitAuth(event) {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const endpoint = authMode === "signup" ? "signup" : "login";
      const body = authMode === "signup"
        ? authForm
        : { email: authForm.email, password: authForm.password };
      const data = await api(`/api/auth/${endpoint}`, {
        method: "POST",
        body: JSON.stringify(body)
      });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("venturelens_token", data.token);
      localStorage.setItem("venturelens_user", JSON.stringify(data.user));
      setAuthForm((current) => ({ ...current, password: "" }));
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function logout() {
    setToken("");
    setUser(null);
    setResult(null);
    setReports([]);
    localStorage.removeItem("venturelens_token");
    localStorage.removeItem("venturelens_user");
  }

  async function analyzeIdea(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api("/api/analyze", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ idea })
      });
      setResult(data);
      await loadReports();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadReports() {
    if (!token) return;
    try {
      const data = await api("/api/reports", { headers: authHeaders });
      setReports(data.reports || []);
    } catch {
      setReports([]);
    }
  }

  async function openSavedReport(id) {
    setLoading(true);
    setError("");
    try {
      const data = await api(`/api/reports/${id}`, { headers: authHeaders });
      setResult(data);
      setIdea(data.idea);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function api(path, options = {}) {
    try {
      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {})
        }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Request failed");
      return data;
    } catch (err) {
      if (err.message === "Failed to fetch") {
        throw new Error(`Backend is not reachable. Start the API at ${API_URL}.`);
      }
      throw err;
    }
  }

  if (!token || !user) {
    return (
      <AuthScreen
        apiStatus={apiStatus}
        storageMode={storageMode}
        authMode={authMode}
        setAuthMode={setAuthMode}
        authForm={authForm}
        setAuthForm={setAuthForm}
        authError={authError}
        authLoading={authLoading}
        submitAuth={submitAuth}
      />
    );
  }

  return (
    <main className="appShell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brandMark"><Sparkles size={20} /></span>
          <div>
            <strong>VentureLens</strong>
            <small>Startup validation</small>
          </div>
        </div>
        <nav className="navList" aria-label="Sections">
          <a href="#analyzer"><Search size={17} /> Analyzer</a>
          <a href="#scores"><Gauge size={17} /> Scores</a>
          <a href="#competitors"><BriefcaseBusiness size={17} /> Competitors</a>
          <a href="#roadmap"><Rocket size={17} /> Roadmap</a>
        </nav>
        <div className="sideNote">
          <ShieldCheck size={18} />
          <span>{storageMode === "mongodb" ? "Connected to MongoDB Atlas storage." : "Demo storage active. Add MongoDB Atlas for persistent cloud data."}</span>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Decision support platform</p>
            <h1>Validate Smarter. Build Better. Launch with Confidence.</h1>
          </div>
          <div className="topActions">
            <span className={`statusBadge ${apiStatus}`}>
              <span />
              {apiStatus === "online" ? `API Online - ${storageMode}` : "API Offline"}
            </span>
            <span className="userBadge"><User size={16} /> {user.name}</span>
            {result && (
              <a className="downloadButton" href={reportUrl} target="_blank" rel="noreferrer">
                <ArrowDownToLine size={18} />
                PDF Report
              </a>
            )}
            <button className="iconButton" onClick={logout} title="Log out">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <form id="analyzer" className="analyzer" onSubmit={analyzeIdea}>
          <div>
            <label htmlFor="idea">Startup idea</label>
            <textarea
              id="idea"
              value={idea}
              onChange={(event) => setIdea(event.target.value)}
              placeholder="Describe the startup idea, target users, and key features..."
            />
          </div>
          <div className="actionRow">
            <button type="button" className="secondaryButton" onClick={() => setIdea(sampleIdea)}>
              <Lightbulb size={17} />
              Sample
            </button>
            <button className="primaryButton" disabled={loading}>
              {loading ? <Loader2 className="spin" size={18} /> : <Sparkles size={18} />}
              {loading ? "Analyzing" : "Analyze & Save"}
            </button>
          </div>
          {error && <p className="errorText"><CircleAlert size={16} /> {error}</p>}
        </form>

        <SavedReports reports={reports} openSavedReport={openSavedReport} />
        {!result ? <EmptyState /> : <Dashboard result={result} />}
      </section>
    </main>
  );
}

function AuthScreen({ apiStatus, storageMode, authMode, setAuthMode, authForm, setAuthForm, authError, authLoading, submitAuth }) {
  return (
    <main className="authShell">
      <section className="authHero">
        <div className="brand largeBrand">
          <span className="brandMark"><Sparkles size={22} /></span>
          <div>
            <strong>VentureLens</strong>
            <small>AI startup validation platform</small>
          </div>
        </div>
        <h1>Validate startup ideas with competitor intelligence, market gaps, and saved reports.</h1>
        <div className="authStats">
          <span>Novelty scoring</span>
          <span>SWOT reports</span>
          <span>MongoDB ready</span>
        </div>
      </section>
      <section className="authPanel">
        <div className="authTabs">
          <button className={authMode === "login" ? "active" : ""} onClick={() => setAuthMode("login")}>Login</button>
          <button className={authMode === "signup" ? "active" : ""} onClick={() => setAuthMode("signup")}>Sign up</button>
        </div>
        <form onSubmit={submitAuth} className="authForm">
          {authMode === "signup" && (
            <label>
              Name
              <input value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} placeholder="Your name" />
            </label>
          )}
          <label>
            Email
            <input type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} placeholder="you@example.com" />
          </label>
          <label>
            Password
            <input type="password" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} placeholder="Minimum 6 characters" />
          </label>
          <button className="primaryButton" disabled={authLoading}>
            {authLoading ? <Loader2 className="spin" size={18} /> : <ShieldCheck size={18} />}
            {authMode === "signup" ? "Create Account" : "Login"}
          </button>
          {authError && <p className="errorText"><CircleAlert size={16} /> {authError}</p>}
        </form>
        <div className="authStatus">
          <span className={`statusBadge ${apiStatus}`}><span /> {apiStatus === "online" ? `API Online - ${storageMode}` : "API Offline"}</span>
        </div>
      </section>
    </main>
  );
}

function SavedReports({ reports, openSavedReport }) {
  return (
    <section className="savedBand">
      <div className="sectionTitle"><Save size={20} /><h2>Saved Reports</h2></div>
      {reports.length === 0 ? (
        <p>No saved reports yet. Run an analysis to save your first validation report.</p>
      ) : (
        <div className="savedList">
          {reports.map((report) => (
            <button key={report.id} onClick={() => openSavedReport(report.id)}>
              <strong>{report.extracted?.industry || "Startup report"}</strong>
              <span>{report.scores?.validation || 0}% validation - {report.scores?.novelty || 0}% novelty</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function EmptyState() {
  return (
    <section className="emptyState">
      <Target size={36} />
      <h2>Enter an idea to generate a complete validation dashboard.</h2>
      <p>VentureLens will estimate novelty, competition, market gaps, SWOT, business model options, an MVP roadmap, and a downloadable report.</p>
    </section>
  );
}

function Dashboard({ result }) {
  return (
    <div className="dashboard">
      <section id="scores" className="scoreGrid">
        <ScoreCard label="Validation" value={result.scores.validation} icon={<Gauge size={20} />} />
        <ScoreCard label="Novelty" value={result.scores.novelty} icon={<Sparkles size={20} />} />
        <MetricCard label="Competition" value={result.scores.competition} tone={result.scores.competition.toLowerCase()} icon={<BarChart3 size={20} />} />
        <MetricCard label="Market Potential" value={result.scores.marketPotential} tone="high" icon={<TrendingUp size={20} />} />
      </section>

      <section className="profileBand">
        <div>
          <p className="eyebrow">Extracted profile</p>
          <h2>{result.extracted.industry}</h2>
          <p>{result.extracted.problem}</p>
        </div>
        <div className="keywordWrap">
          {result.extracted.keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}
        </div>
      </section>

      <section id="competitors" className="twoColumn">
        <div>
          <SectionTitle icon={<BriefcaseBusiness size={20} />} title="Competitor Discovery" />
          <div className="competitorList">
            {result.competitors.map((competitor) => (
              <article className="competitorCard" key={competitor.name}>
                <div>
                  <h3>{competitor.name}</h3>
                  <p>{competitor.description}</p>
                  <span>{competitor.stage} - {competitor.businessModel}</span>
                </div>
                <strong>{competitor.similarity}%</strong>
              </article>
            ))}
          </div>
        </div>

        <div>
          <SectionTitle icon={<Compass size={20} />} title="Market Gaps" />
          <div className="gapList">
            {result.gaps.map((gap) => (
              <div className="gapItem" key={gap}>
                <Check size={17} />
                <span>{gap}</span>
              </div>
            ))}
          </div>
          <SectionTitle icon={<FileText size={20} />} title="Recommendations" />
          <ul className="cleanList">
            {result.recommendations.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section>
        <SectionTitle icon={<BarChart3 size={20} />} title="Feature Comparison Matrix" />
        <div className="tableScroller">
          <table>
            <thead>
              <tr>
                <th>Feature</th>
                {result.featureMatrix[0]?.competitors.map((item) => <th key={item.name}>{item.name}</th>)}
                <th>Your Idea</th>
              </tr>
            </thead>
            <tbody>
              {result.featureMatrix.map((row) => (
                <tr key={row.feature}>
                  <td>{row.feature}</td>
                  {row.competitors.map((item) => (
                    <td key={item.name}>{item.hasFeature ? <Check className="yes" size={18} /> : <X className="no" size={18} />}</td>
                  ))}
                  <td><Check className="yes" size={18} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="twoColumn">
        <Swot swot={result.swot} />
        <BusinessModels models={result.businessModels} />
      </section>

      <section id="roadmap">
        <SectionTitle icon={<Rocket size={20} />} title="MVP Planner" />
        <div className="roadmap">
          {result.mvpRoadmap.map((phase) => (
            <article key={phase.phase}>
              <strong>{phase.phase}</strong>
              {phase.tasks.map((task) => <span key={task}>{task}</span>)}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function ScoreCard({ label, value, icon }) {
  return (
    <article className="scoreCard">
      <div className="cardIcon">{icon}</div>
      <span>{label}</span>
      <strong>{value}<small>/100</small></strong>
      <div className="meter"><span style={{ width: `${value}%` }} /></div>
    </article>
  );
}

function MetricCard({ label, value, icon, tone }) {
  return (
    <article className={`scoreCard metric ${tone}`}>
      <div className="cardIcon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{tone === "high" ? "Strong signal" : "Position carefully"}</p>
    </article>
  );
}

function SectionTitle({ icon, title }) {
  return <div className="sectionTitle">{icon}<h2>{title}</h2></div>;
}

function Swot({ swot }) {
  return (
    <div>
      <SectionTitle icon={<Target size={20} />} title="SWOT Analysis" />
      <div className="swotGrid">
        {Object.entries(swot).map(([key, values]) => (
          <article key={key}>
            <strong>{labelize(key)}</strong>
            <ul>
              {values.map((value) => <li key={value}>{value}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

function BusinessModels({ models }) {
  return (
    <div>
      <SectionTitle icon={<BriefcaseBusiness size={20} />} title="Business Models" />
      <div className="modelList">
        {models.map((item) => (
          <article key={item.model}>
            <strong>{item.model}</strong>
            <p>{item.reason}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function readLocalUser() {
  try {
    return JSON.parse(localStorage.getItem("venturelens_user"));
  } catch {
    return null;
  }
}

function labelize(value) {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
}

createRoot(document.getElementById("root")).render(<App />);
