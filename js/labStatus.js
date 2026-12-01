// デプロイした Worker の URL（例: https://...workers.dev/status）を設定する。
const LAB_STATUS_URL = "https://lab-status.masanarius.workers.dev/status";

async function updateLabStatus() {
    const logo = document.getElementById("header-logo");
    if (!logo || !LAB_STATUS_URL) return;

    try {
        const response = await fetch(LAB_STATUS_URL, { cache: "no-store" });
        if (!response.ok) throw new Error("Status unavailable");
        const data = await response.json();
        logo.src = data.inLab === true ? "img/favicon_online.png" : "img/favicon.png";
    } catch {
        logo.src = "img/favicon.png";
    }
}

updateLabStatus();
setInterval(updateLabStatus, 15000);
