import JungleDecor from '../components/JungleDecor.jsx';

export default function Success({ childName, attending, sandwich, bread, crisps, allergies, emailSent, onBack }) {
  return (
    <div className="jungle-page">
      <JungleDecor />
      <div className="page-content">
        <div className="card">
          <div className="card-header">
            <div className="card-icon-row">🎉🦒🎈</div>
            <h1>Thank You!</h1>
            <p>Your response has been received.</p>
          </div>

          <div className="summary-grid">
            <div className="summary-item">
              <div className="label">Child</div>
              <div className="value">{childName}</div>
            </div>
            <div className="summary-item">
              <div className="label">Attending</div>
              <div className="value">{attending ? 'Yes' : 'No'}</div>
            </div>
            {attending && (
              <>
                <div className="summary-item">
                  <div className="label">Sandwich</div>
                  <div className="value">{sandwich}</div>
                </div>
                <div className="summary-item">
                  <div className="label">Bread</div>
                  <div className="value">{bread}</div>
                </div>
                <div className="summary-item">
                  <div className="label">Crisps</div>
                  <div className="value">{crisps}</div>
                </div>
              </>
            )}
            <div className="summary-item" style={{ gridColumn: '1 / -1' }}>
              <div className="label">Allergies</div>
              <div className="value">{allergies || 'None'}</div>
            </div>
          </div>

          {emailSent ? (
            <div className="alert alert-info">
              A confirmation has been sent to your email. Don't see it? Check your spam or junk
              folder, just in case.
            </div>
          ) : (
            <div className="alert alert-error">
              Your response was saved successfully, but we couldn't send the confirmation email.
            </div>
          )}

          <button type="button" className="btn btn-secondary btn-block" onClick={onBack}>
            Back to Invitation
          </button>
        </div>
      </div>
    </div>
  );
}
