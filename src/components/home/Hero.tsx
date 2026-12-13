import Image from "next/image";
import heroEditor from "@/assets/images/vanta-hero-editor.svg";

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-16 pb-20 lg:grid-cols-2 lg:pt-24">
      <div>
        <p className="inline-flex rounded-full border border-line bg-panel px-3 py-1 text-xs text-zinc-300">
          AI video generator for storytellers
        </p>

        <h1 className="mt-6 text-5xl leading-[0.95] font-bold tracking-tight sm:text-6xl lg:text-7xl">
          Write the story.
          <br />
          <span className="text-lime">Vanta</span> shoots
          <br />
          the film.
        </h1>

        <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
          Turn a script, a logline or a few lines of an idea into scenes, shots,
          voices and music — then edit every frame before you render.
        </p>

        <form
          action="/studio/video/new"
          className="mt-8 flex max-w-lg flex-col gap-2 rounded-2xl border border-line bg-panel p-2 sm:flex-row sm:items-center"
        >
          <label htmlFor="story-prompt" className="sr-only">
            Describe your story
          </label>
          <input
            id="story-prompt"
            name="prompt"
            type="text"
            required
            placeholder="A lighthouse keeper finds a message from the sea…"
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-lime px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:bg-lime-hover"
          >
            Generate film <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="mt-4 text-xs text-zinc-500">
          No credit card to start · Export to 16:9, 9:16 or 1:1
        </p>
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute -inset-8 -z-10 rounded-full bg-lime/10 blur-3xl"
        />
        <Image
          src={heroEditor}
          alt="Vanta editor preview: a moonlit lighthouse scene with a timeline of shots"
          preload
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 560px, 100vw"
          className="h-auto w-full"
        />
      </div>
    </section>
  );
}
