document.addEventListener('DOMContentLoaded', () => {
    const tabList = document.getElementById('tabList');
    const searchInput = document.getElementById('searchInput');
    let allTabs = [];

    // Function to render tabs
    function renderTabs(tabsToRender) {
        tabList.innerHTML = '';

        if (tabsToRender.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'loading';
            emptyState.textContent = 'No tabs found.';
            tabList.appendChild(emptyState);
            return;
        }

        tabsToRender.forEach((tab) => {
            const row = document.createElement('div');
            row.className = 'tab-row';

            // Click to switch to tab
            row.onclick = () => {
                chrome.tabs.update(tab.id, { active: true });
                chrome.windows.update(tab.windowId, { focused: true });
            };

            const infoDiv = document.createElement('div');
            infoDiv.className = 'tab-info';

            // Favicon
            const favicon = document.createElement('img');
            favicon.className = 'tab-favicon';
            favicon.src = tab.favIconUrl || 'assets/icon.png'; // Fallback to extension icon
            favicon.onerror = () => { favicon.src = 'assets/icon.png'; }; // Handle broken images
            infoDiv.appendChild(favicon);

            const titleSpan = document.createElement('span');
            titleSpan.className = 'tab-title';
            titleSpan.textContent = tab.title;
            titleSpan.title = tab.title;
            infoDiv.appendChild(titleSpan);

            row.appendChild(infoDiv);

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
    }

    // Initial load
    chrome.tabs.query({ currentWindow: true }, (tabs) => {
        allTabs = tabs;
        renderTabs(allTabs);
    });

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filteredTabs = allTabs.filter(tab =>
            tab.title.toLowerCase().includes(query) ||
            (tab.url && tab.url.toLowerCase().includes(query))
        );
        renderTabs(filteredTabs);
    });
});
