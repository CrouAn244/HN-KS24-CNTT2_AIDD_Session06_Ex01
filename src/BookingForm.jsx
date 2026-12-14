import {useEffect, useState} from 'react';
import {api, DateField, today} from './shared.jsx';

export default function BookingForm({rooms, selection, onBooked}) {
  const [form, setForm] = useState({roomId: '', title: '', date: today(), startTime: '09:00', endTime: '10:00'});
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (selection) { setForm(current => ({...current, ...selection})); setMessage(''); }
  }, [selection]);
  useEffect(() => {
    if (rooms.length) setForm(current => current.roomId ? current : {...current, roomId: String(rooms[0].id)});
  }, [rooms]);
  const field = name => ({value: form[name], onChange: event => setForm({...form, [name]: event.target.value})});
  const submit = async event => {
    event.preventDefault();
    setMessage('');
    if (form.endTime <= form.startTime) {setIsError(true); setMessage('Giờ kết thúc phải sau giờ bắt đầu.'); return;}
    setSaving(true);
    try {
      await api('/api/bookings', {method: 'POST', body: JSON.stringify({...form, owner: 'Nam'})});
      setIsError(false); setMessage('Đã đặt phòng thành công.');
      setForm(current => ({...current, title: ''}));
      await onBooked();
    } catch (error) {setIsError(true); setMessage(error.message);}
    finally {setSaving(false);}
  };
  return <form className="booking-form card" onSubmit={submit}>
    <label>Phòng<select required {...field('roomId')}><option value="" disabled>Chọn phòng họp</option>{rooms.map(room => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
    <label>Nội dung<input required maxLength={200} {...field('title')} /></label>
    <DateField label="Ngày" value={form.date} onChange={date => setForm({...form, date})} />
    <div className="time-fields"><label>Từ<input required type="time" {...field('startTime')} /></label><label>Đến<input required type="time" {...field('endTime')} /></label></div>
    <button disabled={saving || !rooms.length}>{saving ? 'Đang đặt phòng…' : 'Đặt phòng'}</button>
    {message && <p className={isError ? 'error' : 'success'} role={isError ? 'alert' : 'status'}>{message}</p>}
  </form>;
}
