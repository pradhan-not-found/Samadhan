/** The original "Classic" 12-spoke loader, with an accessible status label. */
export function Spinner({
  label = 'Loading',
  style,
}: {
  readonly label?: string;
  readonly style?: React.CSSProperties;
}) {
  return (
    <span
      role="status"
      style={{ display: 'inline-block', width: '1.25rem', height: '1.25rem', position: 'relative', ...style }}
    >
      <span
        aria-hidden="true"
        style={{ position: 'relative', display: 'block', width: '100%', height: '100%', top: '50%', left: '50%' }}
      >
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            className="smd-spoke"
            style={{
              position: 'absolute',
              top: '-3.9%',
              left: '-10%',
              height: '8%',
              width: '24%',
              borderRadius: '9999px',
              backgroundColor: 'currentColor',
              transform: `rotate(${index * 30}deg) translate(146%)`,
              animation: 'loading-ui-classic-fade 1.2s linear infinite',
              animationDelay: `calc(1.2s / 12 * ${index - 12})`,
            }}
          />
        ))}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Full-page loader shown while a route streams in. */
export function FullPageLoader({ label = 'Loading Samadhan...' }: { readonly label?: string }) {
  return (
    <div
      style={{
        height: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FAFAFA',
      }}
    >
      <Spinner style={{ color: '#111', width: '3rem', height: '3rem' }} label={label} />
      <div
        aria-hidden="true"
        style={{
          marginTop: '1.5rem',
          fontFamily: 'var(--font-display)',
          fontSize: '1.2rem',
          color: '#3d3d3d',
          animation: 'smd-pulse 1.5s infinite',
        }}
      >
        {label}
      </div>
    </div>
  );
}
