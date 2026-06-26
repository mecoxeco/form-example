"use client"

import { useEffect, useMemo, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  Mail,
  Phone,
  User,
  MessageSquare,
  CheckCircle2,
  Compass,
  ExternalLink,
} from "lucide-react"
import { questions, type Question } from "./questions"

type Answers = Record<string, string | string[] | number>

interface ContactInfo {
  name: string
  email: string
  phone: string
  preferred: string
}

// total steps = intro(0) + questions + contact + success
const TOTAL_QUESTIONS = questions.length
const STORAGE_KEY = "atrio-briefing-progress-v1"
const INITIAL_CONTACT: ContactInfo = {
  name: "",
  email: "",
  phone: "",
  preferred: "whatsapp",
}

interface SavedProgress {
  version: 1
  step: number
  answers: Answers
  contact: ContactInfo
}

export default function BriefingForm() {
  // step: -1 = intro, 0..TOTAL_QUESTIONS-1 = questions, TOTAL_QUESTIONS = contact, TOTAL_QUESTIONS+1 = success
  const [step, setStep] = useState(-1)
  const [answers, setAnswers] = useState<Answers>({})
  const [contact, setContact] = useState<ContactInfo>(INITIAL_CONTACT)
  const [progressRestored, setProgressRestored] = useState(false)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (!stored) return

      const saved = JSON.parse(stored) as Partial<SavedProgress>
      if (saved.version !== 1) return

      if (typeof saved.step === "number" && Number.isInteger(saved.step)) {
        setStep(Math.min(TOTAL_QUESTIONS + 1, Math.max(-1, saved.step)))
      }

      if (saved.answers && typeof saved.answers === "object" && !Array.isArray(saved.answers)) {
        setAnswers(saved.answers as Answers)
      }

      if (saved.contact && typeof saved.contact === "object") {
        setContact({
          name: typeof saved.contact.name === "string" ? saved.contact.name : "",
          email: typeof saved.contact.email === "string" ? saved.contact.email : "",
          phone: typeof saved.contact.phone === "string" ? saved.contact.phone : "",
          preferred: typeof saved.contact.preferred === "string" ? saved.contact.preferred : "whatsapp",
        })
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    } finally {
      setProgressRestored(true)
    }
  }, [])

  useEffect(() => {
    if (!progressRestored) return

    const progress: SavedProgress = {
      version: 1,
      step,
      answers,
      contact,
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // The form remains usable when storage is unavailable or full.
    }
  }, [answers, contact, progressRestored, step])

  const isIntro = step === -1
  const isContact = step === TOTAL_QUESTIONS
  const isSuccess = step === TOTAL_QUESTIONS + 1
  const isQuestion = step >= 0 && step < TOTAL_QUESTIONS

  const current: Question | null = isQuestion ? questions[step] : null

  const progress = useMemo(() => {
    if (isIntro) return 0
    if (isSuccess) return 100
    const completed = Math.min(step + 1, TOTAL_QUESTIONS + 1)
    return Math.round((completed / (TOTAL_QUESTIONS + 1)) * 100)
  }, [step, isIntro, isSuccess])

  const setAnswer = (id: string, value: string | string[] | number) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }

  const toggleMulti = (id: string, value: string) => {
    setAnswers((prev) => {
      const arr = Array.isArray(prev[id]) ? (prev[id] as string[]) : []
      return {
        ...prev,
        [id]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value],
      }
    })
  }

  const isCurrentAnswered = (): boolean => {
    if (!current) return true
    if (current.optional) return true
    const a = answers[current.id]
    if (current.type === "multi") return Array.isArray(a) && a.length > 0
    if (current.type === "counter") return typeof a === "number"
    return a !== undefined && a !== ""
  }

  const contactValid =
    contact.name.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(contact.email) &&
    contact.phone.trim().length >= 8

  const goNext = () => setStep((s) => s + 1)
  const goBack = () => setStep((s) => Math.max(-1, s - 1))
  const restart = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // State reset still works when storage is unavailable.
    }
    setStep(-1)
    setAnswers({})
    setContact(INITIAL_CONTACT)
  }

  const stepLabel = isContact ? "Contato" : isSuccess ? "Concluído" : `${step + 1} de ${TOTAL_QUESTIONS}`

  return (
    <main className="flex min-h-[100svh] w-full flex-col items-center overflow-x-hidden bg-[#f7f5f3] text-[#37322f]">
      <div className="relative flex min-h-[100svh] w-full max-w-[1180px] flex-col px-4 sm:px-8 lg:px-12 xl:px-16">
        {/* Vertical guide lines */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-px bg-[rgba(55,50,47,0.10)] lg:block" />
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-px bg-[rgba(55,50,47,0.10)] lg:block" />

        {/* Header with logo */}
        <header className="relative z-10 mx-auto flex w-full max-w-[960px] flex-wrap items-center justify-between gap-x-2 gap-y-1.5 py-4 sm:gap-x-4 sm:gap-y-2 sm:py-6 lg:py-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#37322f] sm:h-11 sm:w-11">
              <Compass
                className="h-[18px] w-[18px] text-[#f7f5f3] sm:h-[22px] sm:w-[22px]"
                aria-hidden="true"
              />
            </div>
            <div className="flex min-w-0 flex-col leading-none">
              <span className="font-serif text-lg tracking-wide sm:text-2xl">ÁTRIO</span>
              <span className="font-sans text-[8px] font-medium uppercase tracking-[0.22em] text-[rgba(55,50,47,0.5)] sm:text-[11px] sm:tracking-[0.26em]">
                Arquitetura
              </span>
            </div>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
            {!isIntro && !isSuccess && (
              <span className="hidden shrink-0 font-sans text-xs font-medium text-[rgba(55,50,47,0.55)] lg:inline">
                {stepLabel}
              </span>
            )}
            <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Links da Átrio">
              <button
                type="button"
                title="Link em breve"
                aria-label="Visitar site — link em breve"
                className="group flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-[rgba(55,50,47,0.14)] bg-white/55 px-2.5 font-sans text-[11px] font-medium text-[rgba(55,50,47,0.72)] transition-all hover:border-[rgba(55,50,47,0.28)] hover:bg-white hover:text-[#37322f] sm:px-3.5 sm:text-xs"
              >
                <span className="sm:hidden">Site</span>
                <span className="hidden sm:inline">Visitar site</span>
                <ExternalLink className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                title="Contato em breve"
                aria-label="Entrar em contato — link em breve"
                className="group flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-[rgba(55,50,47,0.14)] bg-white/55 px-2.5 font-sans text-[11px] font-medium text-[rgba(55,50,47,0.72)] transition-all hover:border-[rgba(55,50,47,0.28)] hover:bg-white hover:text-[#37322f] sm:px-3.5 sm:text-xs"
              >
                <span className="sm:hidden">Contato</span>
                <span className="hidden sm:inline">Entrar em contato</span>
                <MessageSquare className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
              </button>
            </nav>
          </div>
        </header>

        {/* Progress bar */}
        {!isIntro && (
          <div
            className="relative z-10 mx-auto h-1 w-full max-w-[960px] overflow-hidden rounded-full bg-[rgba(55,50,47,0.10)]"
            role="progressbar"
            aria-label="Progresso do briefing"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-[#a9532f] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Body */}
        <div
          className={`relative z-10 flex flex-1 flex-col justify-start py-8 sm:py-10 ${
            isIntro ? "lg:pb-12 lg:pt-[12vh]" : "lg:justify-center lg:py-14"
          }`}
        >
          <div className={`mx-auto w-full ${isIntro ? "max-w-[960px]" : "max-w-[640px]"}`}>
            {isIntro && <Intro onStart={goNext} />}

            {isQuestion && current && (
              <QuestionView
                key={current.id}
                question={current}
                answers={answers}
                setAnswer={setAnswer}
                toggleMulti={toggleMulti}
              />
            )}

            {isContact && <ContactView key="contact" contact={contact} setContact={setContact} />}

            {isSuccess && <Success contact={contact} answers={answers} onRestart={restart} />}
          </div>
        </div>

        {/* Footer navigation */}
        {!isIntro && !isSuccess && (
          <footer className="sticky bottom-0 z-20 -mx-4 border-t border-[rgba(55,50,47,0.10)] bg-[#f7f5f3]/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-custom sm:-mx-8 sm:px-8 sm:py-5 lg:mx-0 lg:px-0">
            <div className="mx-auto flex w-full max-w-[640px] items-center justify-between gap-2 sm:gap-4">
              <button
                onClick={goBack}
                className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 py-2.5 font-sans text-sm font-medium text-[rgba(55,50,47,0.7)] transition-colors hover:bg-[rgba(55,50,47,0.05)] sm:gap-2 sm:px-4"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </button>

              {isContact ? (
                <button
                  disabled={!contactValid}
                  onClick={goNext}
                  className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#37322f] px-5 py-2.5 font-sans text-sm font-medium text-[#f7f5f3] shadow-[0px_0px_0px_2.5px_rgba(255,255,255,0.08)_inset] transition-all hover:bg-[#2a2622] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-7"
                >
                  Enviar briefing
                  <Check className="h-4 w-4" />
                </button>
              ) : (
                <button
                  disabled={!isCurrentAnswered()}
                  onClick={goNext}
                  className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#37322f] px-5 py-2.5 font-sans text-sm font-medium text-[#f7f5f3] shadow-[0px_0px_0px_2.5px_rgba(255,255,255,0.08)_inset] transition-all hover:bg-[#2a2622] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-7"
                >
                  {current?.optional && !answers[current.id] ? "Pular" : "Continuar"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="mt-2 flex justify-center sm:mt-3">
              <Attribution />
            </div>
          </footer>
        )}

        {(isIntro || isSuccess) && (
          <footer className="relative z-10 mx-auto flex w-full max-w-[960px] justify-center py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:py-5">
            <Attribution />
          </footer>
        )}
      </div>
    </main>
  )
}

/* ----------------------------- Intro ----------------------------- */
function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="animate-briefing-fade grid w-full items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)] lg:gap-14 xl:gap-20">
      <div className="flex flex-col items-start gap-5 sm:gap-6">
        <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-[rgba(55,50,47,0.12)] bg-white px-3 py-1.5 font-sans text-[11px] font-medium text-[#37322f] shadow-[0px_1px_2px_rgba(55,50,47,0.06)] sm:px-3.5 sm:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[#a9532f]" />
          Briefing de projeto · 15 perguntas
        </span>
        <h1 className="font-serif text-[clamp(2.65rem,12vw,3.25rem)] leading-[1.02] sm:text-[64px] sm:leading-[1.02] lg:text-[72px] xl:text-[78px]">
          Vamos desenhar
          <br />o seu espaço.
        </h1>
        <p className="max-w-[500px] font-sans text-[15px] leading-relaxed text-[rgba(55,50,47,0.75)] sm:text-base">
          Responda algumas perguntas rápidas sobre o que você imagina. Leva cerca de 3 minutos e
          nos dá tudo o que precisamos para iniciar uma conversa de verdade.
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-[9px] font-semibold uppercase tracking-[0.16em] text-[rgba(55,50,47,0.42)] sm:text-[10px]">
          <span>Residencial</span>
          <span className="h-1 w-1 rounded-full bg-[#a9532f]/60" />
          <span>Comercial</span>
          <span className="h-1 w-1 rounded-full bg-[#a9532f]/60" />
          <span>Interiores</span>
        </div>
        <button
          onClick={onStart}
          className="group mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#37322f] px-7 py-3.5 font-sans text-[15px] font-medium text-[#f7f5f3] shadow-[0px_0px_0px_2.5px_rgba(255,255,255,0.08)_inset] transition-all hover:bg-[#2a2622] sm:mt-2 sm:w-auto sm:px-8"
        >
          Começar briefing
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      <MaterialComposition />
    </div>
  )
}

function MaterialComposition() {
  return (
    <div className="relative hidden aspect-[4/5] w-full max-w-[340px] justify-self-end lg:block" aria-hidden="true">
      <div className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(169,83,47,0.08),transparent_68%)] blur-2xl" />
      <div className="relative h-full overflow-hidden rounded-[32px] border border-[rgba(55,50,47,0.10)] bg-white/35 shadow-[0_24px_70px_rgba(55,50,47,0.06)] backdrop-blur-sm">
        <div className="absolute left-5 top-5 font-sans text-[9px] font-semibold uppercase tracking-[0.2em] text-[rgba(55,50,47,0.4)]">
          Paleta material
        </div>
        <div className="absolute right-5 top-5 font-serif text-2xl text-[rgba(169,83,47,0.7)]">01</div>

        <div className="absolute inset-x-5 bottom-12 top-16">
          <div className="material-travertine absolute left-0 top-1 z-10 h-[56%] w-[68%] -rotate-2 overflow-hidden rounded-[22px] border border-white/45 shadow-[0_18px_40px_rgba(55,50,47,0.10)]">
            <span className="absolute bottom-3 left-3 rounded-full bg-white/65 px-2.5 py-1 font-sans text-[8px] font-semibold uppercase tracking-[0.14em] text-[rgba(55,50,47,0.55)] backdrop-blur-sm">
              Travertino
            </span>
          </div>

          <div className="material-oak absolute right-0 top-[8%] z-20 h-[59%] w-[35%] rotate-3 overflow-hidden rounded-[20px] border border-white/30 shadow-[0_18px_40px_rgba(55,50,47,0.13)]">
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#f7f5f3]/70 px-2 py-1 font-sans text-[7px] font-semibold uppercase tracking-[0.12em] text-[rgba(55,50,47,0.62)] backdrop-blur-sm">
              Carvalho
            </span>
          </div>

          <div className="material-linen absolute bottom-[4%] left-[9%] z-30 h-[32%] w-[63%] rotate-2 overflow-hidden rounded-[20px] border border-white/55 shadow-[0_18px_40px_rgba(55,50,47,0.10)]">
            <span className="absolute bottom-3 left-3 rounded-full bg-white/60 px-2.5 py-1 font-sans text-[8px] font-semibold uppercase tracking-[0.14em] text-[rgba(55,50,47,0.5)] backdrop-blur-sm">
              Linho cru
            </span>
          </div>

          <div className="absolute bottom-[2%] right-[2%] z-40 flex h-[78px] w-[78px] items-center justify-center rounded-full border-[6px] border-[#f7f5f3]/80 bg-[#a9532f] shadow-[0_16px_34px_rgba(112,54,30,0.24)]">
            <span className="font-sans text-[7px] font-semibold uppercase tracking-[0.16em] text-white/80">Argila</span>
          </div>

          <div className="absolute left-[3%] top-[48%] z-40 h-9 w-9 rounded-full border-4 border-[#f7f5f3]/80 bg-[#37322f] shadow-[0_8px_18px_rgba(55,50,47,0.18)]" />
          <div className="absolute bottom-[28%] right-[24%] z-40 h-px w-20 rotate-[-28deg] bg-[rgba(169,83,47,0.45)]" />
        </div>

        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between border-t border-[rgba(55,50,47,0.08)] pt-3 font-sans text-[8px] font-medium uppercase tracking-[0.16em] text-[rgba(55,50,47,0.36)]">
          <span>Natural · Tátil</span>
          <span>Paleta 01</span>
        </div>
      </div>
    </div>
  )
}

function Attribution() {
  return (
    <span className="text-center font-sans text-[8px] font-medium tracking-[0.08em] text-[rgba(55,50,47,0.38)] sm:text-[9px] sm:tracking-[0.12em]">
      Formulário demonstrativo · Desenvolvido por Otávio Luque
    </span>
  )
}

/* --------------------------- Question --------------------------- */
function QuestionView({
  question,
  answers,
  setAnswer,
  toggleMulti,
}: {
  question: Question
  answers: Answers
  setAnswer: (id: string, value: string | string[] | number) => void
  toggleMulti: (id: string, value: string) => void
}) {
  const Icon = question.icon
  const value = answers[question.id]

  return (
    <div className="animate-briefing-step flex flex-col gap-5 sm:gap-7">
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(169,83,47,0.08)] sm:h-10 sm:w-10">
          <Icon className="h-[18px] w-[18px] text-[#a9532f] sm:h-5 sm:w-5" />
        </div>
        <h2 className="font-serif text-[28px] leading-[1.08] sm:text-[38px] sm:leading-[1.1]">{question.title}</h2>
        {question.subtitle && (
          <p className="font-sans text-sm leading-relaxed text-[rgba(55,50,47,0.65)]">
            {question.subtitle}
          </p>
        )}
      </div>

      {/* Cards / radio grid */}
      {(question.type === "cards" || question.type === "radio") && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {question.options?.map((opt) => {
            const OptIcon = opt.icon
            const selected = value === opt.value
            return (
              <button
                key={opt.value}
                onClick={() => setAnswer(question.id, opt.value)}
                className={`group flex min-h-[72px] items-start gap-3 rounded-2xl border bg-white p-3.5 text-left transition-all sm:p-4 ${
                  selected
                    ? "border-[#a9532f] shadow-[0px_0px_0px_3px_rgba(169,83,47,0.10)]"
                    : "border-[rgba(55,50,47,0.12)] hover:border-[rgba(55,50,47,0.3)]"
                }`}
              >
                {OptIcon && (
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      selected ? "bg-[#a9532f] text-white" : "bg-[rgba(55,50,47,0.06)] text-[#37322f]"
                    }`}
                  >
                    <OptIcon className="h-4 w-4" />
                  </span>
                )}
                <span className="flex flex-1 flex-col">
                  <span className="font-sans text-sm font-semibold text-[#37322f]">{opt.label}</span>
                  {opt.description && (
                    <span className="mt-0.5 font-sans text-xs leading-snug text-[rgba(55,50,47,0.6)]">
                      {opt.description}
                    </span>
                  )}
                </span>
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                    selected ? "border-[#a9532f] bg-[#a9532f]" : "border-[rgba(55,50,47,0.2)]"
                  }`}
                >
                  {selected && <Check className="h-3 w-3 text-white" />}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Select (list) */}
      {question.type === "select" && (
        <div className="flex flex-col gap-2.5">
          {question.options?.map((opt) => {
            const selected = value === opt.value
            return (
              <button
                key={opt.value}
                onClick={() => setAnswer(question.id, opt.value)}
                className={`flex min-h-12 items-center justify-between rounded-xl border bg-white px-4 py-3 text-left transition-all sm:py-3.5 ${
                  selected
                    ? "border-[#a9532f] shadow-[0px_0px_0px_3px_rgba(169,83,47,0.10)]"
                    : "border-[rgba(55,50,47,0.12)] hover:border-[rgba(55,50,47,0.3)]"
                }`}
              >
                <span className="font-sans text-sm font-medium text-[#37322f]">{opt.label}</span>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                    selected ? "border-[#a9532f] bg-[#a9532f]" : "border-[rgba(55,50,47,0.2)]"
                  }`}
                >
                  {selected && <Check className="h-3 w-3 text-white" />}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Multi select chips */}
      {question.type === "multi" && (
        <div className="flex flex-wrap gap-2.5">
          {question.options?.map((opt) => {
            const arr = Array.isArray(value) ? value : []
            const selected = arr.includes(opt.value)
            return (
              <button
                key={opt.value}
                onClick={() => toggleMulti(question.id, opt.value)}
                className={`flex min-h-11 items-center gap-2 rounded-full border px-4 py-2.5 font-sans text-sm font-medium transition-all ${
                  selected
                    ? "border-[#a9532f] bg-[#a9532f] text-white"
                    : "border-[rgba(55,50,47,0.14)] bg-white text-[#37322f] hover:border-[rgba(55,50,47,0.3)]"
                }`}
              >
                {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 opacity-50" />}
                {opt.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Counter */}
      {question.type === "counter" && (
        <Counter
          value={typeof value === "number" ? value : (question.min ?? 0)}
          min={question.min ?? 0}
          max={question.max ?? 20}
          onChange={(v) => setAnswer(question.id, v)}
        />
      )}

      {/* Text */}
      {question.type === "text" && (
        <input
          type="text"
          value={typeof value === "string" ? value : ""}
          onChange={(e) => setAnswer(question.id, e.target.value)}
          placeholder={question.placeholder}
          className="w-full rounded-xl border border-[rgba(55,50,47,0.14)] bg-white px-4 py-3.5 font-sans text-base text-[#37322f] outline-none transition-all placeholder:text-[rgba(55,50,47,0.4)] focus:border-[#a9532f] focus:shadow-[0px_0px_0px_3px_rgba(169,83,47,0.10)] sm:text-[15px]"
        />
      )}

      {/* Textarea */}
      {question.type === "textarea" && (
        <textarea
          rows={5}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => setAnswer(question.id, e.target.value)}
          placeholder={question.placeholder}
          className="w-full resize-none rounded-xl border border-[rgba(55,50,47,0.14)] bg-white px-4 py-3.5 font-sans text-base leading-relaxed text-[#37322f] outline-none transition-all placeholder:text-[rgba(55,50,47,0.4)] focus:border-[#a9532f] focus:shadow-[0px_0px_0px_3px_rgba(169,83,47,0.10)] sm:text-[15px]"
        />
      )}
    </div>
  )
}

/* ---------------------------- Counter ---------------------------- */
function Counter({
  value,
  min,
  max,
  onChange,
}: {
  value: number
  min: number
  max: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex items-center justify-center gap-5 rounded-2xl border border-[rgba(55,50,47,0.12)] bg-white px-4 py-6 sm:gap-8 sm:py-8">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Diminuir"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(55,50,47,0.14)] text-[#37322f] transition-all hover:border-[#a9532f] hover:text-[#a9532f] disabled:cursor-not-allowed disabled:opacity-30 sm:h-12 sm:w-12"
      >
        <Minus className="h-5 w-5" />
      </button>
      <span className="min-w-[56px] text-center font-serif text-5xl leading-none tabular-nums sm:min-w-[64px] sm:text-[56px]">
        {value}
      </span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Aumentar"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(55,50,47,0.14)] text-[#37322f] transition-all hover:border-[#a9532f] hover:text-[#a9532f] disabled:cursor-not-allowed disabled:opacity-30 sm:h-12 sm:w-12"
      >
        <Plus className="h-5 w-5" />
      </button>
    </div>
  )
}

/* ---------------------------- Contact ---------------------------- */
function ContactView({
  contact,
  setContact,
}: {
  contact: ContactInfo
  setContact: React.Dispatch<React.SetStateAction<ContactInfo>>
}) {
  const fieldClass =
    "w-full rounded-xl border border-[rgba(55,50,47,0.14)] bg-white py-3.5 pl-11 pr-4 font-sans text-base text-[#37322f] outline-none transition-all placeholder:text-[rgba(55,50,47,0.4)] focus:border-[#a9532f] focus:shadow-[0px_0px_0px_3px_rgba(169,83,47,0.10)] sm:text-[15px]"

  const channels = [
    { value: "whatsapp", label: "WhatsApp" },
    { value: "email", label: "E-mail" },
    { value: "telefone", label: "Telefone" },
  ]

  return (
    <div className="animate-briefing-step flex flex-col gap-5 sm:gap-7">
      <div className="flex flex-col gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[rgba(169,83,47,0.08)]">
          <User className="h-5 w-5 text-[#a9532f]" />
        </div>
        <h2 className="font-serif text-[28px] leading-[1.08] sm:text-[38px] sm:leading-[1.1]">
          Quase lá! Como falamos com você?
        </h2>
        <p className="font-sans text-sm leading-relaxed text-[rgba(55,50,47,0.65)]">
          Deixe seus dados para enviarmos uma proposta personalizada.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(55,50,47,0.45)]" />
          <input
            type="text"
            value={contact.name}
            onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
            placeholder="Nome completo"
            className={fieldClass}
          />
        </div>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(55,50,47,0.45)]" />
          <input
            type="email"
            value={contact.email}
            onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
            placeholder="seu@email.com"
            className={fieldClass}
          />
        </div>
        <div className="relative">
          <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(55,50,47,0.45)]" />
          <input
            type="tel"
            value={contact.phone}
            onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
            placeholder="(11) 90000-0000"
            className={fieldClass}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="font-sans text-sm font-medium text-[#37322f]">Como prefere ser contatado?</span>
        <div className="flex flex-wrap gap-2.5">
          {channels.map((ch) => {
            const selected = contact.preferred === ch.value
            return (
              <button
                key={ch.value}
                onClick={() => setContact((c) => ({ ...c, preferred: ch.value }))}
                className={`flex items-center gap-2 rounded-full border px-4 py-2.5 font-sans text-sm font-medium transition-all ${
                  selected
                    ? "border-[#a9532f] bg-[#a9532f] text-white"
                    : "border-[rgba(55,50,47,0.14)] bg-white text-[#37322f] hover:border-[rgba(55,50,47,0.3)]"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                {ch.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ---------------------------- Success ---------------------------- */
function Success({
  contact,
  answers,
  onRestart,
}: {
  contact: ContactInfo
  answers: Answers
  onRestart: () => void
}) {
  const summary = [
    { label: "Tipo de projeto", value: labelFor("projectType", answers) },
    { label: "Estilo", value: labelFor("style", answers) },
    { label: "Quartos", value: String(answers.bedrooms ?? "-") },
    { label: "Orçamento", value: labelFor("budget", answers) },
  ]

  return (
    <div className="animate-briefing-scale flex flex-col items-center gap-5 text-center sm:gap-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#a9532f] sm:h-16 sm:w-16">
        <CheckCircle2 className="h-7 w-7 text-white sm:h-8 sm:w-8" />
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="font-serif text-[34px] leading-[1.03] sm:text-[48px] sm:leading-[1.05]">
          Briefing recebido,
          <br />
          {contact.name.split(" ")[0] || "obrigado"}!
        </h2>
        <p className="mx-auto max-w-[420px] font-sans text-base leading-relaxed text-[rgba(55,50,47,0.7)]">
          Nossa equipe vai analisar suas respostas e entrar em contato em até 2 dias úteis
          {contact.preferred === "email"
            ? " por e-mail"
            : contact.preferred === "telefone"
              ? " por telefone"
              : " pelo WhatsApp"}
          .
        </p>
      </div>

      <div className="mt-1 w-full max-w-[440px] rounded-2xl border border-[rgba(55,50,47,0.12)] bg-white p-4 text-left sm:mt-2 sm:p-5">
        <span className="font-sans text-xs font-semibold uppercase tracking-wide text-[rgba(55,50,47,0.5)]">
          Resumo do seu projeto
        </span>
        <div className="mt-3 flex flex-col divide-y divide-[rgba(55,50,47,0.08)]">
          {summary.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 py-2.5">
              <span className="font-sans text-sm text-[rgba(55,50,47,0.6)]">{row.label}</span>
              <span className="text-right font-sans text-sm font-medium text-[#37322f]">{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={onRestart}
        className="mt-2 font-sans text-sm font-medium text-[#a9532f] underline-offset-4 hover:underline"
      >
        Enviar outro briefing
      </button>
    </div>
  )
}

function labelFor(id: string, answers: Answers): string {
  const q = questions.find((x) => x.id === id)
  const v = answers[id]
  if (!q || v === undefined) return "-"
  const opt = q.options?.find((o) => o.value === v)
  return opt?.label ?? String(v)
}
