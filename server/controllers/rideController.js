import Ride from '../models/Ride.js';

export const getRides = async (req, res) => {
  try {
    const {
      origin,
      destination,
      date,
      minSeats,
      maxPrice,
      vehicleType,
      status,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const query = {};

    if (origin) query.origin = { $regex: origin, $options: 'i' };
    if (destination) query.destination = { $regex: destination, $options: 'i' };
    if (date) query.date = date;
    if (vehicleType) query.vehicleType = { $regex: vehicleType, $options: 'i' };
    if (status) query.status = status;
    if (minSeats) query.availableSeats = { ...(query.availableSeats || {}), $gte: Number(minSeats) };
    if (maxPrice) query.pricePerSeat = { $lte: Number(maxPrice) };

    let ridesQuery = Ride.find(query).populate('driver', 'name email contact');

    const numericLimit = Math.max(Number(limit), 1);
    const numericPage = Math.max(Number(page), 1);
    const skip = (numericPage - 1) * numericLimit;

    const sortOrder = order === 'asc' ? 1 : -1;
    const rides = await ridesQuery.sort({ [sortBy]: sortOrder }).skip(skip).limit(numericLimit);

    const total = await Ride.countDocuments(query);

    return res.status(200).json({
      data: rides,
      pagination: {
        page: numericPage,
        limit: numericLimit,
        total,
        totalPages: Math.ceil(total / numericLimit)
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getRideById = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id).populate('driver', 'name email contact');

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    return res.status(200).json(ride);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createRide = async (req, res) => {
  try {
    const {
      origin,
      destination,
      date,
      time,
      totalSeats,
      pricePerSeat,
      vehicleType,
      contact,
      description
    } = req.body;

    if (!origin || !destination || !date || !time || !totalSeats || !pricePerSeat || !vehicleType || !contact) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const ride = await Ride.create({
      driver: req.user._id,
      origin,
      destination,
      date,
      time,
      totalSeats: Number(totalSeats),
      availableSeats: Number(totalSeats),
      pricePerSeat: Number(pricePerSeat),
      vehicleType,
      contact,
      description: description || '',
      status: 'active'
    });

    const populatedRide = await Ride.findById(ride._id).populate('driver', 'name email contact');

    return res.status(201).json(populatedRide);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (String(ride.driver) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only driver can update the ride' });
    }

    const allowedFields = [
      'origin',
      'destination',
      'date',
      'time',
      'totalSeats',
      'pricePerSeat',
      'vehicleType',
      'contact',
      'description',
      'status'
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        ride[field] = req.body[field];
      }
    }

    if (req.body.totalSeats !== undefined) {
      const totalSeats = Number(req.body.totalSeats);
      if (Number.isNaN(totalSeats) || totalSeats < 1) {
        return res.status(400).json({ message: 'totalSeats must be at least 1' });
      }

      const bookedSeats = ride.totalSeats - ride.availableSeats;
      if (totalSeats < bookedSeats) {
        return res.status(400).json({ message: 'totalSeats cannot be less than already booked seats' });
      }

      ride.totalSeats = totalSeats;
      ride.availableSeats = totalSeats - bookedSeats;
    }

    if (req.body.pricePerSeat !== undefined) {
      const pricePerSeat = Number(req.body.pricePerSeat);
      if (Number.isNaN(pricePerSeat) || pricePerSeat < 0) {
        return res.status(400).json({ message: 'pricePerSeat must be a positive number' });
      }
      ride.pricePerSeat = pricePerSeat;
    }

    await ride.save();

    const updatedRide = await Ride.findById(ride._id).populate('driver', 'name email contact');
    return res.status(200).json(updatedRide);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const cancelRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (String(ride.driver) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only driver can cancel the ride' });
    }

    ride.status = 'cancelled';
    await ride.save();

    const cancelledRide = await Ride.findById(ride._id).populate('driver', 'name email contact');
    return res.status(200).json(cancelledRide);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
