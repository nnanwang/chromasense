import React, { useCallback, useEffect, useRef, useState } from 'react';
import Artwork from './Artwork.jsx';
import { museumSource, regions } from './data.js';
import { catalog, ConceptDetail, HomePage } from './HomePage.jsx';

const stateLabels = { before: 'Before-treatment photograph', after: 'Current museum artwork image' };
const artworkFromUrl = () => {
  const id = new URLSearchParams(window.location.search).get('artwork');
  return catalog.some((artwork) => artwork.id === id) ? id : null;
};
const introduction = 'Welcome to ChromaSense. This is The Entombment, painted in 1554 by Moretto da Brescia and held by The Metropolitan Museum of Art. Saint John wears red at the lower left; Christ’s light loincloth crosses the center; mourners gather beneath a dawn sky. The Met documents discolored varnish, darkened old retouching, a failing canvas lining, and paint losses. This page compares a photograph of the painting before that treatment with the current museum artwork image. Use Tab to reach the three region buttons. A screen reader will announce each control; you can also turn on Voice guidance for spoken focus labels. Press Enter to select a region, or use the arrow keys to move between them. Switch views to hear descriptions, or choose Listen to comparison to hear both in sequence. Each region has its own short musical cue. Within a region, the before and after versions use the same notes and rhythm, with muffled and clear timbres. The optional soundscape moves from close observation to treatment and renewed legibility. These sounds are our design choices, not Renaissance music or recordings of conservation work. The two photographs differ in lighting and framing, so a visible color difference does not by itself prove a treatment effect.';

function SoundIcon({ muted = false }) {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      {muted ? <path d="m16 9 5 6m0-6-5 6" /> : <><path d="M15 9a5 5 0 0 1 0 6" /><path d="M18 6a9 9 0 0 1 0 12" /></>}
    </svg>
  );
}

function PlayIcon({ playing = false }) {
  return playing ? (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1" /><rect x="14" y="4" width="5" height="16" rx="1" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 4.8a1.5 1.5 0 0 1 2.3-1.27l11 7.2a1.5 1.5 0 0 1 0 2.54l-11 7.2A1.5 1.5 0 0 1 7 19.2V4.8Z" /></svg>
  );
}

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 10h11m-5-5 5 5-5 5" /></svg>;
}

function App() {
  const [activeArtwork, setActiveArtwork] = useState(artworkFromUrl);
  const [selectedId, setSelectedId] = useState(regions[0].id);
  const [state, setState] = useState('after');
  const [highContrast, setHighContrast] = useState(false);
  const [voiceGuidance, setVoiceGuidance] = useState(false);
  const [speechMode, setSpeechMode] = useState(null);
  const [musicMode, setMusicMode] = useState(null);
  const [musicVolume, setMusicVolume] = useState(60);
  const [audioStatus, setAudioStatus] = useState('Choose a region, then listen to its comparison.');
  const [regionAnnouncement, setRegionAnnouncement] = useState('');
  const speechRef = useRef(null);
  const musicRef = useRef({ context: null, nodes: [], timer: null, master: null });
  const regionButtonRefs = useRef([]);
  const selectedRegion = regions.find((region) => region.id === selectedId) || regions[0];
  const stopSpeech = useCallback(() => {
    if (speechRef.current) speechRef.current.onend = null;
    speechRef.current = null;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeechMode(null);
  }, []);

  const stopMusic = useCallback(() => {
    const music = musicRef.current;
    if (music.timer) window.clearTimeout(music.timer);
    music.timer = null;
    music.nodes.forEach((oscillator) => { try { oscillator.stop(); } catch { /* Already ended. */ } });
    music.nodes = [];
    music.master?.disconnect();
    music.master = null;
    setMusicMode(null);
  }, []);

  useEffect(() => () => {
    if (speechRef.current) speechRef.current.onend = null;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const music = musicRef.current;
    if (music.timer) window.clearTimeout(music.timer);
    music.nodes.forEach((oscillator) => { try { oscillator.stop(); } catch { /* Already ended. */ } });
    music.context?.close();
  }, []);

  useEffect(() => {
    const handleBack = () => {
      stopSpeech();
      stopMusic();
      setActiveArtwork(artworkFromUrl());
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  }, [stopSpeech, stopMusic]);

  const selectRegion = (id) => {
    stopSpeech();
    stopMusic();
    setSelectedId(id);
    const region = regions.find((item) => item.id === id);
    setRegionAnnouncement(`${region.name}. ${stateLabels[state]}. ${region[state]} ${region.meaning}`);
    setAudioStatus('');
  };

  const changeState = (nextState) => {
    stopSpeech();
    stopMusic();
    setState(nextState);
    setRegionAnnouncement(`${selectedRegion.name}. ${stateLabels[nextState]}. ${selectedRegion[nextState]} ${selectedRegion.meaning}`);
    setAudioStatus('');
  };

  const handleRegionKeyDown = (event, index) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
    const nextIndex = (index + direction + regions.length) % regions.length;
    selectRegion(regions[nextIndex].id);
    regionButtonRefs.current[nextIndex]?.focus();
  };

  const speakText = (message, mode, repeatModeStops = true, onFinished = null) => {
    stopMusic();
    if (!('speechSynthesis' in window)) {
      setAudioStatus('Speech playback is unavailable in this browser. The description is shown on screen.');
      return;
    }
    if (repeatModeStops && speechMode === mode) {
      stopSpeech();
      setAudioStatus('Narration stopped.');
      return;
    }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = 'en-US';
    utterance.rate = 0.94;
    utterance.onend = () => {
      if (speechRef.current !== utterance) return;
      speechRef.current = null;
      setSpeechMode(null);
      if (mode !== 'focus') setAudioStatus('Narration finished.');
      onFinished?.();
    };
    utterance.onerror = () => {
      if (speechRef.current !== utterance) return;
      speechRef.current = null;
      setSpeechMode(null);
      setAudioStatus('Speech playback is unavailable. Please read the description on screen.');
    };
    speechRef.current = utterance;
    setSpeechMode(mode);
    if (mode !== 'focus') setAudioStatus('Narration playing.');
    window.speechSynthesis.speak(utterance);
  };

  const handleFocusCapture = (event) => {
    if (!voiceGuidance) return;
    const control = event.target;
    if (!(control instanceof HTMLElement) || control.getAttribute('aria-hidden') === 'true') return;
    if (!control.matches('a, button, input[type="range"], summary')) return;
    let label = control.getAttribute('aria-label') || control.textContent?.trim().replace(/\s+/g, ' ');
    if (!label) return;
    const pressed = control.getAttribute('aria-pressed');
    if (pressed !== null) label += pressed === 'true' ? ', selected' : ', not selected';
    if (control.tagName === 'A') label = `Link. ${label}`;
    if (control.tagName === 'SUMMARY') label = `Details. ${label}`;
    speakText(label, 'focus', false);
  };

  const toggleVoiceGuidance = () => {
    if (!('speechSynthesis' in window)) {
      setAudioStatus('Voice guidance is unavailable in this browser. Use a screen reader to hear control names.');
      return;
    }
    const nextValue = !voiceGuidance;
    setVoiceGuidance(nextValue);
    speakText(nextValue
      ? 'Voice guidance on. Press Tab to hear the name and state of each control. Turn this off when using a screen reader to avoid overlapping voices.'
      : 'Voice guidance off.', 'focus', false);
  };

  const speakDescription = () => speakText(
    `${selectedRegion.name}. ${stateLabels[state]}. ${selectedRegion[state]} ${selectedRegion.meaning}`,
    'description',
  );

  const speakComparison = () => speakText(
    `${selectedRegion.name}. First, the photograph before the documented treatment. ${selectedRegion.before} Next, the current museum artwork image. ${selectedRegion.after} Evidence note. ${selectedRegion.meaning}`,
    'comparison',
  );

  const playMusic = async (mode) => {
    if (musicMode === mode) {
      stopMusic();
      setAudioStatus('Musical comparison stopped.');
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setAudioStatus('Music playback is unavailable in this browser. Read the musical rule below.');
      return;
    }
    stopSpeech();
    stopMusic();
    const music = musicRef.current;
    try {
      if (!music.context || music.context.state === 'closed') music.context = new AudioContextClass();
      await music.context.resume();
      const context = music.context;
      const start = context.currentTime + 0.04;
      const motif = selectedRegion.motif;
      const motifLength = motif.durations.reduce((sum, duration) => sum + duration, 0);
      music.master = context.createGain();
      music.master.gain.value = musicVolume / 100;
      music.master.connect(context.destination);
      const scheduleMotif = (timbre, offset) => {
        let elapsed = 0;
        motif.notes.forEach((frequency, index) => {
          const noteLength = motif.durations[index];
          const noteStart = start + offset + elapsed;
          elapsed += noteLength;
          const oscillator = context.createOscillator();
          const filter = context.createBiquadFilter();
          const gain = context.createGain();
          oscillator.type = 'sawtooth';
          oscillator.frequency.value = frequency;
          filter.type = 'lowpass';
          filter.frequency.value = timbre === 'before' ? 750 : 3800;
          filter.Q.value = 0.5;
          const level = 0.16;
          gain.gain.setValueAtTime(0, noteStart);
          gain.gain.linearRampToValueAtTime(level, noteStart + 0.025);
          gain.gain.setValueAtTime(level, noteStart + noteLength - 0.055);
          gain.gain.linearRampToValueAtTime(0, noteStart + noteLength - 0.015);
          oscillator.connect(filter).connect(gain).connect(music.master);
          oscillator.start(noteStart);
          oscillator.stop(noteStart + noteLength);
          music.nodes.push(oscillator);
        });
      };
      const scheduleAtmosphere = (frequency, offset, length, level) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.value = frequency;
        const noteStart = start + offset;
        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(level, noteStart + 0.04);
        gain.gain.linearRampToValueAtTime(0, noteStart + length);
        oscillator.connect(gain).connect(music.master);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + length);
        music.nodes.push(oscillator);
      };
      if (mode === 'story') {
        scheduleAtmosphere(196, 0, 0.95, 0.055);
        scheduleAtmosphere(261.63, 0.18, 0.77, 0.033);
        [1.04, 1.27, 1.5].forEach((offset) => scheduleAtmosphere(392, offset, 0.12, 0.044));
        scheduleMotif('before', 1.83);
        scheduleMotif('after', 1.83 + motifLength + 0.3);
      } else if (mode === 'both') {
        scheduleMotif('before', 0);
        scheduleMotif('after', motifLength + 0.27);
      } else scheduleMotif(mode, 0);
      const duration = mode === 'story' ? 1.83 + motifLength * 2 + 0.3 : mode === 'both' ? motifLength * 2 + 0.27 : motifLength;
      music.timer = window.setTimeout(() => {
        music.nodes = [];
        music.master?.disconnect();
        music.master = null;
        music.timer = null;
        setMusicMode(null);
        setAudioStatus(mode === 'story' ? 'Conservation soundscape finished. Its sounds are interpretive design, not historical recordings.' : 'Musical comparison finished. The melody represents a design metaphor, not a measured restoration result.');
      }, (duration + 0.1) * 1000);
      setMusicMode(mode);
      setAudioStatus(mode === 'story' ? `Playing a designed conservation soundscape for ${selectedRegion.name}: quiet opening, searching pulses, then muffled and clear cues. These are not historical sounds.` : mode === 'both' ? `Playing the ${selectedRegion.name} cue twice: first muffled, then clear.` : `Playing the ${mode === 'before' ? 'muffled' : 'clear'} ${selectedRegion.name} cue.`);
    } catch {
      stopMusic();
      setAudioStatus('Music playback could not start. The musical rule is explained in text below.');
    }
  };

  const playNarratedStory = () => {
    if (speechMode === 'story' || musicMode === 'story') {
      stopSpeech();
      stopMusic();
      setAudioStatus('Narrated conservation story stopped.');
      return;
    }
    if (!('speechSynthesis' in window)) {
      playMusic('story');
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      const music = musicRef.current;
      if (!music.context || music.context.state === 'closed') music.context = new AudioContextClass();
      music.context.resume().catch(() => {});
    }
    const script = `The Entombment was painted in 1554 by Moretto da Brescia. The Met describes a treatment that removed discolored varnish and old retouching, replaced a failing canvas lining, and filled and retouched paint losses. You chose ${selectedRegion.name}. ${selectedRegion.meaning} Now hear our original sound design: observe, investigate, and compare. These sounds are symbolic, not historical recordings or measured colors.`;
    speakText(script, 'story', false, () => playMusic('story'));
  };

  const openArtwork = (id) => {
    stopSpeech();
    stopMusic();
    window.history.pushState({}, '', `${window.location.pathname}?artwork=${encodeURIComponent(id)}`);
    setActiveArtwork(id);
    window.scrollTo(0, 0);
  };

  const goHome = () => {
    stopSpeech();
    stopMusic();
    window.history.pushState({}, '', window.location.pathname);
    setActiveArtwork(null);
    window.scrollTo(0, 0);
  };

  if (!activeArtwork) return <HomePage onOpenArtwork={openArtwork} />;
  if (activeArtwork !== 'the-entombment') {
    const artwork = catalog.find((item) => item.id === activeArtwork);
    return <ConceptDetail artwork={artwork} onHome={goHome} onOpenArtwork={openArtwork} />;
  }

  return (
    <div className={`app-shell museum-detail ${highContrast ? 'high-contrast' : ''}`} onFocusCapture={handleFocusCapture}>
      <a className="skip-link" href="#explorer">Skip to the explorer</a>
      <header className="detail-header">
        <div className="detail-utility"><span>ART · SOUND · ACCESS</span><span>INTERACTIVE CONSERVATION STORY</span></div>
        <div className="detail-brand-row">
          <button className="brand brand-button" type="button" onClick={goHome} aria-label="Back to ChromaSense collection">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Chroma<span>Sense</span></span>
          </button>
          <div className="header-actions">
            <span className="prototype-pill"><span /> Interactive now</span>
            <button className="text-button" type="button" onClick={() => setHighContrast((value) => !value)} aria-label="High contrast" aria-pressed={highContrast}>
              {highContrast ? 'Standard contrast' : 'High contrast'}
            </button>
          </div>
        </div>
        <nav className="detail-nav" aria-label="Artwork navigation">
          <button type="button" onClick={goHome}>← Collection</button>
          <a href="#explorer">Explore the Artwork</a>
          <a href="#evidence">The Evidence</a>
        </nav>
      </header>

      <main>
        <section className="intro" aria-labelledby="page-title">
          <div className="intro-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> PAINTINGS · CONSERVATION STORY</p>
            <h1 id="page-title">The Entombment<em>A painting made legible again.</em></h1>
            <p className="intro-description">A 1554 altarpiece shaped by grief and hope. Explore three areas with documented treatment evidence through spoken descriptions and optional sound.</p>
            <div className="intro-facts" aria-label="Prototype scope">
              <div><strong>01</strong><span>Museum artwork</span></div>
              <div><strong>03</strong><span>Regions</span></div>
              <div><strong>02</strong><span>Views to compare</span></div>
            </div>
          </div>
          <div className="detail-hero-art" aria-hidden="true">
            <img src="/the-entombment-met.jpg" alt="" />
            <div className="detail-hero-caption"><span>FEATURED CONSERVATION STORY</span><strong>The Entombment</strong><span>The Metropolitan Museum of Art</span></div>
          </div>
        </section>

        <section className="explorer" id="explorer" aria-labelledby="explorer-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">THE INTERACTIVE STUDY</p>
              <h2 id="explorer-title">Explore the artwork</h2>
            </div>
            <span className="simulation-badge">REAL BEFORE + AFTER IMAGES · DIFFERENT PHOTOGRAPHY</span>
          </div>

          <div className="access-guide" aria-labelledby="access-guide-title">
            <div>
              <p className="small-label">START WITHOUT LOOKING AT THE IMAGE</p>
              <h3 id="access-guide-title">Explore without seeing the image</h3>
              <p>A screen reader announces each control as you press Tab. For built-in speech, turn on Voice guidance to hear the focused control’s name and selection state. Select a region with Enter or move between regions with the arrow keys; then switch views to compare the descriptions.</p>
              <p className="access-guide-note">Turn Voice guidance off when using a screen reader to avoid overlapping voices. Narration explains the treatment evidence. The optional melody adds a timbre contrast, but does not encode actual colors.</p>
            </div>
            <div className="guide-actions">
              <button className="guide-audio-button" type="button" onClick={toggleVoiceGuidance} aria-label="Voice guidance" aria-pressed={voiceGuidance}>
                <SoundIcon muted={!voiceGuidance} /> Voice guidance: {voiceGuidance ? 'on' : 'off'}
              </button>
              <button className="guide-audio-button" type="button" onClick={() => speakText(introduction, 'intro')}>
                <SoundIcon /> {speechMode === 'intro' ? 'Stop introduction' : 'Listen to introduction'}
              </button>
            </div>
          </div>

          <div className="workspace">
            <div className="art-panel">
              <div className="art-panel-heading">
                <div>
                  <p className="small-label">THE METROPOLITAN MUSEUM OF ART</p>
                  <h3>The Entombment</h3>
                </div>
                <span className={`state-chip state-chip--${state}`}>{state === 'before' ? 'Before treatment' : 'After treatment'}</span>
              </div>
              <Artwork state={state} selectedRegion={selectedId} onSelectRegion={selectRegion} regions={regions} />
              <p className="art-help">The markers are for mouse or touch. Use the region buttons for keyboard and screen readers.</p>
            </div>

            <div className="control-panel">
              <div className="panel-topline"><span>YOUR EXPLORATION</span><span>STEP 1 OF 3</span></div>
              <h3>Choose a region</h3>
              <p className="panel-intro" id="region-instructions">Explore three areas discussed in The Met’s treatment account. Use Tab and Enter, or the arrow keys between region buttons. Compare a photograph made before the documented treatment with the current museum image; open The Met article for the source and process photographs.</p>
              <div className="region-list" role="group" aria-label="Artwork regions" aria-describedby="region-instructions">
                {regions.map((region, index) => (
                  <button
                    key={region.id}
                    ref={(element) => { regionButtonRefs.current[index] = element; }}
                    type="button"
                    className={`region-button ${selectedId === region.id ? 'is-active' : ''}`}
                    onClick={() => selectRegion(region.id)}
                    onKeyDown={(event) => handleRegionKeyDown(event, index)}
                    aria-pressed={selectedId === region.id}
                    aria-controls="current-description"
                  >
                    <span className="region-number">{region.number}</span>
                    <span>{region.name}</span>
                    <ArrowIcon />
                  </button>
                ))}
              </div>

              <div className="control-divider" />
              <div className="panel-topline"><span>COMPARE THE CHANGE</span><span>STEP 2 OF 3</span></div>
              <div className="state-switch" role="group" aria-label="Treatment state">
                <button type="button" className={state === 'before' ? 'is-active' : ''} onClick={() => changeState('before')} aria-pressed={state === 'before'} aria-controls="current-description">Before · treatment photo</button>
                <button type="button" className={state === 'after' ? 'is-active' : ''} onClick={() => changeState('after')} aria-pressed={state === 'after'} aria-controls="current-description">After · museum image</button>
              </div>

              <div className="description-card" id="current-description" role="region" aria-label="Current region description">
                <div className="description-heading"><span className="description-dot" /><span>{selectedRegion.name}</span><span className="description-state">{state === 'before' ? 'BEFORE TREATMENT' : 'CURRENT IMAGE'}</span></div>
                <p>{selectedRegion[state]}</p>
                <p className="meaning">{selectedRegion.meaning}</p>
              </div>
              <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{regionAnnouncement}</p>

              <div className="control-divider" />
              <div className="panel-topline"><span>HEAR THE EXPLANATION</span><span>STEP 3 OF 3</span></div>
              <p className="audio-intro">The narration identifies each photograph, describes visible details, and separates the museum record from our interpretation.</p>
              <div className="audio-actions">
                <button className="primary-button" type="button" onClick={speakComparison}>
                  <PlayIcon playing={speechMode === 'comparison'} /> {speechMode === 'comparison' ? 'Stop comparison' : 'Listen to comparison'}
                </button>
                <button className="secondary-button" type="button" onClick={speakDescription}>
                  {speechMode === 'description' ? 'Stop current description' : 'Describe current view'}
                </button>
              </div>
              <details className="comparison-transcript">
                <summary>Read the full comparison</summary>
                <p><strong>Before · treatment photo:</strong> {selectedRegion.before}</p>
                <p><strong>After · museum image:</strong> {selectedRegion.after}</p>
                <p><strong>Evidence note:</strong> {selectedRegion.meaning}</p>
              </details>
              <div className="music-study" role="group" aria-labelledby="music-title">
                <div className="music-heading"><span className="music-icon" aria-hidden="true">♫</span><div><p className="small-label">OPTIONAL SOUND LAYER</p><h4 id="music-title">Hear the timbre contrast</h4></div></div>
                <div className="story-panel">
                  <p className="small-label">A CONSERVATION STORY IN SOUND</p>
                  <p>The Met describes a <strong>1554 painting of grief and hope</strong>. Its conservator and curator document discolored varnish, darkened retouching, a failed lining, and losses in the paint. The soundscape responds to that documented treatment and the artwork’s theme without claiming to reproduce its original sound.</p>
                  <ol><li><strong>Observe:</strong> a quiet opening invites close attention.</li><li><strong>Investigate:</strong> soft pulses suggest the conservator’s careful work.</li><li><strong>Reveal:</strong> the {selectedRegion.name.toLowerCase()} cue moves from muffled to clear as a design metaphor for renewed legibility.</li></ol>
                  <p className="story-disclaimer">Original, interpretive sound design. It is not Renaissance music, a recording of the treatment, or evidence of how the painting once sounded.</p>
                  <div className="story-actions">
                    <button className="story-button" type="button" onClick={playNarratedStory} aria-label={speechMode === 'story' || musicMode === 'story' ? 'Stop narrated conservation story' : `Listen to narrated conservation story for ${selectedRegion.name}`}><PlayIcon playing={speechMode === 'story' || musicMode === 'story'} /> {speechMode === 'story' || musicMode === 'story' ? 'Stop story' : 'Listen to narrated story'}</button>
                    <button className="secondary-button" type="button" onClick={() => playMusic('story')} aria-label={musicMode === 'story' ? 'Stop conservation soundscape' : `Play soundscape only for ${selectedRegion.name}`}>Soundscape only</button>
                  </div>
                </div>
                <p>Each region has a different short musical cue. <strong>Within this region, the notes and rhythm stay the same</strong> before and after; a low-pass filter changes only the timbre from muffled to clear. These are designed cues, not historical sounds or measured restoration data.</p>
                <p className="motif-explanation"><strong>{selectedRegion.name} cue:</strong> {selectedRegion.motif.explanation}</p>
                <div className="audio-actions music-actions">
                  <button className="primary-button" type="button" onClick={() => playMusic('both')} aria-label={musicMode === 'both' ? `Stop ${selectedRegion.name} timbre comparison` : `Play ${selectedRegion.name} cue, muffled then clear`}>
                    <PlayIcon playing={musicMode === 'both'} /> {musicMode === 'both' ? 'Stop music' : 'Compare both sounds'}
                  </button>
                  <button className="secondary-button" type="button" onClick={() => playMusic('before')} aria-label={musicMode === 'before' ? `Stop muffled ${selectedRegion.name} cue` : `Play muffled ${selectedRegion.name} cue only`}>Before · muffled</button>
                  <button className="secondary-button" type="button" onClick={() => playMusic('after')} aria-label={musicMode === 'after' ? `Stop clear ${selectedRegion.name} cue` : `Play clear ${selectedRegion.name} cue only`}>After · clear</button>
                </div>
                <label className="music-volume" htmlFor="music-volume"><SoundIcon muted={musicVolume === 0} /> Music volume <input id="music-volume" type="range" min="0" max="100" value={musicVolume} onChange={(event) => { const volume = Number(event.target.value); setMusicVolume(volume); if (musicRef.current.master) musicRef.current.master.gain.value = volume / 100; }} aria-valuetext={`${musicVolume} percent`} /><span>{musicVolume}%</span></label>
                <p className="music-note">Music is off until you press Play. Read or listen to the comparison above for the conservation evidence, and open The Met article for its photographs and treatment account. We still need to test whether sound helps blind and low-vision visitors understand this story.</p>
              </div>
              <p className="sr-only" role="status" aria-live="polite">{audioStatus}</p>
            </div>
          </div>
        </section>

        <section className="context-section" id="evidence" aria-labelledby="evidence-title">
          <div className="context-heading">
            <p className="section-kicker">WHAT IS REAL, WHAT IS DESIGNED</p>
            <h2 id="evidence-title">Evidence stays visible.</h2>
            <p>A useful conservation experience should be honest about its sources and its limits.</p>
          </div>
          <div className="context-grid">
            <article className="context-card">
              <div className="context-number">01 / MUSEUM RECORD</div>
              <h3>Documented treatment</h3>
              <p>{museumSource.documentedFact}</p>
              <p className="source-footnote">{museumSource.imageUseNote}</p>
              <a href={museumSource.url} target="_blank" rel="noreferrer">View The Met’s treatment account and real photographs <ArrowIcon /></a>
              <a href={museumSource.artworkUrl} target="_blank" rel="noreferrer">View the public-domain artwork image <ArrowIcon /></a>
            </article>
            <article className="context-card">
              <div className="context-number">02 / THIS PROTOTYPE</div>
              <h3>Real photographs, designed sound</h3>
              <p>The Before image reproduces the photograph The Met captions as before conservation treatment. The After image is the current collection image. Lighting and framing differ between photographs, so visible color differences cannot all be assigned to treatment. The timbre change is a design metaphor, not sound derived from the painting.</p>
            </article>
            <article className="context-card">
              <div className="context-number">03 / NEXT TEST</div>
              <h3>Does it help visitors?</h3>
              <p>Test with blind and low-vision visitors whether the timbre contrast adds useful understanding beyond region navigation and spoken comparison.</p>
            </article>
          </div>
        </section>

        <section className="principle-strip" aria-label="Accessibility principles">
          <span>DESIGNED TO BE EXPLORED</span>
          <strong>Keyboard first</strong><i aria-hidden="true" />
          <strong>Words carry meaning</strong><i aria-hidden="true" />
          <strong>Music stays optional</strong><i aria-hidden="true" />
          <strong>Claims stay testable</strong>
        </section>
      </main>
      <footer><span>ChromaSense · Concept prototype</span><span>Designed for a conservation learning experience</span></footer>
    </div>
  );
}

export default App;
