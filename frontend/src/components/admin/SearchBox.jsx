// Ô tìm kiếm: nhấn Enter hoặc nút tìm mới gọi API (tránh gọi liên tục khi đang gõ)
import { useEffect, useState } from 'react';

export default function SearchBox({ value, onSearch, placeholder = 'Tìm kiếm...' }) {
  const [text, setText] = useState(value || '');
  useEffect(() => setText(value || ''), [value]);

  const submit = (e) => {
    e.preventDefault();
    onSearch(text.trim());
  };

  return (
    <form className="input-group input-group-sm" onSubmit={submit}>
      <input className="form-control" placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn btn-primary" type="submit"><i className="bi bi-search" /></button>
    </form>
  );
}
