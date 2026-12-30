import { lazy, Suspense, useState } from 'react'
import { Check, Copy, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react'
import toast from 'react-hot-toast'
import StreamingIndicator from './StreamingIndicator.jsx'

const MarkdownContent = lazy(() => import('./MarkdownContent.jsx'))

export default function MessageBubble({ message, isGenerating, onFeedback, onRegenerate }) {
  const [copied, setCopied] = useState(false)
  const isAssistant = message.role === 'assistant'

  async function copyResponse() {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error('Unable to copy response')
    }
  }

  return <article className={`message ${isAssistant ? 'assistant-message' : 'user-message'}`}>
    {isAssistant ? <div className="assistant-avatar">✳</div> : null}
    <div className="message-content">
      {isAssistant ? message.content
        ? <Suspense fallback={<span className="markdown-loading">Rendering response...</span>}><MarkdownContent content={message.content} /></Suspense>
        : isGenerating ? <StreamingIndicator /> : <span className="empty-response" />
        : <p>{message.content}</p>}
      {isAssistant && message.content && <div className="message-actions">
        <button aria-label="Copy response" title="Copy response" onClick={copyResponse}>{copied ? <Check size={15} /> : <Copy size={15} />}</button>
        <button aria-label="Regenerate response" title="Regenerate response" onClick={() => onRegenerate(message.id)}><RotateCcw size={15} /></button>
        <button aria-label="Good response" title="Good response" className={message.feedback === 'up' ? 'feedback-selected' : ''} onClick={() => onFeedback(message.id, 'up')}><ThumbsUp size={15} /></button>
        <button aria-label="Bad response" title="Bad response" className={message.feedback === 'down' ? 'feedback-selected' : ''} onClick={() => onFeedback(message.id, 'down')}><ThumbsDown size={15} /></button>
      </div>}
    </div>
  </article>
}
