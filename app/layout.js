import { site } from '@/lib/site';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
const font = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font' });
export const metadata = { title: 'VTUSHARE', description: 'Affordable Data Made Easy – Fast, Reliable & Nationwide.' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };
export const dynamic = 'force-dynamic';
export default async function Layout({ children }) {
  const s = await site();
  const css = `html:root{--brand:${s.brand || '#800020'};--deep:${s.deep || '#4a0012'};--gold:${s.accent || '#d4af37'}}header,.wallet,.account{background:linear-gradient(140deg,var(--brand),var(--deep))}`;
  return (<html lang="en" className={font.variable}><body><style>{css}</style>
    {s.logo && <div style={{ textAlign: 'center', padding: 10 }}><img src={s.logo} alt="VTUSHARE logo" style={{ maxHeight: 56, maxWidth: '60%' }} /></div>}
    {children}</body></html>);
}
