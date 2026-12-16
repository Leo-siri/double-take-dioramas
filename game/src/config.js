// Double Take Dioramas — level definitions.
// Scene space is 596 x 512 (one picture). Each difference is a hotspot that
// can be clicked on EITHER picture; render.js draws the right-hand picture
// with every listed change applied, the left-hand picture without them.
export const SCENE_W = 596;
export const SCENE_H = 512;

export const LEVELS = [
  {
    id: "festival",
    title: "Balloon Festival",
    subtitle: "No. 1 · sunset fairground",
    timeLimit: 180,
    diffs: [
      { id: "bigBalloon", x: 118, y: 118, r: 46, label: "the big balloon changed its stripes" },
      { id: "kite", x: 292, y: 84, r: 40, label: "the kite changed colour" },
      { id: "smallBalloon", x: 478, y: 92, r: 42, label: "the small balloon lost its star" },
      { id: "bunting", x: 298, y: 226, r: 38, label: "a bunting flag went missing" },
      { id: "ferrisCabin", x: 452, y: 240, r: 42, label: "the top ferris cabin changed colour" },
      { id: "tentSign", x: 112, y: 352, r: 44, label: "the popcorn sign changed its word" },
      { id: "parasol", x: 492, y: 372, r: 42, label: "the ice-cream parasol changed colour" },
      { id: "dogScarf", x: 316, y: 452, r: 44, label: "the festival dog lost its scarf" },
    ],
  },
  {
    id: "reef",
    title: "Coral Reef",
    subtitle: "No. 2 · down where the light bends",
    timeLimit: 210,
    diffs: [
      { id: "jelly", x: 96, y: 96, r: 42, label: "the jellyfish changed colour" },
      { id: "fishSchool", x: 268, y: 82, r: 40, label: "one fish left the school" },
      { id: "turtle", x: 452, y: 128, r: 44, label: "the turtle's shell pattern changed" },
      { id: "octopus", x: 112, y: 258, r: 46, label: "the octopus lost its party hat" },
      { id: "submarine", x: 330, y: 222, r: 46, label: "a submarine porthole went dark" },
      { id: "coral", x: 500, y: 356, r: 48, label: "the tall coral changed colour" },
      { id: "chest", x: 238, y: 420, r: 44, label: "the treasure gem changed colour" },
      { id: "starfish", x: 408, y: 448, r: 40, label: "the starfish changed colour" },
      { id: "seahorse", x: 532, y: 430, r: 38, label: "the seahorse's bubble heart popped" },
    ],
  },
  {
    id: "greenhouse",
    title: "Orbital Greenhouse",
    subtitle: "No. 3 · gardening in orbit",
    timeLimit: 240,
    diffs: [
      { id: "star", x: 132, y: 86, r: 40, label: "a constellation star vanished" },
      { id: "comet", x: 300, y: 72, r: 38, label: "the comet changed its tail colour" },
      { id: "planet", x: 478, y: 96, r: 42, label: "the ringed planet's ring changed colour" },
      { id: "lamp", x: 238, y: 178, r: 38, label: "a grow-lamp went dark" },
      { id: "telescope", x: 128, y: 300, r: 44, label: "the telescope changed colour" },
      { id: "robot", x: 330, y: 318, r: 42, label: "the gardener robot's chest light changed" },
      { id: "alienFlower", x: 478, y: 282, r: 42, label: "the alien flower changed colour" },
      { id: "books", x: 84, y: 440, r: 40, label: "a book on the crate changed colour" },
      { id: "sprout", x: 252, y: 448, r: 40, label: "the sprout grew a second leaf" },
      { id: "spaceCat", x: 430, y: 448, r: 44, label: "the space cat lost its scarf" },
    ],
  },
];
