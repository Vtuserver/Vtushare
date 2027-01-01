import { support } from '@/lib/support';
export default async function Support() {
  const s = await support();
  if (!s.phone && !s.whatsapp && !s.group) return null;
  return (<><h3>Contact admin</h3><div className="card">
    {s.whatsapp && <a className="row" href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer">Message us on WhatsApp</a>}
    {s.phone && <a className="row" href={`tel:${s.phone}`}>Call {s.phone}</a>}
    {s.group && <a className="row" href={s.group} target="_blank" rel="noreferrer">Join our WhatsApp group</a>}</div></>);
}
