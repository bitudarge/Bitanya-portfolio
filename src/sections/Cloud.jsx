export const cloudUrl = (name) => `/assets/clouds/${name}.webp`;

/** `depth` drifts it and moves it with the sideways track (0 stays with the page); `float` drifts it in vertical sections. */
export function Cloud({ name, depth, float, style }) {
  return (
    <div className="cloud" data-cloud={depth} data-float={float} style={style} aria-hidden="true">
      <img src={cloudUrl(name)} alt="" width="1000" height="526" />
    </div>
  );
}
