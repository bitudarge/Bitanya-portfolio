export const cloudUrl = (name) => `/assets/clouds/${name}.webp`;

/**
 * `depth` moves it with the sideways track; `float` drifts it in vertical
 * sections; `part` lets the pointer push it aside.
 */
export function Cloud({ name, depth, float, part, style }) {
  return (
    <div className="cloud" data-cloud={depth} data-float={float} style={style} aria-hidden="true">
      <img src={cloudUrl(name)} alt="" width="1000" height="526" data-part={part ? "" : undefined} />
    </div>
  );
}
