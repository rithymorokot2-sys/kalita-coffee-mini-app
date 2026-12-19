import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";

const PRODUCTS = {
  1: { name: "Iced Latte", kh: "ឡាតេទឹកកក", price: 2.50 },
  2: { name: "Iced Americano", kh: "អាមេរិកាណូទឹកកក", price: 2.00 },
  3: { name: "Cappuccino", kh: "កាពូឈីណូ", price: 2.75 },
  4: { name: "Caramel Macchiato", kh: "ការ៉ាមែលម៉ាក់ឃីអាតូ", price: 3.00 },
  5: { name: "Matcha Latte", kh: "ម៉ាឆាឡាតេ", price: 3.00 },
  6: { name: "Peach Tea", kh: "តែផ្លែប៉េស", price: 2.25 },
  7: { name: "Chocolate", kh: "សូកូឡា", price: 2.50 },
  8: { name: "Fresh Orange", kh: "ទឹកក្រូចស្រស់", price: 2.50 },
};

function verifyTelegramInitData(initData, botToken) {
  if (typeof initData !== "string" || !initData || initData.length > 10000) return null;
  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) return null;

  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDate) || authDate > now + 60 || now - authDate > 86400) return null;

  const dataCheckString = [...params.entries()]
    .filter(([key]) => key !== "hash")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const calculatedHash = createHmac("sha256", secretKey).update(dataCheckString).digest();
  const expectedHash = Buffer.from(receivedHash, "hex");
  if (expectedHash.length !== calculatedHash.length || !timingSafeEqual(expectedHash, calculatedHash)) return null;

  try {
    const user = JSON.parse(params.get("user") || "null");
    return user && Number.isSafeInteger(user.id) ? user : null;
  } catch {
    return null;
  }
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const ownerChatId = process.env.TELEGRAM_OWNER_CHAT_ID;
  if (!botToken || !ownerChatId) {
    return res.status(500).json({ ok: false, error: "ប្រព័ន្ធមិនទាន់បានកំណត់ Telegram Bot ពេញលេញទេ។" });
  }

  const body = req.body || {};
  const telegramUser = verifyTelegramInitData(body.initData, botToken);
  if (!telegramUser) {
    return res.status(401).json({ ok: false, error: "ការផ្ទៀងផ្ទាត់ Telegram មិនបានជោគជ័យទេ។ សូមបិទហើយបើក Mini App ម្ដងទៀត។" });
  }

  const customer = body.customer || {};
  const name = cleanText(customer.name, 80);
  const phone = cleanText(customer.phone, 40);
  const orderType = cleanText(customer.type, 40);
  const note = cleanText(customer.note, 300);
  if (!name || !phone || !Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30) {
    return res.status(400).json({ ok: false, error: "សូមពិនិត្យព័ត៌មានអតិថិជន និងមុខទំនិញម្ដងទៀត។" });
  }

  let total = 0;
  const lines = [];
  for (const item of body.items) {
    const product = PRODUCTS[Number(item.id)];
    const qty = Number(item.qty);
    const size = item.size;
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 50 || !["S", "M", "L"].includes(size)) {
      return res.status(400).json({ ok: false, error: "មានព័ត៌មានមុខទំនិញមិនត្រឹមត្រូវ។" });
    }
    const sizeExtra = size === "L" ? 0.50 : size === "S" ? -0.25 : 0;
    const unitPrice = Math.max(0, product.price + sizeExtra);
    const lineTotal = unitPrice * qty;
    total += lineTotal;
    lines.push(`• ${product.kh} (${size}) × ${qty} = $${lineTotal.toFixed(2)}\n  ស្ករ: ${cleanText(item.sugar, 20)} | ទឹកកក: ${cleanText(item.ice, 20)}`);
  }

  const orderId = `KC-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
  const message = [
    "☕ KALITA COFFEE — ORDER ថ្មី",
    `លេខ Order: ${orderId}`,
    "",
    `👤 អតិថិជន: ${name}`,
    `📞 ទូរស័ព្ទ: ${phone}`,
    `🛵 របៀបទទួល: ${orderType || "មិនបានបញ្ជាក់"}`,
    "",
    "🧾 មុខទំនិញ:",
    ...lines,
    "",
    `💵 សរុប: $${total.toFixed(2)}`,
    `📝 កំណត់សម្គាល់: ${note || "គ្មាន"}`,
    `🕒 ម៉ោង: ${new Date().toLocaleString("en-GB", { timeZone: "Asia/Phnom_Penh" })}`,
  ].join("\n");

  try {
    const telegramResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: ownerChatId, text: message }),
    });
    const telegramResult = await telegramResponse.json();
    if (!telegramResponse.ok || !telegramResult.ok) {
      console.error("Telegram sendMessage failed", telegramResult?.description || telegramResponse.status);
      return res.status(502).json({ ok: false, error: "មិនអាចផ្ញើសារទៅ Telegram ម្ចាស់ហាងបានទេ។ សូមពិនិត្យ Bot និង Chat ID។" });
    }
    return res.status(200).json({ ok: true, orderId });
  } catch (error) {
    console.error("Order notification error", error);
    return res.status(502).json({ ok: false, error: "មានបញ្ហាក្នុងការភ្ជាប់ទៅ Telegram។ សូមព្យាយាមម្ដងទៀត។" });
  }
}
