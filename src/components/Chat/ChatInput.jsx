import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Paperclip, Square } from 'lucide-react'
import toast from 'react-hot-toast'
import useChat from '../../hooks/useChat.js'

export default function ChatInput({ onSend, compact = false, initialValue = '' }) {
  const [value, setValue] = useState(initialValue)
  const textareaRef = useRef(null)
  const { sending, stopGeneration } = useChat()

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`
  }, [value])

  function submit() {
    if (sending) return
    if (!value.trim()) return
    onSend(value)
    setValue('')
  }

  function onKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return <div className={`input-area ${compact ? 'compact-input-area' : ''}`}>
    <div className="chat-input">
      <textarea ref={textareaRef} value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={onKeyDown}
        placeholder="Message ChatGPT" rows={1} aria-label="Message ChatGPT" disabled={sending && false} />
      <div className="input-toolbar">
        <div className="input-tools">
          <button className="input-tool" aria-label="Attach file" title="File uploads are not enabled yet" onClick={() => toast('File uploads are not enabled yet')}><Paperclip size={18} /></button>
        </div>
        <div className="send-controls">
          {sending && <span className="generating-label"><i /> Generating</span>}
          {sending
            ? <button className="send-button stop-button" aria-label="Stop generating" title="Stop generating" onClick={stopGeneration}><Square size={14} fill="currentColor" /></button>
            : <button className="send-button" aria-label="Send message" title="Send message" disabled={!value.trim()} onClick={submit}><ArrowUp size={19} /></button>}
        </div>
      </div>
    </div>
    <p className="disclaimer">ChatGPT can make mistakes. Check important info.</p>
  </div>
}
