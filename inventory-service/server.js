const app = require("./app");

const PORT = process.env.INVENTORY_PORT || 3002;

app.listen(PORT, () => {
    console.log("Inventory Service lancé sur le port " + PORT);
});
