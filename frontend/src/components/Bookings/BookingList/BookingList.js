import React from "react";
import './BookingList.css';

const BookingList = props => (
  <ul className="bookings__list">
    {props.bookings.map(booking => {
        const eventTitle = booking.event?.title || 'Event deleted';

        return (
            <li key={booking._id} className="bookings__item">
                <div className="bookings__item-data">
                    {eventTitle} – {new Date(booking.createdAt).toLocaleDateString()}
                </div>
                <div className="bookings__item-actions">
                    <button
                        className="btn"
                        onClick={() => props.onDelete(booking._id)}
                    >
                        Cancel
                    </button>
                </div>
            </li>
        );
    })}
  </ul>
);

export default BookingList;