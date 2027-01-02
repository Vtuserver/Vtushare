'use client';
import { usePathname } from 'next/navigation';
export default function AdminLayout({ children }) {
  const path = usePathname();
  const links = [['/admin/home', 'Overview'], ['/admin/users', 'Users'], ['/admin/transactions', 'Transactions'], ['/admin', 'Wallet'], ['/admin/services', 'Orders'], ['/admin/pins', 'PINs'], ['/admin/resolve', 'Pending'], ['/admin/pricing', 'Prices'], ['/admin/plans', 'Import'], ['/admin/fill', 'Fill'], ['/admin/providers', 'APIs'], ['/admin/keys', 'Keys'], ['/admin/settings', 'Bank'], ['/admin/notices', 'Notices'], ['/admin/support', 'Contacts'], ['/admin/appearance', 'Theme'], ['/dashboard', 'Exit']];
  async function logout() {
    await fetch('/api/admin/login', { method: 'POST', body: '{"logout":true}' }); await fetch('/api/logout', { method: 'POST' }); location.assign('/admin/login');
  }
  return (<div className="admin"><div className="adminbar"><div>{links.map(([href, name]) => <a key={href} href={href} className={path === href ? 'on' : ''}>{name}</a>)}</div></div>
    {children}<main><button onClick={logout}>Log out of admin</button></main></div>);
}
