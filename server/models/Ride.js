import mongoose from 'mongoose';

const rideSchema = new mongoose.Schema(
  {
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    origin: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: { type: Number, required: true, min: 0 },
    pricePerSeat: { type: Number, required: true, min: 0 },
    vehicleType: { type: String, required: true, trim: true },
    contact: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['active', 'cancelled'], default: 'active' }
  },
  { timestamps: true }
);

rideSchema.pre('validate', function preValidate() {
  if (this.availableSeats === undefined || this.availableSeats === null) {
    this.availableSeats = this.totalSeats;
  }
});

rideSchema.index({ origin: 1, destination: 1, date: 1, status: 1 });

const Ride = mongoose.model('Ride', rideSchema);

export default Ride;
