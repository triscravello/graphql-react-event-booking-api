import React, { useState, useEffect, useContext } from 'react';
import Modal from '../components/Modal/Modal';
import Backdrop from '../components/Backdrop/Backdrop';
import EventList from '../components/Events/EventList/EventList';
import Spinner from '../components/Spinner/Spinner';
import AuthContext from '../context/auth-context';
import './Events.css';

const EventsPage = () => {
  const [creating, setCreating] = useState(false);
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [formValues, setFormValues] = useState({
    title: '',
    price: '',
    date: '',
    description: ''
  });

  const authContext = useContext(AuthContext);

  useEffect(() => {
    fetchEvents();
  }, []);

  // --- Handlers ---
  const startCreateEventHandler = () => setCreating(true);

  const modalCancelHandler = () => {
    setCreating(false);
    setSelectedEvent(null);
    setFormValues({ title: '', price: '', date: '', description: '' });
  };

  const inputChangeHandler = e => {
    setFormValues(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const modalConfirmHandler = async () => {
    const { title, price, date, description } = formValues;

    if (!title.trim() || !price || !date.trim() || !description.trim()) return;

    const requestBody = {
      query: `
        mutation CreateEvent($title: String!, $description: String!, $price: Float!, $date: String!) {
          createEvent(eventInput: {title: $title, description: $description, price: $price, date: $date}) {
            _id
            title
            description
            date
            price
          }
        }
      `,
      variables: { title, description, price: +price, date }
    };

    try {
      const res = await fetch('http://localhost:8000/graphql', {
        method: 'POST',
        body: JSON.stringify(requestBody),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + authContext.token
        }
      });

      if (!res.ok) throw new Error('Failed to create event.');

      const resData = await res.json();

      setEvents(prevEvents => [
        ...prevEvents,
        {
          ...resData.data.createEvent,
          creator: { _id: authContext.userId }
        }
      ]);
      modalCancelHandler();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEvents = async () => {
    setIsLoading(true);
    const requestBody = {
      query: `
        query {
          events {
            _id
            title
            description
            date
            price
            creator {
              _id
              email
            }
          }
        }
      `
    };

    try {
      const res = await fetch('http://localhost:8000/graphql', {
        method: 'POST',
        body: JSON.stringify(requestBody),
        headers: { 'Content-Type': 'application/json' }
      });

      if (!res.ok) throw new Error('Failed to fetch events.');

      const resData = await res.json();
      setEvents(resData.data.events);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const showDetailHandler = eventId => {
    const event = events.find(e => e._id === eventId);
    setSelectedEvent(event);
  };

  const bookEventHandler = async () => {
    if (!authContext.token || !selectedEvent) return;

    const requestBody = {
      query: `
        mutation BookEvent($id: ID!) {
          bookEvent(eventId: $id) {
            _id
            createdAt
            updatedAt
          }
        }
      `,
      variables: { id: selectedEvent._id }
    };

    try {
      const res = await fetch('http://localhost:8000/graphql', {
        method: 'POST',
        body: JSON.stringify(requestBody),
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + authContext.token
        }
      });

      if (!res.ok) throw new Error('Failed to book event.');

      const resData = await res.json();
      console.log('Booked event:', resData);
      setSelectedEvent(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {(creating || selectedEvent) && <Backdrop />}

      {/* Create Event Modal */}
      {creating && (
        <Modal
          title="Add Event"
          canCancel
          canConfirm
          onCancel={modalCancelHandler}
          onConfirm={modalConfirmHandler}
          confirmText="Confirm"
        >
          <form>
            <div className="form-control">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formValues.title}
                onChange={inputChangeHandler}
              />
            </div>
            <div className="form-control">
              <label htmlFor="price">Price</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formValues.price}
                onChange={inputChangeHandler}
              />
            </div>
            <div className="form-control">
              <label htmlFor="date">Date</label>
              <input
                type="datetime-local"
                id="date"
                name="date"
                value={formValues.date}
                onChange={inputChangeHandler}
              />
            </div>
            <div className="form-control">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows="4"
                value={formValues.description}
                onChange={inputChangeHandler}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Selected Event Detail Modal */}
      {selectedEvent && (
        <Modal
          title={selectedEvent.title}
          canCancel
          canConfirm
          onCancel={modalCancelHandler}
          onConfirm={bookEventHandler}
          confirmText="Book"
        >
          <h1>{selectedEvent.title}</h1>
          <h2>
            ${selectedEvent.price} -{' '}
            {new Date(selectedEvent.date).toLocaleDateString()}
          </h2>
          <p>{selectedEvent.description}</p>
        </Modal>
      )}

      {/* Create Event Button */}
      {authContext.token && (
        <div className="events-control">
          <p>Share your own Events!</p>
          <button className="btn" onClick={startCreateEventHandler}>
            Create Event
          </button>
        </div>
      )}

      {/* Event List */}
      {isLoading ? (
        <Spinner />
      ) : (
        <EventList
          events={events}
          authUserId={authContext.userId}
          onViewDetail={showDetailHandler}
        />
      )}
    </>
  );
};

export default EventsPage;