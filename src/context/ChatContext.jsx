import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../services/api.js'
import { chatService, streamChat } from '../services/chatService.js'
import { generateTitle } from '../utils/generateTitle.js'
import { ChatContext } from './chatContext.js'

function mapMessage(message, index) {
  return {
    id: message._id || message.id || `message-${index}`,
    role: message.role === 'assistant' || message.role === 'model' ? 'assistant' : 'user',
    content: message.content || message.text || message.parts?.[0]?.text || '',
    feedback: message.feedback || null,
  }
}

function mapConversation(conversation) {
  const id = conversation._id || conversation.id
  return {
    ...conversation,
    id: id ? String(id) : null,
    title: conversation.title || 'New chat',
    messages: (conversation.messages || []).map(mapMessage),
  }
}

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId] = useState(() => localStorage.getItem('active-conversation') || null)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [sending, setSending] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const abortRef = useRef(null)
  const activeIdRef = useRef(activeId)
  useEffect(() => { activeIdRef.current = activeId }, [activeId])

  const activeConversation = conversations.find((item) => item.id === activeId) || null

  const refreshConversations = useCallback(async () => {
    try {
      let items = (await chatService.listConversations()).map(mapConversation)
      const selectedId = activeIdRef.current
      if (selectedId && items.some((item) => item.id === selectedId)) {
        const detail = mapConversation(await chatService.getConversation(selectedId))
        items = items.map((item) => item.id === detail.id ? { ...item, ...detail } : item)
      }
      setConversations(items)
      setHistoryError('')
      if (activeIdRef.current && !items.some((item) => item.id === activeIdRef.current)) {
        activeIdRef.current = null
        setActiveId(null)
        localStorage.removeItem('active-conversation')
      }
    } catch (error) {
      setHistoryError(getErrorMessage(error))
    } finally {
      setLoadingHistory(false)
    }
  }, [])

  useEffect(() => { refreshConversations() }, [refreshConversations])
  useEffect(() => {
    if (activeId) localStorage.setItem('active-conversation', activeId)
    else localStorage.removeItem('active-conversation')
  }, [activeId])

  const newChat = useCallback(() => {
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = null
    activeIdRef.current = null
    setSending(false)
    setActiveId(null)
  }, [])

  const selectConversation = useCallback(async (id) => {
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = null
    activeIdRef.current = id
    setSending(false)
    setActiveId(id)
    try {
      const detail = mapConversation(await chatService.getConversation(id))
      setConversations((items) => items.map((item) => item.id === detail.id ? { ...item, ...detail } : item))
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }, [])

  const sendMessage = useCallback(async (rawMessage) => {
    const message = rawMessage.trim()
    if (!message || sending) return
    const existingId = activeIdRef.current
    const temporaryId = existingId || `pending-${crypto.randomUUID()}`
    const conversationId = existingId
    const userMessage = { id: crypto.randomUUID(), role: 'user', content: message }
    const assistantId = crypto.randomUUID()
    const assistantMessage = { id: assistantId, role: 'assistant', content: '' }
    if (!existingId) {
      activeIdRef.current = temporaryId
      setActiveId(temporaryId)
    }

    setConversations((items) => {
      const current = items.find((item) => item.id === conversationId)
      if (current) {
        return items.map((item) => item.id === conversationId
          ? { ...item, title: item.messages?.length ? item.title : generateTitle(message), messages: [...(item.messages || []), userMessage, assistantMessage], updatedAt: new Date().toISOString() }
          : item)
      }
      return [{ id: temporaryId, title: generateTitle(message), messages: [userMessage, assistantMessage], updatedAt: new Date().toISOString(), pending: true }, ...items]
    })
    setSending(true)
    const controller = new AbortController()
    abortRef.current = controller

    try {
      await streamChat({
        message,
        conversationId,
        signal: controller.signal,
        onConversationId: (id) => {
          const normalizedId = String(id)
          activeIdRef.current = normalizedId
          setActiveId(normalizedId)
          setConversations((items) => items.map((item) =>
            item.id === temporaryId
              ? { ...item, id: normalizedId, pending: false }
              : item))
        },
        onToken: (token) => setConversations((items) => items.map((item) => {
          const match = item.id === temporaryId || item.id === conversationId || item.messages?.some((entry) => entry.id === assistantId)
          return match ? {
            ...item,
            messages: item.messages.map((entry) => entry.id === assistantId ? { ...entry, content: entry.content + token } : entry),
          } : item
        })),
      })
      await refreshConversations()
    } catch (error) {
      if (error.name !== 'AbortError') {
        toast.error(getErrorMessage(error))
        setConversations((items) => items.map((item) => item.messages?.some((entry) => entry.id === assistantId)
          ? { ...item, messages: item.messages.filter((entry) => entry.id !== assistantId) }
          : item))
      }
    } finally {
      if (abortRef.current === controller) {
        setSending(false)
        abortRef.current = null
      }
    }
  }, [refreshConversations, sending])

  const stopGeneration = useCallback(() => abortRef.current?.abort(), [])

  const renameConversation = useCallback(async (id, title) => {
    const updatedTitle = title.trim()
    if (!updatedTitle) return
    try {
      await chatService.renameConversation(id, updatedTitle)
      setConversations((items) => items.map((item) => item.id === id ? { ...item, title: updatedTitle } : item))
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }, [])

  const deleteConversation = useCallback(async (id) => {
    try {
      await chatService.deleteConversation(id)
      setConversations((items) => items.filter((item) => item.id !== id))
      if (activeIdRef.current === id) {
        activeIdRef.current = null
        setActiveId(null)
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }, [])

  const regenerateResponse = useCallback(async (messageId) => {
    const conversation = conversations.find((item) => item.id === activeIdRef.current)
    if (!conversation || sending) return
    const messageIndex = conversation.messages.findIndex((message) => message.id === messageId)
    const prompt = conversation.messages.slice(0, messageIndex).reverse().find((message) => message.role === 'user')?.content
    if (!prompt) return

    const assistantId = crypto.randomUUID()
    const controller = new AbortController()
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = controller
    setSending(true)
    setConversations((items) => items.map((item) => item.id === conversation.id
      ? { ...item, messages: [...item.messages.slice(0, messageIndex), { id: assistantId, role: 'assistant', content: '' }] }
      : item))
    try {
      await streamChat({
        message: prompt,
        conversationId: conversation.id,
        signal: controller.signal,
        onConversationId: (id) => {
          activeIdRef.current = String(id)
          setActiveId(String(id))
        },
        onToken: (token) => setConversations((items) => items.map((item) => item.id === conversation.id
          ? { ...item, messages: item.messages.map((entry) => entry.id === assistantId ? { ...entry, content: entry.content + token } : entry) }
          : item)),
      })
      await refreshConversations()
    } catch (error) {
      if (error.name !== 'AbortError') {
        toast.error(getErrorMessage(error))
        setConversations((items) => items.map((item) => item.id === conversation.id
          ? { ...item, messages: item.messages.filter((entry) => entry.id !== assistantId) }
          : item))
      }
    } finally {
      if (abortRef.current === controller) {
        setSending(false)
        abortRef.current = null
      }
    }
  }, [conversations, refreshConversations, sending])

  const value = useMemo(() => ({
    conversations, activeConversation, activeId, loadingHistory, historyError, sending,
    newChat, selectConversation, sendMessage, stopGeneration, renameConversation, deleteConversation, regenerateResponse, refreshConversations,
  }), [conversations, activeConversation, activeId, loadingHistory, historyError, sending, newChat, selectConversation, sendMessage, stopGeneration, renameConversation, deleteConversation, regenerateResponse, refreshConversations])

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}
