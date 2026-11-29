
import { useState } from 'react';


function SpaceBookingPage() {
  const [space, setSpace] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setMessage('');

    if (endTime <= startTime) {
      setMessage('End time must be later than start time.');
      return;
    }

    setMessage(
      `Your booking details for ${space} on ${date} have been submitted.`
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-container">
        <h1>Book a Library Space</h1>
        <p>Reserve a space for your next study session.</p>

        {message && (
          <p className="booking-message">{message}</p>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="space">Select Space</label>
          <select
            id="space"
            value={space}
            onChange={(e) => setSpace(e.target.value)}
            required
          >
            <option value="">Choose a space</option>
            <option value="Study Room">Study Room</option>
            <option value="Group Discussion Room">
              Group Discussion Room
            </option>
            <option value="Reading Hall">Reading Hall</option>
            <option value="Computer Room">Computer Room</option>
          </select>

          <label htmlFor="date">Booking Date</label>
          <input
            id="date"
            type="date"
            value={date}
            min={new Date().toLocaleDateString('en-CA')}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <label htmlFor="startTime">Start Time</label>
          <input
            id="startTime"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />

          <label htmlFor="endTime">End Time</label>
          <input
            id="endTime"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />

          <button type="submit">
            Submit Booking
          </button>
        </form>
      </div>
    </div>
  );
}

export default SpaceBookingPage;
