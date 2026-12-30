import { api } from './api.js'

export const chatService = {
  async sendMessage(message, conversationId) {
    const { data } = await api.post('/chat', { message, conversationId: conversationId || undefined })
    return data
  },
  async listConversations() {
    const { data } = await api.get('/conversations')
    const body = data?.data ?? data
    return Array.isArray(body) ? body : body?.conversations || []
  },
  async getConversation(id) {
    const { data } = await api.get(`/conversations/${encodeURIComponent(id)}`)
    const body = data?.data ?? data
    return body?.conversation || body
  },
  async renameConversation(id, title) {
    const { data } = await api.patch(`/conversations/${encodeURIComponent(id)}`, { title })
    return data?.conversation || data
  },
  async deleteConversation(id) {
    return api.delete(`/conversations/${encodeURIComponent(id)}`)
  },
}

function extractText(payload) {
  if (typeof payload === 'string') {
    if (payload === '[DONE]') return ''
    try {
      payload = JSON.parse(payload)
    } catch {
      return payload
    }
  }
  if (!payload || payload === '[DONE]') return ''
  if (typeof payload === 'object') {
    const value = payload.delta ?? payload.token ?? payload.content ?? payload.text ?? payload.response
    if (typeof value === 'string') return value
    if (value && typeof value === 'object') return value.text || value.content || ''
    const candidateText = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('')
    if (candidateText) return candidateText
    if (payload.data && payload.data !== payload) return extractText(payload.data)
  }
  return ''
}

function extractConversationId(payload) {
  if (!payload || typeof payload !== 'object') return null
  return payload.conversationId || payload.conversation?._id || payload.conversation?.id || payload._id || payload.id ||
    (payload.data && payload.data !== payload ? extractConversationId(payload.data) : null)
}

export async function streamChat({ message, conversationId, signal, onToken, onConversationId }) {
  const response = await fetch(`${api.defaults.baseURL}/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream, application/json, text/plain' },
    body: JSON.stringify({ message, conversationId: conversationId || undefined }),
    signal,
  })

  if (!response.ok) {
    const errorText = await response.text()
    let detail = errorText
    try {
      detail = JSON.parse(errorText).message || errorText
    } catch {
      // Keep the backend's plain-text error response.
    }
    throw new Error(detail || `Request failed with status ${response.status}`)
  }
  if (!response.body) throw new Error('Streaming is not supported by this response.')

  const contentType = response.headers.get('content-type') || ''
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  const emitEvent = (raw) => {
    const lines = raw.split(/\r?\n/)
    const eventName = lines.find((line) => line.startsWith('event:'))?.slice(6).trim()
    const data = lines.filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trimStart()).join('\n')
    if (!data || data === '[DONE]') return
    let payload = data
    try {
      payload = JSON.parse(data)
    } catch {
      // Some streaming APIs send plain text in each SSE data frame.
    }
    if (eventName === 'error') {
      const message = payload?.message || payload?.error?.message || data
      throw new Error(typeof message === 'string' && message ? message : 'Unable to generate a response.')
    }
    const id = extractConversationId(payload)
    if (id) onConversationId(id)
    const text = extractText(payload)
    if (text) onToken(text)
  }

  if (contentType.includes('text/event-stream')) {
    while (true) {
      const { value, done } = await reader.read()
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done })
      const events = buffer.split(/\r?\n\r?\n/)
      buffer = events.pop() || ''
      events.forEach(emitEvent)
      if (done) break
    }
    if (buffer.trim()) emitEvent(buffer)
    return
  }

  while (true) {
    const { value, done } = await reader.read()
    if (value?.length) {
      const chunk = decoder.decode(value, { stream: !done })
      if (contentType.includes('application/json')) {
        buffer += chunk
      } else {
        onToken(chunk)
      }
    }
    if (done) break
  }
  if (contentType.includes('application/json') && buffer) {
    let payload = buffer
    try {
      payload = JSON.parse(buffer)
    } catch {
      // A malformed JSON response will be treated as plain text.
    }
    const id = extractConversationId(payload)
    if (id) onConversationId(id)
    const text = extractText(payload)
    if (text) onToken(text)
  }
}
