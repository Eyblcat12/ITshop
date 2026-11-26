// Hook lưu bộ lọc / trang / sắp xếp của danh sách lên URL (?page=2&sort=price...)
// -> F5 hay chia sẻ link vẫn giữ nguyên trạng thái danh sách
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function useQueryParams(defaults = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Gộp giá trị mặc định với giá trị trên URL
  const params = useMemo(() => {
    const obj = { ...defaults };
    searchParams.forEach((value, key) => { obj[key] = value; });
    return obj;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Cập nhật 1 hoặc nhiều tham số. Đổi bộ lọc thì quay về trang 1
  const setParams = useCallback((changes, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) next.delete(key);
      else next.set(key, value);
    });
    if (resetPage && !('page' in changes)) next.delete('page');
    setSearchParams(next);
  }, [searchParams, setSearchParams]);

  const reset = useCallback(() => setSearchParams(new URLSearchParams()), [setSearchParams]);

  return [params, setParams, reset];
}
