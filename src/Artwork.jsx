import React from 'react';
import { museumSource } from './data.js';

export default function Artwork({ state, selectedRegion, onSelectRegion, regions }) {
  const isBefore = state === 'before';

  return (
    <div className={`artwork-stage artwork-stage--${state}`}>
      <div className="artwork-frame">
        <img
          className="artwork-image"
          src={isBefore ? '/the-entombment-before-treatment.png' : '/the-entombment-met.jpg'}
          alt={`The Entombment, with Saint John in red at lower left, Christ's light loincloth near the center, and mourners beneath a dawn sky.${isBefore ? ' This is a photograph of the painting before the conservation treatment described by The Met; old damage and discolored retouching remain visible.' : ' This is the current museum artwork image after treatment.'}`}
        />
        {regions.map((region) => (
          <button
            className={`artwork-hotspot ${selectedRegion === region.id ? 'is-selected' : ''}`}
            key={region.id}
            style={region.position}
            type="button"
            onClick={() => onSelectRegion(region.id)}
            tabIndex={-1}
            aria-hidden="true"
          >
            {region.number}
          </button>
        ))}
      </div>
      <div className="artwork-caption">
        <span className="caption-dot" aria-hidden="true" />
        <span>{isBefore ? 'Before treatment · photograph reproduced from The Met conservation article' : 'After treatment · The Met collection image'}</span>
        <a href={isBefore ? museumSource.url : museumSource.artworkUrl} target="_blank" rel="noreferrer">Image source</a>
      </div>
    </div>
  );
}
