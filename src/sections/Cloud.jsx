export const cloudUrl = (name) => `/assets/clouds/${name}.webp`;

/** `depth` moves it with the sideways track; `float` drifts it in vertical sections. */
export function Cloud({ name, depth, float, front, style }) {
  return (
    <div
      className="cloud"
      data-cloud={depth}
      data-float={float}
      style={front ? { ...style, zIndex: 2 } : style}
      aria-hidden="true"
    >
      <img src={cloudUrl(name)} alt="" width="1000" height="526" />
    </div>
  );
}
