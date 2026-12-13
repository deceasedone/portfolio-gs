/** Shown partway through the all-stars celebration. It leaves the keys alone, so walking carries on. */
export function Ending({ stars, onHello, onClose }: { stars: number; onHello: () => void; onClose: () => void }) {
  return (
    <section className="ending" role="status">
      <h2>You lit the whole sky</h2>
      <p>That was all {stars} of them. Thank you for walking the whole way and looking at everything.</p>
      <p>If something stayed with you, I&apos;d love to hear about it.</p>
      <p className="links"><button type="button" className="main" onClick={onHello}>Say hello</button><button type="button" onClick={onClose}>Keep walking</button></p>
    </section>
  );
}
