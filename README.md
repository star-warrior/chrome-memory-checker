# Chrome Tab Memory Monitor

A lightweight Google Chrome Extension that monitors the memory usage (JavaScript Heap) of individual browser tabs. It helps users identify resource-heavy web pages with a popup dashboard and real-time alerts.

## Features

- **Popup Dashboard**: View a list of all active tabs and their current memory usage in MB.
- **Real-time Monitoring**: Background process checks the active tab's memory usage every minute (or on reload).
- **High Memory Alerts**:
  - **System Notification**: Receive a desktop notification if a tab exceeds the memory threshold (default: 200MB).
  - **In-Page Warning**: A red warning banner appears directly on the web page if it consumes too much memory.

## Installation

1.  Clone or download this repository.
2.  Open Google Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer mode** in the top right corner.
4.  Click **Load unpacked**.
5.  Select the directory containing the extension files.

## Usage

1.  **Check Memory**: Click the extension icon in the toolbar to see the memory usage of all open tabs.
2.  **Automatic Alerts**: Browse the web as usual. If a tab uses excessive memory, you will be notified automatically.
3.  **Configuration**: You can adjust the memory threshold in `background.js` (look for `response.memory > 100`).

## Troubleshooting

- **"N/A" or "System"**: Some pages (like `chrome://` settings or the Chrome Web Store) are restricted by the browser, and extensions cannot read their memory usage.
- **No Data**: Try refreshing the tab. The extension needs to inject a script into the page to read memory data.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
