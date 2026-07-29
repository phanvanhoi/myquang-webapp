function buildNewOrderMessage({ items, order }) {
  const itemLines = items.map((item) => {
    return `• ${item.quantity}× ${item.item_name}: ${formatCurrency(item.subtotal)}`;
  });

  return [
    `🛵 ĐƠN ONLINE MỚI — ${order.order_code}`,
    '',
    `Khách: ${order.customer_name}`,
    `SĐT: ${order.customer_phone}`,
    `Địa chỉ: ${order.customer_address}`,
    order.customer_note ? `Ghi chú: ${order.customer_note}` : null,
    '',
    ...itemLines,
    '',
    `Tổng tiền: ${formatCurrency(order.final_amount)}`,
  ].filter((line) => line !== null).join('\n');
}

async function sendNewOrderNotification({
  botToken = process.env.TELEGRAM_BOT_TOKEN,
  chatId = process.env.TELEGRAM_CHAT_ID,
  fetchImplementation = global.fetch,
  items,
  order,
}) {
  if (!botToken || !chatId) {
    return { isSkipped: true };
  }

  const response = await fetchImplementation(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        disable_web_page_preview: true,
        text: buildNewOrderMessage({ items, order }),
      }),
      signal: AbortSignal.timeout(7000),
    }
  );
  const result = await response.json();

  if (!response.ok || result.ok !== true) {
    throw new Error(result.description || `Telegram trả HTTP ${response.status}`);
  }

  return { isSkipped: false, messageId: result.result?.message_id };
}

function formatCurrency(value) {
  return `${Number(value || 0).toLocaleString('vi-VN')}đ`;
}

module.exports = { buildNewOrderMessage, sendNewOrderNotification };
