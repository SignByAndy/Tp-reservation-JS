const express = require("express");
const app = express();

app.use(express.json());

const PORT = process.env.IDENTITY_PORT || 3001;

const users = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
    { id: 3, name: "Charlie" }
];

app.get("/users/:id", (req, res) => {
    const user = users.find(u => u.id == req.params.id);

    if (!user) {
        return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    res.json(user);
});

app.get("/users/:id/exists", (req, res) => {
    const exists = users.some(u => u.id == req.params.id);
    res.json({ exists });
});

app.listen(PORT, () => {
    console.log(`Identity Service démarré sur le port ${PORT}`);
});
