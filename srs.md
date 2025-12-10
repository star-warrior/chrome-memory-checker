# Software Requirements Specification (SRS)

**Project Name:** Chrome Tab Memory Monitor
**Version:** 1.0
**Date:** December 10, 2025

## 1\. Introduction

### 1.1 Purpose

The purpose of this project is to develop a Google Chrome Extension that monitors the memory usage (specifically JavaScript Heap) of individual browser tabs. It serves as a lightweight "Task Manager" to help users identify and manage resource-heavy web pages.

### 1.2 Scope

The extension will:

  * Display a list of all active tabs in a popup dashboard.
  * Show real-time memory usage estimates for each tab.
  * Run a background process to monitor the active tab.
  * Trigger a system notification if the active tab exceeds a specific memory threshold.

### 1.3 Definitions

  * **JS Heap:** The portion of memory allocated for JavaScript objects (accessible via `performance.memory`).
  * **Manifest V3:** The latest extension platform version required by the Chrome Web Store.

-----

## 2\. Technical Architecture

### 2.1 Technology Stack

  * **Platform:** Google Chrome Extension (Manifest V3)
  * **Languages:** HTML5, CSS3, JavaScript (ES6+)
  * **Frameworks:** None (Vanilla JS)
  * **Data Format:** JSON (for manifest and messaging)

### 2.2 File Structure

The project must adhere strictly to this file structure:

```text
/memory-monitor-extension
│── manifest.json      # Configuration and permissions
│── popup.html         # Dashboard UI
│── popup.js           # Dashboard logic & DOM manipulation
│── background.js      # Background service worker (alarms & notifications)
│── content.js         # Script injected into pages to read 'performance.memory'
└── assets
    └── icon.png       # 128x128px icon file
```

-----

## 3\. Functional Requirements

### 3.1 Feature: Memory Dashboard (Popup)

**Description:** Clicking the extension icon opens a popup window listing all open tabs.

  * **FR-01:** The popup must query `chrome.tabs` to retrieve all tabs in the current window.
  * **FR-02:** The popup must iterate through tabs and send a message (`action: "getMemory"`) to each tab.
  * **FR-03:** The UI must display the Tab Title (truncated to \~30 chars) and Memory Usage (in MB).
  * **FR-04:** If a tab is a system page (e.g., `chrome://`), display "System" or "Restricted" instead of memory usage.
  * **FR-05:** Visual Logic: If memory \> 100MB, style the badge color to Red (High Usage). Else, Gray (Normal).

### 3.2 Feature: Memory Extraction (Content Script)

**Description:** A script running on every page to access the `window.performance` API.

  * **FR-06:** The content script must listen for runtime messages.
  * **FR-07:** On receiving `getMemory`, it must access `performance.memory.usedJSHeapSize`.
  * **FR-08:** Conversion Logic: `(bytes / 1024 / 1024)` to get MB. Round to 2 decimal places.
  * **FR-09:** Return the value `{ memory: <float> }` to the sender.

### 3.3 Feature: Background Monitoring & Alerts

**Description:** A background worker that periodically checks the *active* tab.

  * **FR-10:** Create a Chrome Alarm (`chrome.alarms`) that fires every 1 minute.
  * **FR-11:** On alarm trigger, query the currently *active* tab.
  * **FR-12:** Send `getMemory` message to the active tab.
  * **FR-13:** **Alert Logic:** If memory response \> **200MB**, trigger `chrome.notifications.create`.
  * **FR-14:** Notification Content: Title: "High Memory Alert", Message: "Tab [Name] is using [X] MB".

-----

## 4\. Detailed Code Specifications (For Developer/AI)

**Instruction to Developer:** Use the following logic implementations for the core files.

### 4.1 Manifest Configuration (`manifest.json`)

  * **Manifest Version:** 3
  * **Permissions Required:**
      * `tabs`: To query tab titles/ids.
      * `activeTab`: To access the current tab easily.
      * `scripting`: For injecting scripts (fallback).
      * `alarms`: For the periodic background check.
      * `notifications`: For the alert popup.
  * **Host Permissions:** `<all_urls>` (Required to inject content script into all web pages).
  * **Action:** Point to `popup.html`.
  * **Background:** Service worker pointing to `background.js`.

### 4.2 Content Script Logic (`content.js`)

  * **Pattern:** Message Listener.
  * **Logic:**
    ```javascript
    // Pseudo-code
    Listen for message:
      If message == "getMemory":
        Check if performance.memory exists?
          Yes: result = usedJSHeapSize / 1024^2
          No: result = null
        Send Response: { memory: result }
      Return true (for async)
    ```

### 4.3 Popup Logic (`popup.js`)

  * **Initialization:** Run on `DOMContentLoaded`.
  * **Flow:**
    1.  `chrome.tabs.query({currentWindow: true})` -\> returns `tabs` array.
    2.  Loop through `tabs`:
        3\.  Create HTML Row (`<div>`).
        4\.  `chrome.tabs.sendMessage(tab.id, {action: "getMemory"})`.
        5\.  **Callback:** Update the HTML Row with the returned memory value.
        6\.  **Error Handling:** usage `chrome.runtime.lastError` to catch restricted tabs (like the Chrome Web Store or New Tab page) and display "N/A".

### 4.4 Background Logic (`background.js`)

  * **Setup:** `chrome.alarms.create("memoryCheck", { periodInMinutes: 1 })`
  * **Event:** `chrome.alarms.onAlarm`
  * **Task:**
    1.  Get active tab: `chrome.tabs.query({active: true, currentWindow: true})`.
    2.  `sendMessage` to that tab.
    3.  If `response.memory > 200`:
        4\.  `chrome.notifications.create({ ... })`.

-----

## 5\. UI/UX Guidelines

### 5.1 Dashboard Layout (Popup)

  * **Width:** Fixed 400px.
  * **Height:** Max 500px with scroll.
  * **Theme:** Clean, Minimalist (White background, black text).
  * **Typography:** Sans-serif system fonts.

### 5.2 Notification Style

  * **Icon:** Use the extension icon.
  * **Priority:** High (should stay visible until dismissed if possible, though Chrome handles this natively).

-----

## 6\. Constraints & Assumptions

1.  **Metric Limitations:** This tool measures **JS Heap Size**, not total process memory (RAM). Total RAM is not accessible via standard Extension APIs for security reasons.
2.  **Protected Pages:** The extension cannot measure memory on `chrome://` URLs or the Chrome Web Store due to browser security policies. Code must handle these errors gracefully without crashing.
3.  **Browser:** This is strictly for Chromium-based browsers (Chrome, Edge, Brave). Firefox does not support `performance.memory`.

-----

### **Next Step for User:**

You can copy and paste the content above directly into a text file named `SRS.md` and give it to your developer or AI tool. It contains every instruction needed to generate the working code without ambiguity.