const ws = new WebSocket("ws://localhost:8081");

ws.onopen = () => {
    console.log("Connecté au WebSocket");

    // Identification automatique
    ws.send(JSON.stringify({
        action: "identify",
        user_id: USER_ID
    }));
};

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    switch (data.type) {
        case "update_peluches":
            const elem = document.querySelector("#cptPeluches");
            if (elem) elem.textContent = "nb peluches : " + data.peluches;
            break;
    }
};

const clickableBtn = document.querySelector("#clickableBeboule");
if (clickableBtn) {
    clickableBtn.addEventListener("click", () => {
        ws.send(JSON.stringify({ action: "click" }));
    });
}

ws.onerror = (e) => console.error("WS Error :", e);
ws.onclose = () => console.warn("WebSocket fermé");
