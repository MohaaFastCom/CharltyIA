const TO_DARK =
  "linear-gradient(180deg,#f5ebd6 0%,#efdfbc 7%,#e4cb9c 16%,#d1ae78 27%,#b48c58 39%,#8d6a3f 51%,#614628 62%,#3b2a17 73%,#1f160c 83%,#100c08 92%,#080706 100%)";

export function Fade({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`grain relative h-56 sm:h-72 ${className}`} style={{ backgroundImage: TO_DARK }}>
      <div className="absolute inset-0 bg-[radial-gradient(44%_80%_at_64%_100%,rgb(229_201_155/0.34),transparent_72%),radial-gradient(30%_60%_at_24%_100%,rgb(200_164_110/0.18),transparent_70%)] [mask-image:linear-gradient(180deg,#000_30%,transparent_92%)]" />
    </div>
  );
}
