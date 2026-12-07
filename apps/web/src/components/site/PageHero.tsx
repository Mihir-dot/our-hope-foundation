export function PageHero({ eyebrow, title, lede }: { eyebrow?: string; title: string; lede?: string }) {
  return (
    <header className="page-hero">
      <div className="page-hero-inner">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {lede ? <p className="lede page-hero-lede">{lede}</p> : null}
      </div>
    </header>
  );
}
