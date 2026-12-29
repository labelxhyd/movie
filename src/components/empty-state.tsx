import Image from "next/image";

export function EmptyState({ photo, title, text }: { photo: string; title: string; text: string }) {
  return (
    <section className="mt-8 grid overflow-hidden bg-tint lg:grid-cols-[1.4fr_1fr] lg:items-center">
      <Image src={`/photos/${photo}.jpg`} alt="" width={1000} height={418} sizes="(min-width: 1024px) 45rem, 100vw" className="scope" />
      <div className="p-6 lg:p-10">
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-3 max-w-[55ch] text-muted">{text}</p>
      </div>
    </section>
  );
}
