// Chân bảng: tổng số bản ghi + chọn số dòng / trang + phân trang
import Pagination from '../Pagination';

export default function ListFooter({ pagination, params, setParams }) {
  if (!pagination) return null;
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
      <div className="small text-secondary d-flex align-items-center gap-2">
        Tổng {pagination.total} bản ghi ·
        <select className="form-select form-select-sm" style={{ width: 'auto' }} value={params.limit} onChange={(e) => setParams({ limit: e.target.value })}>
          {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n} / trang</option>)}
        </select>
      </div>
      <div style={{ marginTop: '-1.5rem' }}><Pagination pagination={pagination} onChange={(page) => setParams({ page }, { resetPage: false })} /></div>
    </div>
  );
}
