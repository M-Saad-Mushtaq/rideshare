import User from '../models/User.js';

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -tokenVersion');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      contact: user.contact
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    const { name, email, contact } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'name and email are required' });
    }

    const existingEmail = await User.findOne({
      email: email.toLowerCase(),
      _id: { $ne: req.user._id }
    });

    if (existingEmail) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        name,
        email: email.toLowerCase(),
        contact: contact || ''
      },
      { new: true }
    ).select('-password -tokenVersion');

    return res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      contact: user.contact
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
