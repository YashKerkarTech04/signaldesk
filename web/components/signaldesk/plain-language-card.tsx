'use client'

import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { speak, stopSpeaking } from '@/lib/signaldesk/speech'

type PlainLanguageCardProps = { english: string; hindi?: string }
type Language = 'en' | 'hi'

export function PlainLanguageCard({ english, hindi }: PlainLanguageCardProps) {
  const [language, setLanguage] = useState<Language>('en')
  const [speaking, setSpeaking] = useState(false)
  const hasHindi = Boolean(hindi)
  const activeLanguage: Language = language === 'hi' && hasHindi ? 'hi' : 'en'
  const text = activeLanguage === 'hi' && hindi ? hindi : english

  useEffect(() => stopSpeaking, [])

  function switchLanguage(next: Language) {
    stopSpeaking()
    setSpeaking(false)
    setLanguage(next)
  }

  function toggleListening() {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    setSpeaking(speak(text, activeLanguage, () => setSpeaking(false)))
  }

  return (
    <section aria-labelledby="plain-title" className="rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="plain-title" className="text-lg font-semibold">
          In plain language
        </h2>
        <div className="flex gap-2">
          {hasHindi && (
            <Button
              variant="outline"
              size="sm"
              aria-pressed={activeLanguage === 'hi'}
              onClick={() => switchLanguage(activeLanguage === 'hi' ? 'en' : 'hi')}
              className="h-9"
            >
              <span lang="hi">{activeLanguage === 'hi' ? 'English' : 'हिंदी'}</span>
            </Button>
          )}
          <Button variant="outline" size="sm" aria-pressed={speaking} onClick={toggleListening} className="h-9">
            {speaking ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
            {speaking ? 'Stop' : 'Listen'}
          </Button>
        </div>
      </div>
      <p lang={activeLanguage} className="mt-4 text-pretty text-base leading-relaxed">
        {text}
      </p>
    </section>
  )
}
