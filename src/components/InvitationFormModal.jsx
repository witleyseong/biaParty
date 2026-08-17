import { useState } from 'react';
import { createInvitation, updateInvitation, loginExists, generatePin } from '../lib/adminData.js';

const emptyForm = {
  childName: '',
  parentName: '',
  login: '',
  pin: '',
  dear: '',
  venueName: 'Jungle Kingdom',
  partyDate: '2026-10-17',
  partyTime: '13:30',
  partyAddress: 'Unit 9, Crompton Road, Groundwell Industrial Estate, Swindon, SN25 5AY',
  lotsOfLove: 'Bea',
  rsvpText: '',
  rsvpBy: '',
};

export default function InvitationFormModal({ invitation, onClose, onSaved }) {
  const isEdit = Boolean(invitation);
  const [form, setForm] = useState(() => (invitation ? { ...emptyForm, ...invitation } : emptyForm));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleGeneratePin() {
    setField('pin', generatePin());
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.childName.trim() || !form.parentName.trim() || !form.login.trim()) {
      setError('Child name, parent name, and login are required.');
      return;
    }
    if (!/^\d{4}$/.test(form.pin.trim())) {
      setError('PIN must be exactly 4 digits.');
      return;
    }

    const normalizedLogin = form.login.trim().toLowerCase();

    setSaving(true);
    try {
      const duplicate = await loginExists(normalizedLogin, invitation?.id);
      if (duplicate) {
        setError('That login is already in use. Please choose another.');
        setSaving(false);
        return;
      }

      const payload = {
        childName: form.childName.trim(),
        parentName: form.parentName.trim(),
        login: normalizedLogin,
        pin: form.pin.trim(),
        dear: form.dear.trim() || form.parentName.trim(),
        venueName: form.venueName.trim(),
        partyDate: form.partyDate,
        partyTime: form.partyTime,
        partyAddress: form.partyAddress.trim(),
        lotsOfLove: form.lotsOfLove.trim(),
        rsvpText: form.rsvpText.trim(),
        rsvpBy: form.rsvpBy,
      };

      if (isEdit) {
        await updateInvitation(invitation.id, payload);
      } else {
        await createInvitation(payload);
      }
      onSaved();
    } catch {
      setError('Something went wrong saving this invitation. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Invitation' : 'Create Invitation'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid cols-2">
            <div className="field">
              <label htmlFor="childName">Child Name</label>
              <input id="childName" value={form.childName} onChange={(e) => setField('childName', e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="parentName">Parent / Guardian Name</label>
              <input id="parentName" value={form.parentName} onChange={(e) => setField('parentName', e.target.value)} required />
            </div>
          </div>

          <div className="form-grid cols-2">
            <div className="field">
              <label htmlFor="login">First Name (Login)</label>
              <input id="login" value={form.login} onChange={(e) => setField('login', e.target.value)} placeholder="e.g. sarah" required />
              <p className="hint">What the parent will type in to log in — usually just their first name.</p>
            </div>
            <div className="field">
              <label htmlFor="pin">4-digit PIN</label>
              <div className="pin-row">
                <input
                  id="pin"
                  inputMode="numeric"
                  maxLength={4}
                  value={form.pin}
                  onChange={(e) => setField('pin', e.target.value.replace(/\D/g, '').slice(0, 4))}
                  required
                />
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleGeneratePin}>
                  Generate PIN
                </button>
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="dear">Dear</label>
            <input id="dear" value={form.dear} onChange={(e) => setField('dear', e.target.value)} placeholder="e.g. Sarah" />
          </div>

          <div className="field">
            <label htmlFor="venueName">Venue Name</label>
            <input id="venueName" value={form.venueName} onChange={(e) => setField('venueName', e.target.value)} />
          </div>

          <div className="form-grid cols-2">
            <div className="field">
              <label htmlFor="partyDate">Party Date</label>
              <input id="partyDate" type="date" value={form.partyDate} onChange={(e) => setField('partyDate', e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="partyTime">Party Time</label>
              <input id="partyTime" type="time" value={form.partyTime} onChange={(e) => setField('partyTime', e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="partyAddress">Party Address</label>
            <textarea id="partyAddress" value={form.partyAddress} onChange={(e) => setField('partyAddress', e.target.value)} />
          </div>

          <div className="field">
            <label htmlFor="lotsOfLove">Lots of Love (signed by)</label>
            <input id="lotsOfLove" value={form.lotsOfLove} onChange={(e) => setField('lotsOfLove', e.target.value)} placeholder="e.g. Bea" />
          </div>

          <div className="field">
            <label htmlFor="rsvpText">Extra Note (optional)</label>
            <textarea id="rsvpText" value={form.rsvpText} onChange={(e) => setField('rsvpText', e.target.value)} placeholder="Optional extra note shown on the invitation" />
          </div>

          <div className="field">
            <label htmlFor="rsvpBy">Respond By</label>
            <input id="rsvpBy" type="date" value={form.rsvpBy} onChange={(e) => setField('rsvpBy', e.target.value)} />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Invitation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
