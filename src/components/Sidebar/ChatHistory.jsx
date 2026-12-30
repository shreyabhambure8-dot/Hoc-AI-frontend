import { groupConversations } from '../../utils/formatDate.js'
import ConversationItem from './ConversationItem.jsx'

export default function ChatHistory({ conversations, activeId, search, onSelect, onRename, onDelete }) {
  const filtered = conversations.filter((conversation) => conversation.title.toLowerCase().includes(search.toLowerCase()))
  const groups = groupConversations(filtered)
  if (!filtered.length) return <div className="history-empty">{search ? 'No matching chats' : 'Your conversations will appear here'}</div>

  return <div className="history-groups">
    {groups.map((group) => <section key={group.title} className="history-group">
      <h3>{group.title}</h3>
      {group.items.map((conversation) => <ConversationItem key={conversation.id} conversation={conversation} selected={conversation.id === activeId}
        onSelect={onSelect} onRename={onRename} onDelete={onDelete} />)}
    </section>)}
  </div>
}
