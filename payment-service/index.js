const express = require("express");
const app = express();
const PORT = process.env.PAYMENT_PORT || 3003;
const MAX_AMOUNT = 500;
app.use(express.json());

app.post("/payments", (req, res) => {
    const { userId, amount } = req.body;

    if (userId === undefined || amount === undefined) {
        return res.status(400).json({ message: "userId et amount sont requis" });
    }

    if (typeof amount !== "number" || amount <= 0) {
        return res.status(400).json({ message: "Montant invalide" });
    }

    if (amount > MAX_AMOUNT) {
        return res.status(200).json({
            status: "refused",
            reason: `Montant supérieur au plafond autorisé (${MAX_AMOUNT}€)`
        });
    }

    res.status(200).json({
        status: "accepted",
        transactionId: `txn_${Date.now()}`
    });
});

app.listen(PORT, () => {
    console.log(`Payment Service démarré sur le port ${PORT}`);
});
