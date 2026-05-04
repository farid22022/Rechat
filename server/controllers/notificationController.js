import Notification from "../models/Notification.js";
import { populateNotification } from "../utils/notifications.js";

export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await populateNotification(
      Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(50)
    );
    const unreadCount = await Notification.countDocuments({ recipient: req.user._id, readAt: null });
    res.json({ notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { readAt: new Date() },
      { new: true }
    );
    if (!notification) {
      const error = new Error("Notification not found");
      error.statusCode = 404;
      throw error;
    }
    res.json(await populateNotification(Notification.findById(notification._id)));
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, readAt: null },
      { readAt: new Date() }
    );
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
};

export const deleteNotification = async (req, res, next) => {
  try {
    await Notification.deleteOne({ _id: req.params.id, recipient: req.user._id });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
};
