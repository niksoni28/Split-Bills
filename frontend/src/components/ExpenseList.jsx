import { useAuth } from '../context/AuthContext';
import { formatRupees } from '../utils/money';

function formatDate(value) {
  return new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function ExpenseList({ expenses }) {
  const { user } = useAuth();

  return (
    <section>
      <h2>Expenses</h2>
      {expenses.length === 0 ? (
        <p className="muted">No expenses yet. Add the first one above.</p>
      ) : (
        <ul className="ledger">
          {expenses.map((expense) => {
            const myShare = expense.shares.find((share) => share.user.id === user?.id);
            return (
              <li className="ledger-line expense-line" key={expense.id}>
                <div>
                  <div className="ledger-title">{expense.description}</div>
                  <div className="muted small">Paid by {expense.paidBy.name}</div>
                  <div className="muted small">{formatDate(expense.createdAt)}</div>
                </div>
                <div className="expense-amounts">
                  <div className="amount">{formatRupees(expense.amount)}</div>
                  {myShare && (
                    <div className="muted small">Your share {formatRupees(myShare.amount)}</div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ExpenseList;