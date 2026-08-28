import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../lib/firebase.js';
import { saveGuestSession } from '../lib/guestSession.js';
import GabyDecor from '../components/GabyDecor.jsx';
import PartyBurst from '../components/PartyBurst.jsx';

const BURST_DURATION_MS = 850;

export default function Login() {
  const navigate = useNavigate();
  const [login, setLogin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!login.trim() || pin.trim().length !== 4) {
      setError('Please enter your login and 4-digit PIN.');
      return;
    }

    setLoading(true);
    try {
      const getInvitation = httpsCallable(functions, 'getInvitation');
      const result = await getInvitation({ login: login.trim(), pin: pin.trim() });
      saveGuestSession(result.data);
      setCelebrating(true);
      setTimeout(() => navigate('/invitation'), BURST_DURATION_MS);
    } catch (err) {
      if (err.code === 'functions/not-found') {
        setError("We couldn't find an invitation with those details.");
      } else {
        setError('Please check your login and PIN and try again.');
      }
      setLoading(false);
    }
  }

  return (
    <div className="party-page">
      {celebrating && <PartyBurst />}
      <GabyDecor />
      <div className="page-content">
        <div className="card">
          <div className="card-header">
            <div className="hero-photo-wrap">
              <div className="hero-photo">
                <img src="/biaGaby.png" alt="Bea and Gabby" />
              </div>
            </div>
            <div className="card-icon-row">🐱💗✨</div>
            <p className="eyebrow">You're Invited!</p>
            <h1>Bea's Gabby's Dollhouse Party</h1>
            <p>Enter your login details to view your magical invitation.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="login">Your First Name</label>
              <input
                id="login"
                type="text"
                autoComplete="username"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="e.g. Sarah"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="pin">PIN</label>
              <input
                id="pin"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                autoComplete="off"
                className="pin-input"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="4-digit PIN"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {celebrating ? (
                <>✨ Woohoo! Loading your invitation…</>
              ) : loading ? (
                <>
                  <span className="spinner" /> Finding your invitation…
                </>
              ) : (
                'View Invitation'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
