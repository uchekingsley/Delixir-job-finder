import { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import type { Job } from '../types';
import { parseQuickImport } from '../services/analyzer';

interface QuickImportModalProps {
  onClose: () => void;
  onImport: (job: Job) => void;
}

export function QuickImportModal({ onClose, onImport }: QuickImportModalProps) {
  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [rawText, setRawText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) return;
    const job = parseQuickImport(rawText, url, company, title);
    onImport(job);
    onClose();
  };

  return (
    <div className="modal-backdrop center" role="dialog" aria-modal="true" aria-label="Quick-import job post">
      <div className="center-modal">
        <div className="modal-header">
          <div>
            <h2>Quick-Import Job Post</h2>
            <p className="page-subtitle" style={{ marginTop: 2 }}>
              Paste any post from LinkedIn, X, Instagram, WhatsApp, or email to analyze &amp; tailor immediately.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body stack-md">
          <div className="two-col-even">
            <div className="field">
              <label htmlFor="qi-company">Company name (optional)</label>
              <input
                id="qi-company"
                className="input"
                placeholder="e.g. Paystack, Moniepoint, Startup X"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="qi-title">Role title (optional)</label>
              <input
                id="qi-title"
                className="input"
                placeholder="e.g. Contract Flutter Engineer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="qi-url">Original URL (optional)</label>
            <input
              id="qi-url"
              type="url"
              className="input"
              placeholder="https://linkedin.com/jobs/... or https://x.com/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="qi-text">Job description or post text *</label>
            <textarea
              id="qi-text"
              className="textarea"
              style={{ minHeight: 160 }}
              placeholder="Paste the full job post, tweet, LinkedIn description, or DM here..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              required
            />
          </div>

          <div className="row-between" style={{ paddingTop: 4, flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--ink-tertiary)', flex: '1 1 200px' }}>
              Auto-detects Nigeria eligibility, contract terms, required skills &amp; match score.
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button id="qi-submit-btn" type="submit" className="btn btn-primary">
                <Sparkles size={14} />
                Analyze &amp; Add Job
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
