document.addEventListener('DOMContentLoaded', function() {
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  const intervalInput = document.getElementById('interval');
  const statusDiv = document.getElementById('status');

  // Load current status with error handling
  browser.runtime.sendMessage({ action: 'getStatus' })
    .then((response) => {
      if (response && !response.error) {
        updateUI(response.isActive);
        intervalInput.value = response.intervalSeconds;
      } else {
        console.error('Error getting status:', response?.error);
        updateUI(false);
      }
    })
    .catch((error) => {
      console.error('Failed to get status:', error);
      updateUI(false);
    });

  startBtn.addEventListener('click', function() {
    const seconds = parseInt(intervalInput.value);
    if (seconds < 1 || seconds > 3600) {
      alert('Please enter a valid interval between 1 and 3600 seconds');
      return;
    }

    // Set interval first, then start
    browser.runtime.sendMessage({ 
      action: 'setInterval', 
      seconds: seconds 
    }).then(() => {
      return browser.runtime.sendMessage({ action: 'start' });
    }).then(() => {
      updateUI(true);
    }).catch((error) => {
      console.error('Error starting:', error);
    });
  });

  stopBtn.addEventListener('click', function() {
    browser.runtime.sendMessage({ action: 'stop' })
      .then(() => {
        updateUI(false);
      })
      .catch((error) => {
        console.error('Error stopping:', error);
      });
  });

  intervalInput.addEventListener('change', function() {
    const seconds = parseInt(intervalInput.value);
    if (seconds >= 1 && seconds <= 3600) {
      browser.runtime.sendMessage({ 
        action: 'setInterval', 
        seconds: seconds 
      }).catch((error) => {
        console.error('Error setting interval:', error);
      });
    }
  });

  function updateUI(isActive) {
    if (isActive) {
      statusDiv.textContent = 'Auto-switching is ON';
      statusDiv.className = 'status active';
      startBtn.disabled = true;
      stopBtn.disabled = false;
    } else {
      statusDiv.textContent = 'Auto-switching is OFF';
      statusDiv.className = 'status inactive';
      startBtn.disabled = false;
      stopBtn.disabled = true;
    }
  }
});
