import Form from '../Form';
export default function Wallet() {
  return <main><h2>Fund or deduct wallet</h2><Form url="/api/admin" button="Apply" fields={[['action', 'Action', 'text', [['credit', 'Fund (add money)'], ['debit', 'Deduct (remove money)']]], ['email', 'Customer email or username'], ['amount', 'Amount (₦)', 'number'], ['reference', 'Unique reference'], ['reason', 'Reason']]} /></main>;
}
