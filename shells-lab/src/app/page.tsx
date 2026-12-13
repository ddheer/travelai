// Index of the prototype: plain links, so each one opens with a clean state.
const B = "/shells/lab";
const VARIANTS: [string, string, string][] = [
  ["1", "Warm travel", "Ivory, charcoal, deep teal, a little terracotta. Bricolage Grotesque headings."],
  ["2", "Editorial boutique", "White and stone, black, one oxblood accent. Instrument Serif headings, larger photos."],
  ["3", "Modern product", "White, black, one lime accent. Sora headings, crisp cards and pins."],
];
function A({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={B + href} className="inline-flex h-11 items-center rounded-md border px-4 text-sm font-medium hover:bg-muted">{children}</a>;
}
export default function Index() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10">
      <h1 className="text-4xl">Roam Stays prototype</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">React, Next.js, Tailwind, shadcn/ui on Radix, Lucide, MapLibre, Motion and assistant-ui. Every page opens empty. Searches read live prices. Sample data sits behind Load example.</p>
      <section className="mt-8 border-t pt-6">
        <h2 className="text-2xl">Roam identity: modern product base, warm travel layer</h2>
        <p className="mt-1 text-sm text-muted-foreground">White cards, black text and Sora headings from variant 3. Warm page, warm lines, deep teal accent and terracotta circle badge from variant 1. Glass on the Stays entry only.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <A href="/stays/">Stays entry, empty</A>
          <A href="/stays/?ex=1">Stays entry, saved trip offered</A>
          <A href="/stays/?motion=reduce">Stays entry, reduced motion</A>
          <A href="/results/?v=4&ex=2">Results, example</A>
          <A href="/workspace/?v=4&ex=2">Workspace, example</A>
          <A href="/stay/?v=4&ex=2&id=tire">Stay page</A>
          <A href="/book/?v=4&ex=2&id=tire">Book together</A>
        </div>
      </section>
      <section className="mt-8 border-t pt-6">
        <h2 className="text-2xl">Main journey on live prices</h2>
        <p className="mt-1 text-sm text-muted-foreground">Any place, read from the sellers through the existing Roam search. The passcode is needed. Amsterdam sample data stays behind Load example.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <A href="/stays/">Start a search</A>
          <A href="/results/">Results, empty</A>
          <A href="/routing/">Booking Routing Agent: design and registry</A>
        </div>
      </section>
      {VARIANTS.map(([v, name, note]) => (
        <section key={v} className="mt-8 border-t pt-6">
          <h2 className="text-2xl">{v}. {name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{note}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <A href={`/results/?v=${v}`}>Results, empty</A>
            <A href={`/results/?v=${v}&ex=2`}>Results, example</A>
            <A href={`/workspace/?v=${v}`}>Workspace, empty</A>
            <A href={`/workspace/?v=${v}&ex=2`}>Workspace, example</A>
            <A href={`/stay/?v=${v}&ex=2&id=tire`}>Stay page</A>
            <A href={`/book/?v=${v}&ex=2&id=tire`}>Book together</A>
          </div>
        </section>
      ))}
      <section className="mt-8 border-t pt-6">
        <h2 className="text-2xl">States to test</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <A href="/results/?v=1&ex=1">Saved trip offered, fields empty</A>
          <A href="/results/?v=1&ex=2&fail=Expedia">One seller did not reply</A>
          <A href="/results/?v=1&ex=2&circ=use">Circle recommendation in use</A>
          <A href="/credits/?v=1">Photo credits</A>
        </div>
      </section>
      <p className="mt-10 text-xs text-muted-foreground">Preview. Searches are live. The Amsterdam example behind Load example is sample data.</p>
    </main>
  );
}
