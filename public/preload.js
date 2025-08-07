

const { contextBridge, ipcRenderer, clipboard } = require("electron");

contextBridge.exposeInMainWorld("jitsiElectronSdk", {
  send: (channel, data) => {
    const validChannels = ["open-meeting", "test-channel"];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  on: (channel, callback) => {
    const validChannels = ["meeting-opened", "test-reply"];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => callback(...args));
    }
  },
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  },
  copyToClipboard: (text) => {
    try {
      clipboard.writeText(text);
      console.log("Text copied to clipboard:", text);
    } catch (err) {
      console.error(" Clipboard error:", err);
    }
  },
});


window.addEventListener("DOMContentLoaded", () => {
  console.log(" preload.js: Looking for Jitsi buttons...");

  const hookButton = (text) => {
    const btn = [...document.querySelectorAll("button")].find(
      (b) => b.textContent.trim() === text && !b.dataset.hooked
    );

    if (btn) {
      btn.dataset.hooked = "true";
      console.log(` Hooked button: "${text}"`);
      btn.addEventListener("click", () => {
        console.log(` "${text}" clicked → sending 'leave-meeting' to main`);
        ipcRenderer.send("leave-meeting");
      });
    }
  };

  const observer = new MutationObserver(() => {
    hookButton("Leave meeting");
    hookButton("End meeting for all");
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
});
