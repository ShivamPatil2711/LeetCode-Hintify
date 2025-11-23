// src/components/HintsPanel.jsx
import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function HintsPanel({ context, apiKey, onClose, isExtension = false }) {
  const [hints, setHints] = useState([]);
  const [extraIndex, setExtraIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPanel, setShowPanel] = useState(false);
  const [permissionAsked, setPermissionAsked] = useState(false);

  // Clean and simplify the problem description
  const cleanDescription = () => {
    if (!context) return "No problem description available.";

    let desc = context
      .replace(/Problem: Can you solve this real interview question\?\s*/i, "")
      .replace(/https?:\/\/[^\s\]]+/g, "")
      .trim();

    const exampleIndex = desc.toLowerCase().indexOf("example");
    if (exampleIndex !== -1) {
      desc = desc.substring(0, exampleIndex).trim();
    }

    desc = desc.replace(/\s+/g, " ").trim();
    if (desc.endsWith("-")) {
      desc = desc.slice(0, -1).trim();
    }

    return desc || "No problem description available.";
  };

  // Fetch hints from Gemini
  const fetchHints = async () => {
    setLoading(true);
    setError("");
    try {
      if (!context?.trim()) {
        throw new Error("Problem context is empty");
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are an expert LeetCode interviewer. Given this problem:\n\n${context}\n\n` +
                      `Generate exactly 6 progressive hints in Markdown format (use **bold**, *italic*, \`code\`, etc.). ` +
                      `Each hint must be a single concise sentence or phrase. ` +
                      `Return ONLY a JSON array of 6 strings. No explanations, no code blocks around JSON.\n\n` +
                      `Example:\n["**Use two pointers**", "\`fast\` moves n steps ahead first", "Then move both until fast reaches end"]`
                  }
                ]
              }
            ]
          })
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

      if (!rawText) {
        throw new Error("Empty response from API");
      }

      const cleanedText = rawText.replace(/```json|```/g, "").trim();

      let parsedHints;
      try {
        parsedHints = JSON.parse(cleanedText);
      } catch (parseError) {
        throw new Error(`Invalid JSON: ${cleanedText}`);
      }

      if (!Array.isArray(parsedHints) || parsedHints.length < 6) {
        throw new Error("Expected array of 6 hint strings");
      }

      setHints(parsedHints.slice(0, 6));
      setExtraIndex(0);
      setShowPanel(true);
    } catch (e) {
      setError(`Failed to load hints: ${e.message}`);
      console.error("HintsPanel error:", e);
    } finally {
      setLoading(false);
    }
  };

  // Handle "Get Hints" permission
  const handleGetHints = () => {
    setPermissionAsked(true);
    if (apiKey && context) {
      fetchHints();
    } else {
      setError(apiKey ? "Problem context missing" : "API key missing");
      setLoading(false);
    }
  };

  const onMoreHint = () => {
    if (3 + extraIndex < hints.length) {
      setExtraIndex(extraIndex + 1);
    }
  };

  const handleClose = () => {
    setShowPanel(false);
    if (onClose) onClose();
  };

  // Reset on context change
  useEffect(() => {
    if (context) {
      setHints([]);
      setExtraIndex(0);
      setShowPanel(false);
      setPermissionAsked(false);
      setError("");
    }
  }, [context]);

  // If not in extension mode, show panel immediately
  useEffect(() => {
    if (!isExtension && apiKey && context) {
      fetchHints();
    }
  }, [isExtension, apiKey, context]);

  // Permission Screen (Extension Mode)
  if (isExtension && !permissionAsked) {
    return (
      <div
        style={{
          position: "fixed",
          top: "50px",
          right: "20px",
          width: "380px",
          padding: "20px",
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize: "14px",
          lineHeight: "1.6",
          color: "#1f2937",
          zIndex: 1000,
          maxHeight: "calc(100vh - 70px)",
          overflowY: "auto",
        }}
      >
        <div style={{ textAlign: "center", padding: "16px 0" }}>
          <div
            style={{
              width: "60px",
              height: "60px",
              margin: "0 auto 16px",
              backgroundColor: "#dbeafe",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
            }}
          >
            Hint
          </div>
          <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", fontWeight: "600" }}>
            AI Hints Available
          </h3>
          <p style={{ margin: "0 0 20px 0", fontSize: "14px", color: "#6b7280" }}>
            Get 6 smart, progressive hints powered by Google Gemini to help you solve this problem.
          </p>
          <button
            onClick={handleGetHints}
            style={{
              width: "100%",
              padding: "12px",
              backgroundColor: "#3b82f6",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "500",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#3b82f6")}
          >
            Get Hints
          </button>
        </div>
      </div>
    );
  }

  // Loading State
  if (loading) {
    return (
      <div
        style={{
          
          position: "fixed",
          top: "50px",
          right: "20px",
          width: "380px",
          padding: "20px",
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
          fontFamily: "system-ui, -apple-system, sans-serif",
          zIndex: 1000,
        }}
      >
        <p style={{ margin: 0, color: "#666", fontSize: "14px", textAlign: "center" }}>
          Generating hints…
        </p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div
        style={{
          position: "fixed",
          top: "50px",
          right: "20px",
          width: "380px",
          padding: "20px",
          backgroundColor: "#fdf2f2",
          border: "1px solid #fca5a5",
          borderRadius: "12px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
          fontFamily: "system-ui, -apple-system, sans-serif",
          zIndex: 1000,
        }}
      >
        <p style={{ margin: 0, color: "#dc2626", fontSize: "14px" }}>
          <strong>Error:</strong> {error}
        </p>
      </div>
    );
  }

  // Main Panel (Only shown after permission or in non-extension mode)
  if (!showPanel) return null;

  const visibleHints = hints.slice(0, 3 + extraIndex);
  const canShowMore = 3 + extraIndex < hints.length;
  const description = cleanDescription();

  return (
    <div
      style={{
        position: "fixed",
        top: "50px",
        right: "20px",
        width: "380px",
        padding: "20px",
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: "14px",
        lineHeight: "1.6",
        color: "#1f2937",
        zIndex: 1000,
        maxHeight: "calc(100vh - 70px)",
        overflowY: "auto",
      }}
    >
      {/* Header with Close Button */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#111827" }}>
          Problem
        </h3>
        <button
          onClick={handleClose}
          style={{
            width: "32px",
            height: "32px",
            backgroundColor: "transparent",
            border: "none",
            borderRadius: "50%",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#6b7280",
            fontSize: "20px",
            transition: "all 0.2s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#f3f4f6")}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          aria-label="Close hints panel"
        >
          ×
        </button>
      </div>

      {/* Clean Description */}
      <p
        style={{
          margin: "0 0 16px 0",
          fontSize: "14px",
          color: "#374151",
          backgroundColor: "#f9fafb",
          padding: "10px 12px",
          borderRadius: "8px",
          borderLeft: "3px solid #3b82f6",
        }}
      >
        {description}
      </p>

      {/* Hints Section */}
      <h4 style={{ margin: "16px 0 10px 0", fontSize: "15px", fontWeight: "600", color: "#111827" }}>
        Hints
      </h4>

      <ol style={{ margin: "0 0 16px 0", paddingLeft: "20px", listStyleType: "decimal" }}>
        {visibleHints.map((hint, idx) => (
          <li key={idx} style={{ margin: "10px 0", padding: "2px 0" }}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                strong: ({ children }) => (
                  <strong style={{ color: "#1d4ed8", fontWeight: "600" }}>{children}</strong>
                ),
                em: ({ children }) => <em style={{ color: "#7c3aed" }}>{children}</em>,
                code: ({ children }) => (
                  <code
                    style={{
                      backgroundColor: "#f3f4f6",
                      padding: "2px 6px",
                      borderRadius: "4px",
                      fontSize: "13px",
                      fontFamily: "ui-monospace, monospace",
                    }}
                  >
                    {children}
                  </code>
                ),
              }}
            >
              {hint}
            </ReactMarkdown>
          </li>
        ))}
      </ol>

      {/* More Hint Button */}
      <button
        onClick={onMoreHint}
        disabled={!canShowMore}
        style={{
          width: "100%",
          padding: "10px 16px",
          backgroundColor: canShowMore ? "#3b82f6" : "#9ca3af",
          color: "#ffffff",
          border: "none",
          borderRadius: "8px",
          fontSize: "14px",
          fontWeight: "500",
          cursor: canShowMore ? "pointer" : "not-allowed",
          transition: "all 0.2s ease",
          outline: "none",
        }}
        onMouseOver={(e) =>
          canShowMore && (e.currentTarget.style.backgroundColor = "#2563eb")
        }
        onMouseOut={(e) =>
          canShowMore && (e.currentTarget.style.backgroundColor = "#3b82f6")
        }
      >
        {canShowMore ? "Show More Hint" : "No more hints"}
      </button>
    </div>
  );
}