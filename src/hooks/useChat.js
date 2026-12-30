import { useContext } from 'react'
import { ChatContext } from '../context/chatContext.js'

export default function useChat() {
  const context = useContext(ChatContext)
  if (!context) throw new Error('useChat must be used within ChatProvider')
  return context
}
