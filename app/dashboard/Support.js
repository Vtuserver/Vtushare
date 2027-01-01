import { MessageCircle, Phone, Users, ChevronRight } from 'lucide-react';
import { support } from '@/lib/support';
export default async function Support() {
  const s = await support();
  const items = [
    s.whatsapp && { href: `https://wa.me/${s.whatsapp}`, Icon: MessageCircle, colour: '#128c4a', title: 'Chat on WhatsApp', text: 'Message the admin' },
    s.phone && { href: `tel:${s.phone}`, Icon: Phone, colour: '#2563eb', title: 'Call us', text: s.phone },
    s.group && { href: s.group, Icon: Users, colour: '#0f766e', title: 'Join WhatsApp group', text: 'Updates and offers' }
  ].filter(Boolean);
  if (!items.length) return null;
  return (<><h3>Contact admin</h3><div className="card">{items.map(({ href, Icon, colour, title, text }) =>
    <a key={title} className="row" href={href} target={href.startsWith('tel:') ? undefined : '_blank'} rel="noreferrer" style={{ alignItems: 'center', textDecoration: 'none' }}>
      <span style={{ width: 46, height: 46, borderRadius: 14, background: colour, color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon size={24} aria-hidden /></span>
      <span style={{ flex: 1 }}><b>{title}</b><small>{text}</small></span><ChevronRight size={20} aria-hidden /></a>)}</div></>);
}
