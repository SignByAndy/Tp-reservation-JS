const express = require("express");
const paymentsRoutes = require("./routes/payments.routes");

const app = express();

app.use(express.json());
app.use("/payments", paymentsRoutes);

app.get("/", (req, res) => {
    res.send("Payment Service OK");
});

module.exports = app;
