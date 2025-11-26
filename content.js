// Error message database
const ERROR_MESSAGES = [
  {
    code: 'ERR_CONNECTION_TIMED_OUT',
    title: "This site can't be reached",
    message: 'took too long to respond.',
    suggestions: ['Checking the connection', 'Checking the proxy and the firewall', 'Running Windows Network Diagnostics']
  },
  {
    code: 'ERR_NAME_NOT_RESOLVED',
    title: "This site can't be reached",
    message: "couldn't be found. Check if there is a typo in",
    suggestions: ['Checking the spelling', 'Trying again later', 'Checking your internet connection']
  },
  {
    code: 'ERR_CONNECTION_REFUSED',
    title: "This site can't be reached",
    message: 'refused to connect.',
    suggestions: ['Checking the connection', 'Checking the proxy and the firewall', 'Contacting the site owner']
  },
  {
    code: 'ERR_SSL_PROTOCOL_ERROR',
    title: 'Your connection is not private',
    message: 'might be using an unsupported protocol.',
    suggestions: ['Checking your date and time', 'Clearing your browser cache', 'Checking your antivirus software']
  },
  {
    code: 'ERR_NETWORK_CHANGED',
    title: "This site can't be reached",
    message: 'network configuration changed.',
    suggestions: ['Checking your network connection', 'Trying again', 'Restarting your router']
  },
  {
    code: 'ERR_INTERNET_DISCONNECTED',
    title: 'No internet',
    message: 'You are not connected to the internet.',
    suggestions: ['Checking your network cables', 'Checking your Wi-Fi connection', 'Running the Windows Network Diagnostics']
  },
  {
    code: 'ERR_PROXY_CONNECTION_FAILED',
    title: "This site can't be reached",
    message: 'proxy server is refusing connections.',
    suggestions: ['Checking your proxy settings', 'Contacting your network administrator', 'Disabling proxy settings']
  }
];

// Style themes
const STYLE_THEMES = ['standard', 'virus', 'parental', 'government', 'bsod'];

// Play sound effect
function playErrorSound(style = 'standard') {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    const audioContext = new AudioContext();
    
    // Resume audio context if suspended (required by browser autoplay policy)
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {
        // If resume fails, try creating a new context after user interaction
        return;
      });
    }
    
    if (style === 'bsod') {
      // Windows error sound - lower frequency, more dramatic, chord-like
      const oscillator1 = audioContext.createOscillator();
      const oscillator2 = audioContext.createOscillator();
      const gainNode1 = audioContext.createGain();
      const gainNode2 = audioContext.createGain();
      const masterGain = audioContext.createGain();
      
      // Create a chord-like Windows error sound (two tones)
      oscillator1.frequency.value = 200; // Low tone
      oscillator1.type = 'sawtooth';
      
      oscillator2.frequency.value = 150; // Even lower tone for depth
      oscillator2.type = 'sawtooth';
      
      oscillator1.connect(gainNode1);
      oscillator2.connect(gainNode2);
      gainNode1.connect(masterGain);
      gainNode2.connect(masterGain);
      masterGain.connect(audioContext.destination);
      
      // Windows error sound pattern - starts loud, fades out
      gainNode1.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode2.gain.setValueAtTime(0.1, audioContext.currentTime);
      masterGain.gain.setValueAtTime(0.15, audioContext.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
      
      oscillator1.start(audioContext.currentTime);
      oscillator2.start(audioContext.currentTime);
      oscillator1.stop(audioContext.currentTime + 0.6);
      oscillator2.stop(audioContext.currentTime + 0.6);
      
      // Clean up
      let cleanupCount = 0;
      const cleanup = () => {
        cleanupCount++;
        if (cleanupCount === 2) {
          audioContext.close().catch(() => {});
        }
      };
      oscillator1.onended = cleanup;
      oscillator2.onended = cleanup;
    } else {
      // Standard error sound
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // More noticeable error sound
      oscillator.frequency.value = 300;
      oscillator.type = 'square';
      
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.4);
      
      // Clean up
      oscillator.onended = () => {
        audioContext.close().catch(() => {});
      };
    }
  } catch (e) {
    // Silently fail if audio context not available
    console.debug('Audio playback failed:', e);
  }
}

// Show loading animation
function showLoadingAnimation(callback) {
  const loadingOverlay = document.createElement('div');
  loadingOverlay.id = 'blocked-loading-overlay';
  loadingOverlay.innerHTML = `
    <div class="loading-container">
      <div class="loading-spinner"></div>
      <div class="loading-text">Loading...</div>
    </div>
  `;
  
  const insertLoading = () => {
    if (document.body) {
      document.body.appendChild(loadingOverlay);
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.appendChild(loadingOverlay);
      document.documentElement.style.overflow = 'hidden';
    }
  };
  
  if (document.body) {
    insertLoading();
  } else {
    document.addEventListener('DOMContentLoaded', insertLoading);
  }
  
  // Show loading for 1-3 seconds
  const delay = 1000 + Math.random() * 2000;
  setTimeout(() => {
    loadingOverlay.remove();
    callback();
  }, delay);
}

// Get random error
function getRandomError() {
  return ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
}

// Get random style theme from enabled styles
function getRandomStyle(enabledStyles) {
  const enabled = STYLE_THEMES.filter(style => enabledStyles[style] !== false);
  if (enabled.length === 0) {
    // Fallback to standard if no styles enabled
    return 'standard';
  }
  return enabled[Math.floor(Math.random() * enabled.length)];
}

// Get first enabled style (for non-random mode)
function getFirstEnabledStyle(enabledStyles) {
  for (const style of STYLE_THEMES) {
    if (enabledStyles[style] !== false) {
      return style;
    }
  }
  return 'standard'; // Fallback
}

// Create BSOD overlay
function createBSOD() {
  const bsodErrors = [
    'SYSTEM_THREAD_EXCEPTION_NOT_HANDLED',
    'IRQL_NOT_LESS_OR_EQUAL',
    'KMODE_EXCEPTION_NOT_HANDLED',
    'PAGE_FAULT_IN_NONPAGED_AREA',
    'CRITICAL_PROCESS_DIED'
  ];
  
  const errorCode = bsodErrors[Math.floor(Math.random() * bsodErrors.length)];
  const stopCode = `0x${Math.floor(Math.random() * 0xFFFFFFFF).toString(16).toUpperCase().padStart(8, '0')}`;
  
  return `
    <div class="bsod-container">
      <div class="bsod-face">:(</div>
      <div class="bsod-title">Your PC ran into a problem and needs to restart. We're just collecting some error info, and then we'll restart for you.</div>
      <div class="bsod-percent">${Math.floor(Math.random() * 30)}% complete</div>
      <div class="bsod-details">
        <div>For more information about this issue and possible fixes, visit https://www.windows.com/stopcode</div>
        <div class="bsod-code">Stop code: ${errorCode}</div>
        <div class="bsod-stopcode">${stopCode}</div>
      </div>
    </div>
  `;
}

// Create fake diagnostics
function createFakeDiagnostics() {
  const steps = [
    'Checking DNS configuration...',
    'Testing network connectivity...',
    'Analyzing packet loss...',
    'Verifying gateway connection...',
    'Scanning for proxy issues...',
    'Testing firewall rules...'
  ];
  
  const currentStep = steps[Math.floor(Math.random() * steps.length)];
  const progress = Math.floor(Math.random() * 20) + 70; // 70-90%
  
  return `
    <div class="diagnostics-container">
      <div class="diagnostics-title">Running network diagnostics...</div>
      <div class="diagnostics-step">${currentStep}</div>
      <div class="diagnostics-progress">
        <div class="diagnostics-progress-bar" style="width: ${progress}%"></div>
      </div>
      <div class="diagnostics-percent">${progress}%</div>
    </div>
  `;
}

// Create standard blocked page
function createStandardBlockedPage(error, isDarkMode, iconColor) {
  return `
    <div class="blocked-container theme-standard">
      <div class="blocked-icon">
        <svg width="72" height="72" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="${iconColor}"/>
        </svg>
      </div>
      <div class="blocked-title">${error.title}</div>
      <div class="blocked-message">
        <span id="blocked-url">${window.location.href}</span> ${error.message}
      </div>
      <div class="blocked-details">
        <div class="blocked-code">${error.code}</div>
        <div class="blocked-suggestions">
          <div>Try:</div>
          <ul>
            ${error.suggestions.map(s => `<li>${s}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>
  `;
}

// Create virus warning page
function createVirusWarningPage(error) {
  return `
    <div class="blocked-container theme-virus">
      <div class="virus-icon">⚠️</div>
      <div class="virus-title">WARNING: Malicious Website Detected</div>
      <div class="virus-message">
        <strong>${window.location.href}</strong> has been flagged as potentially dangerous.
      </div>
      <div class="virus-details">
        <div class="virus-code">Threat Level: CRITICAL</div>
        <div class="virus-warning">This site may contain malware, phishing attempts, or other security threats.</div>
        <div class="virus-suggestions">
          <div>Recommended actions:</div>
          <ul>
            <li>Do not proceed to this website</li>
            <li>Scan your computer for viruses</li>
            <li>Update your antivirus software</li>
            <li>Report this site if you believe this is an error</li>
          </ul>
        </div>
      </div>
    </div>
  `;
}

// Create parental control page
function createParentalControlPage(error) {
  return `
    <div class="blocked-container theme-parental">
      <div class="parental-icon">🔒</div>
      <div class="parental-title">Access Denied</div>
      <div class="parental-message">
        This website has been blocked by parental controls.
      </div>
      <div class="parental-details">
        <div class="parental-code">Blocked URL: ${window.location.href}</div>
        <div class="parental-reason">Reason: Content filtering rules</div>
        <div class="parental-suggestions">
          <div>To access this site:</div>
          <ul>
            <li>Contact your administrator</li>
            <li>Request access permission</li>
            <li>Verify your account settings</li>
          </ul>
        </div>
      </div>
    </div>
  `;
}

// Create government block page
function createGovernmentBlockPage(error) {
  return `
    <div class="blocked-container theme-government">
      <div class="government-icon">🚫</div>
      <div class="government-title">Access Restricted</div>
      <div class="government-message">
        This website has been restricted in your region.
      </div>
      <div class="government-details">
        <div class="government-code">Restriction Code: GEO-BLOCK-${Math.floor(Math.random() * 10000)}</div>
        <div class="government-reason">This content is not available in your location due to regulatory restrictions.</div>
        <div class="government-suggestions">
          <div>This restriction is in place due to:</div>
          <ul>
            <li>Regional content licensing</li>
            <li>Government regulations</li>
            <li>ISP-level filtering</li>
          </ul>
        </div>
      </div>
    </div>
  `;
}

// Check if extension is active and inject overlay
function checkAndInjectOverlay() {
  chrome.storage.local.get([
    'blockedActive', 
    'soundsEnabled', 
    'randomizeEnabled',
    'diagnosticsEnabled',
    'enabledStyles'
  ], (result) => {
    const isActive = result.blockedActive || false;
    if (isActive) {
      const defaultEnabledStyles = {
        standard: true,
        virus: true,
        parental: true,
        government: true,
        bsod: true
      };
      injectOverlay(
        result.soundsEnabled !== false, 
        result.randomizeEnabled !== false,
        result.diagnosticsEnabled !== false,
        result.enabledStyles || defaultEnabledStyles
      );
    } else {
      removeOverlay();
    }
  });
}

// Inject the blocked page overlay
function injectOverlay(soundsEnabled = true, randomizeEnabled = true, diagnosticsEnabled = true, enabledStyles = null) {
  // Remove existing overlay if any
  removeOverlay();
  
  const defaultEnabledStyles = {
    standard: true,
    virus: true,
    parental: true,
    government: true,
    bsod: true
  };
  
  // Get settings
  chrome.storage.local.get(['soundsEnabled', 'randomizeEnabled', 'diagnosticsEnabled', 'enabledStyles'], (settings) => {
    const soundsOn = settings.soundsEnabled !== false;
    const randomize = settings.randomizeEnabled !== false;
    const diagnosticsOn = settings.diagnosticsEnabled !== false;
    const styles = settings.enabledStyles || enabledStyles || defaultEnabledStyles;
    
    // Show loading animation first
    showLoadingAnimation(() => {
      // Detect dark mode
      const isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const iconColor = isDarkMode ? '#9aa0a6' : '#80868b';
      
      // Get random error and style
      const error = randomize ? getRandomError() : ERROR_MESSAGES[0];
      const style = randomize ? getRandomStyle(styles) : getFirstEnabledStyle(styles);
      
      // Create overlay container
      const overlay = document.createElement('div');
      overlay.id = 'blocked-page-overlay';
      overlay.className = `theme-${style}`;
      
      let content = '';
      
      // Create content based on style
      if (style === 'bsod') {
        content = createBSOD();
      } else if (style === 'virus') {
        content = createVirusWarningPage(error);
      } else if (style === 'parental') {
        content = createParentalControlPage(error);
      } else if (style === 'government') {
        content = createGovernmentBlockPage(error);
      } else {
        content = createStandardBlockedPage(error, isDarkMode, iconColor);
      }
      
      overlay.innerHTML = content;
      
      // Add fake diagnostics if enabled and not BSOD
      if (diagnosticsOn && style !== 'bsod' && Math.random() > 0.5) {
        const diagnostics = createFakeDiagnostics();
        overlay.innerHTML += diagnostics;
        
        // Animate diagnostics
        setTimeout(() => {
          const diagnosticsContainer = overlay.querySelector('.diagnostics-container');
          if (diagnosticsContainer) {
            let progress = parseInt(diagnosticsContainer.querySelector('.diagnostics-percent').textContent);
            const progressBar = diagnosticsContainer.querySelector('.diagnostics-progress-bar');
            const percentText = diagnosticsContainer.querySelector('.diagnostics-percent');
            const stepText = diagnosticsContainer.querySelector('.diagnostics-step');
            
            const steps = [
              'Checking DNS configuration...',
              'Testing network connectivity...',
              'Analyzing packet loss...',
              'Verifying gateway connection...',
              'Scanning for proxy issues...',
              'Testing firewall rules...',
              'Checking router configuration...',
              'Analyzing network topology...'
            ];
            
            let stepIndex = 0;
            const interval = setInterval(() => {
              if (progress < 99) {
                progress = Math.min(99, progress + Math.random() * 3);
                progressBar.style.width = progress + '%';
                percentText.textContent = Math.floor(progress) + '%';
                
                if (Math.random() > 0.7 && stepIndex < steps.length - 1) {
                  stepIndex++;
                  stepText.textContent = steps[stepIndex];
                }
              } else {
                clearInterval(interval);
              }
            }, 500);
          }
        }, 1000);
      }
      
      // Play sound effect
      if (soundsOn && soundsEnabled) {
        playErrorSound(style);
      }
      
      // Listen for dark mode changes (only for standard theme)
      if (style === 'standard' && window.matchMedia) {
        const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const updateIconColor = (e) => {
          const icon = overlay.querySelector('.blocked-icon svg path');
          if (icon) {
            icon.setAttribute('fill', e.matches ? '#9aa0a6' : '#80868b');
          }
        };
        darkModeQuery.addEventListener('change', updateIconColor);
      }
      
      // Insert overlay
      const insertOverlay = () => {
        if (document.body) {
          document.body.appendChild(overlay);
          document.body.style.overflow = 'hidden';
        } else {
          document.documentElement.appendChild(overlay);
          document.documentElement.style.overflow = 'hidden';
        }
      };
      
      if (document.body) {
        insertOverlay();
      } else {
        const observer = new MutationObserver((mutations, obs) => {
          if (document.body) {
            insertOverlay();
            obs.disconnect();
          }
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
        document.addEventListener('DOMContentLoaded', insertOverlay);
      }
    });
  });
}

// Remove the overlay
function removeOverlay() {
  const existing = document.getElementById('blocked-page-overlay');
  const loading = document.getElementById('blocked-loading-overlay');
  if (existing) {
    existing.remove();
  }
  if (loading) {
    loading.remove();
  }
  // Restore scrolling
  if (document.body) {
    document.body.style.overflow = '';
  }
  document.documentElement.style.overflow = '';
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateOverlay') {
    if (request.active) {
      const defaultEnabledStyles = {
        standard: true,
        virus: true,
        parental: true,
        government: true,
        bsod: true
      };
      chrome.storage.local.get(['soundsEnabled', 'randomizeEnabled', 'diagnosticsEnabled', 'enabledStyles'], (result) => {
        injectOverlay(
          result.soundsEnabled !== false, 
          result.randomizeEnabled !== false,
          result.diagnosticsEnabled !== false,
          result.enabledStyles || defaultEnabledStyles
        );
      });
    } else {
      removeOverlay();
    }
  }
});

// Initial check
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', checkAndInjectOverlay);
} else {
  checkAndInjectOverlay();
}

// Also check when page becomes visible (for navigation)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    setTimeout(checkAndInjectOverlay, 100);
  }
});
