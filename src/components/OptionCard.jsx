export default function OptionCard({ label, emoji, selected, onSelect, variant }) {
  const classes = ['option-card'];
  if (variant) classes.push(variant);
  if (selected) classes.push('selected');

  return (
    <button
      type="button"
      className={classes.join(' ')}
      onClick={onSelect}
      aria-pressed={selected}
    >
      {emoji ? <span className="option-card-emoji" aria-hidden="true">{emoji}</span> : null}
      {label}
    </button>
  );
}
