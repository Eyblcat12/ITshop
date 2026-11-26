// Dashboard: số liệu tổng quan + biểu đồ doanh thu theo ngày / tuần / tháng
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, ComposedChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import api from '../../api/client';
import Loading from '../../components/Loading';
import { StatusBadge } from '../../components/OrderView';
import { formatDate, formatVND, ORDER_STATUS } from '../../utils/format';

const STATUS_COLORS = {
  pending: '#ffc107', preparing: '#0dcaf0', shipping: '#0d6efd', delivered: '#20c997', completed: '#198754', cancelled: '#dc3545',
};

// Rút gọn số tiền trên trục: 15000000 -> 15tr
const shortMoney = (v) => {
  if (v >= 1e9) return `${(v / 1e9).toFixed(1)}tỷ`;
  if (v >= 1e6) return `${Math.round(v / 1e6)}tr`;
  return v;
};

// Nhãn hiển thị của mốc thời gian
function periodLabel(type, period) {
  if (type === 'month') { const [y, m] = period.split('-'); return `T${Number(m)}/${y.slice(2)}`; }
  const [, m, d] = period.split('-');
  return type === 'week' ? `Tuần ${d}/${m}` : `${d}/${m}`;
}

function StatCard({ icon, color, label, value, sub }) {
  return (
    <div className="card border-0 shadow-sm stat-card h-100">
      <div className="card-body d-flex align-items-center">
        <div className={`stat-icon bg-${color}-subtle text-${color} me-3`}><i className={`bi bi-${icon}`} /></div>
        <div>
          <div className="small text-secondary">{label}</div>
          <div className="fs-5 fw-bold">{value}</div>
          {sub && <div className="small text-secondary">{sub}</div>}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [type, setType] = useState('day');
  const [range, setRange] = useState({ from: '', to: '' });
  const [revenue, setRevenue] = useState(null);

  useEffect(() => {
    api.get('/admin/stats/overview').then((r) => setOverview(r.data));
  }, []);

  useEffect(() => {
    setRevenue(null);
    api.get('/admin/stats/revenue', { params: { type, ...range } }).then((r) => setRevenue(r.data));
  }, [type, range]);

  if (!overview) return <Loading />;

  const pieData = Object.entries(overview.statusCounts).map(([k, v]) => ({ name: ORDER_STATUS[k].label, value: v, key: k }));

  return (
    <>
      <h4 className="fw-bold mb-3">Thống kê</h4>
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3"><StatCard icon="cash-stack" color="success" label="Doanh thu hôm nay" value={formatVND(overview.todayRevenue)} /></div>
        <div className="col-sm-6 col-xl-3"><StatCard icon="calendar-month" color="primary" label="Doanh thu tháng này" value={formatVND(overview.monthRevenue)} sub={`Tổng: ${formatVND(overview.totalRevenue)}`} /></div>
        <div className="col-sm-6 col-xl-3"><StatCard icon="receipt" color="warning" label="Tổng đơn hàng" value={overview.totalOrders} sub={`${overview.pendingOrders} đơn chờ xác nhận`} /></div>
        <div className="col-sm-6 col-xl-3"><StatCard icon="people" color="info" label="Khách hàng / Sản phẩm" value={`${overview.totalCustomers} / ${overview.totalProducts}`} /></div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h6 className="fw-bold mb-0">Doanh thu theo {type === 'day' ? 'ngày' : type === 'week' ? 'tuần' : 'tháng'}</h6>
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <div className="btn-group btn-group-sm">
                {[['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng']].map(([k, l]) => (
                  <button key={k} type="button" className={`btn ${type === k ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setType(k)}>{l}</button>
                ))}
              </div>
              <input type="date" className="form-control form-control-sm" style={{ width: 150 }} value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
              <span>→</span>
              <input type="date" className="form-control form-control-sm" style={{ width: 150 }} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
              {(range.from || range.to) && <button type="button" className="btn btn-sm btn-link" onClick={() => setRange({ from: '', to: '' })}>Mặc định</button>}
            </div>
          </div>
          {!revenue ? <Loading /> : (
            <>
              <div className="small text-secondary mb-2">
                Từ {formatDate(revenue.from, false)} đến {formatDate(revenue.to, false)}:
                {' '}<b className="text-success">{formatVND(revenue.totalRevenue)}</b> từ <b>{revenue.totalOrders}</b> đơn
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <ComposedChart data={revenue.data.map((d) => ({ ...d, label: periodLabel(type, d.period) }))}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" fontSize={12} />
                  <YAxis yAxisId="left" tickFormatter={shortMoney} fontSize={12} />
                  <YAxis yAxisId="right" orientation="right" allowDecimals={false} fontSize={12} />
                  <Tooltip formatter={(v, name) => (name === 'Doanh thu' ? formatVND(v) : v)} />
                  <Legend />
                  <Bar yAxisId="left" dataKey="revenue" name="Doanh thu" fill="#0d6efd" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="orders" name="Số đơn" stroke="#fd7e14" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </>
          )}
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold">Đơn hàng theo trạng thái</h6>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                    {pieData.map((d) => <Cell key={d.key} fill={STATUS_COLORS[d.key]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold">Top sản phẩm bán chạy</h6>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={overview.topProducts} layout="vertical" margin={{ left: 10 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="productName" width={120} fontSize={11} tickFormatter={(v) => (v.length > 18 ? `${v.slice(0, 18)}…` : v)} />
                  <Tooltip />
                  <Bar dataKey="quantity" name="Đã bán" fill="#198754" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between"><h6 className="fw-bold">Đơn hàng mới</h6><Link to="/admin/orders" className="small">Xem tất cả</Link></div>
              <ul className="list-group list-group-flush">
                {overview.recentOrders.map((o) => (
                  <li key={o.id} className="list-group-item px-0 d-flex justify-content-between align-items-center">
                    <div className="small">
                      <Link to={`/admin/orders/${o.id}`} className="fw-semibold">{o.code}</Link>
                      <div className="text-secondary">{o.customerName} · {formatDate(o.createdAt)}</div>
                    </div>
                    <div className="text-end small">
                      <div className="fw-semibold">{formatVND(o.total)}</div>
                      <StatusBadge status={o.status} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
