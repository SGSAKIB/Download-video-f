import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { v4 as uuid } from 'uuid'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
app.use(helmet())
app.use(cors({ origin: '*', credentials: true })) // TODO: tighten to your Pages URL
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

const PORT = process.env.PORT || 3001
const JOBS = new Map()

function addJob({ email, platforms }) {
  const id = uuid()
  const job = {
    id,
    email,
    platforms: Array.from(new Set(platforms || [])),
    status: 'queued',
    progress: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    artifacts: [],
  }
  JOBS.set(id, job)
  simulateProgress(id)
  return job
}

function simulateProgress(id) {
  const timer = setInterval(() => {
    const job = JOBS.get(id)
    if (!job) return clearInterval(timer)
    if (['canceled','failed','completed'].includes(job.status)) return clearInterval(timer)
    const bump = Math.min(100, job.progress + Math.floor(Math.random()*22) + 8)
    job.progress = bump
    job.status = bump >= 100 ? 'completed' : 'in_progress'
    job.updatedAt = new Date().toISOString()
    if (job.status === 'completed') {
      job.artifacts = job.platforms.map(p => ({
        platform: p,
        url: `https://example.invalid/exports/${id}/${p}.zip`,
      }))
    }
    JOBS.set(id, job)
  }, 900)
}

// Routes
app.get('/health', (req,res)=> res.json({ ok:true, uptime: process.uptime() }))

app.post('/api/request-export', (req, res) => {
  const { email, platforms } = req.body || {}
  if (!email || !Array.isArray(platforms) || platforms.length === 0) {
    return res.status(400).json({ error: 'email and platforms[] are required' })
  }
  const job = addJob({ email, platforms })
  res.status(201).json(job)
})

app.get('/api/export-status/:id', (req, res) => {
  const job = JOBS.get(req.params.id)
  if (!job) return res.status(404).json({ error: 'job not found' })
  res.json(job)
})

app.post('/api/cancel/:id', (req, res) => {
  const job = JOBS.get(req.params.id)
  if (!job) return res.status(404).json({ error: 'job not found' })
  job.status = 'canceled'
  job.updatedAt = new Date().toISOString()
  JOBS.set(job.id, job)
  res.json({ ok: true, job })
})

// OAuth placeholders for Threads/Meta
app.get('/auth/threads', (req, res) => {
  res.status(501).json({ message: 'Redirect to Meta authorization here.' })
})
app.get('/auth/threads/callback', (req, res) => {
  res.status(501).json({ message: 'Handle Meta OAuth callback here.' })
})

app.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`))
