const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: false }))

// In-memory data store
let users = []
let exercises = []
let userIdCounter = 1

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
})

// POST /api/users - create a new user
app.post('/api/users', (req, res) => {
  const username = req.body.username
  const _id = (userIdCounter++).toString()
  const user = { _id, username }
  users.push(user)
  res.json({ _id, username })
})

// GET /api/users - list all users
app.get('/api/users', (req, res) => {
  const userList = users.map(u => ({ _id: u._id, username: u.username }))
  res.json(userList)
})

// POST /api/users/:_id/exercises - add an exercise
app.post('/api/users/:_id/exercises', (req, res) => {
  const user = users.find(u => u._id === req.params._id)
  if (!user) {
    return res.json({ error: 'User not found' })
  }

  const description = req.body.description
  const duration = parseInt(req.body.duration)
  const date = req.body.date ? new Date(req.body.date) : new Date()

  const exercise = {
    userId: user._id,
    description,
    duration,
    date
  }
  exercises.push(exercise)

  res.json({
    _id: user._id,
    username: user.username,
    description,
    duration,
    date: date.toDateString()
  })
})

// GET /api/users/:_id/logs - retrieve exercise log
app.get('/api/users/:_id/logs', (req, res) => {
  const user = users.find(u => u._id === req.params._id)
  if (!user) {
    return res.json({ error: 'User not found' })
  }

  let userExercises = exercises.filter(e => e.userId === user._id)

  // Optional from filter (yyyy-mm-dd)
  if (req.query.from) {
    const fromDate = new Date(req.query.from)
    userExercises = userExercises.filter(e => e.date >= fromDate)
  }

  // Optional to filter (yyyy-mm-dd)
  if (req.query.to) {
    const toDate = new Date(req.query.to)
    toDate.setHours(23, 59, 59, 999)
    userExercises = userExercises.filter(e => e.date <= toDate)
  }

  // Optional limit
  if (req.query.limit) {
    const limit = parseInt(req.query.limit)
    userExercises = userExercises.slice(0, limit)
  }

  const log = userExercises.map(e => ({
    description: e.description,
    duration: e.duration,
    date: e.date.toDateString()
  }))

  res.json({
    _id: user._id,
    username: user.username,
    count: log.length,
    log
  })
})

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
