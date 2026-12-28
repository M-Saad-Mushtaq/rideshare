import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {  useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookRide, fetchRideDetails, clearRideError } from '../features/rides/ridesSlice';
import './requestRide1.css';

function RequestRide1() {
    const { id:rideId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loading, error } = useSelector((state) => state.rides);
    const { isAuthenticated } = useSelector((state) => state.auth);
    const [ride, setRide] = useState(null);
    const loggedInUserId = useSelector((state) => state.auth.user?.id);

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


    function handleSubmit(e) {
        e.preventDefault();
        const seatsToBook = parseInt(e.target.seats.value);
        if (isNaN(seatsToBook) || seatsToBook < 1 || seatsToBook > ride.availableSeats) {
            alert('Please enter a valid number of seats to book.');
            return;
        }
        dispatch(bookRide({ rideId: ride.id, seats: seatsToBook })).unwrap()
            .then(() => {
                alert('Ride booked successfully!');
                navigate('/request-ride');
            })
            .catch((err) => {
                console.error('Failed to book ride:', err);
                alert('Failed to book ride: ' + err);
            });
    }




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
                <form onSubmit={handleSubmit}>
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
                <div className="form-group">
                    <label htmlFor="seats">Enter No. of Seats:</label>
                    <input type="number" id="seats" name="seats" min="1" max={ride?.availableSeats}  required />
                </div>
                {error && <div className="error">{error}</div>}
                
                {loggedInUserId !== ride?.driverId && (
                    <button type="submit"  disabled={loading}>
                        {loading ? 'Booking...' : 'Book Ride'}
                    </button>
                )}
                </form>
            </div>
        </div>
    );
}

export default RequestRide1;