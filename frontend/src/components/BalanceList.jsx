import { useAuth } from '../context/AuthContext';
import { formatRupees } from '../utils/money';

function BalanceList({ members }) {
  const { user } = useAuth();

  return (
    <section>
      <h2>Balances</h2>
      <ul className="ledger">
        {members.map((member) => (
          <li className="ledger-line" key={member.id}>
            <span>
              {member.name}
              {member.id === user?.id && <span className="muted"> (you)</span>}
            </span>
            {member.balance > 0 && (
              <span className="amount positive">gets back {formatRupees(member.balance)}</span>
            )}
            {member.balance < 0 && (
              <span className="amount negative">owes {formatRupees(-member.balance)}</span>
            )}
            {member.balance === 0 && <span className="amount muted">settled up</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default BalanceList;