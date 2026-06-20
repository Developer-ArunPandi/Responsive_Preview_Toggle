import { injectStyles } from './animationUtils.js';
import { OverlayUI } from './overlayUI.js';
import { DEVICES } from './deviceConfig.js';

export class PreviewManager {
    constructor() {
        this.isActive = false;
        this.ui = new OverlayUI();
        this.originalStyles = new Map();
        this.wrapperId = 'rpt-preview-wrapper';
        this.containerId = 'rpt-device-container';

        // State
        this.currentDevice = 'Mobile';
        this.currentWidth = 375;
        this.currentHeight = 667;
        this.scale = 1;

        this.resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) {
                this.updateRealMeasurements();
            }
        });
    }

    toggle() {
        if (this.isActive) {
            this.disable();
        } else {
            this.enable();
        }
    }

    enable() {
        if (this.isActive) return;
        this.isActive = true;

        injectStyles();

        // 1. Create Wrappers
        // Outer wrapper (scrollable area, centers content)
        const outerWrapper = document.createElement('div');
        outerWrapper.id = this.wrapperId;
        Object.assign(outerWrapper.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            zIndex: '2147483647', // Top of everything
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'start', // Start so we can scroll down if needed
            paddingTop: '60px', // Space for toolbar
            paddingBottom: '40px',
            boxSizing: 'border-box',
            backgroundColor: '#1e1e1e', // Background behind everything
            overflowY: 'auto', // Main scroll
            pointerEvents: 'auto'
        });

        // Device Container (The actual "phone" screen)
        const deviceContainer = document.createElement('div');
        deviceContainer.id = this.containerId;
        deviceContainer.className = 'rpt-transition rpt-fade-in';
        Object.assign(deviceContainer.style, {
            width: this.currentWidth + 'px',
            height: this.currentHeight + 'px',
            flexShrink: '0', // Prevent shrinking when larger than window
            backgroundColor: '#fff',
            boxShadow: '0 0 50px rgba(0,0,0,0.5)',
            overflow: 'hidden',
            position: 'relative',
            pointerEvents: 'auto'
        });

        // 2. Use an iframe for true responsive viewport simulation
        const iframe = document.createElement('iframe');
        iframe.src = window.location.href;
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.border = 'none';
        iframe.style.display = 'block';
        deviceContainer.appendChild(iframe);

        // 3. Hide original body children
        this.hiddenChildren = [];
        Array.from(document.body.children).forEach(child => {
            if (child.tagName !== 'SCRIPT' && child.tagName !== 'STYLE' && child.tagName !== 'LINK') {
                this.hiddenChildren.push({ element: child, display: child.style.display });
                child.style.display = 'none';
            }
        });

        // Reset body
        this.originalStyles.set(document.body, document.body.style.cssText);
        this.originalStyles.set(document.documentElement, document.documentElement.style.cssText);

        document.body.style.overflow = 'hidden'; // Hide main scrollbar
        document.body.style.backgroundColor = '#1e1e1e'; // Background behind everything
        document.documentElement.style.overflow = 'hidden';

        outerWrapper.appendChild(deviceContainer);
        document.body.appendChild(outerWrapper);

        // Add Overlay UI (Visual only)
        this.ui.create(this.currentDevice);
        this.ui.updateInfo(this.currentDevice, this.currentWidth, this.scale);

        // Force resize trigger
        window.dispatchEvent(new Event('resize'));

        // Start observing
        if (deviceContainer) {
            this.resizeObserver.observe(deviceContainer);
        }

        // Initial check
        this.updateRealMeasurements();
    }

    disable() {
        if (!this.isActive) return;
        this.isActive = false;

        this.resizeObserver.disconnect();

        const outerWrapper = document.getElementById(this.wrapperId);

        if (outerWrapper) {
            outerWrapper.remove();
        }

        // Restore original children
        if (this.hiddenChildren) {
            this.hiddenChildren.forEach(item => {
                item.element.style.display = item.display;
            });
            this.hiddenChildren = null;
        }

        // Restore styles
        if (this.originalStyles.has(document.body)) {
            document.body.style.cssText = this.originalStyles.get(document.body);
        }
        if (this.originalStyles.has(document.documentElement)) {
            document.documentElement.style.cssText = this.originalStyles.get(document.documentElement);
        }

        // Remove UI
        this.ui.remove();
    }

    updateSettings(settings) {
        if (!this.isActive) this.enable();

        if (settings.device) {
            const dev = DEVICES[settings.device];
            if (dev) {
                this.currentWidth = dev.width;
                this.currentHeight = dev.height; // Use device height if available
                this.currentDevice = dev.name;
            } else if (settings.device === 'custom') {
                this.currentDevice = 'Custom';
                // Use custom width/height if provided
            }
        }

        if (settings.width) {
            this.currentWidth = settings.width;
        }

        if (settings.height) {
            this.currentHeight = settings.height;
        }

        // Apply Logic
        const container = document.getElementById(this.containerId);
        if (container) {
            container.style.width = this.currentWidth + 'px';

            if (this.currentDevice === 'Custom' || settings.height) {
                // For custom, we strictly apply height if available.
                // Or if it's a device, do we strictly apply height?
                // "Wrap entire webpage... Center" - usually responsive view implies infinite scroll.
                // BUT user requirement: "previewContainer.style.height = height + 'px'"
                // So we honor the height!
                container.style.height = this.currentHeight + 'px';
                container.style.overflowY = 'auto'; // Internal scroll for the device
            } else {
                // If it's a standard device, usually we want to see full page content flow?
                // But the user Config has specific Heights (e.g. 812).
                // If we want "Simulation", we should clip to height.
                // Let's apply height for all.
                container.style.height = this.currentHeight + 'px';
                container.style.overflowY = 'auto';
            }
        }

        // We pass the "Idea" of dimensions to UI. 
        // Real detection will pick up the applied style.
        this.updateRealMeasurements();
    }

    updateRealMeasurements() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        const rect = container.getBoundingClientRect();
        let realWidth = rect.width;
        let realHeight = rect.height;

        // If scale used (future proofing as per request)
        if (this.scale && this.scale !== 1) {
            realWidth = realWidth / this.scale;
            realHeight = realHeight / this.scale;
        }

        console.log("Config Width:", this.currentWidth, "Height:", this.currentHeight);
        console.log("Live Width:", realWidth, "Height:", realHeight);

        this.ui.updateInfo(this.currentDevice, this.currentWidth, realWidth, this.currentHeight, realHeight);
    }
}
