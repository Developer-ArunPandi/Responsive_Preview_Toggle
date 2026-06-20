
(async () => {
    if (window.RPT_PreviewManager) {
        return; // Already injected
    }

    // Do not run inside iframes to prevent nested previews
    if (window !== window.top) {
        return;
    }

    // Dynamic import of modules
    // Note: 'modules/previewManager.js' must be in web_accessible_resources
    try {
        const src = chrome.runtime.getURL('modules/previewManager.js');
        const { PreviewManager } = await import(src);

        const manager = new PreviewManager();
        window.RPT_PreviewManager = manager;

        // Listen for messages
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            if (request.action === 'toggle') {
                manager.toggle();
            } else if (request.action === 'setPreview') {
                manager.updateSettings(request);
            } else if (request.action === 'reset') {
                manager.disable();
            } else if (request.action === 'updateFeatures') {
                // handle feature toggles like breakpoints
            }
        });

        // Setup Hotkey toggle if not handled by background completely (double safety)
        // Or if user wants to use it while on page
        // Background handles the command -> sends message 'toggle' -> we catch it above.

    } catch (e) {
        console.error("Responsive Preview Toggle: Failed to load modules", e);
    }
})();
