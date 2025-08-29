// src/App.jsx
import React, { useState } from "react";

const SubjectLineTester = () => {
  const [subject, setSubject] = useState("");
  const [emailText, setEmailText] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  // Spam detection logic
  const analyzeSubjectLine = (subject, emailText) => {
    const spamWords = [
      "free","winner","prize","buy now","limited time","offer","discount",
      "click here","act now","urgent","money","cash","guarantee","risk-free",
      "special promotion","congratulations","selected","won","claim","expires"
    ];

    let spamScore = 0;
    spamWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, "gi");
      if (regex.test(subject)) spamScore += 10;
      if (regex.test(emailText)) spamScore += 5;
    });

    if (subject.length > 60) spamScore += 15;
    else if (subject.length > 40) spamScore += 5;

    const caps = (subject.match(/\b[A-Z]{3,}\b/g) || []).length;
    spamScore += caps * 5;
    const exclamations = (subject.match(/!/g) || []).length;
    spamScore += exclamations * 8;

    spamScore = Math.min(100, Math.max(0, spamScore));

    let scoreCategory = "low";
    if (spamScore >= 70) scoreCategory = "high";
    else if (spamScore >= 30) scoreCategory = "medium";

    return {
      length: subject.length,
      spamScore,
      scoreCategory,
      preview: {
        subject,
        body: emailText.length > 120 ? emailText.substring(0,120) + "..." : emailText
      }
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const res = analyzeSubjectLine(subject, emailText);
      setResults(res);
      setLoading(false);
    }, 600);
  };

  const getScoreColor = (score) => {
    if (score < 30) return "#2ecc71";
    if (score < 70) return "#f39c12";
    return "#e74c3c";
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Subject Line Analyzer</h1>
        <p>Analyze your email subject line length & spam score</p>
      </header>

      <div className="main-content">
        {/* Left side: input */}
        <div className="input-section box">
          <h2 className="section-title">Test Your Subject Line</h2>
          <form onSubmit={handleSubmit}>
            <label>Subject Line *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />

            <label>Email Content (Optional)</label>
            <textarea
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </form>
        </div>

        {/* Right side: results */}
        <div className="results-section box">
          <h2 className="section-title">Analysis Results</h2>

          {loading && <p>Analyzing...</p>}

          {!loading && results && (
            <>
              {/* Length */}
              <div className="result-item">
                <div className="result-title">Length</div>
                <div className="result-value">{results.length} characters</div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, results.length)}%`,
                      backgroundColor:
                        results.length > 60 ? "#e74c3c" :
                        results.length > 40 ? "#f39c12" : "#2ecc71"
                    }}
                  ></div>
                </div>
                <p>
                  {results.length > 60
                    ? "Too long (may be cut off on mobile)."
                    : results.length > 40
                    ? "Good, but could be shorter."
                    : "Perfect length for most inboxes."}
                </p>
              </div>

              {/* Spam Score */}
              <div className="result-item">
                <div className="result-title">Spam Score</div>
                <div className="result-value">
                  {results.spamScore}/100 – {results.scoreCategory} risk
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${results.spamScore}%`,
                      backgroundColor: getScoreColor(results.spamScore)
                    }}
                  ></div>
                </div>
                <p>
                  {results.spamScore < 30
                    ? "Unlikely to be flagged as spam."
                    : results.spamScore < 70
                    ? "Might trigger spam filters."
                    : "Very likely to be flagged."}
                </p>
              </div>

              {/* Preview */}
              <div className="result-item">
                <div className="result-title">Email Preview</div>
                <div className="preview-box">
                  <strong>{results.preview.subject}</strong>
                  <p>{results.preview.body}</p>
                </div>
              </div>
            </>
          )}

          {!loading && !results && (
            <p>Enter a subject line and click Analyze to see results.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubjectLineTester;
