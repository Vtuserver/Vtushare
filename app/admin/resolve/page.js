import Form from '../../Form';
export default function Resolve() {
  return <main><h2>Settle a pending order</h2><p>Check the order on GladTidings first. Refund only if they confirm it was not delivered.</p>
    <Form url="/api/admin/resolve" button="Update order" fields={[['adminKey','Admin key','password'],['ident','Order reference (starts with Data)'],
      ['action','Result','text',[['SUCCESS','Delivered'],['REFUNDED','Not delivered: refund customer']]]]} /></main>;
}
