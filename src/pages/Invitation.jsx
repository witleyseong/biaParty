import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../lib/firebase.js';
import { loadGuestSession, saveGuestSession, clearGuestSession } from '../lib/guestSession.js';
import { formatDate } from '../lib/format.js';
import GabyDecor from '../components/GabyDecor.jsx';
import OptionCard from '../components/OptionCard.jsx';
import Success from './Success.jsx';

const SANDWICH_OPTIONS = ['Ham', 'Jam', 'Cheese'];
const BREAD_OPTIONS = ['White Bread', 'Brown Bread'];
const CRISPS_OPTIONS = ['Pom Bears', 'Wotsits', 'Quavers'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Invitation() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [attending, setAttending] = useState(null);
  const [sandwich, setSandwich] = useState('');
  const [bread, setBread] = useState('');
  const [crisps, setCrisps] = useState('');
  const [allergies, setAllergies] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const stored = loadGuestSession();
    if (!stored) {
      navigate('/', { replace: true });
      return;
    }
    setSession(stored);
    const { invitation, response } = stored;
    setEmail(response?.parentEmail || invitation.parentEmail || '');
    if (response) {
      setAttending(response.attending);
      setSandwich(response.sandwich || '');
      setBread(response.bread || '');
      setCrisps(response.crisps || '');
      setAllergies(response.allergies || '');
    }
  }, [navigate]);

  if (!session) {
    return (
      <div className="loading-screen">
        <div className="spinner dark" />
        <p>Loading your invitation…</p>
      </div>
    );
  }

  const { invitation } = session;

  function handleExit() {
    clearGuestSession();
    navigate('/');
  }

  function validate() {
    const nextErrors = {};
    if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (attending === null) {
      nextErrors.attending = 'Please let us know if you will be attending.';
    }
    if (attending === true) {
      if (!sandwich) nextErrors.sandwich = 'Please choose a sandwich.';
      if (!bread) nextErrors.bread = 'Please choose a bread.';
      if (!crisps) nextErrors.crisps = 'Please choose crisps.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const submitRsvp = httpsCallable(functions, 'submitRsvp');
      const payload = {
        invitationId: invitation.id,
        login: invitation.login,
        pin: invitation.pin,
        email: email.trim(),
        attending,
        sandwich: attending ? sandwich : null,
        bread: attending ? bread : null,
        crisps: attending ? crisps : null,
        allergies: allergies.trim(),
      };
      const res = await submitRsvp(payload);

      const updatedSession = {
        invitation: { ...invitation, parentEmail: email.trim(), responded: true },
        response: {
          attending,
          sandwich: attending ? sandwich : null,
          bread: attending ? bread : null,
          crisps: attending ? crisps : null,
          allergies: allergies.trim(),
          parentEmail: email.trim(),
        },
      };
      saveGuestSession(updatedSession);
      setSession(updatedSession);
      setResult({ emailSent: !!res.data?.emailSent, emailProvided: !!res.data?.emailProvided });
    } catch {
      setSubmitError('Something went wrong sending your response. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <Success
        childName={invitation.childName}
        attending={attending}
        sandwich={sandwich}
        bread={bread}
        crisps={crisps}
        allergies={allergies}
        emailSent={result.emailSent}
        emailProvided={result.emailProvided}
        onBack={() => setResult(null)}
      />
    );
  }

  return (
    <div className="party-page">
      <GabyDecor />
      <div className="page-content">
        <div className="top-bar">
          <button type="button" className="btn btn-text" onClick={handleExit}>
            Exit
          </button>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="hero-photo-wrap">
              <div className="hero-photo">
                <img src="/biaGaby.png" alt="Bea and Gabby" />
              </div>
            </div>
            <div className="card-icon-row">🐱💗✨</div>
            <span className="child-pill">Attending Child: {invitation.childName}</span>
          </div>

          <div className="invite-detail">
            <p className="invite-greeting">Dear {invitation.dear},</p>
            <p className="invite-line">I am excited to invite you to my birthday party at</p>
            <a
              className="invite-venue"
              href="https://www.junglekingdom.co.uk/"
              target="_blank"
              rel="noopener noreferrer"
            >
              {invitation.venueName}
            </a>
            <p className="invite-address">{invitation.partyAddress}</p>
            <div className="invite-meta">
              <span className="invite-meta-item">🕐 {invitation.partyTime}</span>
              <span className="invite-meta-item">📅 {formatDate(invitation.partyDate)}</span>
            </div>
            <p className="invite-signoff">
              Lots of Love,
              <span className="invite-signature">{invitation.lotsOfLove}</span>
            </p>
          </div>

          {invitation.rsvpText && <p className="hint">{invitation.rsvpText}</p>}
          {invitation.rsvpBy && <p className="hint">Please let us know by {formatDate(invitation.rsvpBy)}.</p>}
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} noValidate>
            <h2>Your Email Address</h2>
            <div className={`field ${errors.email ? 'has-error' : ''}`}>
              <label htmlFor="email">Email address (optional)</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parent@example.com"
                autoComplete="email"
              />
              <p className="hint">If you'd like a confirmation, add your email. You can leave this blank.</p>
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <h2>Will your child be attending?</h2>
            <div className="option-grid cols-2">
              <OptionCard
                label="Yes, we'll be there! 🎉"
                selected={attending === true}
                onSelect={() => setAttending(true)}
                variant="attend-yes"
              />
              <OptionCard
                label="Sorry, we can't make it."
                selected={attending === false}
                onSelect={() => setAttending(false)}
                variant="attend-no"
              />
            </div>
            {errors.attending && <p className="field-error">{errors.attending}</p>}

            {attending === true && (
              <>
                <h2>Sandwich Choice</h2>
                <div className="option-grid cols-3">
                  {SANDWICH_OPTIONS.map((option) => (
                    <OptionCard
                      key={option}
                      label={option}
                      selected={sandwich === option}
                      onSelect={() => setSandwich(option)}
                    />
                  ))}
                </div>
                {errors.sandwich && <p className="field-error">{errors.sandwich}</p>}

                <h2>Bread</h2>
                <div className="option-grid cols-2">
                  {BREAD_OPTIONS.map((option) => (
                    <OptionCard
                      key={option}
                      label={option}
                      selected={bread === option}
                      onSelect={() => setBread(option)}
                    />
                  ))}
                </div>
                {errors.bread && <p className="field-error">{errors.bread}</p>}

                <h2>Crisps Choice</h2>
                <div className="option-grid cols-3">
                  {CRISPS_OPTIONS.map((option) => (
                    <OptionCard
                      key={option}
                      label={option}
                      selected={crisps === option}
                      onSelect={() => setCrisps(option)}
                    />
                  ))}
                </div>
                {errors.crisps && <p className="field-error">{errors.crisps}</p>}
              </>
            )}

            <div className="field">
              <label htmlFor="allergies">Allergies or Intolerances</label>
              <textarea
                id="allergies"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Please tell us about any allergies or intolerances."
              />
              <p className="hint">If there are none, you can leave this blank.</p>
            </div>

            {submitError && <div className="alert alert-error">{submitError}</div>}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" /> Sending your response…
                </>
              ) : (
                'Send My Response'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
