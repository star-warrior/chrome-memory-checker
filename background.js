chrome.alarms.create("memoryCheck", { periodInMinutes: 1 });

function checkMemory() {
    console.log("Running memory check...");
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0) {
            const activeTab = tabs[0];
            console.log("Checking tab:", activeTab.title);
            // Skip restricted pages (chrome:// etc.)
            if (activeTab.url && (activeTab.url.startsWith("chrome://") || activeTab.url.startsWith("edge://") || activeTab.url.startsWith("about:"))) {
                console.log("Skipping restricted page.");
                return;
            }

            chrome.tabs.sendMessage(activeTab.id, { action: "getMemory" }, (response) => {
                if (chrome.runtime.lastError) {
                    console.log("Error sending getMemory:", chrome.runtime.lastError.message);
                    return;
                }

                if (response && response.memory) {
                    console.log("Memory usage:", response.memory, "MB");
                    if (response.memory > 200) {
                        console.log("Threshold exceeded. Triggering alert.");
                        chrome.notifications.create({
                            type: "basic",
                            iconUrl: "assets/icon.png",
                            title: "High Memory Alert",
                            message: `Tab "${activeTab.title}" is using ${response.memory} MB`,
                            priority: 2
                        });

                        // Trigger in-page warning
                        chrome.tabs.sendMessage(activeTab.id, {
                            action: "showWarning",
                            memory: response.memory
                        }, (resp) => {
                            if (chrome.runtime.lastError) {
                                console.log("Error sending showWarning:", chrome.runtime.lastError.message);
                            } else {
                                console.log("showWarning message sent successfully.");
                            }
                        });
                    }
                }
            });
        }
    });
}

chrome.alarms.create("memoryCheck", { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "memoryCheck") {
        console.log("Alarm 'memoryCheck' fired.");
        checkMemory();
    }
});

chrome.runtime.onInstalled.addListener(() => {
    console.log("Extension installed/reloaded.");
    checkMemory();
});
