import './styles/main.css'

type Reflection = {
  name: string
  role: string
  tone: string
  built: string
  learned: string
  challenge: string
  proud: string
  focus: string
}

type EventEntry = { title: string; date: string; notes: string; image: string }
type EventMode = 'slideshow' | 'graphic' | 'both'

type Review = {
  headline: string
  summary: string
  personality: string
  personalityReason: string
  achievements: string[]
  skills: string[]
  lesson: string
  focus: string
  priorities: { title: string; step: string }[]
  shareCaption: string
  source: 'ai-gateway' | 'preview'
}

type Screen = 'landing' | 'form' | 'generating' | 'result'

const steps = [
  { eyebrow: '01 / 05', title: 'Start with the headline', prompt: 'Who were you becoming this year?' },
  { eyebrow: '02 / 05', title: 'Name what you built', prompt: 'The things you shipped count.' },
  { eyebrow: '03 / 05', title: 'Capture the growth', prompt: 'What changed in the way you work?' },
  { eyebrow: '04 / 05', title: 'Keep the honest part', prompt: 'Every good year has a hard chapter.' },
  { eyebrow: '05 / 05', title: 'Point the compass forward', prompt: 'What deserves your energy next?' },
]

const defaultReflection: Reflection = {
  name: '',
  role: '',
  tone: 'Reflective',
  built: '',
  learned: '',
  challenge: '',
  proud: '',
  focus: '',
}

const state: { screen: Screen; step: number; reflection: Reflection; review?: Review; copied: boolean; events: EventEntry[]; eventMode: EventMode; eventDraftImage: string; eventDraftTitle: string; eventDraftDate: string; eventDraftNotes: string; editingEventIndex: number | null } = {
  screen: 'landing',
  step: 0,
  reflection: { ...defaultReflection },
  copied: false,
  events: [],
  eventMode: 'both',
  eventDraftImage: '',
  eventDraftTitle: '',
  eventDraftDate: '',
  eventDraftNotes: '',
  editingEventIndex: null,
}

const root = document.querySelector<HTMLDivElement>('#app')!

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]!)
}

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'BW'
}

function slugWords(value: string): string[] {
  return value
    .split(/[.!?\n,;]+/)
    .map(item => item.trim())
    .filter(item => item.length > 8)
}

function fallbackReview(input: Reflection): Review {
  const built = slugWords(input.built)
  const learned = slugWords(input.learned)
  const challenge = input.challenge.trim() || 'You kept moving through the uncertain parts.'
  const proud = input.proud.trim() || input.built.trim() || 'You made space for meaningful progress.'
  const name = input.name.trim() || 'Builder'
  const role = input.role.trim() || 'creative problem-solver'
  const tone = input.tone || 'Reflective'
  const headline = learned[0] ? `The year ${name} started shipping with intention` : `The year ${name} kept showing up`
  const personality = input.focus.toLowerCase().includes('people') || input.focus.toLowerCase().includes('team')
    ? 'The Connector'
    : input.built.toLowerCase().includes('launch') || input.built.toLowerCase().includes('ship')
      ? 'The Momentum Maker'
      : 'The Quiet Builder'

  const priorities = [
    { title: input.focus.trim() || 'Protect time for the work that compounds.', step: 'Choose one small action and put it on the calendar.' },
    { title: learned[0] || 'Keep learning by doing.', step: 'Share an early version with one real person.' },
    { title: tone === 'Bold' ? 'Make the brave ask.' : 'Make progress visible.', step: 'Write down the next proof point before the week begins.' },
  ]

  return {
    headline,
    summary: `2026 was a year of deliberate progress for ${name}, a ${role}. You turned ideas into visible work, learned in public, and kept going when the path was not obvious.`,
    personality,
    personalityReason: `You balanced ambition with reflection. The thread running through your year was choosing progress over perfect timing.`,
    achievements: [
      built[0] || `You made progress on ${proud}`,
      proud,
      learned[0] || 'You kept learning by doing',
    ],
    skills: [
      learned[0] || 'Turning ideas into action',
      learned[1] || 'Staying curious under pressure',
      'Making progress visible',
    ],
    lesson: `The hard part was ${challenge.toLowerCase().replace(/^the hard part was\s*/i, '')}. You learned that consistency can be a strategy, not just a personality trait.`,
    focus: input.focus.trim() || 'Protect time for the work that compounds.',
    priorities,
    shareCaption: `${personality}: ${input.focus.trim() || 'progress over perfect timing'}`,
    source: 'preview',
  }
}

async function requestReview(input: Reflection): Promise<Review> {
  if (import.meta.env.DEV) {
    await new Promise(resolve => window.setTimeout(resolve, 450))
    return fallbackReview(input)
  }
  try {
    const response = await fetch('/api/generate-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (!response.ok) throw new Error(`Generation failed: ${response.status}`)
    const review = await response.json() as Partial<Review>
    const base = fallbackReview(input)
    return {
      ...base,
      ...review,
      achievements: Array.isArray(review.achievements) ? review.achievements : base.achievements,
      skills: Array.isArray(review.skills) ? review.skills : base.skills,
      priorities: Array.isArray(review.priorities) ? review.priorities : base.priorities,
      shareCaption: typeof review.shareCaption === 'string' ? review.shareCaption : base.shareCaption,
      source: 'ai-gateway',
    }
  } catch (error) {
    console.info('Using preview recap while the AI Gateway endpoint is unavailable.', error)
    await new Promise(resolve => window.setTimeout(resolve, 450))
    return fallbackReview(input)
  }
}

function fieldForStep(step: number): keyof Reflection {
  return (['name', 'built', 'learned', 'challenge', 'focus'] as const)[step]
}

function render(): void {
  if (state.screen === 'landing') renderLanding()
  if (state.screen === 'form') renderForm()
  if (state.screen === 'generating') renderGenerating()
  if (state.screen === 'result') renderResult()
  bindEvents()
}

function renderLanding(): void {
  root.innerHTML = `
    <div class="site-shell landing-screen">
      <header class="topbar">
        <button class="wordmark" data-action="home" aria-label="BuildWrapped home"><span class="wordmark-dot"></span>buildwrapped</button>
        <span class="edition">2026 / EDITION 01</span>
      </header>
      <main class="landing-grid">
        <section class="hero-copy">
          <p class="kicker"><span class="pulse"></span> A year-end reflection for people who make things</p>
          <h1>Your year was<br /><em>more</em> than a list<br />of tasks.</h1>
          <p class="hero-lede">Turn the work, lessons, and tiny wins of 2026 into a story worth carrying into 2027.</p>
          <div class="hero-actions">
            <button class="primary-button" data-action="start">Build my year <span>↗</span></button>
            <button class="text-button" data-action="demo">See a sample recap <span>→</span></button>
          </div>
          <p class="microcopy"><span class="lock">✦</span> Takes about 2 minutes · No account needed</p>
        </section>
        <section class="landing-art" aria-label="A preview of a BuildWrapped recap">
          <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
          <div class="recap-card tilt-left">
            <div class="card-top"><span>BUILDWRAPPED</span><span>26</span></div>
            <div class="card-avatar">AO</div>
            <p class="card-small">YOUR YEAR IN BUILDING</p>
            <h2>The year of<br /><span>brave first drafts.</span></h2>
            <div class="card-stat-row"><span><b>07</b><small>things shipped</small></span><span><b>14</b><small>new lessons</small></span></div>
            <div class="card-footer"><span>2026 / 2027</span><span class="spark">✳</span></div>
          </div>
          <div class="sticker sticker-one">KEEP<br />GOING</div>
          <div class="sticker sticker-two">+<br /><small>momentum</small></div>
          <div class="art-caption"><span class="caption-line"></span> A recap that sounds like you</div>
        </section>
      </main>
      <footer class="landing-footer"><span>Made for the builders, learners &amp; brave beginners.</span><span class="footer-mark">● 2026</span></footer>
    </div>
  `
}

function renderForm(): void {
  const step = steps[state.step]
  const key = fieldForStep(state.step)
  const value = state.reflection[key]
  const isFirst = state.step === 0
  const isLast = state.step === steps.length - 1
  const labels: Record<keyof Reflection, string> = {
    name: 'Your name', role: 'What you do', tone: 'Your tone', built: 'What did you build, ship, start, or make?', learned: 'What did you learn about your craft or yourself?', challenge: 'What was the hard part, and how did you move through it?', proud: 'What are you quietly proud of?', focus: 'What deserves your energy in 2027?',
  }
  const placeholders: Record<keyof Reflection, string> = {
    name: 'e.g. Opadipe', role: 'e.g. developer, designer, founder, learner', tone: 'Reflective', built: 'A product, a side project, a new habit, a brave first attempt…', learned: 'A tool, a truth, a better way of working…', challenge: 'The launch that took longer. The doubt. The pivot…', proud: 'The thing you almost did not give yourself credit for…', focus: 'A direction, a promise, or simply what you want more of…',
  }

  root.innerHTML = `
    <div class="site-shell form-screen">
      <header class="topbar"><button class="wordmark" data-action="home"><span class="wordmark-dot"></span>buildwrapped</button><span class="edition">2026 / REFLECTION</span></header>
      <main class="form-wrap">
        <div class="form-meta"><button class="back-link" data-action="back">← Back</button><span>${step.eyebrow}</span></div>
        <div class="progress-track" aria-label="Step ${state.step + 1} of ${steps.length}"><span style="width:${((state.step + 1) / steps.length) * 100}%"></span></div>
        <section class="form-panel">
          <div class="form-heading"><p class="kicker">${step.prompt}</p><h1>${step.title}</h1><p class="form-subtitle">A few honest words are enough. We’ll shape the story after.</p></div>
          ${isFirst ? `<div class="identity-row"><div class="avatar-preview">${initials(value)}</div><span>Your recap will feel personal, not performative.</span></div><div class="tone-section"><span class="field-label tone-label">Choose your tone</span><div class="tone-options">${['Reflective', 'Bold', 'Playful', 'Professional'].map(tone => `<button type="button" class="tone-option ${state.reflection.tone === tone ? 'is-selected' : ''}" data-tone="${tone}">${tone}</button>`).join('')}</div></div>` : ''}
          <label class="field-label" for="reflection-field">${labels[key]}</label>
          ${key === 'name' || key === 'role' ? `<input id="reflection-field" class="text-input" autocomplete="off" value="${escapeHtml(value)}" placeholder="${placeholders[key]}" />` : `<textarea id="reflection-field" class="text-input textarea" rows="5" placeholder="${placeholders[key]}">${escapeHtml(value)}</textarea>`}
          ${isLast ? `<section class="events-section"><div class="events-heading"><div><span class="field-label">Optional / moments you attended</span><h2>${state.editingEventIndex === null ? 'Add your events' : 'Edit this event'}</h2><p>Upload a photo from a meetup, conference, workshop, or any room that shaped your year.</p></div><span class="event-count">${state.events.length} added</span></div><div class="event-mode-options"><span class="tone-label">Show them as</span>${(['slideshow', 'graphic', 'both'] as EventMode[]).map(mode => `<button type="button" class="event-mode ${state.eventMode === mode ? 'is-selected' : ''}" data-event-mode="${mode}">${mode === 'slideshow' ? 'Slideshow' : mode === 'graphic' ? 'Graphic cards' : 'Both'}</button>`).join('')}</div><div class="event-adder"><input class="event-input" data-event-field="title" value="${escapeHtml(state.eventDraftTitle)}" placeholder="Event name" /><input class="event-input" data-event-field="date" value="${escapeHtml(state.eventDraftDate)}" placeholder="Month or date" /><input class="event-input event-notes" data-event-field="notes" value="${escapeHtml(state.eventDraftNotes)}" placeholder="What stayed with you?" /><label class="upload-button">${state.eventDraftImage ? 'Photo ready ✓' : 'Upload photo'}<input type="file" id="event-image" accept="image/*" /></label><button type="button" class="outline-button event-add" data-action="event-add">${state.editingEventIndex === null ? 'Add event' : 'Save changes'} <span>＋</span></button></div>${state.events.length ? `<div class="event-mini-list">${state.events.map((event, index) => `<div class="event-mini"><img src="${escapeHtml(event.image)}" alt="" /><span>${escapeHtml(event.title)}</span><button type="button" data-event-move="up" data-event-index="${index}" ${index === 0 ? 'disabled' : ''} aria-label="Move ${escapeHtml(event.title)} up">↑</button><button type="button" data-event-move="down" data-event-index="${index}" ${index === state.events.length - 1 ? 'disabled' : ''} aria-label="Move ${escapeHtml(event.title)} down">↓</button><button type="button" data-event-edit="${index}">Edit</button><button type="button" data-event-delete="${index}">Delete</button></div>`).join('')}</div>` : ''}<small class="event-note">Pictures stay in this recap session and are not uploaded anywhere.</small></section>` : ''}
          <div class="form-bottom"><span class="privacy-note">✦ Your words stay yours. No account needed.</span><button class="primary-button" data-action="next">${isLast ? 'Create my recap' : 'Continue'} <span>↗</span></button></div>
        </section>
        <div class="form-footnote"><span>BUILDWRAPPED / 2026</span><span>${isLast ? 'Ready to reveal' : `${steps.length - state.step - 1} quick steps left`}</span></div>
      </main>
    </div>
  `
  window.setTimeout(() => document.querySelector<HTMLInputElement | HTMLTextAreaElement>('#reflection-field')?.focus(), 0)
}

function renderGenerating(): void {
  root.innerHTML = `
    <div class="site-shell generating-screen"><header class="topbar"><span class="wordmark"><span class="wordmark-dot"></span>buildwrapped</span><span class="edition">2026 / REVEALING</span></header>
      <main class="generating-wrap"><div class="loader-mark"><span></span><span></span><span></span></div><p class="kicker">BUILDWRAPPED / AI GATEWAY</p><h1>Finding the<br /><em>through-line.</em></h1><p id="generation-message">Gathering your highlights…</p><div class="generation-bar"><span></span></div><small>Turning your year into something you can feel.</small></main>
    </div>
  `
  const messages = ['Gathering your highlights…', 'Finding the patterns…', 'Giving your progress a name…', 'Preparing your 2027 outlook…']
  messages.forEach((message, index) => window.setTimeout(() => { const el = document.querySelector('#generation-message'); if (el) el.textContent = message }, index * 550))
}

function renderEvents(): string {
  if (!state.events.length) return ''
  const slideshow = `<div class="event-slideshow"><div class="event-slide-image"><img src="${escapeHtml(state.events[0].image)}" alt="${escapeHtml(state.events[0].title)}" /></div><div class="event-slide-copy"><span class="card-index">01 / EVENT MEMORY</span><h2>${escapeHtml(state.events[0].title)}</h2><p>${escapeHtml(state.events[0].notes || 'A room, a conversation, a moment worth keeping.')}</p><small>${escapeHtml(state.events[0].date)}</small></div></div>`
  const graphic = `<div class="event-graphic-grid">${state.events.map((event, index) => `<article class="event-graphic-card"><img src="${escapeHtml(event.image)}" alt="${escapeHtml(event.title)}" /><div><span>0${index + 1} / ${escapeHtml(event.date || '2026')}</span><h3>${escapeHtml(event.title)}</h3><p>${escapeHtml(event.notes || 'A moment that moved the year forward.')}</p></div></article>`).join('')}</div>`
  return `<section class="events-result"><div class="events-result-heading"><div><span class="card-index">07 / OTHER ROOMS YOU ENTERED</span><h2>Events that made the year feel real.</h2></div><span class="event-mode-badge">${state.eventMode === 'both' ? 'SLIDESHOW + GRAPHIC' : state.eventMode.toUpperCase()}</span></div>${state.eventMode === 'slideshow' ? slideshow : state.eventMode === 'graphic' ? graphic : `${slideshow}${graphic}`}</section>`
}

function renderResult(): void {
  const review = state.review!
  const name = state.reflection.name.trim() || 'Builder'
  const builtCount = Math.max(3, slugWords(state.reflection.built).length + 2)
  const learnCount = Math.max(4, slugWords(state.reflection.learned).length + 3)
  root.innerHTML = `
    <div class="site-shell result-screen"><header class="topbar"><button class="wordmark" data-action="home"><span class="wordmark-dot"></span>buildwrapped</button><div class="result-top-actions"><span class="source-pill">${review.source === 'ai-gateway' ? '● AI GATEWAY LIVE' : '◌ PREVIEW RECAP'}</span><span class="edition">2026 / YOUR STORY</span></div></header>
      <main class="result-wrap">
        <div class="result-intro"><div><p class="kicker">${escapeHtml(name)} / YOUR 2026 IN BUILDING</p><h1>${escapeHtml(review.headline)}</h1></div><button class="outline-button" data-action="copy">${state.copied ? 'Copied ✓' : 'Copy story'} <span>↗</span></button></div>
        <div class="result-layout">
          <section class="story-column">
            <div class="feature-card orange-card"><span class="card-index">01 / THE HEADLINE</span><p>${escapeHtml(review.summary)}</p><div class="card-signature">${initials(name)} <span>BUILDWRAPPED / 2026</span></div></div>
            <div class="split-cards"><div class="feature-card lime-card archetype-card"><span class="card-index">02 / YOUR ARCHETYPE</span><div class="archetype-mark">✳</div><h2>${escapeHtml(review.personality)}</h2><p>${escapeHtml(review.personalityReason)}</p></div><div class="feature-card dark-card"><span class="card-index">03 / THE LESSON</span><p class="quote">“${escapeHtml(review.lesson)}”</p></div></div>
            <div class="feature-card light-card"><span class="card-index">04 / WHAT YOU MADE REAL</span><div class="achievement-list">${review.achievements.slice(0, 3).map((item, index) => `<div class="achievement"><span>0${index + 1}</span><p>${escapeHtml(item)}</p></div>`).join('')}</div></div><div class="feature-card plan-card"><span class="card-index">06 / YOUR 2027 ACTION PLAN</span><div class="plan-list">${review.priorities.slice(0, 3).map((item, index) => `<div class="plan-item"><span>0${index + 1}</span><div><h3>${escapeHtml(item.title)}</h3><p>FIRST STEP / ${escapeHtml(item.step)}</p></div></div>`).join('')}</div></div>
          </section>
          <aside class="stats-column"><div class="stats-card"><span class="card-index">A FEW NUMBERS</span><div class="big-stat"><b>${String(builtCount).padStart(2, '0')}</b><span>things moved<br />from idea to real</span></div><div class="big-stat"><b>${String(learnCount).padStart(2, '0')}</b><span>new threads<br />you picked up</span></div><div class="stat-rule"></div><p class="stat-note">Numbers are a nudge, not a verdict.</p></div><div class="focus-card"><span class="card-index">05 / YOUR 2027 NORTH STAR</span><h2>${escapeHtml(review.focus)}</h2><span class="arrow-mark">↗</span></div><div class="skills-card"><span class="card-index">SKILLS IN MOTION</span><div class="skill-tags">${review.skills.slice(0, 4).map(skill => `<span>${escapeHtml(skill)}</span>`).join('')}</div></div></aside>
        </div>
        ${renderEvents()}<div class="share-caption-card"><span class="card-index">SHARE THIS CHAPTER</span><p>${escapeHtml(review.shareCaption)}</p></div><div class="result-footer"><span>Keep this close. You’re allowed to be proud.</span><div class="result-actions"><button class="text-button" data-action="copy">Copy story <span>↗</span></button><button class="text-button" data-action="download-card">Download card <span>↓</span></button><button class="text-button" data-action="print">Save as PDF <span>↗</span></button><button class="primary-button small-button" data-action="restart">Reflect again <span>↗</span></button></div></div>
      </main>
    </div>
  `
}

function downloadShareCard(): void {
  if (!state.review) return
  const review = state.review
  const name = state.reflection.name.trim() || 'Builder'
  const safe = (value: string) => escapeHtml(value).replace(/&amp;/g, '&amp;')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500"><rect width="1200" height="1500" fill="#ff6a3d"/><rect x="48" y="48" width="1104" height="1404" fill="none" stroke="#111525" stroke-width="3"/><text x="90" y="120" font-family="monospace" font-size="24" letter-spacing="5" fill="#111525">BUILDWRAPPED / 2026</text><text x="90" y="260" font-family="Arial,sans-serif" font-size="34" font-weight="700" fill="#111525">${safe(name)}</text><text x="90" y="385" font-family="Arial,sans-serif" font-size="76" font-weight="700" fill="#111525">${safe(review.personality)}</text><line x1="90" y1="450" x2="1110" y2="450" stroke="#111525" stroke-width="2"/><text x="90" y="560" font-family="Arial,sans-serif" font-size="40" font-weight="600" fill="#111525">${safe(review.headline)}</text><text x="90" y="700" font-family="Arial,sans-serif" font-size="28" fill="#111525">2027 NORTH STAR</text><text x="90" y="765" font-family="Arial,sans-serif" font-size="42" font-weight="700" fill="#111525">${safe(review.focus)}</text><text x="90" y="1260" font-family="Arial,sans-serif" font-size="30" fill="#111525">${safe(review.shareCaption)}</text><text x="90" y="1380" font-family="monospace" font-size="22" letter-spacing="3" fill="#111525">MAKE THE INVISIBLE WORK COUNT.</text></svg>`
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `buildwrapped-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'builder'}.svg`
  link.click()
  URL.revokeObjectURL(url)
}

function bindEvents(): void {
  root.querySelectorAll<HTMLElement>('[data-action]').forEach(element => {
    element.addEventListener('click', () => handleAction(element.dataset.action))
  })
  const field = document.querySelector<HTMLInputElement | HTMLTextAreaElement>('#reflection-field')
  field?.addEventListener('input', () => { state.reflection[fieldForStep(state.step)] = field.value })
  field?.addEventListener('keydown', event => {
    const keyboardEvent = event as KeyboardEvent
    if (keyboardEvent.key === 'Enter' && (field instanceof HTMLInputElement)) { keyboardEvent.preventDefault(); handleAction('next') }
  })
  root.querySelectorAll<HTMLButtonElement>('[data-tone]').forEach(button => {
    button.addEventListener('click', () => { state.reflection.tone = button.dataset.tone || 'Reflective'; render() })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-event-mode]').forEach(button => {
    button.addEventListener('click', () => { state.eventMode = (button.dataset.eventMode || 'both') as EventMode; render() })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-event-edit]').forEach(button => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.eventEdit)
      const event = state.events[index]
      if (!event) return
      state.editingEventIndex = index
      state.eventDraftTitle = event.title
      state.eventDraftDate = event.date
      state.eventDraftNotes = event.notes
      state.eventDraftImage = event.image
      render()
    })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-event-delete]').forEach(button => {
    button.addEventListener('click', () => { state.events.splice(Number(button.dataset.eventDelete), 1); state.editingEventIndex = null; state.eventDraftTitle = ''; state.eventDraftDate = ''; state.eventDraftNotes = ''; state.eventDraftImage = ''; render() })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-event-move]').forEach(button => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.eventIndex)
      const offset = button.dataset.eventMove === 'up' ? -1 : 1
      const target = index + offset
      if (target < 0 || target >= state.events.length) return
      const [event] = state.events.splice(index, 1)
      state.events.splice(target, 0, event)
      if (state.editingEventIndex === index) state.editingEventIndex = target
      render()
    })
  })
  document.querySelector<HTMLInputElement>('#event-image')?.addEventListener('change', event => {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.addEventListener('load', () => { state.eventDraftImage = String(reader.result || ''); const label = document.querySelector<HTMLElement>('.upload-button'); if (label) label.childNodes[0].textContent = 'Photo ready ✓' })
    reader.readAsDataURL(file)
  })
}

async function handleAction(action?: string): Promise<void> {
  if (action === 'home') { state.screen = 'landing'; state.copied = false; render(); return }
  if (action === 'start') { state.screen = 'form'; state.step = 0; render(); return }
  if (action === 'demo') {
    state.reflection = { name: 'Ada', role: 'product builder', tone: 'Bold', built: 'I launched a small community tool and rebuilt my portfolio from scratch.', learned: 'I learned that shipping a useful v1 teaches more than polishing an invisible v10.', challenge: 'I had to work around limited time and the fear that the idea was not ready.', proud: 'I kept showing up for a project that mattered to me.', focus: 'Build with more people and make room for brave experiments.' }
    state.events = []
    state.eventMode = 'both'
    state.eventDraftImage = ''
    state.eventDraftTitle = ''
    state.eventDraftDate = ''
    state.eventDraftNotes = ''
    state.editingEventIndex = null
    state.screen = 'generating'; render(); state.review = await requestReview(state.reflection); state.screen = 'result'; render(); return
  }
  if (action === 'back') { if (state.step === 0) state.screen = 'landing'; else state.step -= 1; render(); return }
  if (action === 'next') {
    const field = document.querySelector<HTMLInputElement | HTMLTextAreaElement>('#reflection-field')
    if (field) state.reflection[fieldForStep(state.step)] = field.value.trim()
    if (state.step < steps.length - 1) { state.step += 1; render(); return }
    state.screen = 'generating'; render(); state.review = await requestReview(state.reflection); state.screen = 'result'; render(); return
  }
  if (action === 'event-add') {
    const get = (field: string) => document.querySelector<HTMLInputElement>(`[data-event-field="${field}"]`)?.value.trim() || ''
    const title = get('title')
    if (title && state.eventDraftImage) {
      const entry = { title, date: get('date'), notes: get('notes'), image: state.eventDraftImage }
      if (state.editingEventIndex === null) state.events.push(entry)
      else state.events[state.editingEventIndex] = entry
    }
    state.eventDraftImage = ''
    state.eventDraftTitle = ''
    state.eventDraftDate = ''
    state.eventDraftNotes = ''
    state.editingEventIndex = null
    render()
    return
  }
  if (action === 'restart') { state.reflection = { ...defaultReflection }; state.events = []; state.eventMode = 'both'; state.eventDraftImage = ''; state.eventDraftTitle = ''; state.eventDraftDate = ''; state.eventDraftNotes = ''; state.editingEventIndex = null; state.step = 0; state.screen = 'form'; render(); return }
  if (action === 'print') { window.print(); return }
  if (action === 'download-card') { downloadShareCard(); return }
  if (action === 'copy' && state.review) {
    const review = state.review
    const text = `${review.headline}\n\n${review.summary}\n\nMy year: ${review.personality}\nLesson: ${review.lesson}\n2027 focus: ${review.focus}\n\n2027 plan:\n${review.priorities.map(item => `• ${item.title} — ${item.step}`).join('\n')}\n\n${review.shareCaption}\n\n#BuildWrapped`
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
      else {
        const helper = document.createElement('textarea')
        helper.value = text
        helper.style.position = 'fixed'
        helper.style.opacity = '0'
        document.body.appendChild(helper)
        helper.select()
        if (!document.execCommand('copy')) throw new Error('Copy command failed')
        helper.remove()
      }
      state.copied = true
      render()
      window.setTimeout(() => { state.copied = false; render() }, 2200)
    } catch { state.copied = false }
  }
}

render()
