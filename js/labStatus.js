// デプロイした Worker の URL（例: https://...workers.dev/status）を設定する。
const LAB_STATUS_URL = "https://lab-status.masanarius.workers.dev/status";

async function updateLabStatus() {
    const logo = document.getElementById("header-logo");
    if (!logo || !LAB_STATUS_URL) return;

    try {
        const response = await fetch(LAB_STATUS_URL, { cache: "no-store", signal: AbortSignal.timeout(5000) });
        if (!response.ok) throw new Error("Status unavailable");
        const data = await response.json();
        const image = data.inLab === true ? "img/favicon_online.png" : "img/favicon.png";
        const preload = new Image();
        preload.src = image;
        await preload.decode();
        logo.src = image;
    } catch {
        logo.src = "img/favicon.png";
    } finally {
        logo.style.visibility = "visible";
    }
}

updateLabStatus();
setInterval(updateLabStatus, 15000);
