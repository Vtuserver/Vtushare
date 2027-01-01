import Form from '../../Form';
export default function Login() {
  return <main><h2>Admin login</h2><Form url="/api/admin/login" next="/admin" button="Log in" fields={[['adminKey', 'Admin key', 'password']]} /></main>;
}
