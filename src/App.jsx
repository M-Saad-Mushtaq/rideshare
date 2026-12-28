import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Home from './components/home.jsx';
import Login from './components/login.jsx';
import Signup from './components/signup.jsx';
import Profile from './components/profile.jsx';
import ChangePassword from './components/changePassword.jsx';
import AllRides from './components/allRides.jsx';
import RideDetails from './components/rideDetails.jsx';
import RequestRide from './components/requestRide.jsx';
import PostRide from './components/postRide.jsx';
import Bookings from './components/bookings.jsx';
import RequestRide1 from './components/requestRide1.jsx';
import Bookings1 from './components/bookings1.jsx';
import './App.css'
import Navbar from './components/navbar.jsx';


function App() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <BrowserRouter>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route 
            path="/login" 
            element={isAuthenticated ? <Navigate to="/" /> : <Login />} 
          />
          <Route 
            path="/signup" 
            element={isAuthenticated ? <Navigate to="/" /> : <Signup />} 
          />
          <Route 
            path="/profile" 
            element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} 
          />
          <Route path="/change-password" 
            element={isAuthenticated ? <ChangePassword /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/all-rides" 
            element={isAuthenticated || !isAuthenticated ? <AllRides /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/ride-details/:id" 
            element={isAuthenticated ? <RideDetails /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/request-ride" 
            element={isAuthenticated ? <RequestRide /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/post-ride" 
            element={isAuthenticated ? <PostRide /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/bookings" 
            element={isAuthenticated ? <Bookings /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/request-ride1/:id" 
            element={isAuthenticated ? <RequestRide1 /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/bookings/:id" 
            element={isAuthenticated ? <Bookings1 /> : <Navigate to="/login" />} 
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
