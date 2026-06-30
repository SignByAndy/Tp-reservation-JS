const express = require("express");
const app = express();

app.use(express.json());

const PORT = process.env.BOOKING_PORT || 3004;

const IDENTITY_URL = process.env.IDENTITY_URL || "http://localhost:3001";
const INVENTORY_URL = process.env.INVENTORY_URL || "http://localhost:3002";
const PAYMENT_URL = process.env.PAYMENT_URL || "http://localhost:3003";
const bookings = [];
let nextBookingId = 1;

function createBooking(data) {
    const booking = {
        id: nextBookingId++,
        createdAt: new Date().toISOString(),
        ...data
    };
    bookings.push(booking);
    return booking;
}
app.post("/bookings", async (req, res) => {
    const { userId, eventId, amount } = req.body;

    if (userId === undefined || eventId === undefined || amount === undefined) {
        return res.status(400).json({ message: "userId, eventId et amount sont requis" });
    }
    let userCheckResponse;
    try {
        userCheckResponse = await fetch(`${IDENTITY_URL}/users/${userId}/exists`);
    } catch (err) {
        return res.status(502).json({ message: "Identity Service injoignable" });
    }
    if (!userCheckResponse.ok) {
        return res.status(502).json({ message: "Erreur lors de la vérification de l'utilisateur" });
    }

    const { exists } = await userCheckResponse.json();

    if (!exists) {
        const booking = createBooking({ userId, eventId, status: "user_not_found" });
        return res.status(404).json(booking);
    }

    let reserveResponse;
    try {
        reserveResponse = await fetch(`${INVENTORY_URL}/events/${eventId}/reserve`, {
            method: "POST"
        });
    } catch (err) {
        return res.status(502).json({ message: "Inventory Service injoignable" });
    }

    if (!reserveResponse.ok) {
        const booking = createBooking({ userId, eventId, status: "no_seats_available" });
        return res.status(409).json(booking);
    }

    const hold = await reserveResponse.json(); // { holdId, eventId, status: "pending" }

    let paymentResponse;
    let paymentResult;
    try {
        paymentResponse = await fetch(`${PAYMENT_URL}/payments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, eventId, amount })
        });
        paymentResult = await paymentResponse.json();
    } catch (err) {
        await safeRelease(eventId, hold.holdId);
        const booking = createBooking({ userId, eventId, status: "payment_failed", reason: "Payment Service injoignable" });
        return res.status(502).json(booking);
    }

    if (paymentResult.status !== "accepted") {
        await safeRelease(eventId, hold.holdId);
        const booking = createBooking({
            userId,
            eventId,
            status: "payment_failed",
            reason: paymentResult.reason || "Paiement refusé"
        });
        return res.status(402).json(booking);
    }
    try {
        const confirmResponse = await fetch(`${INVENTORY_URL}/events/${eventId}/confirm`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ holdId: hold.holdId })
        });

        if (!confirmResponse.ok) {
            await safeRelease(eventId, hold.holdId);
            const booking = createBooking({
                userId,
                eventId,
                status: "canceled",
                reason: "Échec de la confirmation de la place après paiement accepté"
            });
            return res.status(500).json(booking);
        }
    } catch (err) {
        await safeRelease(eventId, hold.holdId);
        const booking = createBooking({
            userId,
            eventId,
            status: "canceled",
            reason: "Inventory Service injoignable lors de la confirmation"
        });
        return res.status(502).json(booking);
    }

    const booking = createBooking({
        userId,
        eventId,
        status: "confirmed",
        transactionId: paymentResult.transactionId
    });

    res.status(201).json(booking);
});
async function safeRelease(eventId, holdId) {
    try {
        await fetch(`${INVENTORY_URL}/events/${eventId}/release`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ holdId })
        });
    } catch (err) {
        console.error(`Impossible de libérer la place (event ${eventId}, hold ${holdId}) :`, err.message);
    }
}
app.get("/bookings/:id", (req, res) => {
    const booking = bookings.find(b => b.id == req.params.id);

    if (!booking) {
        return res.status(404).json({ message: "Réservation introuvable" });
    }

    res.json(booking);
});
app.get("/bookings", (req, res) => {
    res.json(bookings);
});

app.listen(PORT, () => {
    console.log(`Booking Service démarré sur le port ${PORT}`);
});
