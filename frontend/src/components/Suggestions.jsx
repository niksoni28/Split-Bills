import { formatRupees } from '../utils/money';

function Suggestions({ suggestions }) {
  return (
    <section>
      <h2>Who pays whom</h2>
      {suggestions.length === 0 ? (
        <p className="muted">No payments needed. Everyone is settled up.</p>
      ) : (
        <ul className="ledger">
          {suggestions.map((payment) => (
            <li className="ledger-line" key={`${payment.from.id}-${payment.to.id}`}>
              <span>
                <strong>{payment.from.name}</strong> pays <strong>{payment.to.name}</strong>
              </span>
              <span className="amount">{formatRupees(payment.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Suggestions;