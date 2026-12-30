export function generateTitle(message) {
  const normalized = message.trim().replace(/\s+/g, ' ')
  return normalized.length > 42 ? `${normalized.slice(0, 39)}...` : normalized || 'New chat'
}
