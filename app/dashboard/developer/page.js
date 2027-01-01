import { redirect } from 'next/navigation';
import Form from '../../Form';
import { userId } from '@/lib/auth';
export default async function Developer() {
  if (!(await userId())) redirect('/login');
  return (<main><a href="/dashboard">Back to dashboard</a><h2>Developer API</h2>
    <p>For approved resellers and agents. A new key replaces the old one.</p>
    <Form url="/api/devkey" button="Generate API key" fields={[['pin', 'Transaction PIN', 'password']]} />
    <div className="card scroll"><p>Send header <code>Authorization: Bearer YOUR_KEY</code></p>
      <pre>{`GET  /api/v1/account                   balance and plans
GET  /api/v1/account?reference=abc123  order status
POST /api/v1/purchase
{"type":"data","network":"MTN","plan":"GT-353",
 "phone":"08012345678","reference":"abc123"}
{"type":"airtime","network":"MTN","amount":100,
 "phone":"08012345678","reference":"abc124"}`}</pre>
      <p>Use a new reference for every order. Reusing one never charges twice. Check status before retrying.</p></div></main>);
}
