import { useState } from 'react'
import { MessageSquarePlus, Search, Settings, X } from 'lucide-react'
import useChat from '../../hooks/useChat.js'
import ThemeToggle from '../Common/ThemeToggle.jsx'
import ConfirmDialog from '../Common/ConfirmDialog.jsx'
import ChatHistory from './ChatHistory.jsx'

export default function Sidebar({ collapsed, mobileOpen, onClose, onNewChat }) {
  const { conversations, activeId, selectConversation, renameConversation, deleteConversation, loadingHistory, historyError, refreshConversations } = useChat()
  const [search, setSearch] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  function confirmDelete() {
    deleteConversation(deleteTarget.id)
    setDeleteTarget(null)
  }

  return <>
    {mobileOpen && <button className="mobile-backdrop" aria-label="Close menu" onClick={onClose} />}
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
      <div className="sidebar-top">
        <div className="sidebar-brand">
          <div className="brand-mark">✳</div>
          {!collapsed && <span>ChatGPT</span>}
          {mobileOpen && <button className="icon-button close-sidebar" aria-label="Close menu" onClick={onClose}><X size={18} /></button>}
        </div>
        <button className="new-chat-button" title="New chat" onClick={onNewChat}>
          <MessageSquarePlus size={18} /> {!collapsed && <span>New chat</span>}
          {!collapsed && <kbd>Ctrl K</kbd>}
        </button>
        {!collapsed && <label className="search-box">
          <Search size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search chats" aria-label="Search conversations" />
          <kbd>⌘ K</kbd>
        </label>}
      </div>
      {!collapsed && <div className="history-scroll">
        {loadingHistory && conversations.length === 0
          ? <div className="history-empty">Loading conversations...</div>
          : historyError && conversations.length === 0
            ? <div className="history-error">{historyError}<button onClick={refreshConversations}>Retry</button></div>
            : <ChatHistory conversations={conversations} activeId={activeId} search={search}
              onSelect={(id) => { selectConversation(id); onClose() }} onRename={renameConversation}
              onDelete={(id, title) => setDeleteTarget({ id, title })} />}
      </div>}
      <div className="sidebar-bottom">
        <div className="settings-wrap">
          {settingsOpen && !collapsed && <div className="settings-menu" role="menu"><ThemeToggle /></div>}
          <button className="profile-button" onClick={() => setSettingsOpen((open) => !open)}>
            <span className="avatar">K</span>
            {!collapsed && <><span className="profile-name">Personal</span><Settings size={16} className="profile-settings" /></>}
          </button>
        </div>
      </div>
    </aside>
    {deleteTarget && <ConfirmDialog title="Delete conversation?" message={<><strong>{deleteTarget.title}</strong> will be permanently removed.</>}
      onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />}
  </>
}
