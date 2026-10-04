import { getStatus } from '../components/StatusBadge.jsx';

export const REPORT_SCOPES = [
  { key: 'all', label: 'All guests' },
  { key: 'attending', label: 'Attending only' },
  { key: 'not-attending', label: 'Not attending only' },
  { key: 'awaiting', label: 'Awaiting response only' },
];

const STATUS_LABELS = {
  attending: 'Attending',
  'not-attending': 'Not Attending',
  awaiting: 'Awaiting Response',
};

function tally(list) {
  const counts = {};
  list.forEach((value) => {
    if (!value) return;
    counts[value] = (counts[value] || 0) + 1;
  });
  return counts;
}

// Read-only: builds the report from data already loaded in the dashboard.
export function buildReport(invitations, responses, scope) {
  const all = invitations
    .map((inv) => {
      const status = getStatus(inv, responses[inv.id]);
      const response = status === 'awaiting' ? null : responses[inv.id];
      return {
        id: inv.id,
        childName: inv.childName || '',
        parentName: inv.parentName || '',
        parentEmail: inv.parentEmail || '',
        status,
        statusLabel: STATUS_LABELS[status],
        sandwich: response?.sandwich || '',
        bread: response?.bread || '',
        crisps: response?.crisps || '',
        allergies: (response?.allergies || '').trim(),
      };
    })
    .sort((a, b) => a.childName.localeCompare(b.childName));

  const rows = scope === 'all' ? all : all.filter((row) => row.status === scope);
  const attending = rows.filter((row) => row.status === 'attending');

  return {
    scopeLabel: REPORT_SCOPES.find((s) => s.key === scope)?.label || '',
    rows,
    stats: {
      total: all.length,
      attending: all.filter((row) => row.status === 'attending').length,
      notAttending: all.filter((row) => row.status === 'not-attending').length,
      awaiting: all.filter((row) => row.status === 'awaiting').length,
    },
    food: {
      sandwich: tally(attending.map((row) => row.sandwich)),
      bread: tally(attending.map((row) => row.bread)),
      crisps: tally(attending.map((row) => row.crisps)),
    },
    allergies: rows.filter((row) => row.allergies),
  };
}

export function reportFileName(scope) {
  const date = new Date().toISOString().slice(0, 10);
  return `bea-party-report-${scope}-${date}`;
}

function csvCell(value) {
  let text = String(value ?? '');
  // Guest-typed text must never be run as a spreadsheet formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function downloadCsv(report, scope) {
  const header = ['Child', 'Parent / Guardian', 'Parent Email', 'Status', 'Sandwich', 'Bread', 'Crisps', 'Allergies'];
  const lines = report.rows.map((row) =>
    [row.childName, row.parentName, row.parentEmail, row.statusLabel, row.sandwich, row.bread, row.crisps, row.allergies]
      .map(csvCell)
      .join(','),
  );
  const csv = [header.map(csvCell).join(','), ...lines].join('\r\n');

  // BOM so Excel reads accented names correctly.
  const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${reportFileName(scope)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function printReport(scope) {
  // The browser uses the page title as the suggested PDF file name.
  const previousTitle = document.title;
  document.title = reportFileName(scope);
  window.addEventListener(
    'afterprint',
    () => {
      document.title = previousTitle;
    },
    { once: true },
  );
  window.print();
}
