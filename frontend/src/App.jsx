import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const cn = (...a) => a.filter(Boolean).join(' ')

const useDark = () => {
  const [dark, setDark] = useState(() => {
    try { return window.localStorage.getItem('eh:dark') === '1' } catch { return false }
  })
  useEffect(() => {
    const root = document.documentElement
    if (dark) { root.classList.add('dark'); localStorage.setItem('eh:dark','1') }
    else { root.classList.remove('dark'); localStorage.setItem('eh:dark','0') }
  }, [dark])
  return { dark, setDark }
}

// Mock API (front-end only) – replace with real backend calls
const MockAPI = (() => {
  let JOBS = []
  function createJob({ email, platforms }) {
    const id = Math.random().toString(36).slice(2,9)
    const job = { id, email, platforms, status: 'queued', progress: 0, createdAt: new Date().toISOString() }
    JOBS = [job, ...JOBS]
    const interval = setInterval(() => {
      JOBS = JOBS.map(j => {
        if (j.id !== id || j.status === 'canceled' || j.status === 'completed') return j
        const bump = Math.min(100, j.progress + (10 + Math.floor(Math.random()*25)))
        return { ...j, progress: bump, status: bump >= 100 ? 'completed' : 'in_progress' }
      })
      const me = JOBS.find(j => j.id === id)
      if (!me || me.status === 'completed') clearInterval(interval)
    }, 900)
    return Promise.resolve(job)
  }
  function listJobs(){ return Promise.resolve(JOBS) }
  function cancelJob(id){ JOBS = JOBS.map(j=> j.id===id?{...j,status:'canceled'}:j); return Promise.resolve() }
  return { createJob, listJobs, cancelJob }
})()

const PLATFORMS = [
  { id: 'youtube', name: 'YouTube', tagline: 'Videos & channel exports' },
  { id: 'spotify', name: 'Spotify', tagline: 'Your playlists via API' },
  { id: 'twitter', name: 'X (Twitter)', tagline: 'Tweets & media (yours)' },
  { id: 'google', name: 'Google', tagline: 'Drive + Photos exports' },
  { id: 'instagram', name: 'Instagram', tagline: 'Your posts & stories' },
  { id: 'github', name: 'GitHub', tagline: 'Repos & gists' },
  { id: 'threads', name: 'Threads', tagline: 'Your posts (Meta)' },
]

const tabs = [
  { id: 'platforms', label: 'Platforms' },
  { id: 'jobs', label: 'Jobs' },
  { id: 'settings', label: 'Settings' },
  { id: 'login', label: 'Login' },
]

export default function App(){
  const { dark, setDark } = useDark()
  const [active, setActive] = useState('platforms')
  const [email, setEmail] = useState('')
  const [selected, setSelected] = useState([])
  const [jobs, setJobs] = useState([])

  useEffect(() => {
    MockAPI.listJobs().then(setJobs)
    const id = setInterval(() => MockAPI.listJobs().then(setJobs), 1500)
    return () => clearInterval(id)
  }, [])

  function togglePlatform(id){
    setSelected(prev => prev.includes(id) ? prev.filter(p=>p!==id) : [...prev,id])
  }

  async function startExport(){
    if(!email) return alert('Please enter an email to receive export links.')
    if(selected.length===0) return alert('Pick at least one platform.')
    const job = await MockAPI.createJob({ email, platforms: selected })
    setJobs(j=>[job,...j]); setSelected([]); setActive('jobs')
  }

  async function cancelJob(id){
    await MockAPI.cancelJob(id); setJobs(await MockAPI.listJobs())
  }

  return (
    <div className={cn('min-h-screen transition-colors', dark ? 'bg-slate-900' : 'bg-slate-50')}>
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div>
          <h1 className={cn('text-3xl font-extrabold', dark ? 'text-white' : 'text-slate-900')}>ExportHub</h1>
          <p className={cn('mt-1', dark ? 'text-slate-300' : 'text-slate-600')}>Legal data export manager (prototype)</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={()=>setDark(!dark)}
            className={cn('px-3 py-2 rounded-xl shadow text-sm', dark ? 'bg-slate-800 text-slate-100' : 'bg-white text-slate-700')}
            aria-pressed={dark}
          >
            {dark ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </header>

      <nav className="max-w-6xl mx-auto px-6">
        <div className={cn('flex gap-2 p-1 rounded-2xl shadow-sm', dark ? 'bg-slate-800' : 'bg-white')} role="tablist" aria-label="Primary">
          {tabs.map(t => (
            <button key={t.id} role="tab" aria-selected={active===t.id} onClick={()=>setActive(t.id)}
              className={cn('px-4 py-2 rounded-xl text-sm transition',
                active===t.id ? (dark ? 'bg-slate-700 text-white' : 'bg-blue-600 text-white')
                : (dark ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-100'))}>
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-6">
        <AnimatePresence mode="wait">
          {active==='platforms' && (
            <motion.section key="platforms" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={cn('md:col-span-2 p-4 rounded-2xl', dark ? 'bg-slate-800' : 'bg-white')}>
                <h2 className={cn('font-semibold mb-3', dark ? 'text-white' : 'text-slate-900')}>Choose platforms</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PLATFORMS.map(p => {
                    const isSel = selected.includes(p.id)
                    return (
                      <button key={p.id} onClick={()=>togglePlatform(p.id)} aria-pressed={isSel}
                        className={cn('rounded-xl p-4 text-left border transition focus:outline-none focus:ring-2 focus:ring-offset-2',
                          dark ? cn(isSel ? 'bg-slate-700 border-slate-600' : 'bg-slate-900 border-slate-800','focus:ring-slate-400 focus:ring-offset-slate-900')
                               : cn(isSel ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200','focus:ring-blue-400 focus:ring-offset-white'))}>
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className={cn('font-medium', dark ? 'text-white' : 'text-slate-900')}>{p.name}</h3>
                            <p className={cn('text-sm', dark ? 'text-slate-300' : 'text-slate-500')}>{p.tagline}</p>
                          </div>
                          <div className={cn('text-xs', dark ? 'text-slate-300' : 'text-slate-500')}>{isSel ? 'Selected' : ''}</div>
                        </div>
                      </button>
                    )
                  })}
                </div>
                <div className="mt-6 flex flex-wrap items-end gap-3">
                  <div className="grow max-w-sm">
                    <label className={cn('block text-sm font-medium', dark ? 'text-slate-200' : 'text-slate-700')}>Email for export links</label>
                    <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"
                      className={cn('mt-1 w-full px-3 py-2 rounded-md border outline-none', dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300')}/>
                  </div>
                  <button onClick={startExport} className={cn('px-5 py-2 rounded-xl shadow text-white', dark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-blue-600 hover:bg-blue-700')}>
                    Request Export
                  </button>
                </div>
              </div>

              <aside className={cn('p-4 rounded-2xl', dark ? 'bg-slate-800' : 'bg-white')}>
                <h3 className={cn('font-semibold', dark ? 'text-white' : 'text-slate-900')}>Legal-first notes</h3>
                <ul className={cn('mt-2 text-sm list-disc list-inside space-y-2', dark ? 'text-slate-300' : 'text-slate-600')}>
                  <li>Use official APIs & platform export tools (OAuth 2.0).</li>
                  <li>Export only data you own or public-domain content.</li>
                  <li>Respect copyright and platform Terms of Service.</li>
                  <li>Store tokens server-side; never expose secrets in the client.</li>
                  <li>Include rate limiting, audit logs, and revoke on cancel.</li>
                </ul>
              </aside>
            </motion.section>
          )}

          {active==='jobs' && (
            <motion.section key="jobs" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}>
              <h2 className={cn('font-semibold mb-3', dark ? 'text-white' : 'text-slate-900')}>Recent export jobs</h2>
              <div className="space-y-3">
                {jobs.length===0 && (<p className={cn(dark ? 'text-slate-300' : 'text-slate-600')}>No jobs yet — create one from the Platforms tab.</p>)}
                {jobs.map(job => (
                  <div key={job.id} className={cn('p-4 rounded-2xl flex items-center justify-between', dark ? 'bg-slate-800' : 'bg-white')}>
                    <div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className={cn('text-xs px-2 py-1 rounded', dark ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-700')}>{job.platforms.join(', ')}</div>
                        <div className={cn('text-sm', dark ? 'text-slate-300' : 'text-slate-600')}>Requested: {new Date(job.createdAt).toLocaleString()}</div>
                      </div>
                      <div className="mt-3">
                        <div className={cn('w-72 rounded-full h-2 overflow-hidden', dark ? 'bg-slate-700' : 'bg-slate-200')}>
                          <div className={cn('h-2 rounded-full transition-all', job.status==='completed' ? 'bg-green-500' : (dark ? 'bg-slate-400' : 'bg-blue-500'))} style={{ width: `${Math.min(100, job.progress)}%` }}/>
                        </div>
                        <div className={cn('text-xs mt-1', dark ? 'text-slate-300' : 'text-slate-500')}>{job.status} — {Math.min(100, Math.round(job.progress))}%</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {job.status!=='completed' && job.status!=='canceled' && (
                        <button onClick={()=>cancelJob(job.id)} className="text-sm text-red-500">Cancel</button>
                      )}
                      {job.status==='completed' && (
                        <a href={`#download-${job.id}`} className={cn('text-sm', dark ? 'text-blue-300' : 'text-blue-600')}>Download</a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          )}

          {active==='settings' && (
            <motion.section key="settings" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className={cn('p-4 rounded-2xl', dark ? 'bg-slate-800' : 'bg-white')}>
              <h2 className={cn('font-semibold', dark ? 'text-white' : 'text-slate-900')}>Settings</h2>
              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={cn(dark ? 'text-slate-200' : 'text-slate-800')}>Dark mode</p>
                    <p className={cn('text-sm', dark ? 'text-slate-300' : 'text-slate-600')}>Switch between light and dark themes</p>
                  </div>
                  <button onClick={()=>setDark(!dark)} className={cn('px-3 py-2 rounded-xl text-sm', dark ? 'bg-slate-700 text-slate-100' : 'bg-slate-100 text-slate-800')}>{dark ? 'On' : 'Off'}</button>
                </div>
                <div>
                  <p className={cn('text-sm', dark ? 'text-slate-300' : 'text-slate-600')}>In production, configure OAuth providers, storage buckets, queue workers, and CORS here.</p>
                </div>
              </div>
            </motion.section>
          )}

          {active==='login' && (
            <motion.section key="login" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className="max-w-md">
              <div className={cn('p-6 rounded-2xl', dark ? 'bg-slate-800' : 'bg-white')}>
                <h2 className={cn('font-semibold', dark ? 'text-white' : 'text-slate-900')}>Sign in</h2>
                <p className={cn('text-sm mt-1', dark ? 'text-slate-300' : 'text-slate-600')}>Prototype-only screen. Real app should use OAuth: Google, GitHub, Threads, etc.</p>
                <div className="mt-4 space-y-3">
                  <input placeholder="Email" className={cn('w-full px-3 py-2 rounded-md border outline-none', dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300')}/>
                  <input placeholder="Password" type="password" className={cn('w-full px-3 py-2 rounded-md border outline-none', dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300')}/>
                  <button className={cn('w-full py-2 rounded-xl text-white', dark ? 'bg-slate-700' : 'bg-blue-600')}>Continue</button>
                  <div className="flex items-center gap-3 mt-4">
                    <div className={cn('h-px flex-1', dark ? 'bg-slate-700' : 'bg-slate-200')}></div>
                    <span className={cn('text-xs', dark ? 'text-slate-400' : 'text-slate-500')}>OR</span>
                    <div className={cn('h-px flex-1', dark ? 'bg-slate-700' : 'bg-slate-200')}></div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button className={cn('py-2 rounded-xl text-sm', dark ? 'bg-slate-700 text-slate-100' : 'bg-slate-100 text-slate-800')}>Sign in with Google</button>
                    <button className={cn('py-2 rounded-xl text-sm', dark ? 'bg-slate-700 text-slate-100' : 'bg-slate-100 text-slate-800')}>Sign in with GitHub</button>
                    <button className={cn('py-2 rounded-xl text-sm', dark ? 'bg-slate-700 text-slate-100' : 'bg-slate-100 text-slate-800')}>Sign in with Threads</button>
                  </div>
                </div>
                <p className={cn('text-xs mt-4', dark ? 'text-slate-400' : 'text-slate-500')}>
                  By continuing you agree to our Terms and acknowledge this prototype only requests exports you own or that are public-domain.
                </p>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-6xl mx-auto px-6 pb-12 mt-8">
        <div className={cn('rounded-2xl p-4 text-sm', dark ? 'bg-slate-800 text-slate-300' : 'bg-white text-slate-600')}>
          <p>
            This UI is for lawful exports only. Replace the mock layer with a server implementing OAuth 2.0 and official export APIs.
            Do not scrape or download copyrighted content you do not own.
          </p>
        </div>
      </footer>
    </div>
  )
}
