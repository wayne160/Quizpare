import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'

type Option = {
  text: string
  percentage: number
}

type Question = {
  text: string
  source: string
  options: Option[]
}

type Quiz = {
  id: string
  title: string
  description: string
  emoji: string
  questions: Question[]
}

type Phase = 'intro' | 'question' | 'loading' | 'result' | 'done'

function QuizPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state } = useLocation()

  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [pageLoading, setPageLoading] = useState(true)
  const [phase, setPhase] = useState<Phase>('intro')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [chosenIndex, setChosenIndex] = useState<number | null>(null)
  const [answers, setAnswers] = useState<string[]>([])
  const [summary, setSummary] = useState<string | null>(null)
  const [summaryLoading, setSummaryLoading] = useState(false)
  const API_URL = import.meta.env.VITE_API_URL

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    if (!id) {
      const topic = state?.topic
      if (!topic) { setPageLoading(false); return }
      fetch(`${API_URL}/quiz/generate?topic=${encodeURIComponent(topic)}`, { signal })
        .then(r => r.json())
        .then(data => { setQuiz(data); setPageLoading(false) })
        .catch(err => { if (err.name !== 'AbortError') { console.error(err); setPageLoading(false) } })
      return () => controller.abort()
    }
    fetch(`${API_URL}/quiz/${id}`, { signal })
      .then(r => r.json())
      .then(data => { setQuiz(data); setPageLoading(false) })
      .catch(err => { if (err.name !== 'AbortError') { console.error(err); setPageLoading(false) } })
    return () => controller.abort()
  }, [id])

  if (pageLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-app px-6">
      {!id ? (
        <div className="bg-white/88 backdrop-blur border border-white/95 rounded-2xl p-10 shadow-sm text-center max-w-sm w-full">
          <div className="text-5xl mb-5 animate-pulse">✨</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Building your quiz</h2>
          {state?.topic && (
            <p className="text-sm text-primary-600 font-medium bg-primary-50 border border-primary-100 rounded-full px-4 py-1 inline-block mb-6">
              {state.topic}
            </p>
          )}
          <p className="text-xs text-gray-400 mb-6">searching sources and generating questions...</p>
          <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-1 bg-primary-400 rounded-full"
              style={{ width: '45%', animation: 'indeterminate 1.6s ease-in-out infinite' }}
            />
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          {[0, 1, 2].map(i => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-primary-500 animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  )

  if (!quiz) return (
    <div className="min-h-screen flex items-center justify-center text-gray-400">
      quiz not found
    </div>
  )

  const total = quiz.questions.length
  const currentQuestion = quiz.questions[currentIndex]
  const isLast = currentIndex === total - 1
  const progress = ((currentIndex + (phase === 'done' ? 1 : 0)) / total) * 100

  function handleAnswer(idx: number) {
    setChosenIndex(idx)
    setAnswers(prev => [...prev, currentQuestion.options[idx].text])
    setPhase('loading')
    setTimeout(() => setPhase('result'), 1000)
  }

  function handleNext() {
    if (isLast) {
      setPhase('done')
      setSummaryLoading(true)
      fetch(`${API_URL}/quiz/summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quiz, answers })
      })
        .then(r => r.json())
        .then(data => setSummary(data.summary))
        .catch(err => console.error(err))
        .finally(() => setSummaryLoading(false))
    } else {
      setCurrentIndex(i => i + 1)
      setChosenIndex(null)
      setPhase('question')
    }
  }

  function restart() {
    setPhase('intro')
    setCurrentIndex(0)
    setAnswers([])
    setChosenIndex(null)
    setSummary(null)
  }

  return (
    <main
      className="min-h-screen bg-app"
    >
      <div className="max-w-xl mx-auto px-5 py-10">

        {/* INTRO */}
        {phase === 'intro' && (
          <div className="bg-white/88 backdrop-blur border border-white/95 rounded-2xl p-8 shadow-sm text-center">
            <div className="text-5xl mb-4">{quiz.emoji}</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2 leading-snug">{quiz.title}</h1>
            <p className="text-gray-500 text-sm mb-2 leading-relaxed">{quiz.description}</p>
            <p className="text-xs text-gray-400 mb-8">{total} questions</p>
            <button
              onClick={() => setPhase('question')}
              className="bg-primary text-white px-8 py-3 rounded-xl font-semibold text-sm hover:bg-primary-700 transition"
            >
              start quiz →
            </button>
          </div>
        )}

        {/* QUESTION / LOADING / RESULT */}
        {(phase === 'question' || phase === 'loading' || phase === 'result') && (
          <div>
            {/* Progress */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500 font-medium">
                Question {currentIndex + 1} of {total}
              </span>
              <span className="text-xs text-gray-400">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-white/60 rounded-full mb-6 overflow-hidden">
              <div
                className="h-1.5 bg-primary-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Card */}
            <div className="bg-white/88 backdrop-blur border border-white/95 rounded-2xl p-7 shadow-sm">
              <div className="text-xs font-semibold text-primary-600 uppercase tracking-widest mb-2">
                question {currentIndex + 1}
              </div>
              <h2 className="text-lg font-bold text-gray-900 mb-6 leading-snug">
                {currentQuestion.text}
              </h2>

              {/* Options */}
              {phase === 'question' && (
                <div className="flex flex-col gap-3">
                  {currentQuestion.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnswer(i)}
                      className="text-left px-4 py-3.5 rounded-xl border border-gray-200 bg-white/70 text-sm font-medium text-gray-700 hover:border-primary-400 hover:bg-primary-50 hover:text-primary-800 transition-all hover:translate-x-0.5"
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>
              )}

              {/* Loading */}
              {phase === 'loading' && (
                <div className="flex items-center gap-2 justify-center py-8 text-gray-400 text-sm">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map(i => (
                      <span
                        key={i}
                        className="w-2 h-2 rounded-full bg-primary-400 animate-pulse"
                        style={{ animationDelay: `${i * 200}ms` }}
                      />
                    ))}
                  </div>
                  <span>...</span>
                </div>
              )}

              {/* Result */}
              {phase === 'result' && (
                <div>
                  {currentQuestion.options.map((opt, i) => {
                    const isChosen = i === chosenIndex
                    return (
                      <div key={i} className="mb-4">
                        <div className="flex items-center justify-between mb-1.5 gap-2">
                          <div className="flex items-center gap-2 flex-1 flex-wrap">
                            {isChosen && (
                              <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-semibold whitespace-nowrap border border-primary-200">
                                your answer
                              </span>
                            )}
                            <span className={`text-sm ${isChosen ? 'font-bold text-gray-900' : 'text-gray-600'}`}>
                              {opt.text}
                            </span>
                          </div>
                          <span className="text-sm font-bold text-primary-600 whitespace-nowrap">
                            {opt.percentage}%
                          </span>
                        </div>
                        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-2.5 rounded-full transition-all duration-1000 ${isChosen ? 'bg-primary-500' : 'bg-primary-200'}`}
                            style={{ width: `${opt.percentage}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}

                  {/* Source */}
                  <div className="mt-4 mb-5 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3">
                    <p className="text-xs font-bold text-primary-700 uppercase tracking-widest mb-1">📊 Source</p>
                    <a
                      href={currentQuestion.source}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary-600 hover:text-primary-800 hover:underline break-all transition"
                    >
                      {currentQuestion.source} ↗
                    </a>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleNext}
                      className="bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
                    >
                      {isLast ? '🎉 see results' : 'next →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* DONE */}
        {phase === 'done' && (
          <div className="bg-white/88 backdrop-blur border border-white/95 rounded-2xl p-7 shadow-sm text-center">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">quiz complete!</h2>
            <p className="text-gray-500 text-sm mb-6">here's a recap of your answers</p>

            <div className="bg-white/80 border border-gray-100 rounded-xl overflow-hidden mb-6 text-left">
              {answers.map((a, i) => {
                const chosen = quiz.questions[i].options.find(o => o.text === a)
                return (
                  <div key={i} className="px-5 py-3.5 border-b border-gray-100 last:border-none">
                    <div className="text-xs text-primary-600 font-medium mb-1">
                      Q{i + 1}: {quiz.questions[i].text}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold text-gray-800">→ {a}</div>
                      {chosen && (
                        <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                          {chosen.percentage}% of people
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {summaryLoading && (
              <div className="flex items-center gap-2 justify-center py-4 text-gray-400 text-sm mb-4">
                <div className="flex gap-1.5">
                  {[0, 1, 2].map(i => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-full bg-primary-400 animate-pulse"
                      style={{ animationDelay: `${i * 200}ms` }}
                    />
                  ))}
                </div>
                <span>generating your summary...</span>
              </div>
            )}

            {summary && (
              <div className="bg-primary-50 border border-primary-200 rounded-xl px-5 py-4 mb-6 text-left">
                <p className="text-xs font-bold text-primary-700 uppercase tracking-widest mb-2">your summary</p>
                <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
              </div>
            )}

            <div className="flex gap-3 justify-center flex-wrap">
              <button
                onClick={() => navigate('/')}
                className="bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
              >
                Return Home
              </button>
              <button
                onClick={restart}
                className="bg-white border border-gray-200 text-gray-700 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 transition"
              >
                play again
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

export default QuizPage