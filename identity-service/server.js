const app = require("./app");

const PORT = process.env.IDENTITY_PORT || 3001;

app.listen(PORT, () => {
    console.log("Identity Service lancé sur le port " + PORT);
});
