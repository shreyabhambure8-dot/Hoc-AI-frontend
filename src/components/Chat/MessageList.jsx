import { useState } from 'react'
import toast from 'react-hot-toast'
import MessageBubble from './MessageBubble.jsx'
import useChat from '../../hooks/useChat.js'

export default function MessageList({ messages, bottomRef }) {
  const { sending, regenerateResponse } = useChat()
  const [feedback, setFeedback] = useState({})

  function setMessageFeedback(id, value) {
    setFeedback((previous) => ({ ...previous, [id]: previous[id] === value ? null : value }))
    toast.success('Thanks for your feedback', { id: `feedback-${id}` })
  }

  return <div className="message-list">
    {messages.map((message, index) => {
      const current = { ...message, feedback: feedback[message.id] || message.feedback }
      const isGenerating = sending && index === messages.length - 1 && message.role === 'assistant'
      return <MessageBubble key={message.id} message={current} isGenerating={isGenerating} onFeedback={setMessageFeedback} onRegenerate={regenerateResponse} />
    })}
    <div ref={bottomRef} />
  </div>
}
