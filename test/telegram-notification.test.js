const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  buildNewOrderMessage,
  sendNewOrderNotification,
} = require('../src/lib/telegram-notification');

const items = [
  { item_name: 'Mì Quảng Gà', quantity: 2, subtotal: 110000 },
];
const order = {
  order_code: 'ORD-20260729-001',
  customer_name: 'Nguyễn Văn A',
  customer_phone: '0901234567',
  customer_address: '123 Đường ABC',
  customer_note: 'Ít cay',
  final_amount: 110000,
};

describe('Telegram order notification', () => {
  it('should format the online order details', () => {
    const message = buildNewOrderMessage({ items, order });

    assert.match(message, /ORD-20260729-001/);
    assert.match(message, /2× Mì Quảng Gà/);
    assert.match(message, /110\.000đ/);
    assert.match(message, /Ít cay/);
  });

  it('should send a message to the configured chat', async () => {
    let request;
    const fetchImplementation = async (url, options) => {
      request = { options, url };
      return {
        json: async () => ({ ok: true, result: { message_id: 123 } }),
        ok: true,
        status: 200,
      };
    };

    const result = await sendNewOrderNotification({
      botToken: 'bot-token',
      chatId: 'chat-id',
      fetchImplementation,
      items,
      order,
    });

    assert.equal(result.messageId, 123);
    assert.match(request.url, /botbot-token\/sendMessage$/);
    assert.equal(JSON.parse(request.options.body).chat_id, 'chat-id');
  });

  it('should skip sending when Telegram is not configured', async () => {
    const result = await sendNewOrderNotification({
      botToken: '',
      chatId: '',
      items,
      order,
    });

    assert.equal(result.isSkipped, true);
  });
});
