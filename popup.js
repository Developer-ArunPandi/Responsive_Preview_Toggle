document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const deviceBtns = document.querySelectorAll('.device-btn');
    const customWidthInput = document.getElementById('customWidth');
    const customHeightInput = document.getElementById('customHeight');
    const applyCustomBtn = document.getElementById('applyCustom');
    const errorMsg = document.getElementById('errorMsg');
    const resetBtn = document.getElementById('resetBtn');

    // --- State ---
    let currentState = {
        width: 0,
        height: 0,
        device: null
    };

    // --- Initialization ---
    loadState();

    // --- Event Listeners ---

    // Device Buttons
    deviceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const width = parseInt(btn.dataset.width);
            // Height not strictly needed for device buttons as we use standard aspect ratios or 
            // maybe we should just pass the device name and let content script handle logic?
            // User requirement: "Do not modify device preset logic".
            // So we send device name and let previewManager handle it.
            // But we can reset custom inputs.
            const device = btn.dataset.device;

            errorMsg.textContent = '';
            updateState({ width, device, height: 0 });
            applyState();
        });
    });

    // Custom Width
    applyCustomBtn.addEventListener('click', () => {
        const width = parseInt(customWidthInput.value);
        const height = parseInt(customHeightInput.value);

        // Validation
        if (!width || isNaN(width) || width < 320) {
            showError('Width must be ≥ 320px');
            return;
        }
        if (!height || isNaN(height) || height < 480) {
            showError('Height must be ≥ 480px');
            return;
        }

        errorMsg.textContent = '';
        updateState({ width, height, device: 'custom' });
        applyState();
    });

    // Reset
    resetBtn.addEventListener('click', () => {
        resetState();
        sendMessage('reset');
    });

    // --- Functions ---

    function showError(msg) {
        errorMsg.textContent = msg;
        setTimeout(() => {
            if (errorMsg.textContent === msg) errorMsg.textContent = '';
        }, 3000);
    }

    function updateState(updates) {
        currentState = { ...currentState, ...updates };
        saveState();
        updateUI();
    }

    function saveState() {
        chrome.storage.local.set({ 'previewState': currentState });
    }

    function loadState() {
        chrome.storage.local.get(['previewState'], (result) => {
            if (result.previewState) {
                currentState = result.previewState;
                updateUI();
            }
        });
    }

    function updateUI() {
        // Active device
        deviceBtns.forEach(btn => {
            if (currentState.device === btn.dataset.device) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Custom input
        if (currentState.device === 'custom') {
            customWidthInput.value = currentState.width || '';
            customHeightInput.value = currentState.height || '';
        } else {
            // Optional: clear inputs or leave them?
            // Leave them but maybe de-emphasize? 
            // Just clearing selection is enough.
        }
    }

    function resetState() {
        currentState = {
            width: 0,
            height: 0,
            device: null
        };
        saveState();
        updateUI();
        customWidthInput.value = '';
        customHeightInput.value = '';
        errorMsg.textContent = '';
    }

    function applyState() {
        sendMessage('setPreview', {
            width: currentState.width,
            height: currentState.height,
            device: currentState.device
        });
    }

    function sendMessage(action, payload = {}) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length === 0) return;
            const tabId = tabs[0].id;

            // Inject if needed first
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['contentScript.js']
            }).then(() => {
                chrome.tabs.sendMessage(tabId, { action, ...payload });
            }).catch(console.error);
        });
    }
});
