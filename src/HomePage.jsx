import React, { useMemo, useState } from 'react';
import './home.css';

export const catalog = [
  {
    id: 'the-entombment',
    title: 'The Entombment',
    category: 'Paintings',
    maker: 'Moretto da Brescia · 1554 · The Met',
    image: '/the-entombment-met.jpg',
    imageAlt: 'The Entombment, a painting of mourners supporting the body of Christ',
    summary: 'Explore three documented conservation details through narration and optional sound.',
    real: true,
  },
  {
    id: 'wall-painting-study',
    title: 'Wall Painting Study',
    category: 'Wall art',
    maker: 'Illustrative concept artwork',
    image: '/concept-fresco.svg',
    imageAlt: 'Fictional wall painting with an abstract bird and worn plaster',
    summary: 'Imagine an audio guide for following a worn painted surface, one area at a time.',
    real: false,
  },
  {
    id: 'woven-pattern-study',
    title: 'Woven Pattern Study',
    category: 'Textiles',
    maker: 'Illustrative concept artwork',
    image: '/concept-textile.svg',
    imageAlt: 'Fictional textile with repeated geometric motifs',
    summary: 'A concept for hearing repeated motifs and exploring a textile’s visual rhythm.',
    real: false,
  },
  {
    id: 'manuscript-study',
    title: 'Manuscript Fragment Study',
    category: 'Works on paper',
    maker: 'Illustrative concept artwork',
    image: '/concept-manuscript.svg',
    imageAlt: 'Fictional illustrated manuscript fragment with a decorative initial',
    summary: 'A concept for navigating faded marks and a page’s layered history.',
    real: false,
  },
];

const categories = ['All artworks', 'Paintings', 'Wall art', 'Textiles', 'Works on paper'];

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="home-arrow">{diagonal ? '↗' : '→'}</span>;
}

function HomeHeader() {
  return (
    <header className="home-header">
      <div className="home-utility">
        <span>ART · SOUND · ACCESS</span>
        <span>Interactive concept collection</span>
      </div>
      <div className="home-brand-row">
        <div className="home-wordmark" aria-label="ChromaSense">
          <span className="home-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>Chroma<span>Sense</span></span>
        </div>
        <span className="home-brand-aside">Art conservation, heard differently.</span>
      </div>
      <nav className="home-nav" aria-label="Primary">
        <a href="#collection">Explore Artworks</a>
        <a href="#how-it-works">How It Works</a>
        <a href="#accessibility">Accessibility</a>
      </nav>
    </header>
  );
}

export function HomePage({ onOpenArtwork }) {
  const [category, setCategory] = useState('All artworks');
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => catalog.filter((artwork) => {
    const matchesCategory = category === 'All artworks' || artwork.category === category;
    const text = `${artwork.title} ${artwork.category} ${artwork.maker} ${artwork.summary}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  }), [category, query]);

  return (
    <div className="home-shell">
      <a className="home-skip" href="#collection">Skip to artworks</a>
      <HomeHeader />
      <main>
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <p className="home-eyebrow">A NEW WAY TO ENCOUNTER ART</p>
            <h1 id="home-title">Every artwork has a story <em>beneath the surface.</em></h1>
            <p>Explore conservation through spoken descriptions, purposeful sound, and details you can choose for yourself.</p>
            <div className="home-hero-actions">
              <a className="home-dark-button" href="#collection">Explore artworks <Arrow /></a>
              <button className="home-plain-button" type="button" onClick={() => onOpenArtwork('the-entombment')}>Start with The Entombment <Arrow /></button>
            </div>
            <span className="home-hero-note">ONE DOCUMENTED INTERACTIVE CASE · THREE LABELED CONCEPT STUDIES</span>
          </div>
          <div className="home-hero-art" aria-label="Featured artwork: The Entombment">
            <img src="/the-entombment-met.jpg" alt="The Entombment, with mourners supporting Christ beneath a dawn sky" />
            <div className="home-art-caption"><span>FEATURED CONSERVATION STORY</span><strong>The Entombment</strong><span>The Metropolitan Museum of Art</span></div>
          </div>
        </section>

        <section className="home-collection" id="collection" aria-labelledby="collection-title">
          <div className="home-section-heading">
            <div><p className="home-eyebrow">THE COLLECTION</p><h2 id="collection-title">Explore artworks</h2></div>
            <p>Choose a work or browse by material. Concept images show how a larger collection could grow; only The Entombment has a complete audio experience today.</p>
          </div>
          <div className="home-filter-bar">
            <div className="home-filters" role="group" aria-label="Filter artworks by category">
              {categories.map((item) => <button key={item} type="button" className={category === item ? 'is-active' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
            </div>
            <label className="home-search"><span className="home-search-icon" aria-hidden="true">⌕</span><span className="sr-only">Search artworks</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search artworks" /></label>
          </div>
          <p className="home-result-count" role="status">{filtered.length} {filtered.length === 1 ? 'artwork' : 'artworks'} shown</p>
          {filtered.length ? (
            <div className="home-art-grid">
              {filtered.map((artwork) => (
                <button className="home-art-card" type="button" key={artwork.id} onClick={() => onOpenArtwork(artwork.id)} aria-label={`${artwork.title}. ${artwork.category}. ${artwork.real ? 'Interactive artwork' : 'Concept preview'}. Open artwork`}>
                  <span className="home-card-image"><img src={artwork.image} alt="" /><span className={`home-card-status ${artwork.real ? 'is-live' : ''}`}>{artwork.real ? 'INTERACTIVE NOW' : 'CONCEPT IMAGE'}</span></span>
                  <span className="home-card-meta">{artwork.category} <span aria-hidden="true">·</span> {artwork.real ? 'Museum artwork' : 'Illustrative study'}</span>
                  <span className="home-card-title">{artwork.title}<Arrow diagonal /></span>
                  <span className="home-card-maker">{artwork.maker}</span>
                  <span className="home-card-summary">{artwork.summary}</span>
                </button>
              ))}
            </div>
          ) : <div className="home-empty"><h3>No artworks found</h3><p>Try another category or a shorter search term.</p><button type="button" onClick={() => { setCategory('All artworks'); setQuery(''); }}>Show all artworks</button></div>}
        </section>

        <section className="home-method" id="how-it-works" aria-labelledby="method-title">
          <div><p className="home-eyebrow">HOW IT WORKS</p><h2 id="method-title">Look closer. Listen deeper.</h2></div>
          <div className="home-method-grid">
            <article><span>01</span><h3>Choose a work</h3><p>Browse artworks by category, then open the story that interests you.</p></article>
            <article><span>02</span><h3>Explore details</h3><p>Use clearly named regions and keyboard controls to move through the image.</p></article>
            <article><span>03</span><h3>Hear the evidence</h3><p>Compare descriptions and optional sound while sources and creative choices stay visible.</p></article>
          </div>
        </section>

        <section className="home-access" id="accessibility" aria-labelledby="access-title">
          <div><p className="home-eyebrow">DESIGNED FOR MORE WAYS OF EXPERIENCING ART</p><h2 id="access-title">The story should not depend on sight alone.</h2></div>
          <div><p>ChromaSense begins with keyboard navigation, plain language, spoken descriptions, and sound that visitors control. Every music cue has a written explanation; the artwork’s documented facts are separated from our illustrative choices.</p><button type="button" onClick={() => onOpenArtwork('the-entombment')}>Try the accessible artwork explorer <Arrow /></button></div>
        </section>
      </main>
      <footer className="home-footer"><span>ChromaSense · Interactive concept</span><span>One documented case · Three concept images</span><a href="#home-title">Back to top ↑</a></footer>
    </div>
  );
}

export function ConceptDetail({ artwork, onHome, onOpenArtwork }) {
  return (
    <div className="home-shell">
      <header className="concept-header"><button type="button" onClick={onHome}>← Back to collection</button><span className="home-wordmark home-wordmark--small">Chroma<span>Sense</span></span></header>
      <main className="concept-main">
        <div className="concept-art"><img src={artwork.image} alt={artwork.imageAlt} /></div>
        <div className="concept-copy"><p className="home-eyebrow">{artwork.category.toUpperCase()} · CONCEPT STUDY</p><h1>{artwork.title}</h1><p className="concept-lead">{artwork.summary}</p><div className="concept-notice"><strong>Illustrative preview</strong><p>This artwork and image are fictional placeholders. There is no museum conservation record or audio restoration claim for this card. It shows how another category could appear in the future collection.</p></div><button className="home-dark-button" type="button" onClick={() => onOpenArtwork('the-entombment')}>Explore the documented artwork <Arrow /></button></div>
      </main>
    </div>
  );
}
