import test from 'node:test'
import assert from 'node:assert/strict'
import { countByStatus, formatListenTime } from '../src/utils/artistStats.js'

test('a rejected song is not counted as pending', () => {
  const songs = ['approved', 'approved', 'pending', 'rejected'].map((status) => ({ status }))
  assert.equal(countByStatus(songs), '2 live · 1 pending · 1 rejected')
  assert.equal(countByStatus([{ status: 'approved' }]), '1 live')
  assert.equal(countByStatus([]), '')
})

test('an album whose edit is under review is still live', () => {
  assert.equal(countByStatus([{ status: 'pending', isLive: true }, { status: 'pending' }]), '1 live · 1 pending')
})

test('listening time reads in seconds, minutes and hours', () => {
  assert.deepEqual([0, 59.9, 60, 3599, 3660].map(formatListenTime), ['0s', '59s', '1m', '59m', '1h 1m'])
})
