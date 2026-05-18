import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Categories from '../components/Categories'

type Quiz = {
  id: string
  emoji: string
  title: string
  description: string
  category: string
  questions: unknown[]
}

function Home() {
  const navigate = useNavigate()
  const [topic, setTopic] = useState('')
  const [generateError, setGenerateError] = useState('')
  const [activeCat, setActiveCat] = useState<string | null>(null)
  const [activeCatLabel, setActiveCatLabel] = useState('')
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loadingQuizzes, setLoadingQuizzes] = useState(false)
  const quizGridRef = useRef<HTMLDivElement>(null)
  const API_URL = import.meta.env.VITE_API_URL;
  useEffect(() => {
    setQuizzes([])
    if (!activeCat) return
    setLoadingQuizzes(true)
    quizGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    fetch(`${API_URL}/quiz?category=${activeCat}`)
      .then(r => r.json())
      .then(setQuizzes)
      .catch(console.error)
      .finally(() => setLoadingQuizzes(false))
  }, [activeCat])

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    if (!topic.trim()) return
    setGenerateError('AI generation under deployment.')
  }

  function handleCategorySelect(id: string, label: string) {
    if (activeCat === id) return
    setActiveCat(id)
    setActiveCatLabel(label)
  }

  
  return (
    <main
      className="min-h-screen bg-app"
    >
      <div className="max-w-2xl mx-auto px-6 pt-16 pb-8 text-center">

        {/* Heading */}
        <h1 className="text-4xl font-semibold text-gray-900 leading-tight mb-4">
          No right or wrong answers.<br />
          <span className="text-primary">Just yours.</span>
        </h1>

        {/* Subtext */}
        <p className="text-gray-500 text-lg leading-relaxed mb-10 max-w-lg mx-auto">
          Answer honestly, then see how your behaviours and thoughts compare to everyone else —
          you might be more unique than you think.
        </p>

        {/* Generate bar */}
        <form
          onSubmit={handleGenerate}
          className="flex flex-col sm:flex-row gap-2 bg-white border border-gray-200 rounded-2xl p-2 shadow-sm"
        >
          <input
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="type any topic — habits, sports, music..."
            className="flex-1 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none bg-transparent"
          />
          <button
            type="submit"
            disabled={!topic.trim()}
            className="bg-primary hover:bg-primary-700 disabled:opacity-40 text-white text-sm font-medium px-6 py-3 rounded-xl transition whitespace-nowrap w-full sm:w-auto"
          >
            ✨ generate
          </button>
        </form>

        {generateError && (
          <p className="text-xs text-red-500 mt-3">{generateError}</p>
        )}

        <p className="text-xs text-gray-400 mt-3 mb-5">
          AI will create a quiz around your topic instantly
        </p>
      </div>

      {/* Categories */}
      <Categories
        activeCat={activeCat}
        onSelect={handleCategorySelect}
      />

      {/* Quiz grid */}
      {activeCat && (
        <div ref={quizGridRef} className="max-w-3xl mx-auto px-6 mt-8 pb-16">
          {loadingQuizzes ? (
            <div className="text-center py-10 text-gray-400 text-sm">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              loading quizzes...
            </div>
          ) : quizzes.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">
              <div className="text-3xl mb-3">🔍</div>
              no quizzes in this category yet
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
              {quizzes.map(quiz => (
                <div
                  key={quiz.id}
                  onClick={() => navigate(`/quiz/${quiz.id}`)}
                  className="bg-white/80 border border-white/95 rounded-2xl p-5 cursor-pointer hover:bg-white hover:-translate-y-0.5 hover:shadow-lg transition-all"
                >
                  <div className="text-3xl mb-3">{quiz.emoji}</div>
                  <h3 className="text-sm font-bold text-gray-900 mb-1 leading-snug">
                    {quiz.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed mb-3">
                    {quiz.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-primary bg-primary-light px-2.5 py-1 rounded-full">
                      {activeCatLabel}
                    </span>
                    <span className="text-xs text-gray-400">
                      {quiz.questions.length} questions
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  )
}

export default Home