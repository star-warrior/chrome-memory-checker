chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("Message received in content script:", request.action);
    if (request.action === "getMemory") {
        let memory = null;
        if (window.performance && window.performance.memory) {
            const usedJSHeapSize = window.performance.memory.usedJSHeapSize;
            memory = parseFloat((usedJSHeapSize / (1024 * 1024)).toFixed(2));
        }
        console.log("Returning memory:", memory);
        sendResponse({ memory: memory });
    } else if (request.action === "showWarning") {
        console.log("Showing warning for memory:", request.memory);
        // Check if warning already exists
        if (document.getElementById('memory-monitor-warning')) {
            console.log("Warning already exists.");
            return;
        }

        const warningDiv = document.createElement('div');
        warningDiv.id = 'memory-monitor-warning';
        warningDiv.style.position = 'fixed';
        warningDiv.style.top = '10px';
        warningDiv.style.right = '10px';
        warningDiv.style.zIndex = '999999';
        warningDiv.style.backgroundColor = '#ff4444';
        warningDiv.style.color = 'white';
        warningDiv.style.padding = '15px';
        warningDiv.style.borderRadius = '8px';
        warningDiv.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
        warningDiv.style.fontFamily = 'system-ui, sans-serif';
        warningDiv.style.fontSize = '14px';
        warningDiv.style.display = 'flex';
        warningDiv.style.alignItems = 'center';
        warningDiv.style.gap = '10px';
        warningDiv.style.animation = 'slideIn 0.3s ease-out';

        const text = document.createElement('span');
        text.textContent = `High Memory Usage: ${request.memory} MB`;

        const closeBtn = document.createElement('button');
        closeBtn.textContent = '×';
        closeBtn.style.background = 'none';
        closeBtn.style.border = 'none';
        closeBtn.style.color = 'white';
        closeBtn.style.fontSize = '20px';
        closeBtn.style.cursor = 'pointer';
        closeBtn.style.padding = '0 5px';
        closeBtn.onclick = () => warningDiv.remove();

        warningDiv.appendChild(text);
        warningDiv.appendChild(closeBtn);
        document.body.appendChild(warningDiv);
        console.log("Warning banner appended to body.");

        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (warningDiv.parentNode) warningDiv.remove();
        }, 10000);
    }
    return true;
});

// Add keyframes for animation
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
`;
document.head.appendChild(style);
