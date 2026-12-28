import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateUserProfile, clearError } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';
import './profile.css';

function Profile() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
  const { error, isAuthenticated, user } = useSelector((state) => state.auth);

    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [contact, setContact] = useState(user?.contact || '');

      useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [error, navigate, dispatch, isAuthenticated]);
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
      e.preventDefault();
      const errors = validateForm();
      if (Object.keys(errors).length > 0) {
        alert(Object.values(errors).join('\n'));
        return;
      }
       const resultAction = await dispatch(updateUserProfile({ email, name, contact }));
      
      if (updateUserProfile.rejected.match(resultAction)) {
        console.log('Profile update failed:', resultAction.payload);
      }
    };
  
     const validateForm = () => {
      const errors = {};
      if (!email) {
        errors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(email)) {
        errors.email = 'Email is invalid';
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
      <div className="profile-page">
          <h2>Profile</h2>
          <form className="profile-form" onSubmit={handleSubmit}>
              <label htmlFor="name">Name</label>
              <input type="text" id="name" name='name' placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <label htmlFor='contact'>Contact Number</label>
              <input type="text" id="contact" name='contact' placeholder="Contact Number" value={contact} onChange={(e) => setContact(e.target.value)} required />
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name='email' placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <button type='button' className='change-password' onClick={()=>{navigate('/change-password')}}>Change Password</button>
              {error && <div className="error">{error}</div>}
              <button type="submit" className="update-button">Update Profile</button>
          </form>
      </div>
    );
}

export default Profile;