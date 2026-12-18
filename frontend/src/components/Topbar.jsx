import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <Link to="/groups" className="brand brand-small">
        Split Bills
      </Link>
      <div className="topbar-right">
        <span className="muted">{user?.name}</span>
        <button className="btn btn-quiet" onClick={logout}>
          Log out
        </button>
      </div>
    </header>
  );
}

export default Topbar;