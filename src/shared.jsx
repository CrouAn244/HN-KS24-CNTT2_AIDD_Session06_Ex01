export const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
export const formatDate = (date) => date.split('-').reverse().join('/');
export const parseDate = (value) => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return '';
  const iso = value.split('/').reverse().join('-');
  const parsed = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso ? iso : '';
};
export function DateField({label, value, onChange}) {
  return <label>{label}<input key={value} type="text" inputMode="numeric" defaultValue={formatDate(value)} placeholder="dd/mm/yyyy" pattern="[0-9]{2}/[0-9]{2}/[0-9]{4}" required onChange={event => {
    const date = parseDate(event.target.value);
    event.target.setCustomValidity(date ? '' : 'Nhập ngày hợp lệ theo dạng dd/mm/yyyy');
    if (date) onChange(date);
  }} /></label>;
}
export async function api(path, options = {}) {
  let response;
  try { response = await fetch(path, {...options, headers: {'Content-Type': 'application/json', ...options.headers}}); }
  catch { throw new Error('Không thể kết nối máy chủ. Vui lòng thử lại.'); }
  let result;
  try { result = await response.json(); }
  catch { throw new Error('Máy chủ trả về dữ liệu không hợp lệ. Vui lòng thử lại.'); }
  if (!response.ok) throw new Error(result.error || 'Không thể thực hiện yêu cầu. Vui lòng thử lại.');
  return result;
}
