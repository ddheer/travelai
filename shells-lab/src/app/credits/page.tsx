import { PHOTOS } from "@/lib/fixture";
import { IMAGES, WIDTHS } from "@/lib/place-images";

export default function Credits() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      <h1 className="text-4xl">Image credits</h1>
      <h2 className="mt-8 text-2xl">Room illustrations</h2>
      <p className="mt-2 text-muted-foreground">One generated room, with the view in its window drawn for a place and a season. None is a photograph of a real room or place, and none recommends a stay. The files are fixed: nothing is generated when a traveller searches.</p>
      <ul className="mt-4 divide-y border-y">
        {IMAGES.map((i) => (
          <li key={i.id} className="grid gap-4 py-4 sm:grid-cols-[160px_1fr]">
            <img src={i.files[640]} alt="" className="aspect-[3/2] w-full rounded-md object-cover" loading="lazy" />
            <div className="text-sm">
              <p className="font-semibold">{i.files[1280].split("/").pop()!.replace("-1280.webp", "")}</p>
              <p className="mt-1 text-muted-foreground">{i.what}</p>
              <p className="mt-2">{i.source} {i.licence}</p>
              <p className="mt-1"><span className="font-medium">Tool terms:</span> {i.terms}</p>
              <p className="mt-1"><span className="font-medium">Commercial use:</span> {i.commercial}</p>
              <p className="mt-1"><span className="font-medium">Generated and customised:</span> {i.custom}</p>
              <p className="mt-1 text-muted-foreground">Supplied {i.supplied}. Widths: {WIDTHS.join(", ")} pixels.</p>
            </div>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl">Photographs</h2>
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
