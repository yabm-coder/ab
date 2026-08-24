import Link from "next/link";
import Image from "next/image";

export function StyleCard({
  slug,
  name,
  image,
}: {
  slug: string;
  name: string;
  image: string | null;
}) {
  return (
    <Link href={`/discover?styles=${slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-line-soft">
      {image && (
        <Image
          src={image}
          alt={name}
          fill
          unoptimized
          sizes="(max-width: 768px) 50vw, 20vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-ink/0" />
      <span className="absolute bottom-4 left-4 font-display text-lg text-paper">{name}</span>
    </Link>
  );
}
