const folderNameEl = document.getElementById("folderName");
const barEl = document.getElementById("bar");
const percentEl = document.getElementById("percent");
const usedEl = document.getElementById("used");
const limitEl = document.getElementById("limit");
const freeEl = document.getElementById("free");
const resultEl = document.getElementById("result");

function formatBytes(bytes) {
    const units = ["B", "KB", "MB", "GB", "TB"];
    let value = bytes;
    let unit = 0;

    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024;
        unit++;
    }

    return `${value.toLocaleString("en-US", {
        maximumFractionDigits: 1
    })} ${units[unit]}`;
}

function getColorClass(percent) {
    if (percent >= 90) return "red";
    if (percent >= 60) return "orange";
    return "green";
}

function setError(message) {
    resultEl.className = "error";
    resultEl.textContent = message;
}

function localizePopup() {
    folderNameEl.textContent = messenger.i18n.getMessage("extensionName");
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        el.textContent = messenger.i18n.getMessage(key);
    });
}

async function showQuota() {
    localizePopup();

    try {
        const tab = await messenger.mailTabs.getCurrent();
        const folder = tab?.displayedFolder;

        if (!folder) {
            setError(messenger.i18n.getMessage("noFolderPopup"));
            return;
        }

        const info = await messenger.folders.getFolderInfo(folder);
        const quota = info.quota?.find(item => item.type === "STORAGE");

        if (!quota) {
            setError(messenger.i18n.getMessage("quotaUnavailablePopup"));
            return;
        }

        const percent = quota.limit > 0
            ? Math.min(100, Math.max(0, (quota.used / quota.limit) * 100))
            : null;

        folderNameEl.textContent = folder.name;
        usedEl.textContent = formatBytes(quota.used);
        limitEl.textContent = formatBytes(quota.limit);
        freeEl.textContent = formatBytes(quota.unused);

        if (percent === null) {
            percentEl.textContent = "—";
            barEl.style.width = "0%";
            return;
        }

        const rounded = Math.round(percent);
        const colorClass = getColorClass(rounded);

        percentEl.textContent = `${rounded}%`;
        percentEl.className = `percent ${colorClass}`;

        barEl.className = `bar-fill ${colorClass}`;
        barEl.style.width = `${percent}%`;
    } catch (error) {
        console.error(error);
        setError(messenger.i18n.getMessage("readError"));
    }
}

showQuota();
