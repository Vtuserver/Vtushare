import Form from '../../Form';
import Payment from './payment';
export default function Keys() {
  return <main><h2>Service keys</h2><p>Leave the token empty to keep the saved one. Data provider tokens are on the Plans page.</p>
    <Form url="/api/admin/keys" button="Save" fields={[['live', 'Live mode', 'text', [['', 'No change'], ['false', 'Off (test)'], ['true', 'On (real money)']]], ['token', 'GladTidings token (type "-" to skip)', 'password']]} /><Payment /></main>;
}
