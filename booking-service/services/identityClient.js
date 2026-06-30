const IDENTITY_URL = process.env.IDENTITY_URL || "http://localhost:3001";

async function checkUserExists(userId) {
    const response = await fetch(IDENTITY_URL + "/users/" + userId + "/exists");

    if (!response.ok) {
        throw new Error("Identity Service a répondu avec une erreur");
    }

    const data = await response.json();
    return data.exists;
}

module.exports = { checkUserExists };
