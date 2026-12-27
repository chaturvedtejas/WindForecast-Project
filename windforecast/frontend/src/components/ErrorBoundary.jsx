import React from "react";
import { AlertTriangle } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  state = { hasError: false, message: "" };

  static getDerivedStateFromError(err) {
    return { hasError: true, message: err.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={styles.wrap}>
          <AlertTriangle size={32} color="#f87171" />
          <h2 style={styles.title}>Something went wrong</h2>
          <p style={styles.msg}>{this.state.message}</p>
          <button style={styles.btn} onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const styles = {
  wrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    gap: "14px",
    background: "var(--bg-primary)",
    padding: "24px",
  },
  title: {
    fontFamily: "var(--font-mono)",
    fontSize: "1.1rem",
    color: "#f87171",
  },
  msg: {
    fontFamily: "var(--font-sans)",
    fontSize: "0.82rem",
    color: "var(--text-muted)",
    maxWidth: "400px",
    textAlign: "center",
  },
  btn: {
    marginTop: "8px",
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    color: "var(--text-primary)",
    borderRadius: "8px",
    padding: "8px 20px",
    fontFamily: "var(--font-mono)",
    fontSize: "0.8rem",
    cursor: "pointer",
  },
};
