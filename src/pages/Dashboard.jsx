import { useEffect, useState, useRef } from "react";

export default function Dashboard() {
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const [step, setStep] = useState("start");
  const [jdText, setJdText] = useState("");
  const [jdData, setJdData] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeData, setResumeData] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState(null);
  const fileRef = useRef();
  const timerRef = useRef(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;
    // fetch history
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/history`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setHistory(data.items || data);
        }
      } catch (e) {
        console.error("Failed to load history", e);
      }
    })();
  }, [token]);

  async function analyzeJD() {
    setError("");
    if (!jdText.trim()) { setError("Please paste a job description first."); return; }
    if (!token) { setError("Please login to analyze."); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/job/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ jobDescription: jdText }),
      });
      if (!res.ok) throw new Error("JD analysis failed");
      const data = await res.json();
      setJdData(data);
      setStep("upload");
    } catch (err) {
      console.error(err);
      setError("Failed to analyze job description. Check console for details.");
    } finally {
      setLoading(false);
    }
  }

  async function uploadAndMatch() {
    setError("");
    if (!resumeFile) { setError("Please upload your resume file (PDF)."); return; }
    if (!token) { setError("Please login to analyze."); return; }

    setLoading(true);
    try {
      // 1) upload resume file
      const fd = new FormData();
      fd.append("resume", resumeFile);

      const up = await fetch(`${API_BASE}/api/resume/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      if (!up.ok) {
        const errBody = await up.json().catch(() => null);
        console.error("Resume upload error body:", errBody);
        setError(errBody?.message || "Resume upload failed");
        setLoading(false);
        return;
      }
      const upData = await up.json();

      // 2) analyze extracted text
      const analyze = await fetch(`${API_BASE}/api/resume/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ resumeText: upData.extractedText }),
      });

      if (!analyze.ok) {
        const errBody = await analyze.json().catch(() => null);
        console.error("Resume analyze error body:", errBody);
        setError(errBody?.message || "Resume analysis failed");
        setLoading(false);
        return;
      }
      const parsedResume = await analyze.json();
      setResumeData(parsedResume);

      // 3) match
      setStep("processing");
      const match = await fetch(`${API_BASE}/api/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ resumeData: parsedResume, jdData }),
      });

      if (!match.ok) {
        const errBody = await match.json().catch(() => null);
        console.error("Match error body:", errBody);
        setError(errBody?.message || "Matching failed");
        setLoading(false);
        setStep("upload");
        return;
      }
      const matchJson = await match.json();
      setMatchResult(matchJson);
      setStep("result");

      // 4) save to history (best-effort)
      try {
        await fetch(`${API_BASE}/api/history/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ resumeData: parsedResume, jdData, matchResult: matchJson }),
        });
      } catch (e) {
        console.warn("Failed to save history", e);
      }

    } catch (err) {
      console.error(err);
      setError(err.message || "Analysis failed. See console for details.");
      setStep("upload");
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e) {
    const f = e.target.files && e.target.files[0];
    if (f) setResumeFile(f);
  }

  // Auto-clear inline errors after 7s; clear timer when error cleared or on unmount
  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (error) {
      timerRef.current = setTimeout(() => {
        setError("");
        timerRef.current = null;
      }, 7000);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [error]);

  return (
    <div className="dashboard-container">
      <aside className="dashboard-sidebar">
        <h3>History</h3>
        <div className="history-list">
          {history.length === 0 && <div className="muted">No history yet</div>}
          {history.map((h) => (
            <button
              key={h._id || h.id || Math.random()}
              className={`history-item ${selectedHistory && selectedHistory._id === h._id ? "active" : ""}`}
              onClick={() => setSelectedHistory(h)}
            >
              <div className="hist-title">{h.jobTitle || h.jdTitle || `Analysis ${new Date(h.createdAt || h.date || Date.now()).toLocaleString()}`}</div>
              <div className="hist-meta">Score: {h.matchResult?.atsScore ?? "—"}</div>
            </button>
          ))}
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="analysis-card">
          {step === "start" && (
            <div className="center">
              <h2>Analyze your resume</h2>
              <p className="muted">Paste a job description and upload your resume to get ATS matching.</p>
              <button className="big-cta" onClick={() => { setError(""); setStep("jd"); }}>Analyze your resume now</button>
            </div>
          )}

          {step === "jd" && (
            <div className="step">
              <h3>1. Paste Job Description</h3>
              <textarea value={jdText} onChange={(e) => { setJdText(e.target.value); if (error) setError(""); }} placeholder="Paste job description here..." />
              {error && <div className="inline-error">{error}</div>}
              <div className="step-actions">
                <button onClick={() => { setError(""); setStep("start"); }} className="secondary">Cancel</button>
                <button onClick={analyzeJD} disabled={loading}>{loading ? "Analyzing..." : "Next: Upload Resume"}</button>
              </div>
            </div>
          )}

          {step === "upload" && (
            <div className="step">
              <h3>2. Upload Resume (PDF)</h3>
              <div className="upload-row">
                <input ref={fileRef} type="file" accept="application/pdf" onChange={handleFileChange} />
                <div className="file-meta">{resumeFile ? resumeFile.name : "No file selected"}</div>
              </div>
              <div className="step-actions">
                <button onClick={() => setStep("jd")} className="secondary">Back</button>
                <button onClick={uploadAndMatch} disabled={loading}>{loading ? "Processing..." : "Start Matching"}</button>
              </div>
            </div>
          )}

          {step === "processing" && (
            <div className="center">
              <h3>Matching in progress…</h3>
              <div className="muted">This usually takes a few seconds.</div>
            </div>
          )}

          {step === "result" && matchResult && (
            <div className="result">
              <h3>Match Result — ATS Score: {matchResult.atsScore}</h3>
              <div className="result-grid">
                <div className="result-card">
                  <strong>Skill Match</strong>
                  <div className="big-num">{matchResult.skillMatchPercent}%</div>
                  <div className="muted">Matched: {matchResult.matchedSkills?.join(", ") || "—"}</div>
                </div>
                <div className="result-card">
                  <strong>Tech Match</strong>
                  <div className="big-num">{matchResult.techMatchPercent}%</div>
                  <div className="muted">Matched: {matchResult.matchedTechnologies?.join(", ") || "—"}</div>
                </div>
                <div className="result-card">
                  <strong>Keywords</strong>
                  <div className="big-num">{matchResult.keywordMatchPercent}%</div>
                  <div className="muted">Matched: {matchResult.matchedKeywords?.join(", ") || "—"}</div>
                </div>
              </div>

              <div className="recommendations">
                <h4>Recommendations</h4>
                <ul>
                  {matchResult.recommendations?.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="step-actions">
                <button onClick={() => { setStep("start"); setMatchResult(null); setResumeFile(null); setResumeData(null); }}>Done</button>
                <button onClick={() => { setStep("upload"); setMatchResult(null); }}>Analyze again</button>
              </div>
            </div>
          )}

          {selectedHistory && (
            <div className="history-detail">
              <h4>History Detail</h4>
              <div className="muted">Job: {selectedHistory.jobTitle || selectedHistory.jdTitle || "—"}</div>
              <div>ATS Score: {selectedHistory.matchResult?.atsScore ?? "—"}</div>
              <pre className="hist-json">{JSON.stringify(selectedHistory, null, 2)}</pre>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
