export default function SkillTag({ skill, variant = 'violet', removable = false, onRemove }) {
  return (
    <span className={`skill-tag skill-tag-${variant}`}>
      {skill}
      {removable && (
        <button
          onClick={() => onRemove?.(skill)}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            marginLeft: '0.25rem',
            cursor: 'pointer',
            color: 'inherit',
            fontSize: '0.85rem',
            lineHeight: 1,
          }}
        >
          ×
        </button>
      )}
    </span>
  );
}
