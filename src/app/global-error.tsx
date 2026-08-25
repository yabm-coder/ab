"use client";

// Catches errors thrown by the root layout itself (rare, but without this
// Next.js falls back to an unstyled default error screen). Must render its
// own <html>/<body> since it replaces the whole root layout on error.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: "#faf8f5", color: "#14120f", fontFamily: "system-ui, sans-serif" }}>
        <div
          style={{
            minHeight: "70vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            padding: 24,
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: 28, fontWeight: 600 }}>Something went wrong</p>
          <p style={{ fontSize: 14, color: "#514c45", maxWidth: 380 }}>
            StyleMatch hit an unexpected error. Try again in a moment.
          </p>
          <button
            onClick={reset}
            style={{
              marginTop: 8,
              padding: "10px 24px",
              background: "#14120f",
              color: "#faf8f5",
              border: "none",
              fontSize: 13,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
