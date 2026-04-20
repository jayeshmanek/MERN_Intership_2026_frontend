import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function UsersManagementPage() {
  const [users, setUsers] = useState([]);

  const load = async () => {
    const res = await api.get('/admin/users');
    setUsers(res.data.data);
  };

  useEffect(() => { load(); }, []);

  const toggleStatus = async (user) => {
    try {
      await api.patch(`/admin/users/${user._id}/${user.status === 'active' ? 'block' : 'unblock'}`);
      toast.success('Updated user status');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    }
  };

  return (
    <section>
      <h2>Users Management</h2>
      <div className="list-cards">
        {users.map((u) => (
          <div className="row-card" key={u._id}>
            <div>
              <strong>{u.name}</strong>
              <p>{u.email} | {u.role} | {u.status}</p>
            </div>
            {u.role !== 'Admin' && <button className="ghost-btn" onClick={() => toggleStatus(u)}>{u.status === 'active' ? 'Block' : 'Unblock'}</button>}
          </div>
        ))}
      </div>
    </section>
  );
}