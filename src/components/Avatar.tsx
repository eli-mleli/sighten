import Image from "next/image";

const initials = (name: string) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");

/** Pictures are greyscale and fall back to initials, so the set reads as one. */
export function Avatar({ name, image, size = 40 }: { name: string; image: string | null; size?: number }) {
  return (
    <span
      aria-hidden
      className="relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-line ring-1 ring-inset ring-rule font-medium text-soft"
      style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.34)), letterSpacing: "-0.02em" }}
    >
      {image ? (
        <Image src={image} alt="" width={size * 2} height={size * 2} className="size-full object-cover grayscale contrast-[1.05]" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
