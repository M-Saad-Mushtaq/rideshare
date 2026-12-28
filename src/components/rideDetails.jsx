import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {  useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cancelRide, updateRide, fetchRideDetails, clearRideError } from '../features/rides/ridesSlice';
import './rideDetails.css';

function RideDetails() {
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

    function handleSubmit(e) {
        if (loggedInUserId !== ride.driverId) {
            alert('You are not authorized to update this ride.');
            return;
        }
        e.preventDefault();
        const formData = new FormData(e.target);
        const updatedRide = {
            ...ride,
            id: rideId,
            origin: formData.get('origin'),
            destination: formData.get('destination'),
            date: formData.get('date'),
            time: formData.get('time'),
            totalSeats: parseInt(formData.get('totalSeats')),
            pricePerSeat: parseFloat(formData.get('pricePerSeat')),
        };
        const validationErrors = validateForm(updatedRide);
        if (Object.keys(validationErrors).length > 0) {
            alert(Object.values(validationErrors).join('\n'));
            return;
        }
        dispatch(updateRide({ rideId: ride.id, updates: updatedRide })).unwrap()
            .then(() => {
                alert('Ride updated successfully!');
                navigate('/all-rides');
            })
            .catch((err) => {
                console.error('Failed to update ride:', err);
                alert('Failed to update ride. Please try again.');
            });
    }
    function handleDelete(e) {
        if (loggedInUserId !== ride.driverId) {
            alert('You are not authorized to delete this ride.');
            return;
        }
        e.preventDefault();
        if (window.confirm('Are you sure you want to delete this ride?')) {
            dispatch(cancelRide(rideId)).unwrap()
                .then(() => {
                    alert('Ride deleted successfully!');
                    navigate('/all-rides');
                })
                .catch((err) => {
                    console.error('Failed to delete ride:', err);
                    alert('Failed to delete ride. Please try again.');
                });
        }
    }

    function handleChange() {
        const formData = new FormData(document.querySelector('form'));
        const updatedRide = {
            ...ride,
            id: rideId,
            origin: formData.get('origin'),
            destination: formData.get('destination'),
            date: formData.get('date'),
            time: formData.get('time'),
            totalSeats: parseInt(formData.get('totalSeats')),
            pricePerSeat: parseFloat(formData.get('pricePerSeat')),
        };
        setRide(updatedRide);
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
                <form onSubmit={handleSubmit} onChange={handleChange}>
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
                
                    {ride?.status !== 'cancelled' && (
                        <div className="actions">
                            <button type="submit">Update Ride</button>
                            <button type="button" className='delete-ride' onClick={handleDelete}>Cancel Ride</button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

export default RideDetails;