import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import Topbar from '../components/Topbar';
import BalanceList from '../components/BalanceList';
import Suggestions from '../components/Suggestions';
import AddExpenseForm from '../components/AddExpenseForm';
import ExpenseList from '../components/ExpenseList';

function GroupPage() {
  const { id } = useParams();
  const { token, logout } = useAuth();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGroup = useCallback(async () => {
    try {
      const data = await apiRequest(`/groups/${id}`, { token });
      setGroup(data);
      setError('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    setLoading(true);
    setGroup(null);
    loadGroup();
  }, [loadGroup]);

  return (
    <>
      <Topbar />
      <main className="page">
        <Link to="/groups" className="back-link">
          Back to groups
        </Link>

        {loading && <p className="muted">Loading group...</p>}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {group && (
          <>
            <h1>{group.name}</h1>
            <BalanceList members={group.members} />
            <Suggestions suggestions={group.suggestions} />
            <AddExpenseForm groupId={group.id} members={group.members} onAdded={loadGroup} />
            <ExpenseList expenses={group.expenses} />
          </>
        )}
      </main>
    </>
  );
}

export default GroupPage;
