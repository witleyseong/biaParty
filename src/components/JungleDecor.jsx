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
          fill="#2f9e56"
          opacity="0.35"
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
          fill="#f5893a"
          opacity="0.25"
        />
      </svg>
    </>
  );
}
