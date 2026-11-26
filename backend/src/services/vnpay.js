// Tích hợp cổng thanh toán VNPay (môi trường sandbox) theo tài liệu chính thức:
// https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html
const crypto = require('crypto');
const qs = require('qs');
const config = require('../config');

const isConfigured = () => Boolean(config.vnpay.tmnCode && config.vnpay.hashSecret);

// Sắp xếp tham số theo key (A-Z) và encode giá trị - VNPay yêu cầu để tạo chữ ký
function sortObject(obj) {
  const sorted = {};
  Object.keys(obj).sort().forEach((key) => {
    sorted[key] = encodeURIComponent(obj[key]).replace(/%20/g, '+');
  });
  return sorted;
}

// Ký dữ liệu bằng HMAC-SHA512 với secret key
function sign(params) {
  const signData = qs.stringify(sortObject(params), { encode: false });
  return crypto.createHmac('sha512', config.vnpay.hashSecret).update(Buffer.from(signData, 'utf-8')).digest('hex');
}

// Định dạng thời gian yyyyMMddHHmmss theo giờ Việt Nam
function vnTime(date = new Date()) {
  const d = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`;
}

/**
 * Tạo URL chuyển hướng người dùng sang trang thanh toán VNPay
 * @param {string} txnRef  mã giao dịch duy nhất của hệ thống
 * @param {number} amount  số tiền (VNĐ)
 * @param {string} orderInfo nội dung thanh toán
 * @param {string} ipAddr  IP của khách
 */
function createPaymentUrl({ txnRef, amount, orderInfo, ipAddr }) {
  const params = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: config.vnpay.tmnCode,
    vnp_Locale: 'vn',
    vnp_CurrCode: 'VND',
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: 'other',
    vnp_Amount: amount * 100, // VNPay yêu cầu nhân 100
    vnp_ReturnUrl: `${config.serverUrl}/api/payments/vnpay-return`,
    vnp_IpAddr: ipAddr || '127.0.0.1',
    vnp_CreateDate: vnTime(),
  };
  const secureHash = sign(params);
  return `${config.vnpay.url}?${qs.stringify(sortObject(params), { encode: false })}&vnp_SecureHash=${secureHash}`;
}

// Kiểm tra chữ ký VNPay gửi về có hợp lệ không (chống giả mạo kết quả thanh toán)
function verifyReturn(query) {
  const params = { ...query };
  const secureHash = params.vnp_SecureHash;
  delete params.vnp_SecureHash;
  delete params.vnp_SecureHashType;
  return Boolean(secureHash) && sign(params) === secureHash;
}

module.exports = { isConfigured, createPaymentUrl, verifyReturn };
