import { PHOTOS } from "@/lib/fixture";

export default function Credits() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      <h1 className="text-4xl">Photo credits</h1>
      <p className="mt-3 text-muted-foreground">Every photo is from Wikimedia Commons under the licence shown. Map data © OpenStreetMap contributors, tiles by OpenFreeMap. Walking routes from the OpenStreetMap routing service, read 12 December 2026.</p>
      <ul className="mt-6 divide-y border-y">
        {Object.values(PHOTOS).map((p) => (
          <li key={p.f} className="grid gap-4 py-4 sm:grid-cols-[160px_1fr]">
            <img src={`/shells/img/${p.f}-640.jpg`} alt={p.alt} className="aspect-[4/3] w-full rounded-md object-cover" loading="lazy" />
            <div className="text-sm">
              <p className="font-semibold">{p.hotel ?? p.place}</p>
              <p className="mt-1 text-muted-foreground">{p.what}</p>
              <p className="mt-2">Photo: {p.by}, {p.year}. <a className="underline underline-offset-2" href={p.licUrl} rel="noreferrer">{p.lic}</a>. {p.change}.</p>
              <p className="mt-1"><a className="break-all underline underline-offset-2" href={p.src} rel="noreferrer">{p.title}</a></p>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
