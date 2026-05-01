export default function MessagePanel({ messages }) {
  if (messages.length === 0) {
    return <p className="empty-state">No messages yet for this listing. Start the conversation below.</p>;
  }

  return (
    <div className="message-list">
      {messages.map((message) => (
        <article key={message.id} className="message-item">
          <div className="message-item__header">
            <strong>{message.senderName}</strong>
            <span>{new Date(message.createdAt).toLocaleString()}</span>
          </div>
          <p>{message.content}</p>
        </article>
      ))}
    </div>
  );
}
