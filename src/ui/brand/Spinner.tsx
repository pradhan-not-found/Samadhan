import styles from './Spinner.module.css';

/** The original "Classic" 12-spoke loader, with an accessible status label. */
export function Spinner({
  label = 'Loading',
  className,
  style,
}: {
  readonly label?: string;
  readonly className?: string | undefined;
  readonly style?: React.CSSProperties;
}) {
  return (
    <span role="status" className={className ? `${styles.spinner} ${className}` : styles.spinner} style={style}>
      <span aria-hidden="true" className={styles.wheel}>
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} className={`smd-spoke ${styles.spoke}`} />
        ))}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Full-page loader shown while a route streams in. */
export function FullPageLoader({ label = 'Loading Samadhan...' }: { readonly label?: string }) {
  return (
    <div className={styles.page}>
      <Spinner className={styles.pageSpinner} label={label} />
      <div aria-hidden="true" className={styles.pageLabel}>
        {label}
      </div>
    </div>
  );
}
