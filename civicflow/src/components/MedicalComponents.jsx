/**
 * CivicFlow — Medical Directory components: HospitalCard, EmergencyContacts,
 * BloodBanks, GuidedChat (scripted assistant — no general p2p chat per brief).
 */

import { useState } from 'react';
import { Icon } from './icons.jsx';
import { Modal } from './common.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from './Toast.jsx';

export function HospitalCard({ hospital }) {
  const { t, lang, pick } = useLanguage();
  const [open, setOpen] = useState(false);
  return (
    <article className="hospital-card">
      <div className="hospital-card__img">
        <img src={hospital.image} alt={pick(hospital.name, lang)} loading="lazy" />
        <span className="demo-tag">{t('demoAsset')}</span>
      </div>
      <div className="hospital-card__body">
        <h3 className="hospital-card__name">{pick(hospital.name, lang)}</h3>
        <span className="hospital-card__addr">
          <Icon name="location" size={14} /> {pick(hospital.address, lang)} • {hospital.district}
        </span>
        <div className="hospital-card__badges">
          {hospital.emergency && (
            <span className="pill pill--rejected"><Icon name="zap" size={12} /> {t('med247Emergency')}</span>
          )}
          {hospital.icu && (
            <span className="pill pill--resolved"><Icon name="medical" size={12} /> {t('medICUAvailable')}</span>
          )}
          {hospital.verified && <span className="pill pill--government"><Icon name="verified" size={12} /> {t('verified')}</span>}
        </div>
        <div className="hospital-card__foot">
          <a href={`tel:${hospital.phone.replace(/[^+\d]/g, '')}`} className="btn btn--primary btn--sm">
            <Icon name="phone" size={14} /> {t('medCall')}
          </a>
          <button className="btn btn--secondary btn--sm" onClick={() => setOpen(true)}>
            {t('medViewDetails')}
          </button>
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={pick(hospital.name, lang)}>
        <div className="stack">
          <div className="row"><Icon name="location" size={16} /> {pick(hospital.address, lang)}</div>
          <div className="row"><Icon name="phone" size={16} /> {hospital.phone}</div>
          <div className="row"><Icon name="users" size={16} /> {hospital.beds} beds</div>
          <div className="chip-row">
            {hospital.services.map((s) => (
              <span key={s} className="pill pill--neutral">{s}</span>
            ))}
          </div>
          <p className="meta">{t('medNote')}</p>
        </div>
      </Modal>
    </article>
  );
}

export function EmergencyContacts({ contacts }) {
  const { t, lang, pick } = useLanguage();
  return (
    <div className="emergency-list" role="list" aria-label={t('medEmergencyContacts')}>
      {contacts.map((c) => (
        <div className="emergency-item" role="listitem" key={c.id}>
          <span className="emergency-item__icon"><Icon name={c.id === 'police' ? 'shield' : c.id === 'fire' ? 'flame' : c.id === 'ambulance' ? 'medical' : 'help'} size={20} /></span>
          <div className="grow">
            <div className="emergency-item__name">{pick(c.name, lang)}</div>
            <div className="emergency-item__note">{pick(c.note, lang)}</div>
          </div>
          <a href={`tel:${c.number}`} className="emergency-item__num" aria-label={`${pick(c.name, lang)}: ${c.number}`}>
            {c.number}
          </a>
        </div>
      ))}
    </div>
  );
}

export function BloodBanks({ banks }) {
  const { t, lang, pick } = useLanguage();
  const { user } = useAuth();
  return (
    <div className="stack">
      {banks.map((b) => (
        <div className="card card-pad-sm row row--between" key={b.id} style={{ flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 'var(--fw-bold)', fontSize: 'var(--fs-body-sm)' }}>{pick(b.name, lang)}</div>
            <div className="meta"><Icon name="location" size={13} /> {pick(b.address, lang)}</div>
            <div className="meta"><Icon name="clock" size={13} /> {pick(b.hours, lang)}</div>
          </div>
          <a href={`tel:${b.phone.replace(/[^+\d]/g, '')}`} className="btn btn--secondary btn--sm">
            <Icon name="phone" size={14} /> {b.phone}
          </a>
        </div>
      ))}
      <div className="card card--flat" style={{ background: 'var(--color-warning-soft)', borderColor: '#F0D48A' }}>
        <p className="meta" style={{ margin: 0, color: '#6B4A00', fontWeight: 'var(--fw-medium)' }}>
          <Icon name="alert" size={14} /> {t('medBloodNote')}
        </p>
      </div>
    </div>
  );
}

/** Scripted guided chat (official-contact/guided support only — no open p2p chat). */
const BOT_RULES = [
  { match: /report|रिपोर्ट/i, answerKey: 'helpArticle1T' },
  { match: /track|ट्र्याक|status|स्थिति/i, answerKey: 'helpArticle2T' },
  { match: /badge|ब्याज|ncr/i, answerKey: 'helpArticle4T' },
  { match: /privac|गोपनीय|location|स्थान/i, answerKey: 'helpArticle5T' },
  { match: /medical|अस्पताल|blood|रक्त/i, answerKey: 'helpArticle6T' },
  { match: /verify|प्रमाणित|nagrikta|नागरिकता/i, answerKey: 'helpArticle3T' },
];

export function GuidedChat({ open, onClose }) {
  const { t, lang, pick } = useLanguage();
  const [messages, setMessages] = useState([{ from: 'bot', text: t('helpChatGreeting') }]);
  const [input, setInput] = useState('');

  const reply = (q) => {
    const rule = BOT_RULES.find((r) => r.match.test(q));
    if (!rule) {
      return 'I can help with reporting, tracking, verification, badges/NCRS, privacy and the medical directory. Try one of those topics — or start a report and I will guide you step by step.';
    }
    return t(rule.answerKey);
  };

  const send = (e) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    setMessages((m) => [...m, { from: 'user', text: q }]);
    setInput('');
    setTimeout(() => {
      setMessages((m) => [...m, { from: 'bot', text: reply(q) }]);
    }, 450);
  };

  if (!open) return null;
  return (
    <div className="chat-window" role="dialog" aria-label={t('helpChatTitle')}>
      <div className="chat-window__head">
        <span className="avatar avatar--sm" style={{ background: 'rgba(255,255,255,.2)', color: '#fff' }}>CF</span>
        <b>{t('helpChatTitle')}</b>
        <button className="btn--icon" style={{ color: '#fff', marginLeft: 'auto' }} onClick={onClose} aria-label={t('close')}>
          <Icon name="close" />
        </button>
      </div>
      <div className="chat-window__body">
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble chat-bubble--${m.from}`}>
            {m.text}
          </div>
        ))}
      </div>
      <div className="chat-quick">
        {['Report an issue', 'Track status', 'Badges & NCRS'].map((q) => (
          <button key={q} className="chip" onClick={() => send({ preventDefault: () => {}, target: { value: q } })}>
            {q}
          </button>
        ))}
      </div>
      <form className="chat-window__input" onSubmit={send}>
        <label className="sr-only" htmlFor="chat-input">Message</label>
        <input id="chat-input" className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your question…" />
        <button className="btn btn--primary btn--sm" type="submit" aria-label={t('helpStartChat')}>
          <Icon name="send" size={16} />
        </button>
      </form>
    </div>
  );
}
