export default function GabyDecor() {
  return (
    <>
      <svg
        className="leaf-decor"
        style={{ top: '-10px', left: '-30px', width: '140px' }}
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <path
          d="M10 90 C10 40 40 10 90 10 C90 60 60 90 10 90 Z"
          fill="#ff5fa8"
          opacity="0.28"
        />
      </svg>
      <svg
        className="leaf-decor"
        style={{ bottom: '10px', right: '-30px', width: '160px' }}
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <path
          d="M90 10 C90 60 60 90 10 90 C10 40 40 10 90 10 Z"
          fill="#f0b429"
          opacity="0.22"
        />
      </svg>
      <span className="sparkle-decor" style={{ top: '8%', left: '10%', fontSize: '1.4rem' }} aria-hidden="true">
        ✨
      </span>
      <span className="sparkle-decor" style={{ top: '18%', right: '8%', fontSize: '1.1rem' }} aria-hidden="true">
        💗
      </span>
      <span className="sparkle-decor" style={{ bottom: '14%', left: '6%', fontSize: '1.3rem' }} aria-hidden="true">
        🐾
      </span>
      <span className="sparkle-decor" style={{ bottom: '26%', right: '10%', fontSize: '1.2rem' }} aria-hidden="true">
        ⭐
      </span>
    </>
  );
}
