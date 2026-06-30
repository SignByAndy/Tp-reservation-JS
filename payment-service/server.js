const app = require("./app");

const PORT = process.env.PAYMENT_PORT || 3003;

app.listen(PORT, () => {
    console.log("Payment Service lancé sur le port " + PORT);
});
