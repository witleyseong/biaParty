import { useState } from 'react';
import { formatDate } from '../lib/format.js';
import StatusBadge from './StatusBadge.jsx';

const SITE_URL = 'https://biabirthday.co.uk/';

function formatTimestamp(ts) {
  if (!ts) return '—';
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function InvitationDetailModal({ invitation, response, onClose, onEdit, onDelete }) {
  const [copied, setCopied] = useState('');

  function copy(text, label) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(''), 1500);
    });
  }

  function copyLoginDetails() {
    const message = `🎉 Bia's Birthday Party\n\nYou're invited!\n\nPlease let us know if you can make it:\n\n${SITE_URL}\n\nFirst Name: ${invitation.login}\nPIN: ${invitation.pin}`;
    copy(message, 'details');
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{invitation.childName}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <StatusBadge invitation={invitation} response={response} />

        <div className="detail-section" style={{ marginTop: '1.25rem' }}>
          <h3>Invitation Details</h3>
          <dl className="invite-detail" style={{ margin: 0 }}>
            <dt>Parent / Guardian</dt>
            <dd>{invitation.parentName}</dd>
            <dt>First Name (Login)</dt>
            <dd>{invitation.login}</dd>
            <dt>PIN</dt>
            <dd>{invitation.pin}</dd>
            <dt>Parent Email</dt>
            <dd>{invitation.parentEmail || '—'}</dd>
            <dt>Venue</dt>
            <dd>{invitation.venueName || '—'}</dd>
            <dt>Date &amp; Time</dt>
            <dd>{invitation.partyDate ? formatDate(invitation.partyDate) : '—'} {invitation.partyTime}</dd>
            <dt>Address</dt>
            <dd>{invitation.partyAddress || '—'}</dd>
          </dl>
        </div>

        <div className="detail-section">
          <h3>Guest Response</h3>
          {response ? (
            <dl className="invite-detail" style={{ margin: 0 }}>
              <dt>Attending</dt>
              <dd>{response.attending ? 'Yes' : 'No'}</dd>
              {response.attending && (
                <>
                  <dt>Sandwich</dt>
                  <dd>{response.sandwich}</dd>
                  <dt>Bread</dt>
                  <dd>{response.bread}</dd>
                  <dt>Crisps</dt>
                  <dd>{response.crisps}</dd>
                </>
              )}
              <dt>Allergies</dt>
              <dd>{response.allergies || 'None'}</dd>
              <dt>First Submitted</dt>
              <dd>{formatTimestamp(response.submittedAt)}</dd>
              <dt>Last Updated</dt>
              <dd>{formatTimestamp(response.updatedAt)}</dd>
            </dl>
          ) : (
            <p className="hint">No response yet.</p>
          )}
        </div>

        <div className="modal-actions" style={{ justifyContent: 'flex-start' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => copy(invitation.login, 'login')}>
            {copied === 'login' ? 'Copied!' : 'Copy First Name'}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => copy(invitation.pin, 'pin')}>
            {copied === 'pin' ? 'Copied!' : 'Copy PIN'}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={copyLoginDetails}>
            {copied === 'details' ? 'Copied!' : 'Copy Login Details'}
          </button>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-danger" onClick={() => onDelete(invitation)}>Delete</button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
          <button type="button" className="btn btn-primary" onClick={() => onEdit(invitation)}>Edit</button>
        </div>
      </div>
    </div>
  );
}
