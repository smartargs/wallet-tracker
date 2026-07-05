export function RouteFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      style={{
        padding: '120px 24px',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 120,
          height: 2,
          background: 'var(--border)',
          borderRadius: 2,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, transparent, var(--neo, #00955C), transparent)',
            animation: 'route-fallback-slide 1.4s ease-in-out infinite',
          }}
        />
      </div>
      <style>{`@keyframes route-fallback-slide{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`}</style>
    </div>
  );
}
