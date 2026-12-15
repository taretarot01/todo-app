import { useState } from 'react'
import { Mic, MicOff, X, Sparkles, ArrowRight } from 'lucide-react'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { parseVoiceInput } from '../utils/parseVoice'

export default function VoiceInput({ onResult }) {
  const [open, setOpen] = useState(false)
  const {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    setTranscript,
  } = useSpeechRecognition()

  if (!isSupported) return null

  const parsed = transcript ? parseVoiceInput(transcript) : null

  const close = () => {
    stopListening()
    setTranscript('')
    setOpen(false)
  }

  const handleConfirm = () => {
    if (!parsed?.name) return
    onResult(parsed)
    setTranscript('')
    setOpen(false)
  }

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`rounded-full w-14 h-14 flex items-center justify-center shadow-lg transition-all ${
          isListening
            ? 'bg-red-500 hover:bg-red-600 scale-110 animate-pulse'
            : 'bg-green-500 hover:bg-green-600'
        } text-white`}
        title="음성으로 품목 추가"
      >
        {isListening ? <MicOff size={22} /> : <Mic size={22} />}
      </button>

      {open && (
        <div className="fixed inset-x-4 bottom-28 bg-white rounded-2xl shadow-2xl border z-40 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-green-50">
            <div className="flex items-center gap-2 text-green-700 font-semibold text-sm">
              <Sparkles size={16} />
              음성으로 품목 추가
            </div>
            <button onClick={close} className="p-1 hover:bg-green-100 rounded-full text-green-600">
              <X size={16} />
            </button>
          </div>

          {/* Guide */}
          <div className="px-4 pt-3 pb-1">
            <p className="text-xs text-gray-400 leading-relaxed">
              💡 <span className="text-gray-600">물건 이름</span>을 먼저, 그 다음 <span className="text-gray-600">구매처</span>를 말해주세요
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              예: &ldquo;모니터 클리너 다이소에서&rdquo; &nbsp;/&nbsp; &ldquo;다이소에서 모니터 클리너 사야 돼&rdquo;
            </p>
          </div>

          {/* Transcript area */}
          <div className="px-4 py-3">
            <div
              className={`min-h-[56px] border-2 rounded-xl p-3 text-sm transition-colors ${
                isListening ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-gray-50'
              }`}
            >
              {transcript || interimTranscript ? (
                <span>
                  <span className="text-gray-800">{transcript}</span>
                  <span className="text-gray-400">{interimTranscript}</span>
                </span>
              ) : (
                <span className="text-gray-400">
                  {isListening ? '🎙️ 말씀하세요...' : '마이크 버튼을 눌러 시작하세요'}
                </span>
              )}
            </div>

            {/* Parsed preview */}
            {parsed && parsed.name && (
              <div className="mt-2 bg-indigo-50 rounded-xl px-3 py-2.5 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-indigo-800 font-semibold text-sm">{parsed.name}</span>
                  {parsed.category && (
                    <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">{parsed.category}</span>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-wrap text-xs text-indigo-500">
                  {parsed.store && <span>📍 {parsed.store}</span>}
                  {parsed.due_date && <span>📅 {parsed.due_date}까지</span>}
                  <span className="ml-auto text-indigo-400 flex items-center gap-0.5">
                    <ArrowRight size={11} /> 자동 정리됨
                  </span>
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs text-red-500 mt-1">
                오류: {error === 'not-allowed' ? '마이크 권한을 허용해주세요' : error}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 px-4 pb-4">
            <button
              onClick={isListening ? stopListening : startListening}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isListening ? '⏹ 중지' : '🎤 녹음 시작'}
            </button>
            {parsed?.name && (
              <button
                onClick={handleConfirm}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                ✓ 추가하기
              </button>
            )}
          </div>
        </div>
      )}
    </>
  )
}
