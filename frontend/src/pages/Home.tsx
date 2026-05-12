import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Categories from '../components/Categories'

function Home() {
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    if (!topic.trim()) return
    setLoading(true)
    // later: call backend, get quiz id, navigate to quiz page
    // navigate(`/quiz/${id}`)
    setLoading(false)
  }

  return (
    <main
      className="min-h-screen"
      style={{
        background: 'linear-gradient(135deg, #a8f0d8 0%, #e0f2fe 40%, #c7d2fe 100%)'
      }}
    >
      <div className="max-w-2xl mx-auto px-6 pt-16 pb-8 text-center">

        {/* Heading */}
        <h1 className="text-4xl font-semibold text-gray-900 leading-tight mb-4">
          No right or wrong answers.{' '}
          <span className="text-primary">Just yours.</span>
        </h1>

        {/* Subtext */}
        <p className="text-gray-500 text-lg leading-relaxed mb-10 max-w-lg mx-auto">
          Answer honestly, then see how your thoughts compare to everyone else —
          you might be more unique than you think.
        </p>

        {/* Generate bar */}
        <form onSubmit={handleGenerate} className="flex gap-2 bg-white border border-gray-200 rounded-2xl p-2 shadow-sm">
          <input
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="type any topic — perosnal habits, sports, music..."
            className="flex-1 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none bg-transparent"
          />
          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="bg-primary hover:bg-emerald-700 disabled:opacity-40 text-white text-sm font-medium px-6 py-3 rounded-xl transition whitespace-nowrap"
          >
            {loading ? 'generating...' : '✨ generate'}
          </button>
        </form>

        <p className="text-xs text-gray-400 mt-3">
          AI will create a quiz around your topic instantly
        </p>

      </div>
      <Categories onSelect={(id, label) => {
        console.log(id, label)
      }} />
    </main>
  )
}

export default Home