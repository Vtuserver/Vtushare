import Form from '../../Form';
import { DISCOS } from './names';
export default function Discos() {
  return <><h3>Electricity company IDs (0 = manual)</h3><Form url="/api/admin/discos" button="Save ID" fields={[['disco', 'Company', 'text', DISCOS.map(d => [d, d])], ['id', 'GladTidings disco ID', 'number']]} /></>;
}
