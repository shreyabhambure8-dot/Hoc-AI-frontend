import { useState } from 'react'
import useChat from '../../hooks/useChat.js'
import useStreaming from '../../hooks/useStreaming.js'
import ChatInput from './ChatInput.jsx'
import MessageList from './MessageList.jsx'
import WelcomeScreen from './WelcomeScreen.jsx'

export default function ChatWindow() {
  const { activeConversation, sending, sendMessage } = useChat()
  const [draftSuggestion, setDraftSuggestion] = useState('')
  const messages = activeConversation?.messages || []
  const bottomRef = useStreaming(sending, messages)

  function chooseSuggestion(prompt) {
    setDraftSuggestion(prompt)
  }

  return <main className="chat-main">
    {messages.length
      ? <MessageList messages={messages} bottomRef={bottomRef} />
      : <WelcomeScreen onSuggestion={chooseSuggestion} />}
    <ChatInput key={draftSuggestion} initialValue={draftSuggestion} onSend={(message) => { sendMessage(message); setDraftSuggestion('') }} />
  </main>
}
