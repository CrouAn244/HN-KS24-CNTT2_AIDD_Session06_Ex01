import {useEffect, useState} from 'react';
import {api, DateField, today, formatDate, parseDate} from './shared.jsx';
import {validateBooking} from './validation.js';

export default function BookingForm({rooms, selection, onBooked}) {
  const [form, setForm] = useState({roomId: '', title: '', date: formatDate(today()), startTime: '09:00', endTime: '10:00'});
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (selection) {
      setForm(current => ({...current, ...selection, date: formatDate(selection.date)}));
      setMessage(''); setErrors({});
    }
  }, [selection]);
  useEffect(() => {
    if (rooms.length) setForm(current => current.roomId ? current : {...current, roomId: String(rooms[0].id)});
  }, [rooms]);
  const field = name => ({value: form[name], 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `error-${name}` : undefined, onChange: event => setForm({...form, [name]: event.target.value})});
  const fieldError = name => errors[name] && <span id={`error-${name}`} className="field-error">{errors[name]}</span>;
  const submit = async event => {
    event.preventDefault();
    setMessage('');
    const nextErrors = validateBooking(form, rooms);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setIsError(true); setMessage('Vui lòng kiểm tra các thông tin chưa hợp lệ bên trên.');
      requestAnimationFrame(() => event.target.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setSaving(true);
    try {
      await api('/api/bookings', {method: 'POST', body: JSON.stringify({...form, date: parseDate(form.date), owner: 'Nam'})});
      setIsError(false); setMessage('Đã đặt phòng thành công.');
      setForm(current => ({...current, title: ''}));
      await onBooked();
    } catch (error) {setIsError(true); setMessage(error.message);}
    finally {setSaving(false);}
  };
  return <form className="booking-form card" noValidate onSubmit={submit}>
    <label>Phòng<select required {...field('roomId')}><option value="" disabled>Chọn phòng họp</option>{rooms.map(room => <option key={room.id} value={room.id}>{room.name}</option>)}</select>{fieldError('roomId')}</label>
    <label>Nội dung<input required maxLength={200} {...field('title')} />{fieldError('title')}</label>
    <DateField label="Ngày" value={form.date} error={errors.date} onChange={date => setForm({...form, date})} />
    <div className="time-fields"><label>Từ<input required type="time" {...field('startTime')} />{fieldError('startTime')}</label><label>Đến<input required type="time" {...field('endTime')} />{fieldError('endTime')}</label></div>
    <button disabled={saving || !rooms.length}>{saving ? 'Đang đặt phòng…' : 'Đặt phòng'}</button>
    {message && <p className={isError ? 'error' : 'success'} role={isError ? 'alert' : 'status'}>{message}</p>}
  </form>;
}
