import { useEffect, useRef } from 'react'

export default function useStreaming(sending, messages) {
  const bottomRef = useRef(null)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, sending])
  return bottomRef
}
