import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import Topbar from '../components/Topbar';
import CreateGroupForm from '../components/CreateGroupForm';

function GroupsPage() {
  const { token, user, logout } = useAuth();
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [groupList, userList] = await Promise.all([
          apiRequest('/groups', { token }),
          apiRequest('/users', { token }),
        ]);
        setGroups(groupList);
        setUsers(userList);
      } catch (err) {
        if (err.status === 401) {
          logout();
          return;
        }
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [token]);

  function handleCreated(group) {
    setGroups((current) => [group, ...current]);
  }

  const otherUsers = users.filter((member) => member.id !== user?.id);

  return (
    <>
      <Topbar />
      <main className="page">
        <h1>Your groups</h1>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <p className="muted">Loading your groups...</p>
        ) : groups.length === 0 ? (
          <p className="muted">You are not in any group yet. Create one below to start splitting.</p>
        ) : (
          <ul className="ledger">
            {groups.map((group) => (
              <li key={group.id}>
                <Link to={`/groups/${group.id}`} className="ledger-row">
                  <span className="ledger-title">{group.name}</span>
                  <span className="muted small">
                    {group.members.map((member) => member.name).join(', ')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {!loading && <CreateGroupForm users={otherUsers} onCreated={handleCreated} />}
      </main>
    </>
  );
}

export default GroupsPage;