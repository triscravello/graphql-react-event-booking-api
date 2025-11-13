const Event = require('../../models/event');
const Booking = require('../../models/booking');
const { transformBooking, transformEvent } = require('./merge');

module.exports = {
  // Fetch all bookings for authenticated user
  bookings: async (args, req) => {
    console.log("req.isAuth:", req.isAuth);
    console.log("req.userId:", req.userId);

    if (!req.isAuth) {
      throw new Error('Unauthenticated');
    }

    try {
      // Only fetch bookings for this user
      const bookings = await Booking.find({ user: req.userId }).populate('event');

      // Return safely transformed bookings
      return bookings.map(booking => ({
        ...booking._doc,
        _id: booking.id,
        event: booking.event ? transformEvent(booking.event) : null,
        createdAt: booking.createdAt ? new Date(booking.createdAt).toISOString() : null,
        updatedAt: booking.updatedAt ? new Date(booking.updatedAt).toISOString() : null
      }));
    } catch (err) {
      console.error('Error fetching bookings:', err);
      throw new Error('Failed to fetch bookings');
    }
  },

  // Book a new event
  bookEvent: async (args, req) => {
    if (!req.isAuth) {
      throw new Error('Unauthenticated');
    }

    try {
      const fetchedEvent = await Event.findById(args.eventId);
      if (!fetchedEvent) {
        throw new Error('Event not found');
      }

      const booking = new Booking({
        user: req.userId,
        event: fetchedEvent
      });

      const result = await booking.save();

      return {
        ...result._doc,
        _id: result.id,
        event: fetchedEvent ? transformEvent(fetchedEvent) : null,
        createdAt: result.createdAt ? new Date(result.createdAt).toISOString() : null,
        updatedAt: result.updatedAt ? new Date(result.updatedAt).toISOString() : null
      };
    } catch (err) {
      console.error('Error booking event:', err);
      throw new Error('Failed to book event');
    }
  },

  // Cancel a booking
  cancelBooking: async (args, req) => {
    if (!req.isAuth) {
      throw new Error('Unauthenticated');
    }

    try {
      const booking = await Booking.findById(args.bookingId).populate('event');

      if (!booking) {
        throw new Error('Booking not found');
      }

      const event = booking.event ? transformEvent(booking.event) : null;

      await Booking.deleteOne({ _id: args.bookingId });

      return event;
    } catch (err) {
      console.error('Error canceling booking:', err);
      throw new Error('Failed to cancel booking');
    }
  }
};