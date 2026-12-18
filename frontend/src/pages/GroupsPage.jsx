import { useAuth } from '../context/AuthContext';

function GroupsPage() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="topbar">
        <span className="brand brand-small">Split Bills</span>
        <div className="topbar-right">
          <span className="muted">{user?.name}</span>
          <button className="btn btn-quiet" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="page">
        <h1>Your groups</h1>
        <p className="muted">Your groups will appear here.</p>
      </main>
    </>
  );
}

export default GroupsPage;