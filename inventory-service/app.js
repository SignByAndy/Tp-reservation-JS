const express = require("express");
const eventsRoutes = require("./routes/events.routes");

const app = express();

app.use(express.json());
app.use("/events", eventsRoutes);

app.get("/", (req, res) => {
    res.send("Inventory Service OK");
});

module.exports = app;
