// liste des events disponibles avec leur nombre de places
const events = [
    { id: 1, name: "Concert Rock", totalSeats: 2, availableSeats: 2 },
    { id: 2, name: "Conférence Tech", totalSeats: 3, availableSeats: 3 },
    { id: 3, name: "Spectacle Humour", totalSeats: 1, availableSeats: 1 }
];

const holds = [];
let holdIdCounter = 1;

module.exports = { events, holds, getNextHoldId: () => holdIdCounter++ };
