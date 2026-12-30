import { lazy, Suspense } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const CodeBlock = lazy(() => import('./CodeBlock.jsx'))

export default function MarkdownContent({ content }) {
  return <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '')
      const code = String(children).replace(/\n$/, '')
      return match
        ? <Suspense fallback={<pre className="code-loading">Loading code highlighting...</pre>}><CodeBlock language={match[1]} code={code} /></Suspense>
        : <code className={className} {...props}>{children}</code>
    },
  }}>{content}</ReactMarkdown></div>
}
