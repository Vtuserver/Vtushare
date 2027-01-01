'use client';
export default function AdminLayout({ children }) {
  const links = [['/dashboard', 'Home'], ['/admin/users', 'Users'], ['/admin/keys', 'Keys'], ['/admin/providers', 'APIs'], ['/admin/pricing', 'Prices'], ['/admin/notices', 'Notices'], ['/admin/services', 'Services'], ['/admin/pins', 'PINs'], ['/admin/appearance', 'Theme'], ['/admin/support', 'Contacts'], ['/admin', 'Wallet'], ['/admin/resolve', 'Pending'], ['/admin/plans', 'Import'], ['/admin/catalog', 'Plans'], ['/admin/settings', 'Payments']];
  async function logout() { await fetch('/api/admin/login', { method: 'POST', body: '{"logout":true}' }); await fetch('/api/logout', { method: 'POST' }); location.assign('/admin/login'); }
  return (<><header>{links.map(([href, name]) => <a key={href} href={href} style={{ color: '#fff', margin: '0 8px' }}>{name}</a>)}</header>{children}
    <main><button onClick={logout}>Log out of admin</button></main></>);
}
