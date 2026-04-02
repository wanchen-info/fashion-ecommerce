const express = require('express');
const crypto  = require('crypto');
const path    = require('path');
const { db, getProducts, getProduct, createOrder, getOrder, getOrders, updateOrderStatus, getStats } = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || `http://localhost:${PORT}`;

// ── 綠界 ECPay 沙箱設定 ──────────────────────────────────────────────────────
// 以下為綠界官方公開的測試商店帳號，僅限測試使用，不會真實扣款
// 測試信用卡：4311-9522-2222-2222  到期：任意未過期  CVV：任意3碼
const ECPAY = {
  merchantID : '2000132',
  hashKey    : '5294y06JbISpM5x9',
  hashIV     : 'v77hoKGq4kWxNNIS',
  paymentURL : 'https://payment-stage.ecpay.com.tw/Cashier/AioCheckout/V5',
};
// ─────────────────────────────────────────────────────────────────────────────

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ══════════════════════════════════════════════════════
//  公開 API
// ══════════════════════════════════════════════════════

// 商品列表
app.get('/api/products', (req, res) => {
  res.json(getProducts(req.query));
});

// 單一商品
app.get('/api/products/:id', (req, res) => {
  const p = getProduct(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

// 單一訂單（給 order-result.html 用）
app.get('/api/orders/:id', (req, res) => {
  const o = getOrder(req.params.id);
  if (!o) return res.status(404).json({ error: 'Not found' });
  res.json({ ...o, items: JSON.parse(o.items_json) });
});

// 建立訂單
app.post('/api/orders', (req, res) => {
  const { customer, items, payment, coupon, total, subtotal, discount } = req.body;
  if (!customer?.name || !customer?.phone || !customer?.city || !customer?.address)
    return res.status(400).json({ error: '請填寫完整收件資訊' });
  if (!items?.length)
    return res.status(400).json({ error: '購物車是空的' });
  const result = createOrder({ customer, items, payment, coupon, total, subtotal, discount });
  res.json({ ...result, success: true });
});

// 導向綠界付款頁（GET → 自動 POST form）
app.get('/checkout/ecpay/:orderId', (req, res) => {
  const order = getOrder(req.params.orderId);
  if (!order) return res.status(404).send('訂單不存在');

  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const tradeDate =
    `${now.getFullYear()}/${pad(now.getMonth()+1)}/${pad(now.getDate())} ` +
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const items = JSON.parse(order.items_json);
  const itemNames = items.map(i => `${i.name} x${i.qty}`).join('#');

  const params = {
    MerchantID       : ECPAY.merchantID,
    MerchantTradeNo  : order.merchant_trade_no,
    MerchantTradeDate: tradeDate,
    PaymentType      : 'aio',
    TotalAmount      : order.total,
    TradeDesc        : 'MODÉ%20%E6%99%82%E5%B0%9A%E8%B3%BC%E7%89%A9',
    ItemName         : itemNames,
    ReturnURL        : `${HOST}/api/ecpay/callback`,
    OrderResultURL   : `${HOST}/order-result.html?id=${order.id}`,
    ChoosePayment    : 'ALL',
    EncryptType      : 1,
  };
  params.CheckMacValue = genCheckMacValue(params);

  const inputs = Object.entries(params)
    .map(([k, v]) => `<input type="hidden" name="${k}" value="${v}">`)
    .join('');

  res.send(`<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<style>body{font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#fafaf9}
.box{text-align:center;color:#57534e}.spinner{width:40px;height:40px;border:3px solid #e7e5e4;border-top-color:#8b5e3c;border-radius:50%;animation:spin .8s linear infinite;margin:0 auto 16px}
@keyframes spin{to{transform:rotate(360deg)}}</style></head>
<body><div class="box"><div class="spinner"></div><p>正在導向綠界付款頁面...</p><p style="font-size:.8rem;color:#a8a29e">測試信用卡：4311-9522-2222-2222</p></div>
<form id="f" method="POST" action="${ECPAY.paymentURL}">${inputs}</form>
<script>setTimeout(()=>document.getElementById('f').submit(),800)</script>
</body></html>`);
});

// 綠界付款結果回呼（POST from ECPay）
app.post('/api/ecpay/callback', (req, res) => {
  const { MerchantTradeNo, RtnCode, TradeNo, CheckMacValue: recv } = req.body;
  const clone = { ...req.body };
  delete clone.CheckMacValue;
  if (genCheckMacValue(clone) !== recv) return res.send('0|CheckMacValue Error');
  if (RtnCode === '1') {
    db.prepare(`UPDATE orders SET status='confirmed',payment_status='paid',ecpay_trade_no=?,updated_at=datetime('now') WHERE merchant_trade_no=?`)
      .run(TradeNo, MerchantTradeNo);
  }
  res.send('1|OK');
});

// ══════════════════════════════════════════════════════
//  後台 Admin API
// ══════════════════════════════════════════════════════

app.get('/api/admin/stats', (_req, res) => res.json(getStats()));

app.get('/api/admin/orders', (req, res) => {
  const { status, page=1, limit=50 } = req.query;
  res.json(getOrders({ status, page: +page, limit: +limit }));
});

app.put('/api/admin/orders/:id/status', (req, res) => {
  updateOrderStatus(req.params.id, req.body.status);
  res.json({ success: true });
});

app.get('/api/admin/products', (_req, res) => res.json(getProducts()));

// ══════════════════════════════════════════════════════
//  ECPay CheckMacValue 計算
// ══════════════════════════════════════════════════════
function genCheckMacValue(params) {
  const sorted = Object.entries(params)
    .filter(([k]) => k !== 'CheckMacValue')
    .sort(([a], [b]) => a.toLowerCase().localeCompare(b.toLowerCase()))
    .map(([k, v]) => `${k}=${v}`)
    .join('&');

  let raw = `HashKey=${ECPAY.hashKey}&${sorted}&HashIV=${ECPAY.hashIV}`;

  // 綠界 URL encode 規則（參考官方文件）
  raw = encodeURIComponent(raw).toLowerCase()
    .replace(/%2d/g,'-').replace(/%5f/g,'_').replace(/%2e/g,'.')
    .replace(/%21/g,'!').replace(/%2a/g,'*').replace(/%28/g,'(').replace(/%29/g,')');

  return crypto.createHash('sha256').update(raw).digest('hex').toUpperCase();
}

app.listen(PORT, () => {
  console.log('');
  console.log('🛍️  MODÉ 購物伺服器啟動');
  console.log(`   前台：http://localhost:${PORT}/`);
  console.log(`   後台：http://localhost:${PORT}/dashboard.html`);
  console.log('');
  console.log('💳 綠界測試信用卡：4311-9522-2222-2222');
  console.log('   到期日：任意未過期月份  CVV：任意 3 碼');
  console.log('');
});
