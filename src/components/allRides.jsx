import { useState } from 'react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchRides } from '../features/rides/ridesSlice';
import './allRides.css';

function AllRides() {
    const { isAuthenticated } = useSelector((state) => state.auth);
    const { rides, loading, error } = useSelector((state) => state.rides);
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();

    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
    const [filters, setFilters] = useState({
        origin: searchParams.get('origin') || '',
        destination: searchParams.get('destination') || '',
        date: searchParams.get('date') || '',
        minSeats: searchParams.get('minSeats') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        vehicleType: searchParams.get('vehicleType') || '',
        status: searchParams.get('status') || 'all'
    });

    useEffect(() => {
        const params = {
            origin: filters.origin,
            destination: filters.destination,
            date: filters.date,
            minSeats: filters.minSeats,
            maxPrice: filters.maxPrice,
            vehicleType: filters.vehicleType,
            status: filters.status === 'all' ? '' : filters.status
        };

        const query = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value) query.set(key, value);
        });
        if (searchQuery.trim()) query.set('q', searchQuery.trim());
        setSearchParams(query, { replace: true });

        dispatch(fetchRides(params));
    }, [dispatch, filters, searchQuery, setSearchParams]);

    const filteredRides = rides.filter((ride) => {
        const query = searchQuery.toLowerCase().trim();
        const matchesSearch = query
            ? (
                ride.origin?.toLowerCase().includes(query) ||
                ride.destination?.toLowerCase().includes(query) ||
                ride.driverName?.toLowerCase().includes(query) ||
                ride.vehicleType?.toLowerCase().includes(query)
            )
            : true;

        const matchesOrigin = filters.origin
            ? ride.origin?.toLowerCase().includes(filters.origin.toLowerCase())
            : true;

        const matchesDestination = filters.destination
            ? ride.destination?.toLowerCase().includes(filters.destination.toLowerCase())
            : true;

        const matchesDate = filters.date ? ride.date === filters.date : true;

        const minSeats = Number(filters.minSeats);
        const matchesMinSeats = filters.minSeats
            ? Number(ride.availableSeats) >= minSeats
            : true;

        const maxPrice = Number(filters.maxPrice);
        const matchesMaxPrice = filters.maxPrice
            ? Number(ride.pricePerSeat) <= maxPrice
            : true;

        const matchesVehicle = filters.vehicleType
            ? ride.vehicleType?.toLowerCase().includes(filters.vehicleType.toLowerCase())
            : true;

        const matchesStatus = filters.status === 'all'
            ? true
            : ride.status === filters.status;

        return (
            matchesSearch &&
            matchesOrigin &&
            matchesDestination &&
            matchesDate &&
            matchesMinSeats &&
            matchesMaxPrice &&
            matchesVehicle &&
            matchesStatus
        );
    });

    function handleFilterChange(event) {
        const { name, value } = event.target;
        setFilters((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    function clearFilters() {
        setSearchQuery('');
        setFilters({
            origin: '',
            destination: '',
            date: '',
            minSeats: '',
            maxPrice: '',
            vehicleType: '',
            status: 'all'
        });
    }

    return (
        <div className="all-rides">
            <div className="header">
                <h1>All Rides</h1>
                <p>Here you can view all available rides.</p>
            </div>

            {error && <div className="error">{error}</div>}

            <div className="search-filters">
                <div className="search-row">
                    <input
                        type="text"
                        placeholder="Search by place, driver or vehicle"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                    />
                </div>

                <div className="filters-grid">
                    <input
                        type="text"
                        name="origin"
                        placeholder="Filter by origin"
                        value={filters.origin}
                        onChange={handleFilterChange}
                    />
                    <input
                        type="text"
                        name="destination"
                        placeholder="Filter by destination"
                        value={filters.destination}
                        onChange={handleFilterChange}
                    />
                    <input
                        type="date"
                        name="date"
                        value={filters.date}
                        onChange={handleFilterChange}
                    />
                    <input
                        type="number"
                        name="minSeats"
                        min="1"
                        placeholder="Minimum seats"
                        value={filters.minSeats}
                        onChange={handleFilterChange}
                    />
                    <input
                        type="number"
                        name="maxPrice"
                        min="0"
                        placeholder="Max price/seat"
                        value={filters.maxPrice}
                        onChange={handleFilterChange}
                    />
                    <input
                        type="text"
                        name="vehicleType"
                        placeholder="Vehicle type"
                        value={filters.vehicleType}
                        onChange={handleFilterChange}
                    />
                    <select name="status" value={filters.status} onChange={handleFilterChange}>
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                <button type="button" className="clear-filters" onClick={clearFilters}>
                    Clear Filters
                </button>
            </div>

            <div className="rides-list">
                {loading ? <p>Loading rides...</p> : null}
                {!loading && filteredRides.length > 0 ? filteredRides.map((ride) => (
                    <div key={ride.id} className="ride-card" {...ride.status === 'active' ? { style: { backgroundColor: '#25c749', cursor: 'pointer' } } : {style: { backgroundColor: '#a02222' , cursor: 'pointer' } }}
                        {...isAuthenticated ? { onClick: () => navigate(`/ride-details/${ride.id}`)} : {}}
                        >
                        <h2>{ride.origin} to {ride.destination}</h2>
                        <p>Date: {new Date(ride.date).toLocaleDateString()}</p>
                        <p>Time: {ride.time}</p>
                        <p>Available Seats: {ride.availableSeats}</p>
                        <p>Price/Seat: {ride.pricePerSeat}</p>
                        <p>Vehicle: {ride.vehicleType}</p>
                    </div>
                )) : null}
                {!loading && filteredRides.length === 0 ? <p>No rides found for selected filters.</p> : null}
            </div>
        </div>
    );
}

export default AllRides;