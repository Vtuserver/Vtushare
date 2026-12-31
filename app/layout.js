import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
const font = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font' });
export const metadata = { title: 'VTUSHARE', description: 'Affordable Data Made Easy – Fast, Reliable & Nationwide.' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };
export default function Layout({ children }) { return <html lang="en" className={font.variable}><body>{children}</body></html>; }
