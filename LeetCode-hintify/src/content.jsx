import React from "react";
import { createRoot } from "react-dom/client";
import Content from "./components/Content";
import "./index.css";

console.log("[LeetCode Gemini] Content script loaded");

function injectPanel() {
  try {
    /*if (document.getElementById("leetcode-gemini-root")) {
      console.log("[LeetCode Gemini] Panel already exists");
      return;
    }*/
    console.log("[LeetCode Gemini] Creating panel container");
    const container = document.createElement("div");
    container.id = "leetcode-gemini-root";
    document.body.appendChild(container);

    console.log("[LeetCode Gemini] Rendering Content component");
    const root = createRoot(container);
    root.render(
      <React.StrictMode>
        <Content />
      </React.StrictMode>
    );
  } catch (error) {
    console.error("[LeetCode Gemini] Error injecting panel:", error);
  }
}


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "injectPanel") {
    console.log("[LeetCode Gemini] Received inject command");
    injectPanel();
  }
});
