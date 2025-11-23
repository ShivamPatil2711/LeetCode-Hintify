import { useState, useEffect } from "react";
import ApiKeyForm from "./ApiKeyForm";
import HintsPanel from "./HintsPanel";
export default function Content() {
  const [geminiKey, setGeminiKey] = useState("");
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem("geminiKey") || "";
    if (key) {
      setGeminiKey(key);
      setShowChat(true);
    }
  }, []);

  if (!geminiKey || !showChat) {
    return <ApiKeyForm onSave={k => { localStorage.setItem("geminiKey", k); setGeminiKey(k); setShowChat(true); }} />;
  }

  const meta = document.querySelector('meta[name="description"]');
  const context = `Problem: ${meta?.content || "No description"}. Solve in C++.`;

  return <HintsPanel context={context} apiKey={geminiKey} />;
}
