let switchInterval = null;
let isActive = false;
let intervalSeconds = 5; // Default 5 seconds

// Load saved settings
browser.storage.local.get(['intervalSeconds', 'isActive']).then((result) => {
  if (result.intervalSeconds) {
    intervalSeconds = result.intervalSeconds;
  }
  if (result.isActive) {
    isActive = result.isActive;
    if (isActive) {
      startSwitching();
    }
  }
});

function startSwitching() {
  if (switchInterval) {
    clearInterval(switchInterval);
  }

  switchInterval = setInterval(() => {
    switchToNextTab();
  }, intervalSeconds * 1000);

  isActive = true;
  browser.storage.local.set({ isActive: true });
}

function stopSwitching() {
  if (switchInterval) {
    clearInterval(switchInterval);
    switchInterval = null;
  }

  isActive = false;
  browser.storage.local.set({ isActive: false });
}

function switchToNextTab() {
  browser.tabs.query({ currentWindow: true }).then((tabs) => {
    if (tabs.length <= 1) return;

    browser.tabs.query({ active: true, currentWindow: true }).then((activeTabs) => {
      if (activeTabs.length === 0) return;

      const currentTab = activeTabs[0];
      const currentIndex = tabs.findIndex(tab => tab.id === currentTab.id);
      const nextIndex = (currentIndex + 1) % tabs.length;

      browser.tabs.update(tabs[nextIndex].id, { active: true });
    });
  });
}

function setIntervalTime(seconds) {
  intervalSeconds = seconds;
  browser.storage.local.set({ intervalSeconds: seconds });

  if (isActive) {
    startSwitching(); // Restart with new interval
  }
}

// Listen for messages from popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    switch (message.action) {
      case 'start':
        startSwitching();
        sendResponse({ status: 'started' });
        break;
      case 'stop':
        stopSwitching();
        sendResponse({ status: 'stopped' });
        break;
      case 'setInterval':
        setIntervalTime(message.seconds);
        sendResponse({ status: 'interval_set' });
        break;
      case 'getStatus':
        // Create a clean object without any function references
        const statusResponse = {
          isActive: Boolean(isActive),
          intervalSeconds: Number(intervalSeconds)
        };
        sendResponse(statusResponse);
        break;
      default:
        sendResponse({ error: 'Unknown action' });
    }
  } catch (error) {
    console.error('Error in message handler:', error);
    sendResponse({ error: error.message });
  }

  // Return true to indicate we'll send a response asynchronously
  return true;
});
