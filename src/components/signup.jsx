
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { registerUser, clearError } from '../features/auth/authSlice';
import './signup.css';

function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, isAuthenticated } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [error, navigate, dispatch, isAuthenticated]);
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

   const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'email') {
      setEmail(value);
    } else if (name === 'password') {
      setPassword(value);
    } else if (name === 'name') {
      setName(value);
    } else if (name === 'contact') {
      setContact(value);
    }

  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      alert(Object.values(errors).join('\n'));
      return;
    }
     const resultAction = await dispatch(registerUser({ email, password, name, contact }));
    
    if (registerUser.rejected.match(resultAction)) {
      console.log('Registration failed:', resultAction.payload);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Email is invalid';
    }
    
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    if (!name) {
      errors.name = 'Name is required';
    }
    if (!contact) {
      errors.contact = 'Contact number is required';
    } else if (!/^\d{11}$/.test(contact)) {
      errors.contact = 'Contact number must be 11 digits';
    }
    
    return errors;
  };
    
  return (
    <div class="signup-page">
        <h2>Signup</h2>
        <form class="signup-form" onSubmit={handleSubmit} onChange={handleChange}>
            <label htmlFor="name">Name</label>
            <input type="text" id="name" name='name' placeholder="Name" required />
            <label htmlFor='contact'>Contact Number</label>
            <input type="text" id="contact" name='contact' placeholder="Contact Number" required />
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name='email' placeholder="Email" required />
            <label htmlFor="password">Password</label>
            <input type={showPassword ? "text" : "password"}  id="password" name='password' placeholder="Password" required />
            <button type="button" class = "show-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? 'Hide Password' : 'Show Password'}
            </button>
            {error && <div class="error">{error}</div>}
            <button type="submit" class="signup-button">Signup</button>
        </form>
    </div>
  );
}

export default Signup;