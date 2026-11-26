// Thanh phân trang dùng chung. pagination = { page, totalPages, total }
export default function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages } = pagination;

  // Hiển thị tối đa 5 số trang xung quanh trang hiện tại
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = [];
  for (let i = start; i <= Math.min(totalPages, start + 4); i++) pages.push(i);

  const Item = ({ p, label, disabled, active }) => (
    <li className={`page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}`}>
      <button type="button" className="page-link" onClick={() => onChange(p)} disabled={disabled}>{label ?? p}</button>
    </li>
  );

  return (
    <nav className="d-flex justify-content-center mt-4">
      <ul className="pagination mb-0">
        <Item p={1} label={<i className="bi bi-chevron-double-left" />} disabled={page === 1} />
        <Item p={page - 1} label={<i className="bi bi-chevron-left" />} disabled={page === 1} />
        {pages.map((p) => <Item key={p} p={p} active={p === page} />)}
        <Item p={page + 1} label={<i className="bi bi-chevron-right" />} disabled={page === totalPages} />
        <Item p={totalPages} label={<i className="bi bi-chevron-double-right" />} disabled={page === totalPages} />
      </ul>
    </nav>
  );
}
