import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { myBookedRides } from '../features/rides/ridesSlice';
import { useEffect, useState } from 'react';
import './bookings.css';

function Bookings() {
    const { isAuthenticated } = useSelector((state) => state.auth);
    const [rides, setRides] = useState([]);

    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchBookedRides = async () => {
            const bookedRides = await dispatch(myBookedRides()).unwrap();
            setRides(bookedRides);
        };
        fetchBookedRides();
    }, [dispatch]);
    return (
        <div className="all-rides">
            <div className="header">
                <h1>My Bookings</h1>
                <p>Here you can view your bookings.</p>
            </div>
            <div className="rides-list">
                {rides ? rides.map((ride) => (
                    <div key={ride.id} className="ride-card" {...ride.status === 'active' ? { style: { backgroundColor: '#25c749', cursor: 'pointer' } } : {style: { backgroundColor: '#a02222' , cursor: 'pointer' } }}
                        {...isAuthenticated ? { onClick: () => navigate(`/bookings/${ride.id}`)} : {}}
                        >
                        <h2>{ride.origin} to {ride.destination}</h2>
                        <p>Date: {new Date(ride.date).toLocaleDateString()}</p>
                        <p>Time: {ride.time}</p>
                        <p>Available Seats: {ride.availableSeats}</p>
                    </div>
                )) : <p>No rides available.</p>}
            </div>
        </div>
    );
}

export default Bookings;