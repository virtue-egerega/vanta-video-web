import Image, { type StaticImageData } from "next/image";
import cinematic from "@/assets/images/vanta-style-cinematic.svg";
import animation3d from "@/assets/images/vanta-style-3d-animation.svg";
import inkSketch from "@/assets/images/vanta-style-ink-sketch.svg";
import neoNoir from "@/assets/images/vanta-style-neo-noir.svg";

const styles: { name: string; image: StaticImageData }[] = [
  { name: "Cinematic", image: cinematic },
  { name: "3D animation", image: animation3d },
  { name: "Ink sketch", image: inkSketch },
  { name: "Neo-noir", image: neoNoir },
];

export function StyleGallery() {
  return (
    <section id="styles" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Pick a look for your film
      </h2>

      <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {styles.map((style) => (
          <li key={style.name}>
            <figure className="group">
              <div className="overflow-hidden rounded-2xl border border-line">
                <Image
                  src={style.image}
                  alt={`${style.name} style example`}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="aspect-[14/9] h-auto w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <figcaption className="mt-3 text-sm font-medium">{style.name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
