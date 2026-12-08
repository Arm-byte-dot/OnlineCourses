import assert from 'node:assert/strict'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

test('login restores only the current account’s saved courses, including after logout', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'devnest-home-'))
  try {
    await mkdir(join(directory, 'pages'))
    await copyFile(new URL('../src/pages/script.js', import.meta.url), join(directory, 'pages/accounts.mjs'))
    const { signupUser, handleAccountRequest } = await import(pathToFileURL(join(directory, 'pages/accounts.mjs')))
    const account = { firstName: 'Test', surname: 'Learner', email: 'learner@example.test', password: 'Test-password-123', confirmPassword: 'Test-password-123' }
    signupUser(account)
    signupUser({ ...account, email: 'new@example.test' })
    const file = join(directory, 'data/users.json')
    const users = JSON.parse(await readFile(file, 'utf8'))
    users[0].inProgressCourses = [{ courseId: 'ui-ux', progress: 65 }]
    await writeFile(file, JSON.stringify(users))

    async function request(url, { method = 'POST', body, cookie } = {}) {
      const req = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : [])
      Object.assign(req, { url, method, headers: { 'content-type': 'application/json', cookie } })
      const res = { statusCode: 200, headers: {}, setHeader(name, value) { this.headers[name] = value }, end(value) { this.body = JSON.parse(value) } }
      await handleAccountRequest(req, res, () => assert.fail('Request was not handled'))
      return res
    }

    const login = await request('/api/login', { body: account })
    assert.equal(login.statusCode, 200)
    assert.deepEqual(login.body.user.inProgressCourses, [{ courseId: 'ui-ux', progress: 65 }])
    assert.equal(login.body.user.passwordHash, undefined)
    assert.equal(login.body.user.salt, undefined)
    const cookie = login.headers['Set-Cookie'].split(';')[0]
    assert.match(login.headers['Set-Cookie'], /HttpOnly; SameSite=Lax/)
    const restored = await request('/api/session', { method: 'GET', cookie })
    assert.deepEqual(restored.body.user, login.body.user)
    const stranger = await request('/api/session', { method: 'GET', cookie: 'devnest_session=invalid' })
    assert.equal(stranger.body.user, null)
    const failed = await request('/api/login', { body: { ...account, password: 'wrong' } })
    assert.equal(failed.statusCode, 401)
    assert.equal(failed.headers['Set-Cookie'], undefined)

    await request('/api/logout', { cookie })
    assert.equal((await request('/api/session', { method: 'GET', cookie })).body.user, null)
    const again = await request('/api/login', { body: account })
    assert.deepEqual(again.body.user.inProgressCourses, login.body.user.inProgressCourses)
    const other = await request('/api/login', { body: { ...account, email: 'new@example.test' } })
    assert.deepEqual(other.body.user.inProgressCourses, [])
    assert.deepEqual(JSON.parse(await readFile(file, 'utf8'))[0].inProgressCourses, users[0].inProgressCourses)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('home renders guest, empty account, and saved-progress states', async () => {
  const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' })
  try {
    const { default: Home } = await server.ssrLoadModule('/src/pages/Home.jsx')
    const render = (user) => renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(Home, { user })))
    const guest = render(null)
    assert.ok(guest.includes('Log in'))
    assert.ok(!guest.includes('Your account'))
    assert.ok(!guest.includes('Courses in progress'))

    const empty = render({ firstName: 'New', inProgressCourses: [] })
    assert.ok(empty.includes('Your account'))
    assert.ok(empty.includes('Search for courses'))
    assert.ok(!empty.includes('Courses in progress'))
    assert.ok(!empty.includes('Sign up'))

    const returning = render({ firstName: 'Test', inProgressCourses: [{ courseId: 'ui-ux', progress: 65 }] })
    assert.ok(returning.includes('UI/UX Design Course'))
    assert.ok(returning.includes('Instructed by Lily Anderson'))
    assert.match(returning, /<progress value="65" max="100"/)

    const invalid = render({ firstName: 'Test', inProgressCourses: [
      { courseId: 'ui-ux', progress: 100 }, { courseId: 'cpp', progress: 0 },
      { courseId: 'missing', progress: 65 }, { courseId: 'javascript', progress: -1 },
    ] })
    assert.ok(!invalid.includes('Courses in progress'))
  } finally {
    await server.close()
  }
})
