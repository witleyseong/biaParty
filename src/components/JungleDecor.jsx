export default function JungleDecor() {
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
          fill="#7c4fc9"
          opacity="0.3"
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
          fill="#e8a740"
          opacity="0.25"
        />
      </svg>
    </>
  );
}
