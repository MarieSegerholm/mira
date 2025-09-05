// PWA Install Hint JavaScript
(function() {
    'use strict';
    
    let deferredPrompt;
    let installBanner;
    let isIOSDevice = false;
    
    // Detect iOS
    function detectIOS() {
        return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    }
    
    // Check if app is already installed
    function isAppInstalled() {
        return window.navigator.standalone === true || 
               window.matchMedia('(display-mode: standalone)').matches;
    }
    
    // Create install banner HTML
    function createInstallBanner() {
        const banner = document.createElement('div');
        banner.className = 'pwa-install-banner';
        banner.innerHTML = `
            <div class="pwa-install-icon">📱</div>
            <div class="pwa-install-content">
                <div class="pwa-install-title">Installera Mira-appen</div>
                <div class="pwa-install-description">Få snabb tillgång och bättre prestanda</div>
            </div>
            <div class="pwa-install-actions">
                <button class="pwa-install-button primary" id="pwa-install-btn">Installera</button>
                <button class="pwa-install-button" id="pwa-dismiss-btn">Inte nu</button>
            </div>
            <button class="pwa-install-close" id="pwa-close-btn">&times;</button>
        `;
        return banner;
    }
    
    // Create iOS install hint
    function createIOSHint() {
        const hint = document.createElement('div');
        hint.className = 'ios-install-hint';
        hint.innerHTML = `
            <div>Installera Mira på din hemskärm</div>
            <div class="ios-install-steps">
                Tryck på <span class="ios-share-icon">⎷</span> och välj "Lägg till på hemskärm"
            </div>
        `;
        return hint;
    }
    
    // Show install prompt
    function showInstallPrompt() {
        if (isAppInstalled()) {
            return;
        }
        
        if (isIOSDevice && !localStorage.getItem('mira-ios-prompt-dismissed')) {
            const iosHint = createIOSHint();
            iosHint.classList.add('show');
            document.body.appendChild(iosHint);
            
            // Auto hide after 10 seconds
            setTimeout(() => {
                if (iosHint.parentNode) {
                    iosHint.classList.remove('show');
                    setTimeout(() => iosHint.remove(), 300);
                }
            }, 10000);
            
            // Mark as shown
            localStorage.setItem('mira-ios-prompt-dismissed', Date.now());
            return;
        }
        
        if (!deferredPrompt) {
            return;
        }
        
        installBanner = createInstallBanner();
        document.body.appendChild(installBanner);
        
        // Show banner with animation
        setTimeout(() => installBanner.classList.add('show'), 100);
        
        // Setup event listeners
        setupBannerEvents();
    }
    
    // Setup banner event listeners
    function setupBannerEvents() {
        if (!installBanner) return;
        
        const installBtn = installBanner.querySelector('#pwa-install-btn');
        const dismissBtn = installBanner.querySelector('#pwa-dismiss-btn');
        const closeBtn = installBanner.querySelector('#pwa-close-btn');
        
        installBtn?.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                
                if (outcome === 'accepted') {
                    console.log('PWA installation accepted');
                } else {
                    console.log('PWA installation declined');
                }
                
                deferredPrompt = null;
                hideBanner();
            }
        });
        
        dismissBtn?.addEventListener('click', () => {
            hideBanner();
            // Don't show again for 7 days
            localStorage.setItem('mira-install-dismissed', Date.now() + (7 * 24 * 60 * 60 * 1000));
        });
        
        closeBtn?.addEventListener('click', () => {
            hideBanner();
        });
    }
    
    // Hide install banner
    function hideBanner() {
        if (installBanner) {
            installBanner.classList.remove('show');
            setTimeout(() => {
                if (installBanner.parentNode) {
                    installBanner.remove();
                }
            }, 300);
        }
    }
    
    // Check if should show prompt
    function shouldShowPrompt() {
        const dismissedUntil = localStorage.getItem('mira-install-dismissed');
        if (dismissedUntil && Date.now() < parseInt(dismissedUntil)) {
            return false;
        }
        
        // Only show after user has been on site for 30 seconds
        return true;
    }
    
    // Initialize
    function init() {
        isIOSDevice = detectIOS();
        
        if (isAppInstalled()) {
            return;
        }
        
        // Listen for beforeinstallprompt event
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            
            if (shouldShowPrompt()) {
                // Show install prompt after 30 seconds
                setTimeout(showInstallPrompt, 30000);
            }
        });
        
        // Listen for app installed event
        window.addEventListener('appinstalled', () => {
            console.log('PWA was installed');
            hideBanner();
            deferredPrompt = null;
        });
        
        // For iOS devices, show hint after delay
        if (isIOSDevice && shouldShowPrompt()) {
            setTimeout(showInstallPrompt, 45000);
        }
    }
    
    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();