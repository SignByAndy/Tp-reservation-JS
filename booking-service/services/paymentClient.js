const PAYMENT_URL = process.env.PAYMENT_URL || "http://localhost:3003";

async function pay(userId, eventId, amount) {
    const response = await fetch(PAYMENT_URL + "/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, eventId, amount })
    });

    return response.json();
}

module.exports = { pay };
