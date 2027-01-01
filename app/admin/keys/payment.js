import Form from '../../Form';
export default function Payment() {
  return <><h3>PaymentPoint (automatic funding)</h3><Form url="/api/admin/keys" button="Save PaymentPoint keys" fields={[['ppKey', 'API key', 'password'], ['ppSecret', 'Secret key', 'password'], ['ppBusiness', 'Business ID', 'password']]} /></>;
}
