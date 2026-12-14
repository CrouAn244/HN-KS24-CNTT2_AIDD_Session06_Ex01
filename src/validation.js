export const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
export const formatDate = date => date.split('-').reverse().join('/');
export const parseDate = value => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return '';
  const iso = value.split('/').reverse().join('-');
  const parsed = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso ? iso : '';
};
export const validateBooking = (form, rooms) => {
  const errors = {};
  if (!rooms.some(room => String(room.id) === form.roomId)) errors.roomId = 'Vui lòng chọn phòng họp.';
  if (!form.title.trim()) errors.title = 'Vui lòng nhập nội dung cuộc họp.';
  else if (form.title.trim().length > 200) errors.title = 'Nội dung tối đa 200 ký tự.';
  if (!parseDate(form.date)) errors.date = 'Vui lòng nhập ngày hợp lệ theo dạng dd/mm/yyyy.';
  const validTime = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  if (!validTime(form.startTime)) errors.startTime = 'Vui lòng nhập giờ bắt đầu hợp lệ (giờ:phút).';
  if (!validTime(form.endTime)) errors.endTime = 'Vui lòng nhập giờ kết thúc hợp lệ (giờ:phút).';
  else if (validTime(form.startTime) && form.endTime <= form.startTime) errors.endTime = 'Giờ kết thúc phải sau giờ bắt đầu.';
  return errors;
};
