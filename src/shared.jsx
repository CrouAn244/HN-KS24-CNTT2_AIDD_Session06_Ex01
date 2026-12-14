import {useId} from 'react';
export {today, formatDate, parseDate} from './validation.js';
export function DateField({label, value, onChange, error}) {
  const id = useId();
  return <label>{label}<input type="text" inputMode="numeric" value={value} placeholder="dd/mm/yyyy" required aria-invalid={Boolean(error)} aria-describedby={error ? id : undefined} onChange={event => onChange(event.target.value)} />
    {error && <span id={id} className="field-error">{error}</span>}
  </label>;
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
