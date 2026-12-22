import { CheckSquare, FileText, Folder, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { Empty } from '../components/StudioUI';
import type { Studio } from '../data/studio';
import '../settings.css';

function relativeTime(timestampMs: number): string {
  const diffSec = Math.max(0, Math.round((Date.now() - timestampMs) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(timestampMs).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function ActivityIcon({ label }: { label: string }) {
  const lower = label.toLowerCase();
  if (lower.includes('note')) return <FileText size={15} aria-hidden="true" />;
  if (lower.includes('task')) return <CheckSquare size={15} aria-hidden="true" />;
  if (lower.includes('folder')) return <Folder size={15} aria-hidden="true" />;
  if (lower.includes('vault') || lower.includes('password')) return <KeyRound size={15} aria-hidden="true" />;
  if (lower.includes('backup') || lower.includes('export')) return <ShieldCheck size={15} aria-hidden="true" />;
  return <Lock size={15} aria-hidden="true" />;
}

export function ActivityLogPage({ activity }: { activity: Studio['activity'] }) {
  return (
    <section className="activity-page">
      <header className="activity-page-head">
        <div>
          <h1>Activity Log</h1>
          <p>Review local workspace changes. This log never leaves this device.</p>
        </div>
      </header>

      <div className="activity-list">
        {activity.length === 0 && (
          <Empty>New local workspace activity will appear here.</Empty>
        )}
        {activity.map((entry, index) => (
          <div className="activity-row" key={`${entry.at}:${index}`}>
            <span className="activity-icon-box">
              <ActivityIcon label={entry.label} />
            </span>
            <div className="activity-copy">
              <strong>{entry.label}</strong>
              <small>Recorded locally in SQLCipher</small>
            </div>
            <time
              className="activity-time"
              dateTime={new Date(entry.at).toISOString()}
              title={new Date(entry.at).toLocaleString('en-US')}
            >
              {relativeTime(entry.at)}
            </time>
          </div>
        ))}
      </div>
    </section>
  );
}
