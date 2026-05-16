import { useState } from 'react'

const CATEGORIES = [
  { id: 'sports',        emoji: '🏀', label: 'Sports' },
  { id: 'music',         emoji: '🎵', label: 'Music' },
  { id: 'popculture',    emoji: '🎬', label: 'Pop Culture' },
  { id: 'personality',   emoji: '🧠', label: 'Personality' },
  { id: 'food',          emoji: '🍕', label: 'Food & Drink' },
  { id: 'travel',        emoji: '✈️', label: 'Travel' },
  { id: 'tech',          emoji: '💻', label: 'Tech' },
  { id: 'gaming',        emoji: '🎮', label: 'Gaming' },
  { id: 'work',          emoji: '💼', label: 'Work & Career' },
  { id: 'relationships', emoji: '❤️', label: 'Relationships' },
  { id: 'society',       emoji: '🌍', label: 'Society' },
  { id: 'lifestyle',     emoji: '🎨', label: 'Lifestyle' },
]

interface Props {
  activeCat: string | null
  onSelect: (categoryId: string, label: string) => void
}

function Categories({ activeCat, onSelect }: Props) {

  function handleClick(id: string, label: string) {
    onSelect(id, label)
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-6">
      <p className="text-sm text-gray-400 text-center mb-4 uppercase tracking-widest font-medium">
        or browse by category
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => handleClick(cat.id, cat.label)}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl border transition-all duration-150
              ${activeCat === cat.id
                ? 'bg-primary-light border-primary text-primary'
                : 'bg-white/80 border-gray-200 text-gray-700 hover:border-primary hover:bg-white'
              }`}
          >
            <span className="text-xl">{cat.emoji}</span>
            <span className="text-sm font-medium">{cat.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Categories