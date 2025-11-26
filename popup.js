document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggle');
  const soundToggle = document.getElementById('soundToggle');
  const randomizeToggle = document.getElementById('randomizeToggle');
  const diagnosticsToggle = document.getElementById('diagnosticsToggle');
  const status = document.getElementById('status');
  
  // Style toggles
  const styleToggles = {
    standard: document.getElementById('styleStandard'),
    virus: document.getElementById('styleVirus'),
    parental: document.getElementById('styleParental'),
    government: document.getElementById('styleGovernment'),
    bsod: document.getElementById('styleBsod')
  };

  // Default enabled styles
  const defaultEnabledStyles = {
    standard: true,
    virus: true,
    parental: true,
    government: true,
    bsod: true
  };

  // Load current state
  chrome.storage.local.get([
    'blockedActive', 
    'soundsEnabled', 
    'randomizeEnabled',
    'diagnosticsEnabled',
    'enabledStyles'
  ], (result) => {
    const isActive = result.blockedActive || false;
    const soundsOn = result.soundsEnabled !== false; // Default to true
    const randomizeOn = result.randomizeEnabled !== false; // Default to true
    const diagnosticsOn = result.diagnosticsEnabled !== false; // Default to true
    const enabledStyles = result.enabledStyles || defaultEnabledStyles;
    
    updateUI(isActive);
    updateSoundToggle(soundsOn);
    updateRandomizeToggle(randomizeOn);
    updateDiagnosticsToggle(diagnosticsOn);
    updateStyleToggles(enabledStyles);
  });

  // Main toggle click handler
  toggle.addEventListener('click', () => {
    chrome.storage.local.get(['blockedActive'], (result) => {
      const newState = !(result.blockedActive || false);
      chrome.storage.local.set({ blockedActive: newState }, () => {
        updateUI(newState);
        // Notify all tabs to update
        chrome.tabs.query({}, (tabs) => {
          tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, { action: 'updateOverlay', active: newState }).catch(() => {
              // Ignore errors for tabs that can't receive messages
            });
          });
        });
      });
    });
  });

  // Sound toggle click handler
  soundToggle.addEventListener('click', () => {
    chrome.storage.local.get(['soundsEnabled'], (result) => {
      const newState = !(result.soundsEnabled !== false);
      chrome.storage.local.set({ soundsEnabled: newState }, () => {
        updateSoundToggle(newState);
      });
    });
  });

  // Randomize toggle click handler
  randomizeToggle.addEventListener('click', () => {
    chrome.storage.local.get(['randomizeEnabled'], (result) => {
      const newState = !(result.randomizeEnabled !== false);
      chrome.storage.local.set({ randomizeEnabled: newState }, () => {
        updateRandomizeToggle(newState);
        // Reload current tabs to apply new randomization setting
        chrome.tabs.query({}, (tabs) => {
          tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, { action: 'updateOverlay', active: true }).catch(() => {
              // Ignore errors for tabs that can't receive messages
            });
          });
        });
      });
    });
  });

  // Diagnostics toggle click handler
  diagnosticsToggle.addEventListener('click', () => {
    chrome.storage.local.get(['diagnosticsEnabled'], (result) => {
      const newState = !(result.diagnosticsEnabled !== false);
      chrome.storage.local.set({ diagnosticsEnabled: newState }, () => {
        updateDiagnosticsToggle(newState);
        // Reload current tabs
        chrome.tabs.query({}, (tabs) => {
          tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, { action: 'updateOverlay', active: true }).catch(() => {
              // Ignore errors for tabs that can't receive messages
            });
          });
        });
      });
    });
  });

  // Style toggle click handlers
  Object.keys(styleToggles).forEach(style => {
    styleToggles[style].addEventListener('click', () => {
      chrome.storage.local.get(['enabledStyles'], (result) => {
        const enabledStyles = result.enabledStyles || defaultEnabledStyles;
        enabledStyles[style] = !enabledStyles[style];
        
        // Ensure at least one style is enabled
        const hasEnabled = Object.values(enabledStyles).some(v => v);
        if (!hasEnabled) {
          enabledStyles[style] = true; // Re-enable if it was the last one
        }
        
        chrome.storage.local.set({ enabledStyles }, () => {
          updateStyleToggles(enabledStyles);
          // Reload current tabs
          chrome.tabs.query({}, (tabs) => {
            tabs.forEach(tab => {
              chrome.tabs.sendMessage(tab.id, { action: 'updateOverlay', active: true }).catch(() => {
                // Ignore errors for tabs that can't receive messages
              });
            });
          });
        });
      });
    });
  });

  function updateUI(isActive) {
    if (isActive) {
      toggle.classList.add('active');
      status.textContent = 'All pages will appear blocked';
    } else {
      toggle.classList.remove('active');
      status.textContent = 'Extension is disabled';
    }
  }

  function updateSoundToggle(isActive) {
    if (isActive) {
      soundToggle.classList.add('active');
    } else {
      soundToggle.classList.remove('active');
    }
  }

  function updateRandomizeToggle(isActive) {
    if (isActive) {
      randomizeToggle.classList.add('active');
    } else {
      randomizeToggle.classList.remove('active');
    }
  }

  function updateDiagnosticsToggle(isActive) {
    if (isActive) {
      diagnosticsToggle.classList.add('active');
    } else {
      diagnosticsToggle.classList.remove('active');
    }
  }

  function updateStyleToggles(enabledStyles) {
    Object.keys(styleToggles).forEach(style => {
      if (enabledStyles[style]) {
        styleToggles[style].classList.add('active');
      } else {
        styleToggles[style].classList.remove('active');
      }
    });
  }
});
