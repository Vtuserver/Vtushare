// What a customer may see: the network's message only, without provider balances or internal errors
export function customerReply(note = '', status) {
  const m = note.match(/"api_response"\s*:\s*("(?:[^"\\]|\\.)*")/);
  let text = '';
  try { text = m ? JSON.parse(m[1]) : ''; } catch {}
  text = text.split(/(?<=[.!?])\s+/).filter(s => !/balance/i.test(s)).join(' ').trim();
  if (text) return text;
  if (!note) return '';
  return status === 'SUCCESS' ? 'The provider confirmed this order.' : status === 'REFUNDED' ? 'The order was not completed and has been refunded.' : 'Awaiting confirmation from the provider.';
}
