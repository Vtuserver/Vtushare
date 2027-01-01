const SERVICES = ['Data bundles', 'Airtime', 'Cable TV', 'Electricity', 'Exam PINs', 'Bulk SMS'];
export default function Home() {
  return (<><header style={{ padding: '56px 20px 64px' }}><h1>VTUSHARE</h1><h2 style={{ fontSize: 42, lineHeight: 1.1, margin: '16px 0' }}>Stay Connected.<br />Spend Less.</h2>
    <p>Affordable data made easy. Fast, reliable and nationwide.</p>
    <p><a className="fund" href="/login?new=1">Create free account</a> <a className="fund" href="/login" style={{ background: '#ffffff22', color: '#fff' }}>Log in</a></p></header>
    <main><h3>Our services</h3><div className="grid">{SERVICES.map(n => <div className="tile" key={n}>{n}</div>)}</div>
      <h3>Networks</h3><div className="grid">{['MTN', 'AIRTEL', 'GLO', '9MOBILE'].map(n => <div className="tile" key={n}>{n}</div>)}</div>
      <h3>How it works</h3><div className="card">{['Create your account', 'Fund your wallet', 'Choose a service and pay'].map((s, i) => <div className="row" key={s}><span>{s}</span><b>{i + 1}</b></div>)}</div>
      <p style={{ textAlign: 'center' }}><small>© VTUSHARE · www.vtushare.com.ng</small></p></main></>);
}
