import { useState } from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import type { AnswerItem, PrepQuestion } from '../types';

interface AnswersPrepViewProps {
  answers: AnswerItem[];
  prepQuestions: PrepQuestion[];
  onAddAnswer: (item: AnswerItem) => void;
  onDeleteAnswer: (id: string) => void;
  onAddPrep: (item: PrepQuestion) => void;
  onDeletePrep: (id: string) => void;
  onToast: (msg: string) => void;
}

export function AnswersPrepView({
  answers,
  prepQuestions,
  onAddAnswer,
  onDeleteAnswer,
  onAddPrep,
  onDeletePrep,
  onToast,
}: AnswersPrepViewProps) {
  const [tab, setTab] = useState<'answers' | 'prep'>('answers');
  const [stackFilter, setStackFilter] = useState<string>('ALL');

  const [category, setCategory] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const [pStack, setPStack] = useState<PrepQuestion['stack']>('Flutter');
  const [pQuestion, setPQuestion] = useState('');
  const [pPoints, setPPoints] = useState('');

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast('Copied to clipboard');
    } catch {
      onToast('Copy failed');
    }
  };

  const handleAddAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    onAddAnswer({
      id: `ans-${Date.now()}`,
      category: category.trim() || 'General',
      question: question.trim(),
      answer: answer.trim(),
    });
    setCategory('');
    setQuestion('');
    setAnswer('');
    onToast('Answer saved');
  };

  const handleAddPrep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pQuestion.trim() || !pPoints.trim()) return;
    onAddPrep({
      id: `prep-${Date.now()}`,
      stack: pStack,
      question: pQuestion.trim(),
      talkingPoints: pPoints.trim(),
    });
    setPQuestion('');
    setPPoints('');
    onToast('Prep question saved');
  };

  const visiblePrep =
    stackFilter === 'ALL' ? prepQuestions : prepQuestions.filter((q) => q.stack === stackFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Answer Bank &amp; Interview Prep</h1>
          <p className="page-subtitle">
            Cut application time from 30 minutes to 3 minutes, and keep crisp technical talking points ready.
          </p>
        </div>

        <div className="segmented">
          <button type="button" className={tab === 'answers' ? 'active' : ''} onClick={() => setTab('answers')}>
            Answer Bank ({answers.length})
          </button>
          <button type="button" className={tab === 'prep' ? 'active' : ''} onClick={() => setTab('prep')}>
            Interview Prep ({prepQuestions.length})
          </button>
        </div>
      </div>

      {tab === 'answers' ? (
        <div className="two-col">
          <div className="stack-md">
            {answers.map((item) => (
              <div key={item.id} className="card card-pad stack-sm">
                <div className="row-between">
                  <span className="badge badge-neutral">{item.category}</span>
                  <div className="row-wrap">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => copy(item.answer)}>
                      <Copy size={12} /> Copy
                    </button>
                    <button type="button" className="icon-btn" onClick={() => onDeleteAnswer(item.id)} aria-label="Delete answer">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h3>{item.question}</h3>
                <p style={{ color: 'var(--ink-secondary)', fontSize: 13.5 }}>{item.answer}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAnswer} className="card card-pad stack-md" style={{ alignSelf: 'start' }}>
            <h3>Add Reusable Answer</h3>
            <div className="field">
              <label>Category</label>
              <input className="input" placeholder="e.g. Timezone, Compensation, Technical" value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div className="field">
              <label>Question *</label>
              <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} required />
            </div>
            <div className="field">
              <label>Ready-to-paste Answer *</label>
              <textarea className="textarea" style={{ minHeight: 130 }} value={answer} onChange={(e) => setAnswer(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={14} /> Save Answer
            </button>
          </form>
        </div>
      ) : (
        <div className="two-col">
          <div className="stack-md">
            <div className="row-wrap">
              {['ALL', 'Flutter', 'React Native', 'Flask / Python', 'Full-Stack & APIs', 'Behavioral'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`btn btn-sm ${stackFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setStackFilter(st)}
                >
                  {st === 'ALL' ? 'All Stacks' : st}
                </button>
              ))}
            </div>

            {visiblePrep.map((pq) => (
              <div key={pq.id} className="card card-pad stack-sm">
                <div className="row-between">
                  <span className="badge badge-blue">{pq.stack}</span>
                  <button type="button" className="icon-btn" onClick={() => onDeletePrep(pq.id)} aria-label="Delete prep question">
                    <Trash2 size={14} />
                  </button>
                </div>
                <h3>{pq.question}</h3>
                <p style={{ color: 'var(--ink-secondary)', fontSize: 13.5 }}>{pq.talkingPoints}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddPrep} className="card card-pad stack-md" style={{ alignSelf: 'start' }}>
            <h3>Add Prep Question</h3>
            <div className="field">
              <label>Stack / Topic</label>
              <select className="select" value={pStack} onChange={(e) => setPStack(e.target.value as PrepQuestion['stack'])}>
                <option value="Flutter">Flutter</option>
                <option value="React Native">React Native</option>
                <option value="Flask / Python">Flask / Python</option>
                <option value="Full-Stack & APIs">Full-Stack &amp; APIs</option>
                <option value="Behavioral">Behavioral</option>
              </select>
            </div>
            <div className="field">
              <label>Question *</label>
              <input className="input" value={pQuestion} onChange={(e) => setPQuestion(e.target.value)} required />
            </div>
            <div className="field">
              <label>Talking Points *</label>
              <textarea className="textarea" style={{ minHeight: 130 }} value={pPoints} onChange={(e) => setPPoints(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={14} /> Add Question
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
