"use client";

// The last page anyone sees if a render throws. No dependencies: it renders outside
// the app's own layout, so it carries its own markup and styles.
export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#08080b",
          color: "#e8e8f0",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <main style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 20, margin: "0 0 8px" }}>Something broke on this page</h1>
          <p style={{ fontSize: 14, color: "#a1a1b3", margin: "0 0 16px" }}>
            {error?.message || "An unexpected error occurred."}
          </p>
          <button
            onClick={() => reset()}
            style={{
              fontSize: 14,
              padding: "8px 14px",
              borderRadius: 8,
              border: "1px solid #2b2b3d",
              background: "#13131e",
              color: "#e8e8f0",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
