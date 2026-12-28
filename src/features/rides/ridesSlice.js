import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest, buildQueryString } from '../../utils/api';

const normalizeRide = (ride) => ({
  ...ride,
  id: ride.id || ride._id,
  driverId: ride.driverId || ride.driver?._id || ride.driver,
  driverName: ride.driverName || ride.driver?.name,
  bookedBy: ride.bookedBy || []
});

export const fetchRides = createAsyncThunk(
  'rides/fetchAll',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const queryString = buildQueryString(filters);
      const response = await apiRequest(`/rides${queryString}`);
      return {
        rides: response.data.map(normalizeRide),
        pagination: response.pagination
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchRideDetails = createAsyncThunk(
  'rides/fetchDetails',
  async (rideId, { rejectWithValue }) => {
    try {
      const ride = await apiRequest(`/rides/${rideId}`);
      return normalizeRide(ride);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addNewRide = createAsyncThunk(
  'rides/addNew',
  async (rideData, { rejectWithValue }) => {
    try {
      const ride = await apiRequest('/rides', {
        method: 'POST',
        body: JSON.stringify(rideData)
      });
      return normalizeRide(ride);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const bookRide = createAsyncThunk(
  'rides/book',
  async ({ rideId, seats }, { rejectWithValue }) => {
    try {
      const booking = await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({ rideId, seats })
      });

      return normalizeRide(booking.ride);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const myBookedRides = createAsyncThunk(
  'rides/myBooked',
  async (_, { rejectWithValue }) => {
    try {
      const bookings = await apiRequest('/bookings/me');
      const bookedRides = bookings
        .map((booking) => booking.ride)
        .filter(Boolean)
        .map(normalizeRide);
      return bookedRides;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);


export const updateRide = createAsyncThunk(
  'rides/update',
  async ({ rideId, updates }, { rejectWithValue }) => {
    try {
      const ride = await apiRequest(`/rides/${rideId}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      return normalizeRide(ride);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const cancelRide = createAsyncThunk(
  'rides/cancel',
  async (rideId, { rejectWithValue }) => {
    try {
      const ride = await apiRequest(`/rides/${rideId}/cancel`, {
        method: 'PATCH'
      });
      return normalizeRide(ride);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  rides: [],
  loading: false,
  error: null,
  success: false,
  selectedRide: null,
  pagination: null
};

const ridesSlice = createSlice({
  name: 'rides',
  initialState,
  reducers: {
    clearRideError: (state) => {
      state.error = null;
    },
    clearRideSuccess: (state) => {
      state.success = false;
    },
    setSelectedRide: (state, action) => {
      state.selectedRide = action.payload;
    },
    filterRides: () => {}
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRides.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRides.fulfilled, (state, action) => {
        state.loading = false;
        state.rides = action.payload.rides;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchRides.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchRideDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRideDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedRide = action.payload;
        const index = state.rides.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.rides[index] = action.payload;
        }
      })
      .addCase(fetchRideDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(addNewRide.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addNewRide.fulfilled, (state, action) => {
        state.loading = false;
        state.rides.unshift(action.payload);
        state.success = true;
      })
      .addCase(addNewRide.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      .addCase(bookRide.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(bookRide.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.rides.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.rides[index] = action.payload;
        }
        state.selectedRide = action.payload;
        state.success = true;
      })
      .addCase(bookRide.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(myBookedRides.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(myBookedRides.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(myBookedRides.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      .addCase(updateRide.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRide.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.rides.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.rides[index] = action.payload;
        }
        state.selectedRide = action.payload;
      })
      .addCase(updateRide.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      .addCase(cancelRide.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelRide.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.rides.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.rides[index] = action.payload;
        }
        state.selectedRide = action.payload;
      })
      .addCase(cancelRide.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearRideError, clearRideSuccess, setSelectedRide, filterRides } = ridesSlice.actions;
export default ridesSlice.reducer;