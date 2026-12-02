// Browsers only autoplay muted video, so `muted` and `loop` must be real booleans here.
export default function HeroVideo() {
  return <video src="/media/hero-hand.mp4" poster="/media/hero-poster.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />;
}
