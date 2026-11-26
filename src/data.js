export const museumSource = {
  title: 'Rediscovering a Sixteenth-Century Treasure through Conservation',
  institution: 'The Metropolitan Museum of Art',
  url: 'https://www.metmuseum.org/perspectives/moretto-da-brescia-entombment-conservation',
  artworkUrl: 'https://www.metmuseum.org/art/collection/search/437156',
  imageUrl: 'https://collectionapi.metmuseum.org/api/collection/v1/iiif/437156/1789058/main-image',
  documentedFact:
    'The Met records removal of discolored varnish and old retouching, replacement of a failed lining, repair of canvas seams, and filling and retouching paint losses. Its article includes a before view, treatment photographs, and a before/after comparison.',
  imageUseNote:
    'The Before view reproduces the photograph captioned “before conservation treatment” in The Met’s article. The After view is the current artwork image marked Public Domain on The Met collection page. The two photographs differ in framing and lighting; apparent color change should not be attributed solely to treatment. Confirm reuse terms for the article photograph before publishing this prototype publicly.',
};

export const regions = [
  {
    id: 'john-drapery',
    number: '01',
    name: 'Saint John’s red drapery',
    shortName: 'Red drapery',
    position: { left: '17%', top: '74%' },
    before:
      'In the before-treatment photograph, Saint John’s red drapery looks dark and patchy. A separate detail photograph in The Met’s article identifies dark patches here as old, discolored retouching.',
    after:
      'In the current museum image, the red garment reads more clearly as folds of fabric. The old darkened retouching was removed during treatment.',
    meaning:
      'The Met identifies the dark patches on Saint John’s drapery as old, discolored retouching and records its removal. The two whole-painting photographs have different lighting and framing.',
    motif: {
      notes: [220, 246.94, 293.66, 246.94],
      durations: [0.25, 0.19, 0.3, 0.44],
      explanation: 'A low phrase that opens upward acts as a landmark for the red drapery. It is our interpretive cue, not a sound derived from the pigment or treatment.',
    },
  },
  {
    id: 'loincloth',
    number: '02',
    name: 'Christ’s loincloth',
    shortName: 'Loincloth',
    position: { left: '55%', top: '69%' },
    before:
      'The before-treatment photograph shows Christ’s loincloth beneath discolored varnish and old retouching. The Met’s process photographs separately document their removal from this area.',
    after:
      'The current image shows the light fabric around Christ’s waist. Cleaning exposed losses in the original paint that conservators later filled and retouched.',
    meaning:
      'The Met provides a three-stage close-up of this region. Removing varnish and old retouching revealed original paint losses; those losses were later filled and retouched.',
    motif: {
      notes: [392, 440, 523.25, 440, 392],
      durations: [0.16, 0.16, 0.33, 0.16, 0.4],
      explanation: 'A brief rising and returning phrase points to the folds of the light cloth. The phrase is a designed navigation cue, not a measurement of the artwork.',
    },
  },
  {
    id: 'lower-left',
    number: '03',
    name: 'Lower-left paint losses',
    shortName: 'Paint losses',
    position: { left: '20%', top: '91%' },
    before:
      'The before-treatment photograph shows damage and past restoration in the lower left. The Met’s later photograph, taken after cleaning but before retouching, reveals the paint losses most clearly.',
    after:
      'In the current museum image, the lower-left area is visually integrated. Conservators filled and retouched losses after repairing and relining the canvas.',
    meaning:
      'The Met associates many losses with original seams or likely past dampness, and says flaking was most prominent at the lower left. The exact cause at each spot is not certain.',
    motif: {
      notes: [196, 196, 261.63, 329.63],
      durations: [0.22, 0.22, 0.22, 0.5],
      explanation: 'Two steady low notes followed by a wider interval mark the lower-left area. This cue is a metaphor for finding and reintegrating damage, not a historical sound.',
    },
  },
];
