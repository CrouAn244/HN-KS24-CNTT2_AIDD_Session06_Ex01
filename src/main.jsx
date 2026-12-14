import {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import {api, DateField, today, formatDate, parseDate} from './shared.jsx';
import './styles.css';

function App() {
  const [page, setPage] = useState('book');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [date, setDate] = useState(formatDate(today()));
  const selectedDate = parseDate(date);
  const cancelTrigger = useRef(null);
  const [selection, setSelection] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState('');

  const refresh = async () => {
    setError('');
    setLoading(true);
    try {
      const [nextRooms, nextBookings] = await Promise.all([api('/api/rooms'), api('/api/bookings')]);
      setRooms(nextRooms);
      setBookings(nextBookings);
    } catch (error) { setError(error.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    if (!pending) cancelTrigger.current?.focus();
  }, [pending]);
  const navigate = (next) => { setPage(next); setMessage(''); };
  const cancel = async () => {
    setCancelling(true);
    setError('');
    try {
      await api(`/api/bookings/${pending.id}/cancel`, {method: 'PATCH'});
      setPending(null);
      setMessage('Đã hủy lịch. Khung giờ đã được giải phóng.');
      await refresh();
    } catch (error) { setError(error.message); }
    finally { setCancelling(false); }
  };

  return <>
    <header><span className="brand">Đặt phòng họp</span><nav aria-label="Điều hướng chính">
      {[['book', 'Đặt phòng'], ['rooms', 'Phòng họp'], ['mine', 'Lịch của tôi']].map(([key, label]) => <button key={key} className={`nav-link ${page === key ? 'active' : ''}`} aria-current={page === key ? 'page' : undefined} onClick={() => navigate(key)}>{label}</button>)}
    </nav></header>
    <main>
      <h1>{page === 'book' ? 'Đặt phòng họp' : page === 'rooms' ? 'Phòng họp' : 'Lịch của tôi'}</h1>
      {error && <p className="error" role="alert">{error} <button className="secondary" onClick={refresh}>Thử lại</button></p>}
      {message && <p className="success" role="status">{message}</p>}
      {loading && <p role="status">Đang tải dữ liệu…</p>}
      {page === 'book' && <BookingForm rooms={rooms} selection={selection} onBooked={refresh} />}
      {page === 'rooms' && <>
        <DateField label="Ngày" value={date} onChange={setDate} error={!selectedDate ? 'Vui lòng nhập ngày hợp lệ theo dạng dd/mm/yyyy.' : undefined} />
        <div className="cards">{rooms.map(room => {
          const occupied = bookings.filter(booking => booking.room_id === room.id && booking.date === selectedDate && booking.status !== 'cancelled');
          return <article className="card" key={room.id}>
            <h2>{room.name}</h2><p>Sức chứa: {room.capacity} người</p>
            {!selectedDate ? <p>Chọn ngày hợp lệ để xem giờ đã đặt.</p> : occupied.length ? <ul className="slots">{occupied.map(booking => <li key={booking.id}>{booking.start_time}–{booking.end_time} đã đặt</li>)}</ul> : <p>Còn trống cả ngày</p>}
            <button disabled={!selectedDate} onClick={() => {setSelection({roomId: String(room.id), date: selectedDate}); navigate('book');}}>Đặt phòng này</button>
          </article>;
        })}</div>
        {!loading && !error && rooms.length === 0 && <p>Chưa có phòng họp.</p>}
      </>}
      {page === 'mine' && <>
        <div className="cards">{bookings.filter(booking => booking.owner === 'Nam').map(booking => <article className="card" key={booking.id}>
          <h2>{booking.title}</h2><p>{booking.room_name}</p><p>{formatDate(booking.date)} · {booking.start_time}–{booking.end_time}</p>
          <span className={`badge ${booking.status === 'cancelled' ? 'cancelled' : ''}`}>{booking.status === 'cancelled' ? 'Đã hủy' : 'Đã đặt'}</span>
          {booking.status !== 'cancelled' && <div><button className="secondary" onClick={event => {cancelTrigger.current = event.currentTarget; setPending(booking);}}>Hủy lịch</button></div>}
        </article>)}</div>
        {!loading && !error && !bookings.some(booking => booking.owner === 'Nam') && <p>Bạn chưa có lịch đặt phòng.</p>}
      </>}
    </main>
    {pending && <div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="cancel-title" onKeyDown={event => {
      if (event.key === 'Escape' && !cancelling) {event.preventDefault(); setPending(null);}
      if (event.key === 'Tab') {
        const buttons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')];
        if (!buttons.length) {event.preventDefault(); return;}
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last.focus();}
        else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first.focus();}
      }
    }}>
      <h2 id="cancel-title">Xác nhận hủy lịch</h2><p>Bạn có muốn hủy lịch “{pending.title}” vào ngày {formatDate(pending.date)}, {pending.start_time}–{pending.end_time}?</p>
      <div className="actions"><button className="secondary" autoFocus disabled={cancelling} onClick={() => setPending(null)}>Quay lại</button><button disabled={cancelling} onClick={cancel}>{cancelling ? 'Đang hủy…' : 'Xác nhận hủy'}</button></div>
    </section></div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
