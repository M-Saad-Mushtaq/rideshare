import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { changePassword, clearError } from '../features/auth/authSlice';
import './changePassword.css';


function ChangePassword() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { error, isAuthenticated } = useSelector((state) => state.auth);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);
    useEffect(() => {
    return () => {
      dispatch(clearError());
    };
    }, [dispatch]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const currentPassword = formData.get('currentPassword');
        const newPassword = formData.get('newPassword');
        const confirmPassword = formData.get('confirmPassword');

        const validateForm = () => {
            const errors = {};
            if (!currentPassword) {
            errors.currentPassword = 'Current password is required';
            } else if (currentPassword.length < 6) {
            errors.currentPassword = 'Current password must be at least 6 characters';
            }
            if (!newPassword) {
            errors.newPassword = 'New password is required';
            } else if (newPassword.length < 6) {
            errors.newPassword = 'New password must be at least 6 characters';
            }
            if (!confirmPassword) {
            errors.confirmPassword = 'Confirm password is required';
            } else if (confirmPassword.length < 6) {
            errors.confirmPassword = 'Confirm password must be at least 6 characters';
            }
        
            return errors;
        };

        if (newPassword !== confirmPassword) {
            alert('New password and confirm password do not match');
            return;
        }
        const errors = validateForm();
        if (Object.keys(errors).length > 0) {
        alert(Object.values(errors).join('\n'));
        return;
        }

        const resultAction = await dispatch(changePassword({ currentPassword, newPassword }));
        if (changePassword.fulfilled.match(resultAction)) {
            alert('Password changed successfully. Please log in again.');
            navigate('/login');
        }
        else {
            alert('Failed to change password: ' + (resultAction.payload || 'Unknown error'));
        }

        
    };
   

    return (
        <div className="change-password-page">
            <h2>Change Password</h2>
            <form className="change-password-form" onSubmit={handleSubmit}>
                    <label htmlFor="currentPassword">Current Password</label>
                    <input type={showPassword ? "text" : "password"} id="currentPassword" name="currentPassword" placeholder="Current Password" required />
                    <label htmlFor="newPassword">New Password</label>
                    <input type={showPassword ? "text" : "password"} id="newPassword" name="newPassword" placeholder="New Password" required />
                    <label htmlFor="confirmPassword">Confirm New Password</label>
                    <input type={showPassword ? "text" : "password"} id="confirmPassword" name="confirmPassword" placeholder="Confirm New Password" required />
                    <button type="button" className='show-password' onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? 'Hide Passwords' : 'Show Passwords'}
                    </button>
                    {error && <div className="error">{error}</div>}
                    <button type="submit" className='change-password-button'>Change Password</button>
                </form>
            </div>
        );

}
export default ChangePassword;