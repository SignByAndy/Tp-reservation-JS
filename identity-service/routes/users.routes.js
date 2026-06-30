const express = require("express");
const router = express.Router();
const users = require("../data/users");
router.get("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const user = users.find((u) => u.id === id);

    if (!user) {
        return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.json(user);
});

router.get("/:id/exists", (req, res) => {
    const id = parseInt(req.params.id);
    const exists = users.find((u) => u.id === id) !== undefined;

    res.json({ exists });
});

module.exports = router;
