// Sản phẩm: danh sách (tìm kiếm, lọc, sắp xếp, phân trang), chi tiết, thêm/sửa/xoá
const { Op, fn, col, where: sqlWhere, literal } = require('sequelize');
const { Product, Category, OrderItem } = require('../models');
const { AppError, asyncHandler, getPaging, pagedResult, slugify } = require('../utils/helpers');

// Giá thực tế = giá khuyến mãi nếu có, ngược lại là giá bán
const effectivePrice = fn('COALESCE', col('Product.salePrice'), col('Product.price'));

// Tạo điều kiện WHERE từ query string - dùng chung cho trang khách và trang admin
async function buildFilter(query, { includeHidden = false } = {}) {
  const conditions = [];
  if (!includeHidden) conditions.push({ isActive: true });

  // Tìm theo tên sản phẩm hoặc thương hiệu
  if (query.q) {
    conditions.push({ [Op.or]: [{ name: { [Op.like]: `%${query.q}%` } }, { brand: { [Op.like]: `%${query.q}%` } }] });
  }
  // Lọc theo danh mục (id hoặc slug)
  if (query.categoryId) conditions.push({ categoryId: query.categoryId });
  if (query.category) {
    const cat = await Category.findOne({ where: { slug: query.category } });
    conditions.push({ categoryId: cat ? cat.id : -1 });
  }
  if (query.brand) conditions.push({ brand: query.brand });
  // Lọc theo khoảng giá (theo giá thực tế)
  if (query.minPrice) conditions.push(sqlWhere(effectivePrice, { [Op.gte]: Number(query.minPrice) }));
  if (query.maxPrice) conditions.push(sqlWhere(effectivePrice, { [Op.lte]: Number(query.maxPrice) }));
  // Chỉ sản phẩm đang giảm giá
  if (query.onSale === 'true') conditions.push({ salePrice: { [Op.ne]: null } });
  // Bộ lọc cho admin
  if (includeHidden && query.isActive !== undefined && query.isActive !== '') {
    conditions.push({ isActive: query.isActive === 'true' });
  }
  if (query.stock === 'out') conditions.push({ stock: 0 });
  if (query.stock === 'low') conditions.push({ stock: { [Op.between]: [1, 5] } });
  if (query.stock === 'in') conditions.push({ stock: { [Op.gt]: 0 } });

  return { [Op.and]: conditions };
}

// Chuyển tham số sort thành ORDER BY
function buildOrder(sort, order) {
  switch (sort) {
    case 'price': return [[effectivePrice, order]];
    case 'name': return [['name', order]];
    case 'sold': return [['sold', order]];
    case 'stock': return [['stock', order]];
    case 'discount': return [[literal('(Product.price - COALESCE(Product.salePrice, Product.price))'), order]];
    default: return [['createdAt', order]];
  }
}

const SORTS = ['createdAt', 'price', 'name', 'sold', 'stock', 'discount'];

// GET /api/products  - danh sách cho khách
const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, SORTS);
  const result = await Product.findAndCountAll({
    where: await buildFilter(req.query),
    include: [{ model: Category, attributes: ['id', 'name', 'slug'] }],
    order: buildOrder(sort, order),
    limit, offset,
  });
  res.json(pagedResult(result, page, limit));
});

// GET /api/products/brands  - danh sách thương hiệu để làm bộ lọc
const listBrands = asyncHandler(async (req, res) => {
  const rows = await Product.findAll({
    attributes: [[fn('DISTINCT', col('brand')), 'brand']],
    where: { isActive: true, brand: { [Op.ne]: null } },
    order: [['brand', 'ASC']],
    raw: true,
  });
  res.json(rows.map((r) => r.brand));
});

// GET /api/products/:slugOrId  - chi tiết + sản phẩm liên quan
const getProduct = asyncHandler(async (req, res) => {
  const key = req.params.slugOrId;
  const product = await Product.findOne({
    where: { [Op.or]: [{ slug: key }, { id: Number(key) || 0 }], isActive: true },
    include: [{ model: Category, attributes: ['id', 'name', 'slug'] }],
  });
  if (!product) throw new AppError(404, 'Không tìm thấy sản phẩm');
  const related = await Product.findAll({
    where: { categoryId: product.categoryId, id: { [Op.ne]: product.id }, isActive: true },
    limit: 4,
    order: [['sold', 'DESC']],
  });
  res.json({ product, related });
});

// ================== ADMIN ==================

// GET /api/admin/products
const adminListProducts = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, SORTS);
  const result = await Product.findAndCountAll({
    where: await buildFilter(req.query, { includeHidden: true }),
    include: [{ model: Category, attributes: ['id', 'name'] }],
    order: buildOrder(sort, order),
    limit, offset,
  });
  res.json(pagedResult(result, page, limit));
});

// GET /api/admin/products/:id
const adminGetProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id, { include: Category });
  if (!product) throw new AppError(404, 'Không tìm thấy sản phẩm');
  res.json(product);
});

// Đọc dữ liệu từ form (multipart) và kiểm tra hợp lệ
function readProductBody(req) {
  const b = req.body;
  const data = {
    name: (b.name || '').trim(),
    brand: b.brand || null,
    price: Number(b.price),
    salePrice: b.salePrice === '' || b.salePrice === undefined || b.salePrice === null ? null : Number(b.salePrice),
    stock: Number(b.stock) || 0,
    description: b.description || '',
    categoryId: b.categoryId ? Number(b.categoryId) : null,
    isActive: b.isActive === undefined ? true : b.isActive === 'true' || b.isActive === true,
  };
  if (!data.name) throw new AppError(400, 'Tên sản phẩm không được để trống');
  if (!data.price || data.price <= 0) throw new AppError(400, 'Giá bán phải lớn hơn 0');
  if (data.salePrice !== null && (data.salePrice <= 0 || data.salePrice >= data.price)) {
    throw new AppError(400, 'Giá khuyến mãi phải lớn hơn 0 và nhỏ hơn giá bán');
  }
  if (data.stock < 0) throw new AppError(400, 'Số lượng tồn kho không hợp lệ');
  if (!data.categoryId) throw new AppError(400, 'Vui lòng chọn danh mục');
  // Ảnh: ưu tiên file upload, nếu không thì dùng link ảnh nhập vào
  if (req.file) data.image = `/uploads/${req.file.filename}`;
  else if (b.image !== undefined) data.image = b.image || null;
  return data;
}

// Tạo slug không trùng
async function uniqueSlug(name, excludeId) {
  const base = slugify(name);
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Product.findOne({ where: { slug, ...(excludeId ? { id: { [Op.ne]: excludeId } } : {}) } })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

// POST /api/admin/products
const createProduct = asyncHandler(async (req, res) => {
  const data = readProductBody(req);
  data.slug = await uniqueSlug(data.name);
  const product = await Product.create(data);
  res.status(201).json(product);
});

// PUT /api/admin/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new AppError(404, 'Không tìm thấy sản phẩm');
  const data = readProductBody(req);
  if (data.name !== product.name) data.slug = await uniqueSlug(data.name, product.id);
  await product.update(data);
  res.json(product);
});

// DELETE /api/admin/products/:id
// Nếu sản phẩm đã có trong đơn hàng thì chỉ ẩn đi (để giữ lịch sử), ngược lại xoá hẳn
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new AppError(404, 'Không tìm thấy sản phẩm');
  const used = await OrderItem.count({ where: { productId: product.id } });
  if (used > 0) {
    await product.update({ isActive: false });
    return res.json({ message: 'Sản phẩm đã có đơn hàng nên được chuyển sang trạng thái ẩn' });
  }
  await product.destroy();
  res.json({ message: 'Đã xoá sản phẩm' });
});

module.exports = {
  listProducts, listBrands, getProduct, adminListProducts, adminGetProduct, createProduct, updateProduct, deleteProduct,
};
