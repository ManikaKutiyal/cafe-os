import InfoTooltip from './InfoTooltip';

export default function Card({
  children,
  title,
  subtitle,
  actions,
  accent,
  interactive = false,
  padding = 20,
  style = {},
  bodyStyle = {},
  tooltip = '',
}) {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: '#FFFFFF',
        border: '1px solid #E0CCBA',
        borderRadius: 20,
        boxShadow: '0 1px 3px rgba(75, 46, 43, 0.06)',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        ...style,
      }}
      onMouseEnter={(event) => {
        if (!interactive) return;
        event.currentTarget.style.transform = 'translateY(-2px)';
        event.currentTarget.style.boxShadow = '0 6px 16px rgba(75, 46, 43, 0.1)';
      }}
      onMouseLeave={(event) => {
        if (!interactive) return;
        event.currentTarget.style.transform = 'translateY(0)';
        event.currentTarget.style.boxShadow = '0 1px 3px rgba(75, 46, 43, 0.06)';
      }}
    >
      {accent ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, ${accent}0D 0%, transparent 42%)`,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      <div style={{ position: 'relative', padding, ...bodyStyle }}>
        {(title || subtitle || actions) ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 18 }}>
            <div>
              {title ? (
                <div style={{ fontSize: 16, fontWeight: 800, color: '#1B1410', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {title}
                  {tooltip && <InfoTooltip text={tooltip} size={15} />}
                </div>
              ) : null}
              {subtitle ? (
                <div style={{ marginTop: 4, fontSize: 13, color: '#9C7A60', maxWidth: 720 }}>
                  {subtitle}
                </div>
              ) : null}
            </div>
            {actions}
          </div>
        ) : null}

        {children}
      </div>
    </section>
  );
}
