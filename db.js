// Node.js v22.5+ 內建 SQLite，不需要任何 npm 套件
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs   = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const db = new DatabaseSync(path.join(dataDir, 'shop.db'));

// ===== Schema =====
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, brand TEXT NOT NULL, category TEXT NOT NULL,
    price INTEGER NOT NULL, original_price INTEGER, badge TEXT,
    description TEXT, stock INTEGER DEFAULT 50,
    images TEXT NOT NULL, colors TEXT NOT NULL, sizes TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    merchant_trade_no TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL, customer_phone TEXT NOT NULL,
    customer_email TEXT DEFAULT '', city TEXT NOT NULL,
    zip TEXT DEFAULT '', address TEXT NOT NULL, note TEXT DEFAULT '',
    payment_method TEXT NOT NULL,
    subtotal INTEGER NOT NULL, shipping INTEGER DEFAULT 0,
    discount INTEGER DEFAULT 0, total INTEGER NOT NULL,
    coupon_code TEXT DEFAULT '',
    status TEXT DEFAULT 'pending',
    payment_status TEXT DEFAULT 'unpaid',
    ecpay_trade_no TEXT DEFAULT '',
    items_json TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
`);

// ===== Seed Products =====
const PRODUCTS = [
  { name:'法式亞麻寬版襯衫',   brand:'MODÉ',      category:'tops',        price:1580, originalPrice:1980, badge:'sale', stock:23, colors:['#f5f0eb','#c4a882','#44403c'],       sizes:['XS','S','M','L','XL'],     img:'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=600&h=800&fit=crop&q=80', desc:'100% 天然亞麻材質，透氣輕盈。寬鬆版型修飾身形，法式捲袖設計，春夏百搭首選。' },
  { name:'棉麻條紋短袖 T-shirt',brand:'BASIC+',    category:'tops',        price:790,  originalPrice:null, badge:null,   stock:45, colors:['#fafaf9','#1e3a5f','#292524'],      sizes:['XS','S','M','L','XL','XXL'],img:'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=800&fit=crop&q=80', desc:'100% 純棉，親膚柔軟。經典海軍條紋，簡約不過時，男女皆適穿的基本款。' },
  { name:'絲質無袖雪紡上衣',   brand:'MODÉ',      category:'tops',        price:1980, originalPrice:2580, badge:'sale', stock:12, colors:['#fafaf9','#292524','#8b5e3c'],      sizes:['XS','S','M','L'],          img:'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600&h=800&fit=crop&q=80', desc:'高品質絲質雪紡面料，透氣飄逸。V 領設計優雅顯瘦，適合各種場合。' },
  { name:'針織短版圓領毛衣',   brand:'ATELIER',   category:'tops',        price:1480, originalPrice:null, badge:'new',  stock:30, colors:['#f5f0eb','#fbcfe8','#44403c'],      sizes:['S','M','L'],               img:'https://images.unsplash.com/photo-1562572159-4efc207f5aff?w=600&h=800&fit=crop&q=80', desc:'柔軟細針織材質，舒適保暖。短版版型展現腰線，搭配高腰褲裙超顯身材。' },
  { name:'格紋泡泡袖上衣',     brand:'MODÉ',      category:'tops',        price:1280, originalPrice:null, badge:'hot',  stock:18, colors:['#fde68a','#fbcfe8','#fafaf9'],      sizes:['XS','S','M','L'],          img:'https://images.unsplash.com/photo-1583846783214-7229a91b20ed?w=600&h=800&fit=crop&q=80', desc:'可愛泡泡袖設計，修飾手臂線條。精緻格紋印花，清甜少女感十足。' },
  { name:'寬版丹寧工裝上衣',   brand:'DENIM LAB', category:'tops',        price:1680, originalPrice:2100, badge:'sale', stock:7,  colors:['#1e3a5f','#78716c'],               sizes:['S','M','L','XL'],          img:'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=600&h=800&fit=crop&q=80', desc:'厚實丹寧面料，耐穿耐洗。寬鬆版型搭配多口袋設計，實用又時髦的工裝風格。' },
  { name:'法式碎花 A 字洋裝',  brand:'MODÉ',      category:'dress',       price:2280, originalPrice:null, badge:'hot',  stock:25, colors:['#fde68a','#fbcfe8','#fafaf9'],      sizes:['XS','S','M','L'],          img:'https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=600&h=800&fit=crop&q=80', desc:'浪漫碎花印花，A 字剪裁甜美不失氣質。腰部鬆緊設計，穿著舒適自在。' },
  { name:'緞面吊帶連身裙',     brand:'MODÉ',      category:'dress',       price:3280, originalPrice:null, badge:'new',  stock:15, colors:['#292524','#8b5e3c','#1e3a5f'],     sizes:['XS','S','M','L'],          img:'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop&q=80', desc:'高級緞面材質，垂墜感極佳。簡約吊帶設計搭配斜裁，出席派對的完美選擇。' },
  { name:'棉麻休閒連身裙',     brand:'BASIC+',    category:'dress',       price:1680, originalPrice:2100, badge:'sale', stock:20, colors:['#f5f0eb','#c4a882'],               sizes:['XS','S','M','L','XL'],     img:'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&h=800&fit=crop&q=80', desc:'天然棉麻混紡，自然透氣。寬鬆版型適合各種體型，假日輕鬆出遊的好搭擋。' },
  { name:'格紋學院風洋裝',     brand:'ATELIER',   category:'dress',       price:2480, originalPrice:null, badge:null,   stock:10, colors:['#1e3a5f','#fde68a','#292524'],     sizes:['XS','S','M','L'],          img:'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop&q=80', desc:'經典格紋面料，學院風格滿分。合身版型展現俐落線條，上班通勤皆適宜。' },
  { name:'蕾絲拼接小禮服',     brand:'MODÉ',      category:'dress',       price:3980, originalPrice:4800, badge:'sale', stock:5,  colors:['#fafaf9','#292524'],               sizes:['XS','S','M'],              img:'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&h=800&fit=crop&q=80', desc:'精緻蕾絲拼接設計，婚宴、派對的理想選擇。收腰版型完美展現女性曲線。' },
  { name:'針織開衫外套',       brand:'ATELIER',   category:'outer',       price:2980, originalPrice:3680, badge:'sale', stock:22, colors:['#f5f0eb','#d6d3d1','#44403c'],      sizes:['S','M','L','XL'],          img:'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=800&fit=crop&q=80', desc:'柔軟羊毛混紡，經典版型搭配精緻鈕扣。室內外皆適穿，秋冬百搭必備。' },
  { name:'羊絨修身大衣',       brand:'ATELIER',   category:'outer',       price:5980, originalPrice:7200, badge:'sale', stock:8,  colors:['#c4a882','#44403c','#1c1917'],      sizes:['S','M','L'],               img:'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=600&h=800&fit=crop&q=80', desc:'頂級羊絨混紡，雙排扣設計。修身剪裁展現俐落線條，寒冬中的時尚保暖首選。' },
  { name:'韓版寬鬆牛仔外套',   brand:'DENIM LAB', category:'outer',       price:2480, originalPrice:null, badge:'new',  stock:33, colors:['#1e3a5f','#78716c','#f5f0eb'],     sizes:['S','M','L','XL','XXL'],    img:'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=800&fit=crop&q=80', desc:'經典牛仔面料，四季皆宜。寬鬆版型自在舒適，簡單搭配就能展現韓系穿搭。' },
  { name:'輕量防風連帽夾克',   brand:'BASIC+',    category:'outer',       price:2180, originalPrice:null, badge:null,   stock:40, colors:['#292524','#1e3a5f','#f5f0eb'],     sizes:['S','M','L','XL'],          img:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=800&fit=crop&q=80', desc:'輕量防風面料，遮擋春秋涼意。連帽設計實用又時髦，運動休閒兩用款。' },
  { name:'高腰直筒牛仔褲',     brand:'DENIM LAB', category:'bottom',      price:1980, originalPrice:null, badge:null,   stock:50, colors:['#1e3a5f','#292524','#78716c'],     sizes:['XS','S','M','L','XL'],     img:'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=600&h=800&fit=crop&q=80', desc:'彈性丹寧面料，高腰設計拉長比例。直筒版型修身顯瘦，衣櫥必備經典款。' },
  { name:'鬆緊腰傘型半身裙',   brand:'MODÉ',      category:'bottom',      price:1280, originalPrice:null, badge:'new',  stock:28, colors:['#fde68a','#fbcfe8','#f5f0eb','#292524'],sizes:['XS','S','M','L'],       img:'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=600&h=800&fit=crop&q=80', desc:'舒適鬆緊腰設計，穿脫方便。傘型剪裁優雅飄逸，搭配各種上衣都好看。' },
  { name:'寬管休閒西裝褲',     brand:'MODÉ',      category:'bottom',      price:2180, originalPrice:2680, badge:'sale', stock:15, colors:['#292524','#44403c','#f5f0eb'],     sizes:['XS','S','M','L','XL'],     img:'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&fit=crop&q=80', desc:'高品質西裝布料，筆挺有型。寬管設計舒適顯高，上班日常皆宜的百搭款。' },
  { name:'微喇叭煙管褲',       brand:'DENIM LAB', category:'bottom',      price:1780, originalPrice:null, badge:'hot',  stock:20, colors:['#1e3a5f','#292524'],               sizes:['XS','S','M','L'],          img:'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?w=600&h=800&fit=crop&q=80', desc:'修身煙管版型搭配微喇叭褲腳，視覺顯瘦拉長腿部線條。復古與時髦兼具。' },
  { name:'真皮軟皮手提包',     brand:'MODÉ',      category:'accessories', price:3280, originalPrice:null, badge:'new',  stock:12, colors:['#c4a882','#292524','#8b5e3c'],     sizes:['ONE SIZE'],                img:'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&h=800&fit=crop&q=80', desc:'頭層牛皮製作，觸感柔軟細緻。大容量設計收納方便，通勤包的最佳選擇。' },
  { name:'寬簷草編帽',         brand:'BASIC+',    category:'accessories', price:880,  originalPrice:null, badge:null,   stock:35, colors:['#c4a882','#f5f0eb'],               sizes:['ONE SIZE'],                img:'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?w=600&h=800&fit=crop&q=80', desc:'天然草編材質，輕盈透氣。寬簷設計有效遮陽，海邊渡假或日常皆適合。' },
  { name:'印花絲巾方巾',       brand:'MODÉ',      category:'accessories', price:1180, originalPrice:1480, badge:'sale', stock:25, colors:['#fde68a','#fbcfe8','#8b5e3c','#1e3a5f'],sizes:['ONE SIZE'],             img:'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=600&h=800&fit=crop&q=80', desc:'高品質仿絲面料，色澤鮮豔持久。可做頭巾、頸巾或包包裝飾，一物多用。' },
  { name:'金屬細框太陽眼鏡',   brand:'ATELIER',   category:'accessories', price:1580, originalPrice:null, badge:null,   stock:18, colors:['#c4a882','#292524'],               sizes:['ONE SIZE'],                img:'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&h=800&fit=crop&q=80', desc:'輕量金屬細框，百搭優雅。UV400 鏡片保護眼睛，時尚與防護兼具。' },
];

if (db.prepare('SELECT COUNT(*) as c FROM products').get().c === 0) {
  const ins = db.prepare(`INSERT INTO products (name,brand,category,price,original_price,badge,description,stock,images,colors,sizes) VALUES (?,?,?,?,?,?,?,?,?,?,?)`);
  for (const p of PRODUCTS)
    ins.run(p.name, p.brand, p.category, p.price, p.originalPrice??null, p.badge??null, p.desc, p.stock, JSON.stringify([p.img]), JSON.stringify(p.colors), JSON.stringify(p.sizes));
  console.log(`✅ Seeded ${PRODUCTS.length} products`);
}

// ===== Seed Demo Orders =====
if (db.prepare('SELECT COUNT(*) as c FROM orders').get().c === 0) {
  const ins = db.prepare(`INSERT INTO orders (id,merchant_trade_no,customer_name,customer_phone,customer_email,city,zip,address,note,payment_method,subtotal,discount,total,coupon_code,status,payment_status,ecpay_trade_no,items_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const demo = [
    ['MO-20260326-A1B2','MO20260326A1B2','林小美','0912345678','mei@gmail.com','台北市','106','大安區忠孝東路四段100號','請盡快出貨','credit',4260,0,4260,'','completed','paid','ECPay2026032601',JSON.stringify([{id:1,name:'法式亞麻寬版襯衫',price:1580,qty:1,size:'M'},{id:7,name:'法式碎花 A 字洋裝',price:2280,qty:1,size:'S'}]),'2026-03-26 10:22:00','2026-03-27 14:00:00'],
    ['MO-20260327-C3D4','MO20260327C3D4','王大明','0923456789','','新北市','220','板橋區文化路一段200號','','linepay',2770,0,2770,'','completed','paid','ECPay2026032702',JSON.stringify([{id:16,name:'高腰直筒牛仔褲',price:1980,qty:1,size:'L'},{id:22,name:'印花絲巾方巾',price:1180,qty:1,size:'ONE SIZE'}]),'2026-03-27 14:35:00','2026-03-28 10:00:00'],
    ['MO-20260328-E5F6','MO20260328E5F6','陳雅婷','0934567890','ting@yahoo.com.tw','台中市','407','西屯區台灣大道三段300號','','credit',3760,376,3384,'NEW85','shipped','paid','ECPay2026032803',JSON.stringify([{id:12,name:'針織開衫外套',price:2980,qty:1,size:'M'},{id:17,name:'鬆緊腰傘型半身裙',price:1280,qty:1,size:'S'}]),'2026-03-28 09:10:00','2026-03-29 16:00:00'],
    ['MO-20260329-G7H8','MO20260329G7H8','張美玲','0945678901','','高雄市','800','新興區中山一路50號','貨到付款謝謝','cod',790,0,820,'','shipped','unpaid','',JSON.stringify([{id:2,name:'棉麻條紋短袖 T-shirt',price:790,qty:1,size:'M'}]),'2026-03-29 11:45:00','2026-03-30 11:00:00'],
    ['MO-20260330-I9J0','MO20260330I9J0','劉志豪','0956789012','hao@gmail.com','台北市','104','中山區南京東路二段88號','','atm',5980,0,5980,'','confirmed','paid','',JSON.stringify([{id:13,name:'羊絨修身大衣',price:5980,qty:1,size:'L'}]),'2026-03-30 16:20:00','2026-03-31 09:00:00'],
    ['MO-20260331-K1L2','MO20260331K1L2','黃靜怡','0967890123','','台南市','701','東區東門路一段123號','','credit',4060,100,3960,'MEMBER10','confirmed','paid','ECPay2026033106',JSON.stringify([{id:8,name:'緞面吊帶連身裙',price:3280,qty:1,size:'XS'},{id:21,name:'寬簷草編帽',price:880,qty:1,size:'ONE SIZE'}]),'2026-03-31 20:05:00','2026-04-01 10:00:00'],
    ['MO-20260401-M3N4','MO20260401M3N4','吳佳穎','0978901234','','桃園市','330','桃園區中正路456號','','linepay',3760,752,3008,'VIP20','pending','unpaid','',JSON.stringify([{id:4,name:'針織短版圓領毛衣',price:1480,qty:1,size:'S'},{id:3,name:'絲質無袖雪紡上衣',price:1980,qty:1,size:'XS'},{id:23,name:'金屬細框太陽眼鏡',price:1580,qty:1,size:'ONE SIZE'}]),'2026-04-01 08:30:00','2026-04-01 08:30:00'],
    ['MO-20260401-O5P6','MO20260401O5P6','蔡宗翰','0989012345','','新北市','231','新店區中央路77號','','credit',6460,0,6460,'','pending','unpaid','',JSON.stringify([{id:20,name:'真皮軟皮手提包',price:3280,qty:1,size:'ONE SIZE'},{id:14,name:'韓版寬鬆牛仔外套',price:2480,qty:1,size:'M'},{id:2,name:'棉麻條紋短袖 T-shirt',price:790,qty:1,size:'L'}]),'2026-04-01 09:55:00','2026-04-01 09:55:00'],
    ['MO-20260401-Q7R8','MO20260401Q7R8','許雅雯','0990123456','','台北市','114','內湖區成功路五段300號','','credit',3980,0,3980,'','cancelled','unpaid','',JSON.stringify([{id:11,name:'蕾絲拼接小禮服',price:3980,qty:1,size:'S'}]),'2026-04-01 07:15:00','2026-04-01 07:30:00'],
    ['MO-20260401-S9T0','MO20260401S9T0','鄭宜庭','0901234567','','台中市','402','南區復興路三段200號','','cod',2180,0,2210,'','pending','unpaid','',JSON.stringify([{id:18,name:'寬管休閒西裝褲',price:2180,qty:1,size:'M'}]),'2026-04-01 11:00:00','2026-04-01 11:00:00'],
  ];
  for (const r of demo) ins.run(...r);
  console.log(`✅ Seeded ${demo.length} demo orders`);
}

// ===== Query Functions =====
function getProducts({ category, search } = {}) {
  let sql = 'SELECT * FROM products';
  const params = [];
  const conds = [];
  if (category && category !== 'all') { conds.push('category=?'); params.push(category); }
  if (search) { conds.push('(name LIKE ? OR brand LIKE ?)'); params.push(`%${search}%`,`%${search}%`); }
  if (conds.length) sql += ' WHERE ' + conds.join(' AND ');
  sql += ' ORDER BY id';
  return db.prepare(sql).all(...params).map(parseProduct);
}

function getProduct(id) {
  const row = db.prepare('SELECT * FROM products WHERE id=?').get(id);
  return row ? parseProduct(row) : null;
}

function parseProduct(r) {
  return { ...r, images: JSON.parse(r.images), colors: JSON.parse(r.colors),
    sizes: JSON.parse(r.sizes), img: JSON.parse(r.images)[0], originalPrice: r.original_price };
}

function createOrder({ customer, items, payment, coupon, total, subtotal, discount }) {
  const d  = new Date();
  const ds = d.toISOString().slice(0,10).replace(/-/g,'');
  const rand = Math.random().toString(36).slice(2,6).toUpperCase();
  const orderId = `MO-${ds}-${rand}`;
  const mtn     = `MO${ds}${rand}`;
  db.prepare(`INSERT INTO orders (id,merchant_trade_no,customer_name,customer_phone,customer_email,city,zip,address,note,payment_method,subtotal,discount,total,coupon_code,items_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(orderId, mtn, customer.name, customer.phone, customer.email||'',
      customer.city, customer.zip||'', customer.address, customer.note||'',
      payment, subtotal, discount||0, total, coupon||'', JSON.stringify(items));
  return { orderId, merchantTradeNo: mtn };
}

function getOrder(id) {
  return db.prepare('SELECT * FROM orders WHERE id=? OR merchant_trade_no=?').get(id, id);
}

function getOrders({ status, page=1, limit=50 } = {}) {
  let sql = 'SELECT * FROM orders';
  const params = [];
  if (status && status !== 'all') { sql += ' WHERE status=?'; params.push(status); }
  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, (page-1)*limit);
  return db.prepare(sql).all(...params).map(o => ({ ...o, items: JSON.parse(o.items_json) }));
}

function updateOrderStatus(id, status) {
  db.prepare(`UPDATE orders SET status=?,updated_at=datetime('now') WHERE id=?`).run(status, id);
}

function getStats() {
  const q = s => db.prepare(s);
  const todayRevenue  = q(`SELECT COALESCE(SUM(total),0) v FROM orders WHERE date(created_at)=date('now') AND payment_status='paid'`).get().v;
  const monthRevenue  = q(`SELECT COALESCE(SUM(total),0) v FROM orders WHERE strftime('%Y-%m',created_at)=strftime('%Y-%m','now') AND payment_status='paid'`).get().v;
  const totalOrders   = q(`SELECT COUNT(*) v FROM orders`).get().v;
  const pendingOrders = q(`SELECT COUNT(*) v FROM orders WHERE status='pending'`).get().v;
  const revenueByDay  = q(`SELECT date(created_at) date, COALESCE(SUM(total),0) revenue, COUNT(*) orders FROM orders WHERE payment_status='paid' AND created_at>=date('now','-6 days') GROUP BY date(created_at) ORDER BY date`).all();
  const byStatus      = q(`SELECT status, COUNT(*) cnt FROM orders GROUP BY status`).all();
  return { todayRevenue, monthRevenue, totalOrders, pendingOrders, revenueByDay, byStatus };
}

module.exports = { db, getProducts, getProduct, createOrder, getOrder, getOrders, updateOrderStatus, getStats };
