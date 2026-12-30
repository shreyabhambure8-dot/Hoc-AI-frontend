export function groupConversations(conversations) {
  const now = new Date()
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const day = 86400000
  const groups = [
    { title: 'Today', items: [] },
    { title: 'Yesterday', items: [] },
    { title: 'Previous 7 days', items: [] },
    { title: 'Previous 30 days', items: [] },
    { title: 'Older', items: [] },
  ]

  for (const conversation of conversations) {
    const timestamp = new Date(conversation.updatedAt || conversation.createdAt || 0).getTime()
    const age = Math.max(0, startToday - new Date(new Date(timestamp).getFullYear(), new Date(timestamp).getMonth(), new Date(timestamp).getDate()).getTime())
    const index = age < day ? 0 : age < day * 2 ? 1 : age < day * 7 ? 2 : age < day * 30 ? 3 : 4
    groups[index].items.push(conversation)
  }
  return groups.filter((group) => group.items.length)
}
