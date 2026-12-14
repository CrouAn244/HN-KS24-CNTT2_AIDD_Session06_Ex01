import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {validateBooking} from '../src/validation.js';

test('validation rejects invalid displayed dates, empty content and reversed times', () => {
  const rooms = [{id: 1}];
  const valid = {roomId: '1', title: 'Họp', date: '16/12/2026', startTime: '09:00', endTime: '10:00'};
  assert.deepEqual(validateBooking(valid, rooms), {});
  for (const date of ['', '31/02/2026', '2026-12-16']) assert.ok(validateBooking({...valid, date}, rooms).date);
  assert.ok(validateBooking({...valid, title: '  '}, rooms).title);
  assert.ok(validateBooking({...valid, endTime: '08:00'}, rooms).endTime);
});

test('booking lifecycle preserves cancellation, frees time and rejects invalid data', async () => {
  const child = spawn(process.execPath, ['server/index.js'], {
    cwd: new URL('..', import.meta.url),
    env: {...process.env, PORT: '0', BOOKING_DB_PATH: ':memory:'},
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let startup = '';
  const base = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {child.kill(); reject(new Error('Server startup timeout'));}, 10000);
    child.once('error', error => {clearTimeout(timer); reject(error);});
    child.stdout.on('data', chunk => {
      startup += chunk;
      const match = startup.match(/API: http:\/\/localhost:(\d+)/);
      if (match) {clearTimeout(timer); resolve(`http://127.0.0.1:${match[1]}`);}
    });
  });
  const request = async (path, method = 'GET', data) => {
    const response = await fetch(base + path, {method, headers: {'Content-Type': 'application/json'}, body: data === undefined ? undefined : JSON.stringify(data)});
    return {status: response.status, body: await response.json()};
  };
  try {
    assert.equal((await request('/api/rooms')).body.length, 3);
    const seed = (await request('/api/bookings')).body;
    const other = seed.find(item => item.owner === 'Hà');
    assert.equal((await request(`/api/bookings/${other.id}/cancel`, 'PATCH')).status, 404);
    const booking = {roomId: 1, owner: 'Hà', title: 'Kiểm thử API', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};
    const created = await request('/api/bookings', 'POST', booking);
    assert.equal(created.status, 201);
    assert.equal((await request('/api/bookings', 'POST', booking)).status, 409);
    assert.equal((await request(`/api/bookings/${created.body.id}/cancel`, 'PATCH')).status, 200);
    const stored = (await request('/api/bookings')).body.find(item => item.id === created.body.id);
    assert.equal(stored.owner, 'Nam');
    assert.equal(stored.status, 'cancelled');
    assert.equal(stored.date, '2026-12-16');
    assert.equal((await request('/api/bookings', 'POST', booking)).status, 201);
    assert.equal((await request('/api/bookings', 'POST', booking)).status, 409);
    for (const invalid of [{...booking, date: '2026-02-31'}, {...booking, endTime: '08:00'}, {...booking, roomId: 999}, {...booking, title: ' '}]) {
      assert.equal((await request('/api/bookings', 'POST', invalid)).status, 400);
    }
    const count = (await request('/api/bookings')).body.length;
    assert.equal(count, seed.length + 2);
  } finally {
    const closed = once(child, 'exit');
    child.kill();
    await closed;
  }
});
