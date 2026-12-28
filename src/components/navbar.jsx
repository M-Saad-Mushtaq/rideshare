import { logoutUser } from '../features/auth/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import "./navbar.css";

function Navbar() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  return (
    <div className="navbar">
      <h1>RideShare</h1>
      <nav>
        <a href="/">Home</a>
        {isAuthenticated ? (
          <>
            <a href="/profile">Profile</a>
            <a href='/logout' onClick={() => dispatch(logoutUser())}>Logout </a>
          </>
        ) : (
          <>
            <a href="/login">Login</a>
            <a href="/signup">Signup</a>
          </>
        )}
      </nav>
    </div>
  );
}

export default Navbar;