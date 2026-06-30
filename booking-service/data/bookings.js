const bookings = [];
let bookingIdCounter = 1;

function addBooking(data) {
    const booking = {
        id: bookingIdCounter++,
        createdAt: new Date().toISOString(),
        ...data
    };
    bookings.push(booking);
    return booking;
}

module.exports = { bookings, addBooking };
