// Danh mục sản phẩm
const { Op } = require('sequelize');
const { Category, Product } = require('../models');
const { AppError, asyncHandler, getPaging, pagedResult, slugify } = require('../utils/helpers');

// GET /api/categories  - toàn bộ danh mục (cho menu, bộ lọc), kèm số sản phẩm đang bán
const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.findAll({
    attributes: {
      include: [[
        Category.sequelize.literal('(SELECT COUNT(*) FROM products p WHERE p.categoryId = Category.id AND p.isActive = 1)'),
        'productCount',
      ]],
    },
    order: [['name', 'ASC']],
  });
  res.json(categories);
});

// GET /api/admin/categories  - có phân trang, tìm kiếm, sắp xếp
const adminListCategories = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, ['name', 'createdAt', 'productCount'], 'createdAt');
  const where = req.query.q ? { name: { [Op.like]: `%${req.query.q}%` } } : {};
  const countLiteral = Category.sequelize.literal('(SELECT COUNT(*) FROM products p WHERE p.categoryId = Category.id)');
  const result = await Category.findAndCountAll({
    where,
    attributes: { include: [[countLiteral, 'productCount']] },
    order: [[sort === 'productCount' ? countLiteral : sort, order]],
    limit, offset,
  });
  res.json(pagedResult(result, page, limit));
});

function readBody(body) {
  const name = (body.name || '').trim();
  if (!name) throw new AppError(400, 'Tên danh mục không được để trống');
  return { name, slug: slugify(name), description: body.description || '', icon: body.icon || 'grid' };
}

// POST /api/admin/categories
const createCategory = asyncHandler(async (req, res) => {
  const data = readBody(req.body);
  if (await Category.findOne({ where: { [Op.or]: [{ name: data.name }, { slug: data.slug }] } })) {
    throw new AppError(400, 'Danh mục đã tồn tại');
  }
  res.status(201).json(await Category.create(data));
});

// PUT /api/admin/categories/:id
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw new AppError(404, 'Không tìm thấy danh mục');
  const data = readBody(req.body);
  const dup = await Category.findOne({
    where: { id: { [Op.ne]: category.id }, [Op.or]: [{ name: data.name }, { slug: data.slug }] },
  });
  if (dup) throw new AppError(400, 'Tên danh mục đã tồn tại');
  await category.update(data);
  res.json(category);
});

// DELETE /api/admin/categories/:id  - không cho xoá nếu còn sản phẩm
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw new AppError(404, 'Không tìm thấy danh mục');
  const count = await Product.count({ where: { categoryId: category.id } });
  if (count > 0) throw new AppError(400, `Danh mục đang có ${count} sản phẩm, không thể xoá`);
  await category.destroy();
  res.json({ message: 'Đã xoá danh mục' });
});

module.exports = { listCategories, adminListCategories, createCategory, updateCategory, deleteCategory };
