export default function Home() {
  return (<><header><h1>VTUSHARE</h1><h2 style={{ fontSize: 36, lineHeight: 1.15 }}>Stay Connected.<br />Spend Less.</h2>
    <p>Mobile data and airtime for every Nigerian network.</p></header>
    <main><a className="btn" href="/login?new=1">Get started</a><p style={{ textAlign: 'center' }}><a href="/login">I already have an account</a></p>
      <div className="grid">{['MTN', 'AIRTEL', 'GLO', '9MOBILE'].map(n => <div className="tile" key={n}>{n}</div>)}</div>
      <h3>How it works</h3><div className="card">{['Create your account', 'Fund your wallet', 'Choose a plan and buy'].map((s, i) => <div className="row" key={s}><span>{i + 1}. {s}</span></div>)}</div>
    </main></>);
}
