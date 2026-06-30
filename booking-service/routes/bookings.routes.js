const express = require("express");
const router = express.Router();

const { bookings, addBooking } = require("../data/bookings");
const identityClient = require("../services/identityClient");
const inventoryClient = require("../services/inventoryClient");
const paymentClient = require("../services/paymentClient");

router.post("/", async (req, res) => {
    const { userId, eventId, amount } = req.body;

    if (!userId || !eventId || amount === undefined) {
        return res.status(400).json({ message: "userId, eventId et amount sont obligatoires" });
    }
    let userExists;
    try {
        userExists = await identityClient.checkUserExists(userId);
    } catch (err) {
        return res.status(502).json({ message: "Identity Service injoignable" });
    }

    if (!userExists) {
        const booking = addBooking({ userId, eventId, status: "user_not_found" });
        return res.status(404).json(booking);
    }

    let hold;
    try {
        hold = await inventoryClient.reserveSeat(eventId);
    } catch (err) {
        return res.status(502).json({ message: "Inventory Service injoignable" });
    }

    if (!hold) {
        const booking = addBooking({ userId, eventId, status: "no_seats_available" });
        return res.status(409).json(booking);
    }

    let paymentResult;
    try {
        paymentResult = await paymentClient.pay(userId, eventId, amount);
    } catch (err) {
        await inventoryClient.releaseSeat(eventId, hold.holdId);
        const booking = addBooking({ userId, eventId, status: "payment_failed", reason: "Payment Service injoignable" });
        return res.status(502).json(booking);
    }

    if (paymentResult.status !== "accepted") {
        await inventoryClient.releaseSeat(eventId, hold.holdId);
        const booking = addBooking({
            userId,
            eventId,
            status: "payment_failed",
            reason: paymentResult.reason || "Paiement refusé"
        });
        return res.status(402).json(booking);
    }

    const confirmed = await inventoryClient.confirmSeat(eventId, hold.holdId);

    if (!confirmed) {
        await inventoryClient.releaseSeat(eventId, hold.holdId);
        const booking = addBooking({ userId, eventId, status: "canceled", reason: "Echec confirmation après paiement" });
        return res.status(500).json(booking);
    }

    const booking = addBooking({
        userId,
        eventId,
        status: "confirmed",
        transactionId: paymentResult.transactionId
    });

    res.status(201).json(booking);
});

router.get("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const booking = bookings.find((b) => b.id === id);

    if (!booking) {
        return res.status(404).json({ message: "Réservation introuvable" });
    }

    res.json(booking);
});

router.get("/", (req, res) => {
    res.json(bookings);
});

module.exports = router;
