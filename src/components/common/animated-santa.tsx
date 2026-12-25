export function AnimatedSanta({
  src,
  name,
}: {
  src: string;
  name: string;
}) {
  return (
    <div
      className="animated-santa pointer-events-none fixed top-0 right-1 z-[55] sm:right-3"
      aria-hidden="true"
    >
      {/* Native img keeps the GIF animation; next/image can freeze GIF frames. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        className="h-[5.75rem] w-auto bg-transparent drop-shadow-[0_8px_16px_rgba(15,23,42,0.22)] sm:h-[7.25rem]"
      />
    </div>
  );
}
