// Liên hệ khách gửi: xem, đánh dấu đã đọc, xoá, tìm kiếm, lọc, sắp xếp
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Modal from '../../components/admin/Modal';
import SortTh from '../../components/admin/SortTh';
import SearchBox from '../../components/admin/SearchBox';
import ListFooter from '../../components/admin/ListFooter';
import useQueryParams from '../../hooks/useQueryParams';
import { formatDate } from '../../utils/format';

export default function AdminContacts() {
  const [params, setParams] = useQueryParams({ page: '1', limit: '10', sort: 'createdAt', order: 'desc' });
  const [data, setData] = useState(null);
  const [viewing, setViewing] = useState(null);

  const load = () => api.get('/admin/contacts', { params }).then((r) => setData(r.data));
  useEffect(() => { load(); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = async (c) => {
    setViewing(c);
    if (!c.isRead) {
      await api.put(`/admin/contacts/${c.id}/read`, { isRead: true });
      load();
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm('Xoá liên hệ này?')) return;
    try {
      await api.delete(`/admin/contacts/${c.id}`);
      toast.success('Đã xoá');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <h4 className="fw-bold mb-3">Liên hệ</h4>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-4"><SearchBox value={params.q} onSearch={(q) => setParams({ q })} placeholder="Tên, email, nội dung..." /></div>
            <div className="col-md-3">
              <select className="form-select form-select-sm" value={params.isRead || ''} onChange={(e) => setParams({ isRead: e.target.value })}>
                <option value="">Tất cả</option>
                <option value="false">Chưa đọc</option>
                <option value="true">Đã đọc</option>
              </select>
            </div>
          </div>
          {!data ? <Loading /> : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <SortTh field="name" label="Người gửi" params={params} setParams={setParams} />
                    <th>Chủ đề</th>
                    <th>Nội dung</th>
                    <SortTh field="createdAt" label="Thời gian" params={params} setParams={setParams} />
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((c) => (
                    <tr key={c.id} className={c.isRead ? '' : 'fw-semibold'}>
                      <td>{!c.isRead && <span className="badge bg-danger me-1">Mới</span>}{c.name}<div className="small text-secondary fw-normal">{c.email}</div></td>
                      <td>{c.subject}</td>
                      <td className="small text-truncate" style={{ maxWidth: 300 }}>{c.message}</td>
                      <td className="small text-nowrap">{formatDate(c.createdAt)}</td>
                      <td className="text-nowrap">
                        <button type="button" className="btn btn-sm btn-outline-primary me-1" onClick={() => open(c)}><i className="bi bi-eye" /></button>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c)}><i className="bi bi-trash" /></button>
                      </td>
                    </tr>
                  ))}
                  {data.items.length === 0 && <tr><td colSpan="5" className="text-center text-secondary py-4">Không có liên hệ</td></tr>}
                </tbody>
              </table>
            </div>
          )}
          <ListFooter pagination={data?.pagination} params={params} setParams={setParams} />
        </div>
      </div>

      <Modal
        show={Boolean(viewing)}
        title={viewing?.subject || 'Liên hệ'}
        onClose={() => setViewing(null)}
        footer={viewing && <a className="btn btn-primary" href={`mailto:${viewing.email}?subject=Re: ${viewing.subject || 'Liên hệ ITshop'}`}><i className="bi bi-reply me-1" />Trả lời qua email</a>}
      >
        {viewing && (
          <>
            <div className="small text-secondary mb-2">{viewing.name} · {viewing.email} · {viewing.phone} · {formatDate(viewing.createdAt)}</div>
            <p style={{ whiteSpace: 'pre-line' }}>{viewing.message}</p>
          </>
        )}
      </Modal>
    </>
  );
}
