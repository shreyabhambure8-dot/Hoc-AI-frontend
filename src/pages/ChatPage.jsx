import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Header from '../components/Common/Header.jsx'
import Sidebar from '../components/Sidebar/Sidebar.jsx'
import ChatWindow from '../components/Chat/ChatWindow.jsx'
import useChat from '../hooks/useChat.js'

export default function ChatPage() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { newChat, activeConversation } = useChat()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        newChat()
      }
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [newChat])

  useEffect(() => {
    const conversationId = searchParams.get('conversation')
    if (conversationId) window.history.replaceState({}, '', '/')
  }, [searchParams])

  return <div className="app-shell">
    <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} onNewChat={() => { newChat(); setMobileOpen(false) }} />
    <div className="workspace">
      <Header collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} onNewChat={newChat} onOpenMobile={() => setMobileOpen(true)} hasChat={Boolean(activeConversation)} />
      <ChatWindow />
    </div>
  </div>
}
