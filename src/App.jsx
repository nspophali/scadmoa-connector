import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { generateModule, hasDemoForDiscipline } from './api'

const WORKS = [
  {
    id: 'roffiel',
    artist: 'Othiana Roffiel',
    title: 'The Sky I Keep',
    image:
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=80',
    dates: 'On view through Oct 4',
    description:
      "Mexico City–based SCAD alumna Othiana Roffiel presents luminous paintings exploring the interconnectedness of the human body and the cosmos. Forms emerge from subconscious memory — brushstrokes as choppy as sea currents, marks like sand, raindrops, or stars.",
    text:
      '"The Sky I Keep" by Othiana Roffiel, a Mexico City-based SCAD alumna. A series of luminous oil paintings depicting the human body dissolving into and emerging from cosmic, horizonless space — fields of stars, sand, and skin rendered in glowing indigo, violet, and ember tones.',
  },
  {
    id: 'permanent',
    artist: 'SCAD MOA',
    title: 'Permanent Collection',
    image:
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80',
    dates: 'On view through Aug 30',
    description:
      "A sampling of the museum's vast holdings of more than 4,500 objects spanning centuries, cultures, and mediums. Works trace SCAD MOA's exhibition history and the breadth of SCAD's academic programs since the museum's founding in 2011.",
    text:
      "Permanent Collection Highlights, a group exhibition drawing on the SCAD Museum of Art's holdings across painting, photography, sculpture, and design, surveying a range of media, eras, and cultural perspectives.",
  },
]

const DISCIPLINES = [
  'Painting',
  'Sequential Art',
  'Illustration',
  'Fibers',
  'Industrial Design',
  'Fashion',
  'Graphic Design',
  'UX Design',
  'Photography',
  'Architecture',
  'Film & Television',
  'Animation',
  'Writing',
  'Art History',
]

const LEVELS = ['Foundation', 'Undergraduate', 'Graduate']

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
}

const roomVariants = {
  initial: { opacity: 0, x: 60, y: 8 },
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    x: -60,
    y: -8,
    transition: { duration: 0.55, ease: [0.4, 0, 1, 1] },
  },
}

function SiteHeader() {
  return (
    <header className="site-header" aria-label="Site header">
      <span className="site-header__mark">SCAD MOA</span>
      <span className="site-header__product">Teaching Museum Connector</span>
    </header>
  )
}

function RoomLanding({ onBegin }) {
  return (
    <motion.div
      className="room room--landing"
      variants={roomVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="landing">
        <motion.span
          className="landing__brand"
          initial="hidden"
          animate="visible"
          custom={0}
          variants={fadeUp}
        >
          SCAD Museum of Art
        </motion.span>

        <motion.h1
          className="landing__headline"
          initial="hidden"
          animate="visible"
          custom={1}
          variants={fadeUp}
        >
          Teaching Museum Connector
        </motion.h1>

        <motion.p
          className="landing__body"
          initial="hidden"
          animate="visible"
          custom={2}
          variants={fadeUp}
        >
          SCAD MOA is a teaching museum. Every exhibition on view is a resource for every major
          at SCAD. This tool turns a work in the galleries into a ready-to-use class module —
          a pre-visit framing, in-gallery prompts written in your discipline's language, a
          studio assignment, and discussion questions. Pick a work on view. Pick your class.
          Get your module.
        </motion.p>

        <motion.button
          type="button"
          className="landing__cta"
          onClick={onBegin}
          initial="hidden"
          animate="visible"
          custom={3}
          variants={fadeUp}
          whileHover={{ y: -2 }}
          whileTap={{ y: 0 }}
        >
          Begin in the galleries →
        </motion.button>
      </div>

      <motion.div
        className="landing__footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.6, duration: 0.8 } }}
      >
        601 Turner Blvd, Savannah · Open Wed–Sat 10am–5pm, Sun 12–5pm
      </motion.div>
    </motion.div>
  )
}

function RoomOne({ onSelect, onBack }) {
  return (
    <motion.div
      className="room"
      variants={roomVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="room__head">
        <span className="eyebrow">Step 1 · On View</span>
        <h1 className="room__title">Choose a work</h1>
        <p className="room__subtitle">
          Begin with what is currently hanging in the galleries at SCAD MOA.
        </p>
      </div>

      <div className="work-grid">
        {WORKS.map((work, i) => (
          <motion.button
            key={work.id}
            type="button"
            className="work-card"
            onClick={() => onSelect(work)}
            initial="hidden"
            animate="visible"
            custom={i}
            variants={fadeUp}
            whileHover={{ y: -8 }}
            whileTap={{ y: -3 }}
          >
            <div
              className="work-card__image"
              style={{ backgroundImage: `url(${work.image})` }}
              role="img"
              aria-label={`${work.title} by ${work.artist}`}
            >
              <div className="work-card__image-overlay" />
              <span className="work-card__tag">{work.dates}</span>
            </div>

            <div className="work-card__body">
              <span className="work-card__artist">{work.artist}</span>
              <span className="work-card__title">{work.title}</span>
              <span className="work-card__description">{work.description}</span>
            </div>
          </motion.button>
        ))}
      </div>

      <button type="button" className="back-btn" onClick={onBack}>
        ← Back to entry
      </button>
    </motion.div>
  )
}

function RoomTwo({ work, onBack, onGenerate, loading, error }) {
  const [discipline, setDiscipline] = useState(null)
  const [level, setLevel] = useState(null)

  return (
    <motion.div
      className="room"
      variants={roomVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="room__head">
        <span className="eyebrow">Step 2 · {work.title}</span>
        <h1 className="room__title">Choose a class</h1>
        <p className="room__subtitle">
          The same work speaks differently to every discipline. Choose yours.
        </p>
      </div>

      <div className="pill-grid" role="group" aria-label="Discipline">
        {DISCIPLINES.map((d, i) => {
          const isDemo = hasDemoForDiscipline(work.id, d)
          return (
            <motion.button
              key={d}
              type="button"
              className={`pill${isDemo ? ' pill--demo' : ''}`}
              aria-pressed={discipline === d}
              onClick={() => setDiscipline(d)}
              initial="hidden"
              animate="visible"
              custom={i}
              variants={fadeUp}
            >
              {d}
              {isDemo && <span className="pill__badge" aria-label="Demo module available">Demo</span>}
            </motion.button>
          )
        })}
      </div>
      <p className="pill-note">
        Highlighted disciplines have full pre-generated demo modules. Other selections fall back to the closest available module for this work.
      </p>

      <div className="level-row" role="group" aria-label="Level">
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            className="level-btn"
            aria-pressed={level === l}
            onClick={() => setLevel(l)}
          >
            {l}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="generate-btn"
        disabled={!discipline || !level || loading}
        onClick={() => onGenerate(discipline, level)}
      >
        {loading ? 'Generating…' : 'Generate module'}
      </button>

      {error && <p className="error-note">{error}</p>}

      <button type="button" className="back-btn" onClick={onBack}>
        ← Choose a different work
      </button>
    </motion.div>
  )
}

function RoomThree({ module, work, discipline, level, onRestart, onNewMajor }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const plain = [
      module.title,
      `${work.title} · ${work.artist}`,
      '',
      'BEFORE YOU ARRIVE',
      module.preVisit,
      '',
      'IN THE GALLERIES',
      ...module.lookingPrompts.map((p, i) => `${i + 1}. ${p}`),
      '',
      'STUDIO ASSIGNMENT',
      module.assignment,
      '',
      'DISCUSSION',
      ...module.discussion.map((d) => `- ${d}`),
      '',
      'INCLUSIVE ACCESS',
      module.accessNote,
    ].join('\n')
    await navigator.clipboard.writeText(plain)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      className="room"
      variants={roomVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.div
        className="module-card"
        initial={{ opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          className="module-card__thumb"
          style={{ backgroundImage: `url(${work.image})` }}
          role="img"
          aria-label={`${work.title} by ${work.artist}`}
        />

        <div className="module-card__inner">
          <motion.span
            className="module-eyebrow"
            initial="hidden"
            animate="visible"
            custom={0}
            variants={fadeUp}
          >
            {discipline} · {level}
          </motion.span>

          <motion.h1
            className="module-title"
            initial="hidden"
            animate="visible"
            custom={1}
            variants={fadeUp}
          >
            {module.title}
          </motion.h1>

          <motion.p
            className="module-attribution"
            initial="hidden"
            animate="visible"
            custom={2}
            variants={fadeUp}
          >
            {work.title} · {work.artist}
          </motion.p>

          <motion.div
            className="module-section"
            initial="hidden"
            animate="visible"
            custom={3}
            variants={fadeUp}
          >
            <span className="module-section__label">Before You Arrive</span>
            <p>{module.preVisit}</p>
          </motion.div>

          <motion.div
            className="module-section"
            initial="hidden"
            animate="visible"
            custom={4}
            variants={fadeUp}
          >
            <span className="module-section__label">In the Galleries</span>
            <ol className="module-list">
              {module.lookingPrompts.map((prompt, i) => (
                <li key={i}>
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>
                  <span>{prompt}</span>
                </li>
              ))}
            </ol>
          </motion.div>

          <motion.div
            className="module-section"
            initial="hidden"
            animate="visible"
            custom={5}
            variants={fadeUp}
          >
            <span className="module-section__label">Studio Assignment</span>
            <p>{module.assignment}</p>
          </motion.div>

          <motion.div
            className="module-section"
            initial="hidden"
            animate="visible"
            custom={6}
            variants={fadeUp}
          >
            <span className="module-section__label">Discussion</span>
            <ul className="module-list">
              {module.discussion.map((q, i) => (
                <li key={i}>
                  <span className="num">—</span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            className="module-section"
            initial="hidden"
            animate="visible"
            custom={7}
            variants={fadeUp}
          >
            <span className="module-section__label">Inclusive Access</span>
            <p className="access-note">{module.accessNote}</p>
          </motion.div>

          <motion.div
            className="module-actions"
            initial="hidden"
            animate="visible"
            custom={8}
            variants={fadeUp}
          >
            <button type="button" className="text-btn primary" onClick={handleCopy}>
              {copied ? 'Copied ✓' : 'Copy module'}
            </button>
            <button type="button" className="text-btn" onClick={onNewMajor}>
              Same work, new major
            </button>
            <button type="button" className="text-btn" onClick={onRestart}>
              Start over
            </button>
          </motion.div>

          <div className="module-card__footer">
            Generated for educational use · SCAD Museum of Art · scadmoa.org
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function App() {
  const [route, setRoute] = useState('landing')
  const [work, setWork] = useState(null)
  const [discipline, setDiscipline] = useState(null)
  const [level, setLevel] = useState(null)
  const [module, setModule] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSelectWork = (w) => {
    setWork(w)
    setRoute('class')
  }

  const handleGenerate = async (d, l) => {
    setDiscipline(d)
    setLevel(l)
    setLoading(true)
    setError(null)
    try {
      const result = await generateModule(work.id, d, l)
      setModule(result)
      setRoute('module')
    } catch (err) {
      setError('Could not generate the module. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleRestart = () => {
    setRoute('landing')
    setWork(null)
    setDiscipline(null)
    setLevel(null)
    setModule(null)
    setError(null)
  }

  const handleBackToWorks = () => {
    setRoute('works')
    setDiscipline(null)
    setLevel(null)
    setError(null)
  }

  const handleNewMajor = () => {
    setRoute('class')
    setModule(null)
    setError(null)
  }

  return (
    <div className="scene">
      <div className="scene__bg" aria-hidden="true" />
      {route !== 'landing' && <SiteHeader />}
      <AnimatePresence mode="wait">
        {route === 'landing' && (
          <RoomLanding key="landing" onBegin={() => setRoute('works')} />
        )}
        {route === 'works' && (
          <RoomOne key="works" onSelect={handleSelectWork} onBack={handleRestart} />
        )}
        {route === 'class' && (
          <RoomTwo
            key="class"
            work={work}
            onBack={handleBackToWorks}
            onGenerate={handleGenerate}
            loading={loading}
            error={error}
          />
        )}
        {route === 'module' && module && (
          <RoomThree
            key="module"
            module={module}
            work={work}
            discipline={discipline}
            level={level}
            onRestart={handleRestart}
            onNewMajor={handleNewMajor}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
