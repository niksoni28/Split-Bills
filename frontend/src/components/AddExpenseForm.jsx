import { useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import { rupeesToPaise } from '../utils/money';

const MIN_PAISE = 100;
const MAX_PAISE = 10000000;

function AddExpenseForm({ groupId, members, onAdded }) {
  const { token, user, logout } = useAuth();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(() => {
    const isMember = members.some((member) => member.id === user?.id);
    return isMember ? user.id : members[0].id;
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!description.trim()) {
      setError('Enter a description');
      return;
    }

    const paise = rupeesToPaise(amount);
    if (paise === null) {
      setError('Enter the amount in rupees, like 900 or 99.50');
      return;
    }
    if (paise < MIN_PAISE || paise > MAX_PAISE) {
      setError('Amount must be between ₹1 and ₹1,00,000');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(`/groups/${groupId}/expenses`, {
        method: 'POST',
        token,
        body: { description: description.trim(), amount: paise, paidBy },
      });
      await onAdded();
      setDescription('');
      setAmount('');
      setSuccess('Expense added');
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Add an expense</h2>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      <label className="field">
        <span>Description</span>
        <input
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={100}
          placeholder="Dinner"
        />
      </label>

      <div className="form-row">
        <label className="field">
          <span>Amount in rupees</span>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="900"
          />
        </label>

        <label className="field">
          <span>Paid by</span>
          <select value={paidBy} onChange={(event) => setPaidBy(event.target.value)}>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="muted small">The amount is split equally among all {members.length} members.</p>

      <button className="btn btn-primary" type="submit" disabled={submitting}>
        {submitting ? 'Adding...' : 'Add expense'}
      </button>
    </form>
  );
}

export default AddExpenseForm;