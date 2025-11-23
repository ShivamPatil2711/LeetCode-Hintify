console.log("[LeetCode Gemini] Background service worker started");

chrome.action.onClicked.addListener(async (tab) => {
  console.log("[LeetCode Gemini] Extension icon clicked");

  if (tab.url.includes("leetcode.com/problems/")) {
    console.log("[LeetCode Gemini] Sending inject message to content script");
    chrome.tabs.sendMessage(tab.id, { action: "injectPanel" });
  } else {
    console.log("[LeetCode Gemini] Not on LeetCode problem page");
  }
});
