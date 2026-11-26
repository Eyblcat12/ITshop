// Sinh ảnh minh hoạ sản phẩm dạng SVG (để project chạy offline, không phụ thuộc ảnh trên mạng).
// Khi demo có thể thay bằng ảnh thật qua trang quản trị (upload file hoặc dán link ảnh).
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', '..', 'public', 'images', 'products');

// Hình vẽ thiết bị theo loại (toạ độ trong khung 600x600)
const SHAPES = {
  laptop: `
    <rect x="130" y="150" width="340" height="220" rx="14" fill="#1f2937"/>
    <rect x="145" y="165" width="310" height="190" rx="6" fill="url(#screen)"/>
    <path d="M90 385 H510 L480 420 H120 Z" fill="#9ca3af"/>
    <rect x="260" y="385" width="80" height="8" rx="4" fill="#6b7280"/>`,
  phone: `
    <rect x="215" y="110" width="170" height="340" rx="30" fill="#111827"/>
    <rect x="227" y="125" width="146" height="310" rx="22" fill="url(#screen)"/>
    <rect x="275" y="133" width="50" height="12" rx="6" fill="#111827"/>`,
  tablet: `
    <rect x="150" y="110" width="300" height="360" rx="26" fill="#111827"/>
    <rect x="165" y="125" width="270" height="330" rx="14" fill="url(#screen)"/>`,
  headphone: `
    <path d="M170 330 V280 A130 130 0 0 1 430 280 V330" fill="none" stroke="#111827" stroke-width="26" stroke-linecap="round"/>
    <rect x="140" y="300" width="70" height="120" rx="30" fill="#111827"/>
    <rect x="390" y="300" width="70" height="120" rx="30" fill="#111827"/>
    <rect x="152" y="315" width="46" height="90" rx="20" fill="url(#screen)"/>
    <rect x="402" y="315" width="46" height="90" rx="20" fill="url(#screen)"/>`,
  watch: `
    <rect x="250" y="90" width="100" height="90" rx="20" fill="#374151"/>
    <rect x="250" y="380" width="100" height="90" rx="20" fill="#374151"/>
    <rect x="215" y="170" width="170" height="220" rx="44" fill="#111827"/>
    <rect x="230" y="185" width="140" height="190" rx="34" fill="url(#screen)"/>
    <rect x="385" y="235" width="14" height="40" rx="6" fill="#6b7280"/>`,
  monitor: `
    <rect x="100" y="130" width="400" height="250" rx="12" fill="#111827"/>
    <rect x="114" y="144" width="372" height="222" rx="4" fill="url(#screen)"/>
    <rect x="280" y="380" width="40" height="60" fill="#4b5563"/>
    <rect x="210" y="435" width="180" height="16" rx="8" fill="#374151"/>`,
  keyboard: `
    <rect x="90" y="240" width="420" height="150" rx="18" fill="#111827"/>
    ${Array.from({ length: 4 }, (_, r) => Array.from({ length: 12 }, (__, c) => `<rect x="${108 + c * 33}" y="${256 + r * 31}" width="26" height="24" rx="5" fill="url(#screen)" opacity="0.9"/>`).join('')).join('')}`,
  accessory: `
    <rect x="235" y="150" width="130" height="220" rx="60" fill="#111827"/>
    <rect x="292" y="170" width="16" height="50" rx="8" fill="url(#screen)"/>
    <line x1="300" y1="150" x2="300" y2="260" stroke="#374151" stroke-width="4"/>
    <path d="M300 370 C300 440 420 430 430 480" fill="none" stroke="#111827" stroke-width="10" stroke-linecap="round"/>`,
};

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Chia tên dài thành tối đa 2 dòng
function splitName(name) {
  if (name.length <= 24) return [name];
  const words = name.split(' ');
  let line1 = '';
  while (words.length && (`${line1} ${words[0]}`).trim().length <= 24) line1 = `${line1} ${words.shift()}`.trim();
  return [line1, words.join(' ').slice(0, 28)];
}

function productSvg({ name, brand, shape, colors }) {
  const [c1, c2] = colors;
  const lines = splitName(name);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#e2e8f0"/></linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  <circle cx="300" cy="280" r="210" fill="${c1}" opacity="0.08"/>
  ${SHAPES[shape] || SHAPES.accessory}
  <text x="300" y="${lines.length > 1 ? 505 : 520}" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700" fill="#0f172a" text-anchor="middle">${escape(lines[0])}</text>
  ${lines[1] ? `<text x="300" y="542" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="600" fill="#0f172a" text-anchor="middle">${escape(lines[1])}</text>` : ''}
  <text x="300" y="70" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="${c1}" text-anchor="middle" letter-spacing="4">${escape(String(brand).toUpperCase())}</text>
</svg>`;
}

// Tạo file ảnh, trả về đường dẫn dùng trong DB
function writeProductImage(slug, info) {
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${slug}.svg`), productSvg(info));
  return `/images/products/${slug}.svg`;
}

module.exports = { writeProductImage };
