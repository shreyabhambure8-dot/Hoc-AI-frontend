import { useEffect, useRef, useState } from 'react'
import { Check, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'

export default function ConversationItem({ conversation, selected, onSelect, onRename, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(conversation.title)
  const inputRef = useRef(null)

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  function save() {
    if (title.trim()) onRename(conversation.id, title.trim())
    setEditing(false)
  }

  return (
    <div className={`conversation-row ${selected ? 'selected' : ''}`} onClick={() => !editing && onSelect(conversation.id)}>
      {editing ? (
        <input ref={inputRef} className="rename-input" value={title} onChange={(event) => setTitle(event.target.value)} onBlur={save}
          onKeyDown={(event) => { if (event.key === 'Enter') save(); if (event.key === 'Escape') setEditing(false) }} />
      ) : <span className="conversation-title">{conversation.title}</span>}
      {!editing && <button className="conversation-more" aria-label="Conversation actions" onClick={(event) => { event.stopPropagation(); setMenuOpen((open) => !open) }}><MoreHorizontal size={17} /></button>}
      {menuOpen && <div className="conversation-menu" role="menu" onClick={(event) => event.stopPropagation()}>
        <button onClick={() => { setMenuOpen(false); setEditing(true) }}><Pencil size={15} /> Rename</button>
        <button className="delete-action" onClick={() => { setMenuOpen(false); onDelete(conversation.id, conversation.title) }}><Trash2 size={15} /> Delete</button>
      </div>}
      {editing && <button className="save-rename" aria-label="Save title" onMouseDown={(event) => event.preventDefault()} onClick={save}><Check size={15} /></button>}
    </div>
  )
}
