import { redirect } from 'next/navigation';
import ElecForm from './ElecForm';
import CableForm from './CableForm';
import Form from '../../Form';
import { db, Plan } from '@/lib/db';
import { userId } from '@/lib/auth';
import { num } from '@/lib/config';
const DISCOS = ['Abuja','Eko','Ikeja','Ibadan','Enugu','Port Harcourt','Benin','Jos','Kaduna','Kano','Yola','Aba'];
export default async function Services({ searchParams }) {
  if (!(await userId())) redirect('/login');
  const q = (await searchParams).kind, kind = ['cable','result','electricity'].includes(q) ? q : 'cable';
  await db();
  const opts = a => a.map(x => [x, x]);
  let fields, note = kind === 'cable' ? 'Verify your smartcard before paying.' : 'Orders are processed manually and show as pending until done.';
  if (kind === 'electricity') {
    fields = [['disco','Company','text',opts(DISCOS)], ['meter','Meter type','text',opts(['Prepaid','Postpaid'])], ['number','Meter number'], ['amount','Amount (₦)','number']];
    note += ` Service fee: ₦${await num('electricityFee')}.`;
  } else {
    const list = await Plan.find({ active: true, code: kind === 'cable' ? /^CB-/ : /^C-RS-/ }).sort({ network: 1, price: 1 });
    fields = [['item','Product','text',list.map(p => [p.code, `${p.network} ${p.name} - ₦${p.price / 100}`])], ['number', kind === 'cable' ? 'Smartcard / IUC number' : 'Your phone number']];
  }
  return (<main><a href="/dashboard">Back to dashboard</a><h2>{{ cable: 'Cable TV', result: 'Result checker', electricity: 'Electricity' }[kind]}</h2><p>{note}</p>
    {kind === 'electricity' ? <ElecForm discos={DISCOS} /> : kind === 'cable' ? <CableForm options={fields[0][3]} /> : <Form key={kind} url="/api/services" extra={{ kind }} button="Place order" fields={[...fields, ['pin','Transaction PIN','password']]} />}</main>);
}
