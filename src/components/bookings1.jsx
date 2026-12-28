import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {  useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchRideDetails, clearRideError } from '../features/rides/ridesSlice';
import './bookings1.css';

function Bookings1() {
    const { id:rideId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loading, error } = useSelector((state) => state.rides);
    const { isAuthenticated } = useSelector((state) => state.auth);
    const [ride, setRide] = useState(null);

      useEffect(() => {
      if (!isAuthenticated) {
        navigate('/');
      }
    }, [loading, error, navigate, dispatch, isAuthenticated]);
    useEffect(() => {
      return () => {
        dispatch(clearRideError());
      };
    }, [dispatch]);

    useEffect(() => {
        dispatch(fetchRideDetails(rideId))
            .unwrap()
            .then((data) => setRide(data))
            .catch((err) => console.error(err));
    }, [dispatch, rideId]);


    return (
        <div className="ride-details">
            <h1>Driver Info</h1>
            <div className="driver-info">
                <p><strong>Name:</strong> {ride?.driver?.name || ride?.driverName}</p>
                <p><strong>Email:</strong> {ride?.driver?.email}</p>
                <p><strong>Contact:</strong> {ride?.driver?.contact || ride?.contact}</p>

            </div>
            <h1>Ride Details</h1>
            <div className="ride-info">
                <form>
                <div className="form-group">
                    <label htmlFor="origin">Origin:</label>
                    <input type="text" id="origin" name="origin" value={ride?.origin} required />
                </div>
                <div className="form-group">
                    <label htmlFor="destination">Destination:</label>
                    <input type="text" id="destination" name="destination" value={ride?.destination} required />
                </div>
                <div className="form-group">
                    <label htmlFor="date">Date:</label>
                    <input type="date" id="date" name="date" value={ride?.date} required />
                </div>
                <div className="form-group">
                    <label htmlFor="time">Time:</label>
                    <input type="time" id="time" name="time" step="60" value={ride?.time} required />
                </div>
                <div className="form-group">
                    <label htmlFor="totalSeats">Total Seats:</label>
                    <input type="number" id="totalSeats" name="totalSeats" min="1" value={ride?.totalSeats} required />
                </div>
                <div className="form-group">
                    <label htmlFor="pricePerSeat">Price Per Seat:</label>
                    <input type="number" id="pricePerSeat" name="pricePerSeat" min="0" step="0.01" value={ride?.pricePerSeat} required />
                </div>
                <div className="form-group">
                    <label htmlFor="vehicleType">Vehicle Type:</label>
                    <input type="text" id="vehicleType" name="vehicleType" value={ride?.vehicleType} required />
                </div>
                <div className="form-group">
                    <label htmlFor="contact">Contact:</label>
                    <input type="text" id="contact" name="contact" value={ride?.contact} required />
                </div>
                <div className="form-group">
                    <label htmlFor="description">Description:</label>
                    <textarea id="description" name="description" value={ride?.description} required />
                </div>
                {error && <div className="error">{error}</div>}
                
                </form>
            </div>
        </div>
    );
}

export default Bookings1;