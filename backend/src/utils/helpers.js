// Các hàm tiện ích dùng chung

// Lỗi có kèm mã HTTP, ném ra trong controller sẽ được errorHandler bắt
class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Bọc hàm async để lỗi tự chuyển sang middleware xử lý lỗi (khỏi phải try/catch mỗi chỗ)
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Đọc tham số phân trang + sắp xếp từ query string.
 * vd: ?page=2&limit=12&sort=price&order=asc
 * allowedSort: danh sách cột được phép sắp xếp (tránh người dùng truyền cột lạ)
 */
function getPaging(query, allowedSort = ['createdAt'], defaultSort = 'createdAt') {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const sort = allowedSort.includes(query.sort) ? query.sort : defaultSort;
  const order = String(query.order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  return { page, limit, offset: (page - 1) * limit, sort, order };
}

// Định dạng kết quả trả về cho danh sách có phân trang
function pagedResult({ rows, count }, page, limit) {
  return {
    items: rows,
    pagination: { page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) },
  };
}

// Chuyển "Laptop Gaming Asus" -> "laptop-gaming-asus" (bỏ dấu tiếng Việt)
function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Định dạng tiền VNĐ, vd 15000000 -> "15.000.000 ₫"
const formatVND = (n) => `${Number(n || 0).toLocaleString('vi-VN')} ₫`;

module.exports = { AppError, asyncHandler, getPaging, pagedResult, slugify, formatVND };
