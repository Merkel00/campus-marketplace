import { getMessagesByListing, sendMessage } from '../services/messagingService.js';

export async function getMessages(req, res, next) {
  try {
    const messages = await getMessagesByListing(Number(req.params.listingId), req.user.userId);
    res.json({ messages });
  } catch (error) {
    next(error);
  }
}

export async function sendMessageHandler(req, res, next) {
  try {
    const message = await sendMessage({
      listingId: Number(req.body.listingId),
      senderId: req.user.userId,
      receiverId: req.body.receiverId,
      content: req.body.content,
    });
    res.status(201).json({ message, statusMessage: 'Message sent successfully.' });
  } catch (error) {
    next(error);
  }
}
