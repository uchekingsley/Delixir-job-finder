import type { MasterProfile, TailoredResumeSnapshot } from '../types';

interface PrintableResumeProps {
  profile: MasterProfile;
  snapshot: TailoredResumeSnapshot | null;
}

export function ResumeSheet({ profile, snapshot }: PrintableResumeProps) {
  const headline = snapshot?.headline ?? profile.headline;
  const summary = snapshot?.summary ?? profile.summary;

  const experiences = snapshot
    ? snapshot.selectedExperienceIds
        .map((id) => profile.experiences.find((e) => e.id === id))
        .filter((e): e is NonNullable<typeof e> => Boolean(e))
    : profile.experiences;

  const projects = snapshot
    ? snapshot.selectedProjectIds
        .map((id) => profile.projects.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
    : profile.projects;

  return (
    <div className="resume-sheet">
      <h1>{profile.fullName}</h1>
      <div className="r-subtitle">{headline}</div>
      <div className="r-contact">
        {profile.location} · {profile.email} · {profile.phone} ·{' '}
        {profile.links.map((l) => l.label).join(' · ')}
      </div>

      <h2>Summary</h2>
      <p>{summary}</p>

      {snapshot && snapshot.highlightedSkills.length > 0 && (
        <>
          <h2>Role-Matched Skills</h2>
          <p>{snapshot.highlightedSkills.join(' · ')}</p>
        </>
      )}

      <h2>Experience</h2>
      {experiences.map((exp) => (
        <div key={exp.id} className="r-entry">
          <div className="r-entry-head">
            <strong>
              {exp.company}
              {exp.badge ? ` (${exp.badge})` : ''} · {exp.role}
            </strong>
            <span style={{ color: '#4b5563', whiteSpace: 'nowrap' }}>{exp.period}</span>
          </div>
          <ul>
            {exp.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      ))}

      <h2>Selected Projects</h2>
      {projects.map((proj) => (
        <div key={proj.id} className="r-entry">
          <div className="r-entry-head">
            <strong>
              {proj.name} · <span style={{ fontWeight: 500, color: '#374151' }}>{proj.stack}</span>
            </strong>
            <span style={{ color: '#4b5563', whiteSpace: 'nowrap' }}>{proj.status}</span>
          </div>
          <ul>
            {proj.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      ))}

      <h2>Stack & Technologies</h2>
      {profile.skillCategories.map((cat) => (
        <p key={cat.label} style={{ marginBottom: 2 }}>
          <strong>{cat.label}:</strong> {cat.items.join(', ')}
        </p>
      ))}

      <h2>Education & Certifications</h2>
      <p style={{ marginBottom: 2 }}>{profile.education.join(' · ')}</p>
      <p>{profile.certifications.join(' · ')}</p>
    </div>
  );
}

export function PrintableResume({ profile, snapshot }: PrintableResumeProps) {
  return (
    <div className="print-only-root" aria-hidden="true">
      <ResumeSheet profile={profile} snapshot={snapshot} />
    </div>
  );
}
