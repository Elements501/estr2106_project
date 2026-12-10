/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
 *
 * Extra feature: feedback to the admin (wrong programme details, facility issues, website
 * problems). Opened from the header, or from a venue page, where it is linked to that venue.
 * Its status and the admin's reply appear on the user's My bookings page.
 */
import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { useToast } from '../state/toast';
import { FEEDBACK_TOPICS } from '../types';
import { Modal } from './Common';

const MAX = 2000;

export function FeedbackDialog({ locationId, venueName, onClose }: { locationId?: string; venueName?: string; onClose: () => void }) {
  const toast = useToast();
  const [topic, setTopic] = useState<string>(locationId ? FEEDBACK_TOPICS[0] : FEEDBACK_TOPICS[2]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return setError('Write a message for the admin.');
    setError('');
    setBusy(true);
    try {
      await api.sendFeedback(topic, message.trim(), locationId);
      toast('Feedback sent. Its status appears on your My bookings page.');
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Send feedback"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="feedback-form" className="btn btn-primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send feedback'}
          </button>
        </>
      }
    >
      <form id="feedback-form" className="form-stack" onSubmit={submit} noValidate>
        <p className="muted">Tell the admin about wrong programme details, a facility issue or a problem with this website.</p>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        <label className="form-field">
          <span>Topic</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>
            {FEEDBACK_TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span>Message *</span>
          <textarea rows={5} maxLength={MAX} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <p className="muted small">
          {venueName ? (
            <>
              Linked to: <strong>{venueName}</strong>
            </>
          ) : (
            'Not linked to a venue. To report a venue, use Send feedback on its page.'
          )}
          {` · ${message.length}/${MAX}`}
        </p>
      </form>
    </Modal>
  );
}
