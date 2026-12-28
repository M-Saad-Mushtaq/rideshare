import Booking from '../models/Booking.js';
import Ride from '../models/Ride.js';

export const createBooking = async (req, res) => {
  try {
    const { rideId, seats } = req.body;

    if (!rideId || !seats) {
      return res.status(400).json({ message: 'rideId and seats are required' });
    }

    const numericSeats = Number(seats);
    if (Number.isNaN(numericSeats) || numericSeats < 1) {
      return res.status(400).json({ message: 'seats must be at least 1' });
    }

    const existingBooking = await Booking.findOne({ user: req.user._id, ride: rideId });
    if (existingBooking) {
      return res.status(409).json({ message: 'You have already booked this ride' });
    }

    const ride = await Ride.findById(rideId);
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (String(ride.driver) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot book your own ride' });
    }

    if (ride.status !== 'active') {
      return res.status(400).json({ message: 'Ride is not active' });
    }

    if (ride.availableSeats < numericSeats) {
      return res.status(400).json({ message: 'Not enough seats available' });
    }

    ride.availableSeats -= numericSeats;
    await ride.save();

    const booking = await Booking.create({
      user: req.user._id,
      ride: ride._id,
      seats: numericSeats
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('ride')
      .populate('user', 'name email contact');

    return res.status(201).json(populatedBooking);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'You have already booked this ride' });
    }
    return res.status(500).json({ message: error.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'ride',
        populate: {
          path: 'driver',
          select: 'name email contact'
        }
      });

    return res.status(200).json(bookings);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
