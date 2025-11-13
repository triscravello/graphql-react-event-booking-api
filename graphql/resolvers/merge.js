const DataLoader = require('dataloader');
const Event = require('../../models/event');
const User = require('../../models/user');

/**
 * Helper to format date safely
 */
const formatDate = (date) => (date ? new Date(date).toISOString() : null);

/**
 * DataLoader for batching event fetches by IDs
 */
const eventLoader = new DataLoader(async (eventIds) => {
  const eventsList = await Event.find({ _id: { $in: eventIds } });
  const eventMap = new Map(eventsList.map(e => [e.id.toString(), e]));
  return eventIds.map(id => {
    const event = eventMap.get(id.toString());
    return event ? transformEvent(event) : null;
  });
});

/**
 * DataLoader for batching user fetches by IDs
 */
const userLoader = new DataLoader(async (userIds) => {
  const usersList = await User.find({ _id: { $in: userIds } });
  const userMap = new Map(usersList.map(u => [u.id.toString(), u]));
  return userIds.map(id => userMap.get(id.toString()) || null);
});

/**
 * Transform an Event for GraphQL
 */
const transformEvent = (event) => ({
  ...event._doc,
  _id: event.id,
  date: formatDate(event._doc.date),
  creator: event._doc.creator
    ? () => userLoader.load(event._doc.creator.toString())
    : null,
});

/**
 * Transform a Booking for GraphQL
 */
const transformBooking = async (booking) => {
  if (!booking) return null;

  return {
    ...booking._doc,
    _id: booking.id,
    event: booking._doc.event
      ? await singleEvent(booking._doc.event.toString())
      : null,
    createdAt: formatDate(booking._doc.createdAt),
    updatedAt: formatDate(booking._doc.updatedAt),
    user: booking._doc.user
      ? () => userLoader.load(booking._doc.user.toString())
      : null,
  };
};

/**
 * Fetch multiple events by IDs
 */
const events = async (eventIds) => eventLoader.loadMany(eventIds.map(id => id.toString()));

/**
 * Fetch a single event by ID
 */
const singleEvent = async (eventId) => {
  const event = await eventLoader.load(eventId.toString());
  return event || null;
};

/**
 * Fetch a single user by ID
 */
const user = async (userId) => {
  const foundUser = await userLoader.load(userId.toString());
  if (!foundUser) return null;

  return {
    _id: foundUser.id,
    email: foundUser._doc.email || '',
    createdEvents: () => eventLoader.loadMany(foundUser._doc.createdEvents || []),
  };
};

module.exports = {
  transformEvent,
  transformBooking,
  user,
  events,
  singleEvent,
};
