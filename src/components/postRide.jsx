import { useNavigate} from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { addNewRide, clearRideError } from '../features/rides/ridesSlice';
import './postRide.css';

function PostRide() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { success, loading, error:ridesError } = useSelector((state) => state.rides);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
      if (!isAuthenticated) {
        navigate('/');
      }
    }, [success, loading, ridesError, navigate, dispatch, isAuthenticated]);
    useEffect(() => {
      return () => {
        dispatch(clearRideError());
      };
    }, [dispatch]);

    function validateForm(data) {
      const errors = {};
      if (!data.origin) {
        errors.origin = 'Origin is required';
      }
      if (!data.destination) {
        errors.destination = 'Destination is required';
      }
      if (data.origin && data.destination && data.origin.trim().toLowerCase() === data.destination.trim().toLowerCase()) {
        errors.destination = 'Destination cannot be the same as origin';
      }
      if (!data.date) {
        errors.date = 'Date is required';
      }
      if (!data.time) {
        errors.time = 'Time is required';
      }
      
      const now = new Date();
      const selectedDateTime = new Date(`${data.date}T${data.time}`);
      
      // Calculate max date (1 month from now)
      const maxDateTime = new Date();
      maxDateTime.setMonth(maxDateTime.getMonth() + 1);
      
      // Check if date-time is in the past
      if (selectedDateTime < now) {
        errors.time = 'Selected date and time cannot be in the past';
      }
      
      // Check if date-time is more than 1 month in future
      if (selectedDateTime > maxDateTime) {
        errors.date = 'Date cannot be more than 1 month in the future';
      }
      if (!data.totalSeats || data.totalSeats < 1) {
        errors.totalSeats = 'Total seats must be at least 1';
      }
      if (data.totalSeats >= 50) {
        errors.totalSeats = 'Total seats must be less than or equal to 50';
      }
      if (!data.pricePerSeat || data.pricePerSeat < 0) {
        errors.pricePerSeat = 'Price per seat must be a positive number';
      }
      if (data.pricePerSeat >= 15000) {
        errors.pricePerSeat = 'Price per seat must be less than 15000';
      }
      return errors;
    }
  


    const handleSubmit = async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const rideData = {
        origin: formData.get('origin'),
        destination: formData.get('destination'),
        date: formData.get('date'),
        time: formData.get('time'),
        totalSeats: parseInt(formData.get('totalSeats'), 10),
        pricePerSeat: parseFloat(formData.get('pricePerSeat')),
        vehicleType: formData.get('vehicleType'),
        contact: formData.get('contact'),
        description: formData.get('description'),
      };
      const errors = validateForm(rideData);
      if (Object.keys(errors).length > 0) {
        alert(Object.values(errors).join('\n'));
        return;
      }
      
      const resultAction = await dispatch(addNewRide(rideData));
          
      if (addNewRide.rejected.match(resultAction)) {
        console.log('Failed to post ride:', resultAction.payload);
      }
      else {
        alert('Ride posted successfully!');
        navigate('/all-rides');
      }
    }


  return (
    <div className="post-ride-container">
      <div className="post-header">
        <h2>Post a Ride</h2>
      </div>
      <div className="form">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="origin">Origin:</label>
            <input type="text" id="origin" name="origin" required />
          </div>
          <div className="form-group">
            <label htmlFor="destination">Destination:</label>
            <input type="text" id="destination" name="destination" required />
          </div>
          <div className="form-group">
            <label htmlFor="date">Date:</label>
            <input type="date" id="date" name="date" required />
          </div>
          <div className="form-group">
            <label htmlFor="time">Time:</label>
            <input type="time" id="time" name="time" step="60" required />
          </div>
          <div className="form-group">
            <label htmlFor="totalSeats">Total Seats:</label>
            <input type="number" id="totalSeats" name="totalSeats" min="1" required />
          </div>
          <div className="form-group">
            <label htmlFor="pricePerSeat">Price Per Seat:</label>
            <input type="number" id="pricePerSeat" name="pricePerSeat" min="0" step="0.01" required />
          </div>
          <div className="form-group">
              <label htmlFor="vehicleType">Vehicle Type:</label>
              <input type="text" id="vehicleType" name="vehicleType"  required />
          </div>
          <div className="form-group">
              <label htmlFor="contact">Contact:</label>
              <input type="text" id="contact" name="contact"  required />
          </div>
          <div className="form-group">
              <label htmlFor="description">Description:</label>
              <textarea id="description" name="description"  required />
          </div>
          {ridesError && <div className="error">{ridesError}</div>}
          <button type="submit">Post Ride</button>
        </form>
      </div>

    </div>
  );
}

export default PostRide;
