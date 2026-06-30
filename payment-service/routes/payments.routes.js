const express = require("express");
const router = express.Router();
const PLAFOND_MAX = 500;

router.post("/", (req, res) => {
    const { userId, amount } = req.body;

    if (!userId || amount === undefined) {
        return res.status(400).json({ message: "userId et amount sont obligatoires" });
    }

    if (amount > PLAFOND_MAX) {
        return res.json({
            status: "refused",
            reason: "Montant trop élevé, plafond de " + PLAFOND_MAX + "€ dépassé"
        });
    }

    res.json({
        status: "accepted",
        transactionId: "txn_" + Date.now()
    });
});

module.exports = router;
