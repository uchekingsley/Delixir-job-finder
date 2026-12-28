import { useState } from 'react';
import { Plus, Copy, Trash2 } from 'lucide-react';
import type { MasterProfile, OutreachChannel, OutreachLead, OutreachStatus } from '../types';
import { generateOutreachMessage } from '../services/analyzer';

interface OutreachViewProps {
  leads: OutreachLead[];
  profile: MasterProfile;
  onAddLead: (lead: OutreachLead) => void;
  onUpdateLead: (lead: OutreachLead) => void;
  onDeleteLead: (id: string) => void;
  onToast: (msg: string) => void;
}

const STATUSES: OutreachStatus[] = [
  'Researching',
  'Contacted',
  'Replied',
  'Call Booked',
  'Not Interested',
];

export function OutreachView({
  leads,
  profile,
  onAddLead,
  onUpdateLead,
  onDeleteLead,
  onToast,
}: OutreachViewProps) {
  const [selectedId, setSelectedId] = useState<string>(leads[0]?.id ?? '');
  const [draftChannel, setDraftChannel] = useState<OutreachChannel>('LinkedIn');
  const [showAdd, setShowAdd] = useState(false);

  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('Remote / Global');
  const [focus, setFocus] = useState('');
  const [channel, setChannel] = useState<OutreachChannel>('LinkedIn');
  const [handleOrEmail, setHandleOrEmail] = useState('');

  const selected = leads.find((l) => l.id === selectedId) ?? leads[0] ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !contactName.trim()) return;
    const newLead: OutreachLead = {
      id: `out-${Date.now()}`,
      company: company.trim(),
      contactName: contactName.trim(),
      role: role.trim() || 'Founder / Engineering Lead',
      location: location.trim() || 'Remote',
      focus: focus.trim() || 'mobile product development',
      channel,
      handleOrEmail: handleOrEmail.trim() || 'TBD',
      status: 'Researching',
      notes: '',
    };
    onAddLead(newLead);
    setSelectedId(newLead.id);
    setShowAdd(false);
    setCompany('');
    setContactName('');
    setRole('');
    setFocus('');
    setHandleOrEmail('');
    onToast('Outreach lead added');
  };

  const draftText = selected ? generateOutreachMessage(selected, draftChannel, profile) : '';

  const copyDraft = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      onToast(`${draftChannel} message copied`);
    } catch {
      onToast('Copy failed — select text manually');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Cold Outreach &amp; Hidden Market</h1>
          <p className="page-subtitle">
            Track founders, CTOs &amp; Lagos/global startups hiring mobile engineers before roles hit job boards.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={15} />
          {showAdd ? 'Cancel' : 'Add Target Lead'}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="card card-pad stack-md" style={{ marginBottom: 18 }}>
          <h3>New Outreach Lead</h3>
          <div className="three-col">
            <div className="field">
              <label>Company *</label>
              <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} required />
            </div>
            <div className="field">
              <label>Contact Name *</label>
              <input className="input" value={contactName} onChange={(e) => setContactName(e.target.value)} required />
            </div>
            <div className="field">
              <label>Role / Title</label>
              <input className="input" placeholder="CTO, Founder, VP Eng" value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>
          <div className="two-col-even">
            <div className="field">
              <label>Location / Timezone</label>
              <input className="input" placeholder="Lagos, Remote EMEA, Worldwide..." value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="field">
              <label>Handle / Email / URL</label>
              <input className="input" value={handleOrEmail} onChange={(e) => setHandleOrEmail(e.target.value)} />
            </div>
          </div>
          <div className="two-col-even">
            <div className="field">
              <label>What they need / focus</label>
              <input className="input" placeholder="Flutter driver app, Expo MVP..." value={focus} onChange={(e) => setFocus(e.target.value)} />
            </div>
            <div className="field">
              <label>Preferred Channel</label>
              <select className="select" value={channel} onChange={(e) => setChannel(e.target.value as OutreachChannel)}>
                <option value="LinkedIn">LinkedIn</option>
                <option value="X DM">X DM</option>
                <option value="Cold Email">Cold Email</option>
              </select>
            </div>
          </div>
          <div className="row-wrap">
            <button type="submit" className="btn btn-primary btn-sm">
              Save Lead
            </button>
          </div>
        </form>
      )}

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h3>Target Contacts ({leads.length})</h3>
          </div>
          {leads.length === 0 ? (
            <div className="empty-state">
              <p>No outreach leads yet. Add a startup founder or CTO to start tracking.</p>
            </div>
          ) : (
            leads.map((lead) => (
              <div
                key={lead.id}
                className="job-row"
                style={{
                  gridTemplateColumns: 'minmax(0, 1fr) auto',
                  background: selected?.id === lead.id ? 'var(--accent-soft)' : undefined,
                }}
                onClick={() => {
                  setSelectedId(lead.id);
                  setDraftChannel(lead.channel);
                }}
              >
                <div>
                  <div className="job-title">{lead.company}</div>
                  <div className="job-company-line">
                    <span>{lead.contactName}</span>
                    <span>·</span>
                    <span>{lead.role}</span>
                    <span>·</span>
                    <span>{lead.channel}</span>
                  </div>
                </div>
                <span className={`badge ${lead.status === 'Call Booked' || lead.status === 'Replied' ? 'badge-green' : lead.status === 'Contacted' ? 'badge-blue' : 'badge-neutral'}`}>
                  {lead.status}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="card card-pad stack-md">
          {selected ? (
            <>
              <div className="row-between">
                <div>
                  <h3>{selected.company}</h3>
                  <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                    {selected.contactName} · {selected.location}
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onDeleteLead(selected.id)}
                  title="Delete lead"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="two-col-even">
                <div className="field">
                  <label>Status</label>
                  <select
                    className="select"
                    value={selected.status}
                    onChange={(e) =>
                      onUpdateLead({
                        ...selected,
                        status: e.target.value as OutreachStatus,
                        lastContactedAt:
                          e.target.value === 'Contacted' ? new Date().toISOString() : selected.lastContactedAt,
                      })
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Handle / Email</label>
                  <input
                    className="input"
                    value={selected.handleOrEmail}
                    onChange={(e) => onUpdateLead({ ...selected, handleOrEmail: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label>Notes</label>
                <textarea
                  className="textarea"
                  style={{ minHeight: 72 }}
                  value={selected.notes}
                  onChange={(e) => onUpdateLead({ ...selected, notes: e.target.value })}
                  placeholder="Context, mutual connections, follow-up date..."
                />
              </div>

              <div className="row-between">
                <div className="segmented">
                  {(['LinkedIn', 'X DM', 'Cold Email'] as OutreachChannel[]).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      className={draftChannel === ch ? 'active' : ''}
                      onClick={() => setDraftChannel(ch)}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={copyDraft}>
                  <Copy size={13} />
                  Copy Draft
                </button>
              </div>

              <textarea className="textarea" style={{ minHeight: 190 }} readOnly value={draftText} />
            </>
          ) : (
            <p style={{ color: 'var(--ink-secondary)' }}>Select a lead to generate outreach drafts.</p>
          )}
        </div>
      </div>
    </div>
  );
}
