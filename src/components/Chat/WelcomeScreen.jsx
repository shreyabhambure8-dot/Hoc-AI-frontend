import { Code2, Lightbulb, PenLine, Sparkles } from 'lucide-react'

const suggestions = [
  { icon: Lightbulb, title: 'Explain something', prompt: 'Explain a complex topic in a simple, intuitive way.' },
  { icon: PenLine, title: 'Write something', prompt: 'Help me write a clear and engaging piece about ' },
  { icon: Code2, title: 'Help me code', prompt: 'Help me solve a coding problem: ' },
  { icon: Sparkles, title: 'Brainstorm ideas', prompt: 'Let’s brainstorm some fresh ideas for ' },
]

export default function WelcomeScreen({ onSuggestion }) {
  return <div className="welcome-screen">
    <div className="welcome-mark"><span>✳</span></div>
    <h1>How can I help you today?</h1>
    <p>Ask anything, or try one of these to get started.</p>
    <div className="suggestion-grid">
      {suggestions.map(({ icon: Icon, title, prompt }) => <button key={title} className="suggestion-card" onClick={() => onSuggestion(prompt)}>
        <span className="suggestion-icon"><Icon size={18} /></span><span>{title}</span>
      </button>)}
    </div>
  </div>
}
