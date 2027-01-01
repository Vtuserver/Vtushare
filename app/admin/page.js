import Form from '../Form';
export default function Admin() {
  return <main><h2>Manual wallet funding</h2><Form url="/api/admin" button="Credit wallet" fields={[['email','Customer email','email'],['amount','Amount (₦)','number'],['reference','Payment reference'],['reason','Reason']]} /></main>;
}
