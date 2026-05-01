import { getProfileByUserId, updateProfileByUserId } from '../services/profileService.js';

export async function getProfile(req, res, next) {
  try {
    const profile = await getProfileByUserId(req.user.userId);
    res.json({ profile });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const profile = await updateProfileByUserId(req.user.userId, req.body);
    res.json({ profile, message: 'Profile updated successfully.' });
  } catch (error) {
    next(error);
  }
}
