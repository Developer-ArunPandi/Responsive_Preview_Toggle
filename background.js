// Background script to handle global commands if needed
chrome.commands.onCommand.addListener((command) => {
  if (command === "toggle-preview") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length === 0) return;
      const tabId = tabs[0].id;
      
      // We can inject the script if it's not already there, but usually we just send a message
      // Note: We might need to inject the content script if it hasn't been injected yet
      // However, for this simple case, we'll assume the content script is active or we inject it
      
      chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ['contentScript.js']
      }).then(() => {
          chrome.tabs.sendMessage(tabId, { action: "toggle" });
      }).catch(err => {
         // If script is already executing, just send message. 
         // But re-injecting contentScript usually re-runs it, so we need a check in contentScript 
         // to avoid double initialization or just use sendMessage if we know it's there.
         // A better pattern for "toggle" via hotkey when content script is not persistent:
         chrome.tabs.sendMessage(tabId, { action: "toggle" }).catch(() => {
             // If sendMessage fails, script might not be loaded.
             chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['contentScript.js']
              });
         });
      });
    });
  }
});
