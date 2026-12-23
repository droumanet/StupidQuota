function getProgressColor(percent) {
    if (percent >= 90) return "#ff4f5e";   // red
    if (percent >= 60) return "#ff9f2b";   // orange
    return "#2ac35d";                      // green
}

function getBrowserActionDetails(tab) {
    return tab?.id ? { tabId: tab.id } : {};
}

function drawQuotaIcon(size, percent) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const color = getProgressColor(percent);

    // Dark grey background
    ctx.fillStyle = "#3a3844";
    ctx.fillRect(0, 0, size, size);

    // Subtle border
    ctx.strokeStyle = "#52525e";
    ctx.lineWidth = Math.max(1, size / 32);
    ctx.strokeRect(0, 0, size, size);

    // Thin progress bar at the bottom
    const barHeight = Math.max(3, Math.round(size / 5));
    const fillWidth = Math.max(0, Math.min(size, (percent / 100) * size));
    ctx.fillStyle = color;
    ctx.fillRect(0, size - barHeight, fillWidth, barHeight);

    // White "Q" centered
    ctx.fillStyle = "#ffffff";
    const fontSize = Math.max(10, Math.floor(size * 0.6));
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Q", size / 2, (size - barHeight) / 2);

    return ctx.getImageData(0, 0, size, size);
}

async function updateQuota(tab, displayedFolder) {
    // onDisplayedFolderChanged passes the folder as a second argument because
    // tab.displayedFolder is not yet updated when the event fires.
    const folder = displayedFolder || tab?.displayedFolder;
    const details = getBrowserActionDetails(tab);

    if (!folder) {
        await messenger.browserAction.setBadgeText({ ...details, text: "" });
        await messenger.browserAction.setTitle({
            ...details,
            title: messenger.i18n.getMessage("extensionName")
        });
        await messenger.browserAction.setLabel({ ...details, label: "Q" });
        return;
    }

    try {
        const [info, account] = await Promise.all([
            messenger.folders.getFolderInfo(folder),
            messenger.accounts.get(folder.accountId)
        ]);
        const quota = info.quota?.find(item => item.type === "STORAGE");

        if (!quota || quota.limit <= 0) {
            await messenger.browserAction.setBadgeText({ ...details, text: "" });
            await messenger.browserAction.setTitle({
                ...details,
                title: messenger.i18n.getMessage("quotaUnavailable")
            });
            await messenger.browserAction.setLabel({ ...details, label: "Q" });
            return;
        }

        const percent = Math.round((quota.used / quota.limit) * 100);
        const accountName = account?.name || "";

        const imageData = {
            16: drawQuotaIcon(16, percent),
            32: drawQuotaIcon(32, percent),
            48: drawQuotaIcon(48, percent),
            64: drawQuotaIcon(64, percent),
            128: drawQuotaIcon(128, percent)
        };

        await messenger.browserAction.setIcon({ ...details, imageData });
        await messenger.browserAction.setBadgeText({ ...details, text: "" });
        await messenger.browserAction.setTitle({
            ...details,
            title: messenger.i18n.getMessage("tooltipWithAccount", [accountName, percent])
        });
        await messenger.browserAction.setLabel({ ...details, label: `${percent}%` });

    } catch (error) {
        console.error("Unable to read quota", error);
    }
}

async function handleTabActivated(activeInfo) {
    try {
        const tab = await messenger.tabs.get(activeInfo.tabId);
        if (tab?.type === "mail" || tab?.mailTab) {
            await updateQuota(tab);
        }
    } catch (error) {
        console.error("Error handling tab activation", error);
    }
}

async function handleWindowFocusChanged(windowId) {
    if (windowId === messenger.windows.WINDOW_ID_NONE) return;
    try {
        const tab = await messenger.mailTabs.getCurrent();
        await updateQuota(tab);
    } catch (error) {
        console.error("Error handling window focus change", error);
    }
}

messenger.mailTabs.onDisplayedFolderChanged.addListener((tab, displayedFolder) => {
    updateQuota(tab, displayedFolder);
});

messenger.tabs.onActivated.addListener(handleTabActivated);
messenger.windows.onFocusChanged.addListener(handleWindowFocusChanged);

messenger.mailTabs.getCurrent().then(tab => updateQuota(tab));
