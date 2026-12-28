import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginUser, clearError } from '../features/auth/authSlice';
import './login.css';

function Login() {
  const dispatch = useDispatch(); 
  const navigate = useNavigate();
  const { error, isAuthenticated } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      alert(Object.values(errors).join('\n'));
      return;
    }
     const resultAction = await dispatch(loginUser({ email, password }));
    
    if (loginUser.rejected.match(resultAction)) {
      console.log('Login failed:', resultAction.payload);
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
    
    return errors;
  };
    
  return (
    <div class="login-page">
        <h2>Login</h2>
        <form class="login-form" onSubmit={handleSubmit} onChange={handleChange}>
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name='email' placeholder="Email" required />
            <label htmlFor="password">Password</label>
            <input type={showPassword ? "text" : "password"}  id="password" name='password' placeholder="Password" required />
            <button type="button" class = "show-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? 'Hide Password' : 'Show Password'}
            </button>
            {error && <div class="error">{error}</div>}
            <button type="submit" class="login-button">Login</button>
        </form>
    </div>
  );
}

export default Login;