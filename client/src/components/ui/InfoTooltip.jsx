import { useState, useRef, useEffect } from 'react';

/**
 * InfoTooltip — A tiny "?" icon that shows a popup with an explanation
 * when clicked. Used across all admin dashboard sections.
 */
export default function InfoTooltip({ text, size = 16, style = {} }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const popupRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  // Position popup so it doesn't overflow viewport
  useEffect(() => {
    if (!open || !popupRef.current) return;
    const rect = popupRef.current.getBoundingClientRect();
    if (rect.right > window.innerWidth - 12) {
      popupRef.current.style.left = 'auto';
      popupRef.current.style.right = '0';
    }
    if (rect.left < 12) {
      popupRef.current.style.left = '0';
      popupRef.current.style.right = 'auto';
    }
  }, [open]);

  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-flex', ...style }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        aria-label="More info"
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          border: '1.5px solid #C8B5A4',
          background: open ? '#F5EDE4' : 'transparent',
          color: '#9C7A60',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          padding: 0,
          fontSize: size * 0.6,
          fontWeight: 800,
          lineHeight: 1,
          flexShrink: 0,
          transition: 'all 0.15s ease',
        }}
      >
        ?
      </button>

      {open && (
        <div
          ref={popupRef}
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            minWidth: 200,
            maxWidth: 280,
            padding: '12px 14px',
            borderRadius: 12,
            background: '#FFFCF9',
            border: '1px solid #E0CCBA',
            boxShadow: '0 8px 24px rgba(75, 46, 43, 0.12), 0 2px 6px rgba(75, 46, 43, 0.06)',
            zIndex: 999,
            animation: 'fade-in 0.15s ease-out',
          }}
        >
          {/* Arrow */}
          <div
            style={{
              position: 'absolute',
              top: -6,
              left: '50%',
              transform: 'translateX(-50%) rotate(45deg)',
              width: 10,
              height: 10,
              background: '#FFFCF9',
              border: '1px solid #E0CCBA',
              borderRight: 'none',
              borderBottom: 'none',
            }}
          />
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: 1.6,
              color: '#4B2E2B',
              fontWeight: 500,
              position: 'relative',
            }}
          >
            {text}
          </p>
        </div>
      )}
    </span>
  );
}
