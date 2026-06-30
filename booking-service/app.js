const express = require("express");
const bookingsRoutes = require("./routes/bookings.routes");

const app = express();

app.use(express.json());
app.use("/bookings", bookingsRoutes);

app.get("/", (req, res) => {
    res.send("Booking Service OK");
});

module.exports = app;
