import Image from "next/image";
import filmstrip from "@/assets/images/vanta-filmstrip.svg";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid flex-1 lg:grid-cols-[3fr_2fr]">
      <div>{children}</div>

      <aside className="hidden flex-col justify-center border-l border-line/60 bg-[#141419] px-12 py-16 lg:flex">
        <div className="mx-auto w-full max-w-sm">
          <Image
            src={filmstrip}
            alt=""
            sizes="384px"
            className="h-auto w-full"
          />
          <h2 className="mt-10 text-2xl leading-tight font-bold tracking-tight">
            Every story deserves to be seen.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Write it once. Vanta storyboards it, casts it, voices it and scores it — you
            keep the final cut.
          </p>
        </div>
      </aside>
    </div>
  );
}
