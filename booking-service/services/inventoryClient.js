const INVENTORY_URL = process.env.INVENTORY_URL || "http://localhost:3002";

async function reserveSeat(eventId) {
    const response = await fetch(INVENTORY_URL + "/events/" + eventId + "/reserve", {
        method: "POST"
    });

    if (!response.ok) {
        return null;
    }

    return response.json();
}

async function confirmSeat(eventId, holdId) {
    const response = await fetch(INVENTORY_URL + "/events/" + eventId + "/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ holdId })
    });

    return response.ok;
}
async function releaseSeat(eventId, holdId) {
    try {
        await fetch(INVENTORY_URL + "/events/" + eventId + "/release", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ holdId })
        });
    } catch (err) {
        console.log("erreur pendant la libération de la place :", err.message);
    }
}

module.exports = { reserveSeat, confirmSeat, releaseSeat };
