export interface HostMessage {
  type: 'identify' | 'entitlement' | 'config';
  user?: any;
  plan?: string;
  config?: any;
}

export interface MiraMessage {
  type: 'mira:ready' | 'mira:open' | 'mira:close' | 'mira:message' | 'mira:paywall';
  data?: any;
}

let initialized = false;

export function initHostBridge(): void {
  if (initialized) return;
  
  // Listen for messages from parent window
  window.addEventListener('message', (event) => {
    try {
      // Validate event data before processing
      if (!event.data || typeof event.data !== 'object') {
        return;
      }
      
      const message = event.data as HostMessage;
      
      // Ensure message has a valid type
      if (!message.type || typeof message.type !== 'string') {
        return;
      }
      
      switch (message.type) {
        case 'identify':
          if (message.user) {
            // Store user information
            localStorage.setItem('mira_user', JSON.stringify(message.user));
            console.log('User identified:', message.user);
          }
          break;
          
        case 'entitlement':
          if (message.plan) {
            // Update user's plan
            const entitlements = { plan: message.plan };
            localStorage.setItem('fokusnu_entitlements', JSON.stringify(entitlements));
            console.log('Entitlements updated:', message.plan);
          }
          break;
          
        case 'config':
          if (message.config) {
            // Store configuration
            localStorage.setItem('mira_config', JSON.stringify(message.config));
            console.log('Configuration updated:', message.config);
          }
          break;
          
        default:
          console.log('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Error processing host message:', error);
    }
  });
  
  // Notify parent that Mira is ready
  postMessageToHost({
    type: 'mira:ready',
    data: {
      version: '1.0.0',
      features: ['chat', 'cycle_tracking', 'emergency_kit']
    }
  });
  
  initialized = true;
}

export function postMessageToHost(message: MiraMessage): void {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(message, '*');
  }
}

export function trackEvent(eventName: string, data?: any): void {
  postMessageToHost({
    type: 'mira:message',
    data: {
      event: eventName,
      data,
      timestamp: new Date().toISOString()
    }
  });
}

export function notifyPaywall(action: string): void {
  postMessageToHost({
    type: 'mira:paywall',
    data: {
      action,
      timestamp: new Date().toISOString()
    }
  });
}

export function notifyStateChange(state: 'open' | 'close'): void {
  postMessageToHost({
    type: state === 'open' ? 'mira:open' : 'mira:close',
    data: {
      timestamp: new Date().toISOString()
    }
  });
}

// Utility function to get stored user data
export function getStoredUser(): any {
  try {
    const stored = localStorage.getItem('mira_user');
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Failed to get stored user:', error);
    return null;
  }
}

// Utility function to get stored config
export function getStoredConfig(): any {
  try {
    const stored = localStorage.getItem('mira_config');
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Failed to get stored config:', error);
    return {};
  }
}
