import React, { useState, useEffect, useContext, useCallback } from 'react';
import Spinner from '../components/Spinner/Spinner';
import AuthContext from '../context/auth-context';
import BookingList from '../components/Bookings/BookingList/BookingList';
import BookingsChart from '../components/Bookings/BookingsChart/BookingsChart';
import BookingsControl from '../components/Bookings/BookingsControls/BookingsControls';

const BookingsPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [outputType, setOutputType] = useState('list');
  const { token } = useContext(AuthContext);

  const fetchBookings = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    const requestBody = {
      query: `
        query {
          bookings {
            _id
            createdAt
            event {
              _id
              title
              date
              price
            }
          }
        }
      `,
    };

    try {
      const res = await fetch('http://localhost:8000/graphql', {
        method: 'POST',
        body: JSON.stringify(requestBody),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
      });

      const resData = await res.json();

      if (!res.ok || resData.errors) {
        throw new Error(resData.errors?.[0]?.message || 'Failed to fetch bookings');
      }

      setBookings(resData.data.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchBookings();
    }
  }, [token, fetchBookings]);

  const deleteBookingHandler = async (bookingId) => {
    if (!token) return;

    setIsLoading(true);
    const requestBody = {
      query: `
        mutation {
          cancelBooking(bookingId: "${bookingId}") {
            _id
            title
          }
        }
      `,
    };

    try {
      const res = await fetch('http://localhost:8000/graphql', {
        method: 'POST',
        body: JSON.stringify(requestBody),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
      });

      const resData = await res.json();
      if (!res.ok || resData.errors) throw new Error('Failed to cancel booking');

      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const changeOutputTypeHandler = (type) => {
    setOutputType(type);
  };

  // ----- JSX Output -----
  if (isLoading) {
    return <Spinner />;
  }

  return (
    <React.Fragment>
      <BookingsControl
        activeOutputType={outputType}
        onChange={changeOutputTypeHandler}
      />
      <div>
        {outputType === 'list' ? (
          <BookingList bookings={bookings} onDelete={deleteBookingHandler} />
        ) : (
          <BookingsChart bookings={bookings} />
        )}
      </div>
    </React.Fragment>
  );
};

export default BookingsPage;
