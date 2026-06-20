export class OverlayUI {
    constructor() {
        this.overlay = null;
        this.toolbar = null;
        this.widthIndicator = null;
        this.zoomIndicator = null;
    }

    create(device = 'Mobile') {
        // Remove existing if any
        this.remove();

        // 1. Create Overlay Background
        this.overlay = document.createElement('div');
        this.overlay.id = 'rpt-overlay';
        Object.assign(this.overlay.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(30, 30, 30, 0.95)',
            zIndex: '2147483646',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: '0',
            transition: 'opacity 0.3s ease',
            cursor: 'default'
            // pointerEvents: 'none' // We need this to NOT capture events generally, but maybe content needs it? 
            // Actually the wrapper is separate. This is just background.
        });

        // 2. Create Floating Toolbar
        this.toolbar = document.createElement('div');
        this.toolbar.id = 'rpt-toolbar';
        Object.assign(this.toolbar.style, {
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#2d2d2d',
            color: '#ffffff',
            padding: '8px 16px',
            borderRadius: '24px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            display: 'flex',
            gap: '16px',
            alignItems: 'center',
            zIndex: '2147483647',
            fontFamily: 'system-ui, sans-serif',
            fontSize: '14px',
            border: '1px solid #404040'
        });

        this.toolbar.innerHTML = `
            <div data-id="device-name" style="font-weight: 600; color: #3b82f6;">${device}</div>
            <div style="width: 1px; height: 16px; background: #555;"></div>
            <div data-id="width-val" style="font-family: monospace;">Loading...</div>
            <div style="width: 1px; height: 16px; background: #555;"></div>
             <div style="font-size: 12px; opacity: 0.7;">Alt+Shift+R to Close</div>
        `;

        document.documentElement.appendChild(this.overlay);
        document.documentElement.appendChild(this.toolbar);

        // Animate in
        requestAnimationFrame(() => {
            if (this.overlay) this.overlay.style.opacity = '1';
        });

        return this.overlay;
    }

    updateInfo(name, configWidth, realWidth, configHeight, realHeight) {
        if (!this.toolbar) return;

        const nameEl = this.toolbar.querySelector('[data-id="device-name"]');
        const widthEl = this.toolbar.querySelector('[data-id="width-val"]');

        if (configWidth && configHeight) {
            const w = Math.round(realWidth || configWidth);
            const h = Math.round(realHeight || configHeight);

            if (nameEl) nameEl.textContent = `${name} (${w} × ${h})`;

            // Hide width-val if present as we merged it
            if (widthEl) widthEl.style.display = 'none';
        } else if (name && nameEl) {
            nameEl.textContent = name;
        }
    }

    remove() {
        if (this.overlay) {
            this.overlay.style.opacity = '0';
            setTimeout(() => {
                if (this.overlay) this.overlay.remove();
                if (this.toolbar) this.toolbar.remove();
                this.overlay = null;
                this.toolbar = null;
            }, 300);
        } else {
            // Just in case
            const oldOverlay = document.getElementById('rpt-overlay');
            if (oldOverlay) oldOverlay.remove();
            const oldTool = document.getElementById('rpt-toolbar');
            if (oldTool) oldTool.remove();
        }
    }
}
