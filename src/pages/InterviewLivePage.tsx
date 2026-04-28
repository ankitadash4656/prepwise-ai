import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import AvatarCard from '../components/AvatarCard'
import GlassCard from '../components/GlassCard'
import PrimaryButton from '../components/PrimaryButton'
import TranscriptBar from '../components/TranscriptBar'
import { interviewMeta, interviewQuestions } from '../data/mockInterview'
import { completeInterviewApi } from '../lib/api'
import PageWrapper from '../layout/PageWrapper'

function InterviewLivePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { hasResume, resumeName, role, type, difficulty } = (location.state as any) || {}
  
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [mediaError, setMediaError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Adjust questions based on resume
  const questions = useMemo(() => {
    if (hasResume) {
      return [
        `Based on your resume as a ${role}, tell me about your most challenging project.`,
        `I see you've mentioned skills relevant to ${role}. How do you stay updated?`,
        ...interviewQuestions.slice(2)
      ]
    }
    return interviewQuestions
  }, [hasResume, role])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const questionTimer = window.setInterval(() => {
      setQuestionIndex((prev) => (prev + 1) % questions.length)
    }, 8000)
    return () => window.clearInterval(questionTimer)
  }, [questions.length])

  useEffect(() => {
    const setupMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        })
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setMediaError('')
      } catch {
        setMediaError('Camera/microphone permission denied. Allow access to use live media.')
      }
    }

    void setupMedia()

    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  useEffect(() => {
    streamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = micOn
    })
  }, [micOn])

  useEffect(() => {
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = cameraOn
    })
  }, [cameraOn])

  const formattedTime = useMemo(() => {
    const min = String(Math.floor(seconds / 60)).padStart(2, '0')
    const sec = String(seconds % 60).padStart(2, '0')
    return `${min}:${sec}`
  }, [seconds])

  const nextQuestion = () => {
    setQuestionIndex((prev) => (prev + 1) % questions.length)
  }

  const onEndInterview = async () => {
    if (submitting) return
    setSubmitting(true)
    try {
      const report = await completeInterviewApi({ 
        role: role || 'Frontend Developer', 
        type: type || 'Technical' 
      })
      // Simulate accuracy and resume context for the demo
      const enhancedReport = {
        ...report,
        accuracy: Math.floor(Math.random() * (95 - 75 + 1) + 75) // 75-95%
      }
      navigate(`/interview/report?id=${report.id}`, { state: { report: enhancedReport } })
    } catch {
      navigate('/interview/report')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageWrapper className="items-start" innerClassName="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-2xl font-semibold tracking-wide text-[#C7B8FF]">PrepWise</p>
          <div className="flex items-center gap-3">
            {hasResume && (
              <span className="hidden md:block text-xs text-[#C7B8FF] bg-[#C7B8FF]/10 px-3 py-1 rounded-full border border-[#C7B8FF]/20">
                AI analyzing: {resumeName}
              </span>
            )}
            <img src={interviewMeta.userAvatar} alt="User avatar" className="h-10 w-10 rounded-full border border-white/20 object-cover" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold md:text-3xl">
            {hasResume ? `Resume Interview: ${role}` : interviewMeta.title}
          </h1>
          <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-gray-100">{type || interviewMeta.type}</span>
        </div>

        <GlassCard className="space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <AvatarCard name="AI Interviewer" pulse />
            <div className="flex flex-col items-center justify-center rounded-[20px] border border-white/10 bg-white/5 p-6 text-center">
              <div className="mb-4 h-44 w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                {mediaError || !cameraOn ? (
                  <div className="flex h-full items-center justify-center text-sm text-gray-300">
                    {mediaError || 'Camera is off'}
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <p className="text-lg font-semibold">{interviewMeta.userName} (You)</p>
            </div>
          </div>

          <TranscriptBar question={questions[questionIndex]} />

          <div className="flex flex-wrap gap-3">
            <PrimaryButton variant="secondary" className="w-auto" type="button" onClick={nextQuestion}>
              Repeat
            </PrimaryButton>
            <PrimaryButton variant="danger" className="w-auto" type="button" onClick={onEndInterview}>
              Leave Interview
            </PrimaryButton>
          </div>
        </GlassCard>

        <GlassCard className="mx-auto flex w-full max-w-xl items-center justify-between rounded-full px-5 py-3">
          <button
            type="button"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${micOn ? 'bg-[#C7B8FF] text-[#0B1020]' : 'bg-white/10 text-white'}`}
            onClick={() => setMicOn((prev) => !prev)}
          >
            {micOn ? 'Mic On' : 'Mic Off'}
          </button>
          <button
            type="button"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${cameraOn ? 'bg-[#C7B8FF] text-[#0B1020]' : 'bg-white/10 text-white'}`}
            onClick={() => setCameraOn((prev) => !prev)}
          >
            {cameraOn ? 'Camera On' : 'Camera Off'}
          </button>
          <span className="text-sm text-gray-300">{formattedTime}</span>
          <PrimaryButton type="button" variant="danger" className="w-auto px-5 py-2" onClick={onEndInterview}>
            {submitting ? 'Ending...' : 'End Interview'}
          </PrimaryButton>
        </GlassCard>
      </div>
    </PageWrapper>
  )
}

export default InterviewLivePage
