const express = require("express");
const router = express.Router();
const { events, holds, getNextHoldId } = require("../data/events");

// liste des events
router.get("/", (req, res) => {
    res.json(events);
});

router.post("/:id/reserve", (req, res) => {
    const eventId = parseInt(req.params.id);
    const event = events.find((e) => e.id === eventId);

    if (!event) {
        return res.status(404).json({ message: "Event introuvable" });
    }

    if (event.availableSeats <= 0) {
        return res.status(409).json({ message: "Plus de place dispo pour cet event" });
    }

    event.availableSeats--;

    const newHold = {
        holdId: getNextHoldId(),
        eventId: event.id,
        status: "pending"
    };
    holds.push(newHold);

    res.status(201).json(newHold);
});

router.post("/:id/confirm", (req, res) => {
    const eventId = parseInt(req.params.id);
    const holdId = req.body.holdId;

    const hold = holds.find((h) => h.holdId === holdId && h.eventId === eventId);

    if (!hold) {
        return res.status(404).json({ message: "Reservation temporaire introuvable" });
    }

    if (hold.status !== "pending") {
        return res.status(400).json({ message: "Cette reservation n'est pas en attente, statut actuel: " + hold.status });
    }

    hold.status = "confirmed";
    res.json(hold);
});

router.post("/:id/release", (req, res) => {
    const eventId = parseInt(req.params.id);
    const holdId = req.body.holdId;

    const event = events.find((e) => e.id === eventId);
    const hold = holds.find((h) => h.holdId === holdId && h.eventId === eventId);

    if (!event || !hold) {
        return res.status(404).json({ message: "Event ou reservation introuvable" });
    }

    if (hold.status !== "pending") {
        return res.status(400).json({ message: "Impossible de liberer cette reservation, statut: " + hold.status });
    }

    event.availableSeats++;
    hold.status = "released";

    res.json(hold);
});

module.exports = router;
