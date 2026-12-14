import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};
const validDate = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const validTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && url.pathname === '/api/rooms') {
      return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id').all());
    }
    if (request.method === 'GET' && url.pathname === '/api/bookings') {
      return send(response, 200, db.prepare(`SELECT bookings.*, rooms.name AS room_name FROM bookings
        JOIN rooms ON rooms.id = bookings.room_id ORDER BY date, start_time, bookings.id`).all());
    }
    const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if (request.method === 'PATCH' && cancelMatch) {
      const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND owner = ?').get(cancelMatch[1], 'Nam');
      if (!booking) return send(response, 404, {error: 'Không tìm thấy lịch của bạn'});
      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND owner = ?").run(booking.id, 'Nam');
      return send(response, 200, {ok: true, status: 'cancelled'});
    }
    if (request.method === 'POST' && url.pathname === '/api/bookings') {
      let raw = '';
      for await (const chunk of request) raw += chunk;
      let body;
      try { body = JSON.parse(raw); }
      catch { return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'}); }
      const {roomId, title, date, startTime, endTime} = body || {};
      if (!Number.isInteger(Number(roomId)) || !db.prepare('SELECT id FROM rooms WHERE id = ?').get(Number(roomId)) ||
          typeof title !== 'string' || !title.trim() || title.trim().length > 200 || !validDate(date) ||
          !validTime(startTime) || !validTime(endTime) || endTime <= startTime) {
        return send(response, 400, {error: 'Thông tin chưa hợp lệ. Vui lòng kiểm tra phòng, nội dung, ngày và giờ.'});
      }
      const clash = db.prepare(`SELECT id FROM bookings WHERE room_id = ? AND date = ?
        AND status != 'cancelled' AND start_time < ? AND end_time > ?`).get(Number(roomId), date, endTime, startTime);
      if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này. Vui lòng chọn khung giờ khác.'});
      const result = db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)')
        .run(Number(roomId), 'Nam', title.trim(), date, startTime, endTime);
      return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
    }
    return send(response, 404, {error: 'Không tìm thấy'});
  } catch (error) {
    console.error(error);
    return send(response, 500, {error: 'Không thể xử lý yêu cầu. Vui lòng thử lại.'});
  }
});
server.listen(Number(process.env.PORT || 5191), '127.0.0.1', () => console.log(`API: http://localhost:${server.address().port}`));
