import { Menu, PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react'

export default function Header({ collapsed, onToggle, onNewChat, onOpenMobile, hasChat }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button mobile-menu" aria-label="Open menu" onClick={onOpenMobile}><Menu size={19} /></button>
        <button className="icon-button desktop-toggle" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggle}>
          {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
        <span className="brand-wordmark">ChatGPT <span className="plan-label">Clone</span></span>
      </div>
      {hasChat && <button className="icon-button new-chat-mobile" aria-label="New chat" onClick={onNewChat}><Plus size={19} /></button>}
    </header>
  )
}
