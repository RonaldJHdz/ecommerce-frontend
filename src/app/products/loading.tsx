export default function Loading() {
  return (
    <>
      <h1>Catálogo</h1>
      <div className="grid" aria-busy="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    </>
  );
}
