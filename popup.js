document.addEventListener('DOMContentLoaded', () => {
    const tabList = document.getElementById('tabList');

    chrome.tabs.query({ currentWindow: true }, (tabs) => {
        tabList.innerHTML = ''; // Clear loading message

        tabs.forEach((tab) => {
            const row = document.createElement('div');
            row.className = 'tab-row';

            const titleSpan = document.createElement('span');
            titleSpan.className = 'tab-title';
            titleSpan.textContent = tab.title;
            titleSpan.title = tab.title; // Tooltip for full title
            row.appendChild(titleSpan);

            const badge = document.createElement('span');
            badge.className = 'memory-badge';
            badge.textContent = '...';
            row.appendChild(badge);

            tabList.appendChild(row);

            // Check if it's a restricted URL
            if (tab.url && (tab.url.startsWith("chrome://") || tab.url.startsWith("edge://") || tab.url.startsWith("about:") || tab.url.startsWith("https://chrome.google.com/webstore"))) {
                badge.textContent = 'System';
                return;
            }

            // Send message to get memory usage
            chrome.tabs.sendMessage(tab.id, { action: "getMemory" }, (response) => {
                if (chrome.runtime.lastError) {
                    badge.textContent = 'N/A';
                    return;
                }

                if (response && response.memory !== null) {
                    badge.textContent = `${response.memory} MB`;
                    if (response.memory > 100) {
                        badge.classList.add('high-usage');
                    }
                } else {
                    badge.textContent = 'N/A';
                }
            });
        });
    });
});
