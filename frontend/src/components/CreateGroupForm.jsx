import { useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

function CreateGroupForm({ users, onCreated }) {
  const { token, logout } = useAuth();
  const [name, setName] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function toggleMember(id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((memberId) => memberId !== id) : [...current, id]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      setError('Enter a group name');
      return;
    }
    if (selectedIds.length === 0) {
      setError('Pick at least one other member');
      return;
    }

    setSubmitting(true);
    try {
      const group = await apiRequest('/groups', {
        method: 'POST',
        token,
        body: { name: name.trim(), memberIds: selectedIds },
      });
      onCreated(group);
      setName('');
      setSelectedIds([]);
      setSuccess(`Group "${group.name}" created`);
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
      <h2>Create a group</h2>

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
        <span>Group name</span>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={50}
          placeholder="Goa Trip"
        />
      </label>

      <fieldset className="members-picker">
        <legend>Members</legend>
        <p className="muted small">You are added automatically. Pick who else is in.</p>
        {users.map((member) => (
          <label className="check-row" key={member.id}>
            <input
              type="checkbox"
              checked={selectedIds.includes(member.id)}
              onChange={() => toggleMember(member.id)}
            />
            <span>{member.name}</span>
          </label>
        ))}
      </fieldset>

      <button className="btn btn-primary" type="submit" disabled={submitting}>
        {submitting ? 'Creating...' : 'Create group'}
      </button>
    </form>
  );
}

export default CreateGroupForm;