import Form from '../Form';
export default async function Login({ searchParams }) {
  const q = await searchParams, reg = !!q.new;
  const fields = [['email', reg ? 'Email' : 'Email or username', reg ? 'email' : 'text'], ['password', 'Password', 'password']];
  if (reg) { fields.unshift(['name', 'Full name'], ['username', 'Username']); fields.push(['pin', '4-digit transaction PIN', 'password']); }
  return (<main><h2>{reg ? 'Create account' : 'Log in'}</h2>
    <Form key={String(reg)} url="/api/auth" next="/dashboard" fields={fields} extra={{ register: reg, ref: q.ref }} button={reg ? 'Create account' : 'Log in'} />
    <a href={reg ? '/login' : '/login?new=1'}>{reg ? 'I already have an account' : 'Create an account'}</a></main>);
}
