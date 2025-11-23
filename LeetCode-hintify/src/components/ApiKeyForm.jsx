import { useState } from "react";

export default function ApiKeyForm({ onSave }) {
  const [key, setKey] = useState("");

  const handleSave = () => {
    if (key.trim()) {
      onSave(key.trim());
    }
  };

  return (
    <div className="p-4 space-y-3">
      <input
        type="password"
        placeholder="Enter Gemini API key"
        value={key}
        onChange={e => setKey(e.target.value)}
        className="w-full px-3 py-2 border rounded-md"
        autoFocus
      />
      <button
        onClick={handleSave}
        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
      >
        Save & Continue
      </button>
    </div>
  );
}
