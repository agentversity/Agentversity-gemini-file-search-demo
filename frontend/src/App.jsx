import { useState } from "react";

const BACKEND_URL = "http://localhost:8000/ask";
const UPLOAD_URL = "http://localhost:8000/upload";

function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");

  const handleAsk = async (e) => {
    e.preventDefault();
    setError("");
    setAnswer("");

    const trimmed = question.trim();
    if (!trimmed) {
      setError("Please enter a question.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      if (!res.ok) throw new Error(`Request failed with status ${res.status}`);

      const data = await res.json();
      setAnswer(data.answer || "");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadStatus("");

    if (!file) {
      setUploadStatus("Please choose a file to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(UPLOAD_URL, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || `Upload failed with status ${res.status}`);
      }

      const data = await res.json();
      setUploadStatus(data.message || "File uploaded successfully.");
      setFile(null);
    } catch (err) {
      console.error(err);
      setUploadStatus("Upload failed. Please try again.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.chatBox}>
        <h1 style={styles.title}>Gemini File Search</h1>
        <p style={styles.subtitle}>
          Ask anything about the documents you upload.
        </p>

        <div style={styles.chatArea}>
          {answer && (
            <div style={styles.response}>
              <p style={styles.answerText}>{answer}</p>
            </div>
          )}
          {error && <p style={styles.error}>{error}</p>}
        </div>

        <form onSubmit={handleAsk} style={styles.form}>
          <input
            style={styles.input}
            type="text"
            placeholder="Type your question here..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Thinking..." : "Ask"}
          </button>
        </form>

        <div style={styles.uploadSection}>
          <p style={styles.uploadLabel}>Upload a document (.txt or .pdf)</p>
          <form onSubmit={handleUpload} style={styles.uploadForm}>
            <input
              type="file"
              accept=".txt,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              style={styles.fileInput}
            />
            <button type="submit" style={styles.uploadButton}>
              Upload
            </button>
          </form>
          {uploadStatus && <p style={styles.uploadStatus}>{uploadStatus}</p>}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background: "#0f172a",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "2rem",
    fontFamily: "system-ui, sans-serif",
    color: "#e2e8f0",
    boxSizing: "border-box",
  },
  chatBox: {
    background: "#1e293b",
    borderRadius: "16px",
    padding: "2rem",
    width: "100%",
    maxWidth: "720px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    minHeight: "70vh",
    boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
  },
  title: {
    fontSize: "1.8rem",
    marginBottom: "0.25rem",
  },
  subtitle: {
    color: "#94a3b8",
    marginBottom: "1.5rem",
    fontSize: "1rem",
  },
  chatArea: {
    flex: 1,
    overflowY: "auto",
    marginBottom: "1rem",
    paddingRight: "0.5rem",
  },
  response: {
    background: "#0f172a",
    borderRadius: "12px",
    padding: "1rem",
    border: "1px solid #334155",
  },
  answerText: {
    fontSize: "1rem",
    lineHeight: 1.6,
    color: "#f1f5f9",
  },
  error: {
    color: "#f87171",
    marginTop: "0.5rem",
  },
  form: {
    display: "flex",
    gap: "0.5rem",
    marginBottom: "1.2rem",
  },
  input: {
    flex: 1,
    borderRadius: "10px",
    border: "1px solid #475569",
    background: "#0f172a",
    padding: "0.75rem 1rem",
    color: "#f1f5f9",
    fontSize: "1rem",
    outline: "none",
  },
  button: {
    background: "#22c55e",
    border: "none",
    borderRadius: "10px",
    padding: "0.75rem 1.5rem",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer",
    color: "#022c22",
  },
  uploadSection: {
    marginTop: "0.5rem",
    borderTop: "1px solid #111827",
    paddingTop: "0.75rem",
  },
  uploadLabel: {
    fontSize: "0.9rem",
    marginBottom: "0.4rem",
    color: "#cbd5f5",
  },
  uploadForm: {
    display: "flex",
    gap: "0.5rem",
    alignItems: "center",
    flexWrap: "wrap",
  },
  fileInput: {
    color: "#e2e8f0",
    fontSize: "0.9rem",
  },
  uploadButton: {
    background: "#38bdf8",
    border: "none",
    borderRadius: "8px",
    padding: "0.5rem 1.1rem",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    color: "#0f172a",
  },
  uploadStatus: {
    marginTop: "0.4rem",
    fontSize: "0.85rem",
    color: "#a5b4fc",
  },
};

export default App;
