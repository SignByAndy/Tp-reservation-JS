const express = require("express");
const app = express();

app.use(express.json());

const PORT = process.env.INVENTORY_PORT || 3002;
const events = [
    { id: 1, name: "Concert Rock", totalSeats: 2, availableSeats: 2 },
    { id: 2, name: "Conférence Tech", totalSeats: 3, availableSeats: 3 },
    { id: 3, name: "Spectacle Humour", totalSeats: 1, availableSeats: 1 }
];

const holds = [];
let nextHoldId = 1;

app.get("/events", (req, res) => {
    res.json(events);
});

app.post("/events/:id/reserve", (req, res) => {
    const event = events.find(e => e.id == req.params.id);

    if (!event) {
        return res.status(404).json({ message: "Événement introuvable" });
    }

    if (event.availableSeats <= 0) {
        return res.status(409).json({ message: "Aucune place disponible" });
    }

    event.availableSeats -= 1;

    const hold = {
        holdId: nextHoldId++,
        eventId: event.id,
        status: "pending"
    };
    holds.push(hold);

    res.status(201).json(hold);
});

app.post("/events/:id/confirm", (req, res) => {
    const { holdId } = req.body;
    const event = events.find(e => e.id == req.params.id);

    if (!event) {
        return res.status(404).json({ message: "Événement introuvable" });
    }

    const hold = holds.find(h => h.holdId === holdId && h.eventId === event.id);

    if (!hold) {
        return res.status(404).json({ message: "Réservation temporaire introuvable" });
    }

    if (hold.status !== "pending") {
        return res.status(400).json({ message: `Impossible de confirmer une réservation au statut "${hold.status}"` });
    }

    hold.status = "confirmed";
    res.json(hold);
});

app.post("/events/:id/release", (req, res) => {
    const { holdId } = req.body;
    const event = events.find(e => e.id == req.params.id);

    if (!event) {
        return res.status(404).json({ message: "Événement introuvable" });
    }

    const hold = holds.find(h => h.holdId === holdId && h.eventId === event.id);

    if (!hold) {
        return res.status(404).json({ message: "Réservation temporaire introuvable" });
    }

    if (hold.status !== "pending") {
        return res.status(400).json({ message: `Impossible de libérer une réservation au statut "${hold.status}"` });
    }

    event.availableSeats += 1;
    hold.status = "released";

    res.json(hold);
});

app.listen(PORT, () => {
    console.log(`Inventory Service démarré sur le port ${PORT}`);
});
