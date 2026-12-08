import { Buffer } from 'node:buffer'
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'

// Vite runs this module in Node.js so it can read and write users.json.
// The React forms send their values to the request handler below.
const dataDirectory = new URL('../data/', import.meta.url)
const usersFile = new URL('users.json', dataDirectory)
const sessions = new Map()
const sessionLifetime = 7 * 24 * 60 * 60 * 1000

function sessionToken(request) {
  return request.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith('devnest_session='))?.slice('devnest_session='.length)
}

function sessionCookie(request, token, maxAge) {
  return `devnest_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${request.socket?.encrypted ? '; Secure' : ''}`
}

function accountError(message, status = 400) {
  return Object.assign(new Error(message), { status })
}

function readUsers() {
  try {
    const users = JSON.parse(readFileSync(usersFile, 'utf8'))

    if (Array.isArray(users)) return users

    // Your existing users.json contains {}. Treat that as an empty account list.
    if (users && typeof users === 'object' && Object.keys(users).length === 0) return []

    throw new Error('users.json must contain an array of users.')
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

function saveUsers(users) {
  mkdirSync(dataDirectory, { recursive: true })
  const temporaryFile = new URL('users.json.tmp', dataDirectory)
  writeFileSync(temporaryFile, `${JSON.stringify(users, null, 2)}\n`, { mode: 0o600 })
  renameSync(temporaryFile, usersFile)
}

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

function accountDetails(user) {
  const inProgressCourses = Array.isArray(user.inProgressCourses)
    ? user.inProgressCourses.filter((course) => (
      course && typeof course.courseId === 'string'
      && Number.isFinite(course.progress) && course.progress > 0 && course.progress < 100
    )).map(({ courseId, progress }) => ({ courseId, progress }))
    : []
  return { id: user.id, firstName: user.firstName, surname: user.surname, email: user.email, inProgressCourses }
}

// SIGN UP: validate the form values, then add the new user to users.json.
export function signupUser({ firstName, surname, email, password, confirmPassword }) {
  firstName = typeof firstName === 'string' ? firstName.trim() : ''
  surname = typeof surname === 'string' ? surname.trim() : ''
  email = normalizeEmail(email)

  if (!firstName || !surname) {
    throw accountError('Please enter your first name and surname.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw accountError('Please enter a valid email address.')
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw accountError('Your password must have between 8 and 128 characters.')
  }
  if (password !== confirmPassword) {
    throw accountError('Passwords do not match.')
  }

  const users = readUsers()
  if (users.some((user) => normalizeEmail(user.email) === email)) {
    throw accountError('You already have an account with this email.', 409)
  }

  // Save a salted password hash. The original password is never saved.
  const salt = randomBytes(16).toString('hex')
  const user = {
    id: randomUUID(),
    firstName,
    surname,
    email,
    salt,
    passwordHash: scryptSync(password, salt, 64).toString('hex'),
  }

  users.push(user)
  saveUsers(users)
  return accountDetails(user)
}

// LOGIN: check the saved email AND password, then return the account details.
// The request handler creates the session after credentials are verified.
export function loginUser({ email, password }) {
  email = normalizeEmail(email)
  if (!email || typeof password !== 'string' || !password || password.length > 128) {
    throw accountError('Incorrect email or password.', 401)
  }

  const user = readUsers().find((user) => normalizeEmail(user.email) === email)
  if (!user) throw accountError('Incorrect email or password.', 401)

  const savedHash = Buffer.from(user.passwordHash, 'hex')
  const enteredHash = scryptSync(password, user.salt, 64)
  if (savedHash.length !== enteredHash.length || !timingSafeEqual(savedHash, enteredHash)) {
    throw accountError('Incorrect email or password.', 401)
  }

  return accountDetails(user)
}

async function readFormData(request) {
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw accountError('Please send JSON form data.', 415)
  }

  const chunks = []
  let size = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > 16384) {
      request.resume()
      throw accountError('The form data is too large.', 413)
    }
    chunks.push(chunk)
  }

  try {
    const values = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error()
    return values
  } catch {
    throw accountError('Please send valid form data.')
  }
}

// Connect browser requests to the file functions while npm run dev is running.
export async function handleAccountRequest(request, response, next) {
  const path = new URL(request.url, 'http://localhost').pathname
  if (!['/api/signup', '/api/login', '/api/session', '/api/logout'].includes(path)) {
    next()
    return
  }

  response.setHeader('Content-Type', 'application/json')
  response.setHeader('Cache-Control', 'no-store')

  try {
    const method = path === '/api/session' ? 'GET' : 'POST'
    if (request.method !== method) {
      response.setHeader('Allow', method)
      throw accountError(`Please use ${method} for this request.`, 405)
    }

    // Keep sessions in server memory; course progress stays in the user's saved record.
    for (const [token, session] of sessions) {
      if (session.expiresAt <= Date.now()) sessions.delete(token)
    }
    const token = sessionToken(request)
    if (path === '/api/session') {
      const session = sessions.get(token)
      const user = session ? readUsers().find((entry) => entry.id === session.userId) : null
      response.end(JSON.stringify({ user: user ? accountDetails(user) : null }))
      return
    }
    if (path === '/api/logout') {
      sessions.delete(token)
      response.setHeader('Set-Cookie', sessionCookie(request, '', 0))
      response.end(JSON.stringify({ message: 'Logged out.' }))
      return
    }

    const values = await readFormData(request)
    const isSignup = path === '/api/signup'
    const user = isSignup ? signupUser(values) : loginUser(values)
    if (!isSignup) {
      sessions.delete(token)
      const newToken = randomBytes(32).toString('hex')
      sessions.set(newToken, { userId: user.id, expiresAt: Date.now() + sessionLifetime })
      response.setHeader('Set-Cookie', sessionCookie(request, newToken, sessionLifetime / 1000))
    }
    response.statusCode = isSignup ? 201 : 200
    response.end(JSON.stringify({
      message: isSignup ? 'Account created successfully. You can log in now.' : 'Login successful.',
      user,
    }))
  } catch (error) {
    response.statusCode = error.status || 500
    response.end(JSON.stringify({
      message: error.status ? error.message : 'Could not access saved accounts. Please try again.',
    }))
  }
}

export default function accountPlugin() {
  return {
    name: 'local-json-accounts',
    configureServer(server) {
      server.middlewares.use(handleAccountRequest)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleAccountRequest)
    },
  }
}
