(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    widgetUrl: '/widget',
    buttonSize: '60px',
    buttonPosition: { bottom: '20px', right: '20px' },
    primaryColor: '#facc15',
    gradientColors: ['#ec4899', '#8b5cf6', '#3b82f6']
  };

  // Widget state
  let isOpen = false;
  let launcher = null;
  let iframe = null;
  let user = null;
  let entitlements = { plan: 'free' };

  // Create launcher button
  function createLauncher() {
    launcher = document.createElement('div');
    launcher.id = 'mira-launcher';
    launcher.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
        <path d="M12 2C8 2 5 5 5 9c0 2 1 4 3 5-2 1-3 3-3 5 0 4 3 7 7 7s7-3 7-7c0-2-1-4-3-5 2-1 3-3 3-5 0-4-3-7-7-7z"/>
      </svg>
    `;
    
    // Apply styles
    Object.assign(launcher.style, {
      position: 'fixed',
      width: CONFIG.buttonSize,
      height: CONFIG.buttonSize,
      borderRadius: '50%',
      background: `linear-gradient(135deg, ${CONFIG.gradientColors.join(', ')})`,
      border: 'none',
      cursor: 'pointer',
      zIndex: '999999',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'transform 0.2s ease',
      bottom: CONFIG.buttonPosition.bottom,
      right: CONFIG.buttonPosition.right
    });

    // Hover effect
    launcher.addEventListener('mouseenter', () => {
      launcher.style.transform = 'scale(1.1)';
    });

    launcher.addEventListener('mouseleave', () => {
      launcher.style.transform = 'scale(1)';
    });

    // Click handler
    launcher.addEventListener('click', toggleWidget);

    document.body.appendChild(launcher);
  }

  // Get configuration from script tag data attributes
  function getScriptConfig() {
    const script = document.querySelector('script[src*="embed.js"]');
    if (script) {
      return {
        theme: script.dataset.theme,
        greeting: script.dataset.greeting,
        mic: script.dataset.mic,
        tts: script.dataset.tts
      };
    }
    return {};
  }

  // Create iframe
  function createIframe() {
    iframe = document.createElement('iframe');
    iframe.id = 'mira-widget';
    iframe.allow = 'microphone *; autoplay *; camera *; geolocation *; clipboard-read *; clipboard-write *';
    
    // Build query parameters for widget configuration
    const scriptConfig = getScriptConfig();
    const d = { ...scriptConfig, ...(window.miraConfig || {}) };
    const qs = new URLSearchParams({
      theme: d.theme || "auto",
      greeting: d.greeting || "Hej! Vad vill du ha hjälp med just nu?",
      mic: d.mic || "on",
      tts: d.tts || "on"   // <-- NYTT
    }).toString();
    
    iframe.src = CONFIG.widgetUrl + '?' + qs;
    
    Object.assign(iframe.style, {
      position: 'fixed',
      bottom: '90px',
      right: '20px',
      width: '350px',
      height: '500px',
      border: 'none',
      borderRadius: '16px',
      boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
      zIndex: '999998',
      display: 'none',
      transition: 'all 0.3s ease'
    });

    // Mobile responsive
    if (window.innerWidth < 768) {
      Object.assign(iframe.style, {
        width: '100vw',
        height: '100vh',
        top: '0',
        left: '0',
        right: 'auto',
        bottom: 'auto',
        borderRadius: '0'
      });
    }

    document.body.appendChild(iframe);

    // Handle messages from iframe
    window.addEventListener('message', handleIframeMessage);
  }

  // Toggle widget visibility
  function toggleWidget() {
    if (isOpen) {
      closeWidget();
    } else {
      openWidget();
    }
  }

  // Open widget
  function openWidget() {
    if (!iframe) createIframe();
    
    iframe.style.display = 'block';
    launcher.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
    `;
    
    isOpen = true;
    
    // Send identify message to iframe
    if (user) {
      iframe.contentWindow.postMessage({
        type: 'identify',
        user: user
      }, CONFIG.widgetUrl.startsWith('http') ? new URL(CONFIG.widgetUrl).origin : window.location.origin);
    }
    
    // Send entitlements
    iframe.contentWindow.postMessage({
      type: 'entitlement',
      plan: entitlements.plan
    }, CONFIG.widgetUrl.startsWith('http') ? new URL(CONFIG.widgetUrl).origin : window.location.origin);
    
    // Emit open event
    emitEvent('open', { timestamp: new Date().toISOString() });
  }

  // Close widget
  function closeWidget() {
    if (iframe) {
      iframe.style.display = 'none';
    }
    
    launcher.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
        <path d="M12 2C8 2 5 5 5 9c0 2 1 4 3 5-2 1-3 3-3 5 0 4 3 7 7 7s7-3 7-7c0-2-1-4-3-5 2-1 3-3 3-5 0-4-3-7-7-7z"/>
      </svg>
    `;
    
    isOpen = false;
    
    // Emit close event
    emitEvent('close', { timestamp: new Date().toISOString() });
  }

  // Handle messages from iframe
  function handleIframeMessage(event) {
    if (event.source !== iframe?.contentWindow) return;
    
    // Validate origin for security
    const allowedOrigins = window.miraConfig?.allowedOrigins || [window.location.origin];
    if (!allowedOrigins.includes(event.origin)) {
      console.warn('Mira: Blocked message from unauthorized origin:', event.origin);
      return;
    }
    
    const message = event.data;
    
    switch (message.type) {
      case 'mira:ready':
        emitEvent('ready', message.data);
        break;
        
      case 'mira:message':
        emitEvent('message', message.data);
        break;
        
      case 'mira:paywall':
        emitEvent('paywall', message.data);
        break;
        
      case 'mira:close':
        closeWidget();
        break;
    }
  }

  // Emit custom events
  function emitEvent(eventType, data) {
    const event = new CustomEvent(`mira:${eventType}`, { detail: data });
    window.dispatchEvent(event);
  }

  // Public API
  window.miraWidget = {
    open: openWidget,
    close: closeWidget,
    toggle: toggleWidget,
    
    identify: function(userData) {
      user = userData;
      if (isOpen && iframe) {
        iframe.contentWindow.postMessage({
          type: 'identify',
          user: userData
        }, '*');
      }
    },
    
    setEntitlements: function(plan) {
      entitlements = { plan };
      if (isOpen && iframe) {
        iframe.contentWindow.postMessage({
          type: 'entitlement',
          plan: plan
        }, '*');
      }
    },
    
    track: function(eventName, data) {
      // Send tracking data
      emitEvent('track', { event: eventName, data });
    }
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createLauncher);
  } else {
    createLauncher();
  }

  // Handle window resize for mobile responsiveness
  window.addEventListener('resize', () => {
    if (iframe && isOpen) {
      if (window.innerWidth < 768) {
        Object.assign(iframe.style, {
          width: '100vw',
          height: '100vh',
          top: '0',
          left: '0',
          right: 'auto',
          bottom: 'auto',
          borderRadius: '0'
        });
      } else {
        Object.assign(iframe.style, {
          width: '350px',
          height: '500px',
          top: 'auto',
          left: 'auto',
          right: '20px',
          bottom: '90px',
          borderRadius: '16px'
        });
      }
    }
  });

})();
