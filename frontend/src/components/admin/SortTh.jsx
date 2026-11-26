// Tiêu đề cột bảng có thể bấm để sắp xếp (tăng / giảm)
export default function SortTh({
  field, label, params, setParams, className = '',
}) {
  const active = params.sort === field;
  const nextOrder = active && params.order === 'asc' ? 'desc' : 'asc';
  let icon = 'bi-arrow-down-up text-secondary opacity-50';
  if (active) icon = params.order === 'asc' ? 'bi-sort-up' : 'bi-sort-down';

  return (
    <th className={`sortable ${className}`} onClick={() => setParams({ sort: field, order: nextOrder })}>
      {label} <i className={`bi ${icon}`} />
    </th>
  );
}
