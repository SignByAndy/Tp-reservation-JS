const app = require("./app");

const PORT = process.env.BOOKING_PORT || 3004;

app.listen(PORT, () => {
    console.log("Booking Service lancé sur le port " + PORT);
});
