/* =========================================================================
   Crosswords Ahoy!  —  by vbuild
   js/words.js  —  word/clue data + difficulty config

   THEMES: object keyed by theme id. Each theme:
     { name, emoji, blurb, levels: { easy:[...], medium:[...], tricky:[...] } }
   Each word entry: { a: "ANSWER", c: "clue text" }
     - answers are UPPERCASE, A-Z only, no spaces
   DIFFICULTIES: array of { id, label, stars, words }  (words = target count)

   12 entries per theme/level so the generator can pick a fresh subset
   every game.
   ========================================================================= */

(function (root, factory) {
  var data = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = data;
  } else {
    root.THEMES = data.THEMES;
    root.DIFFICULTIES = data.DIFFICULTIES;
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DIFFICULTIES = [
    { id: "easy", label: "Easy", stars: "\u00B7", words: 7 },
    { id: "medium", label: "Medium", stars: "\u00B7\u00B7", words: 8 },
    { id: "tricky", label: "Tricky", stars: "\u00B7\u00B7\u00B7", words: 9 }
  ];

  var THEMES = {
    regular: {
      name: "Everyday",
      emoji: "\u270F\uFE0F",
      blurb: "Classic school and home words.",
      levels: {
        easy: [
          { a: "CAT", c: "A pet that says meow" },
          { a: "DOG", c: "A pet that says woof" },
          { a: "SUN", c: "It shines in the daytime sky" },
          { a: "BED", c: "You sleep here at night" },
          { a: "CUP", c: "You drink juice from this" },
          { a: "HAT", c: "You wear this on your head" },
          { a: "PEN", c: "You write with this" },
          { a: "STAR", c: "It twinkles in the night sky" },
          { a: "TREE", c: "A tall plant with leaves" },
          { a: "NEST", c: "A home a bird builds in a tree" },
          { a: "RAIN", c: "Water that falls from the clouds" },
          { a: "NOSE", c: "You smell things with this" }
        ],
        medium: [
          { a: "PENCIL", c: "A wooden writing tool you can erase" },
          { a: "FRIEND", c: "Someone you like to play with" },
          { a: "GARDEN", c: "A spot where flowers grow" },
          { a: "WINDOW", c: "Glass you look through in a wall" },
          { a: "KITTEN", c: "A baby cat, soft and small" },
          { a: "PUPPY", c: "A baby dog full of wags" },
          { a: "SCHOOL", c: "Where kids go to learn each day" },
          { a: "PIZZA", c: "A round cheesy slice treat" },
          { a: "TURTLE", c: "A slow animal with a hard shell" },
          { a: "ROCKET", c: "It blasts off into the sky" },
          { a: "BANANA", c: "A yellow fruit monkeys love" },
          { a: "BUTTON", c: "Press it or use it to close a shirt" }
        ],
        tricky: [
          { a: "ELEPHANT", c: "Big gray friend with a long, swinging nose" },
          { a: "DINOSAUR", c: "Giant beast that stomped long, long ago" },
          { a: "BICYCLE", c: "Two round feet that you pedal, not walk" },
          { a: "RAINBOW", c: "Seven colors that arch after the rain" },
          { a: "UMBRELLA", c: "A roof you hold up when clouds cry" },
          { a: "BIRTHDAY", c: "The one day a year that's all about you" },
          { a: "COMPUTER", c: "A clever box with a screen and keys" },
          { a: "SANDWICH", c: "Lunch hiding snug between two slices" },
          { a: "BUTTERFLY", c: "It was a caterpillar, now it flutters" },
          { a: "TREASURE", c: "Gold and gems a pirate digs up" },
          { a: "MOUNTAIN", c: "A giant of rock that touches the sky" },
          { a: "LIBRARY", c: "A quiet home for thousands of books" }
        ]
      }
    },

    halloween: {
      name: "Halloween",
      emoji: "\uD83C\uDF83",
      blurb: "Spooky, silly, and a little bit scary!",
      levels: {
        easy: [
          { a: "BAT", c: "A flying animal seen at night" },
          { a: "OWL", c: "A bird that says hoot in the dark" },
          { a: "BOO", c: "What a ghost says to scare you" },
          { a: "CAT", c: "A black one is a Halloween pet" },
          { a: "BAG", c: "You collect candy in this" },
          { a: "WEB", c: "A spider spins this sticky trap" },
          { a: "MASK", c: "You wear it to hide your face" },
          { a: "MOON", c: "It glows full and bright on spooky nights" },
          { a: "BONE", c: "A skeleton is made of these" },
          { a: "CORN", c: "Candy ___, the orange and yellow treat" },
          { a: "DARK", c: "When there is no light at all" },
          { a: "FOG", c: "Spooky mist that hides the path" }
        ],
        medium: [
          { a: "GHOST", c: "A floating sheet that says boo" },
          { a: "WITCH", c: "She rides a broom and stirs a pot" },
          { a: "SPIDER", c: "Eight legs spinning a sticky web" },
          { a: "CANDY", c: "Sweet treats you get trick-or-treating" },
          { a: "BROOM", c: "A witch's flying ride" },
          { a: "SPOOKY", c: "A scary, shivery kind of feeling" },
          { a: "GOBLIN", c: "A small grumpy monster" },
          { a: "COSTUME", c: "The outfit you wear to dress up" },
          { a: "PUMPKIN", c: "An orange gourd you carve a face in" },
          { a: "SKELETON", c: "A spooky body made of bones" },
          { a: "ZOMBIE", c: "A slow monster that groans and shuffles" },
          { a: "MONSTER", c: "A scary make-believe creature" }
        ],
        tricky: [
          { a: "VAMPIRE", c: "Caped biter who sleeps the whole day away" },
          { a: "PUMPKIN", c: "Carve a grin in this and add a candle" },
          { a: "CAULDRON", c: "Big black pot where potions bubble" },
          { a: "WEREWOLF", c: "A person who howls when the full moon glows" },
          { a: "SKELETON", c: "It rattles its bones but has no skin" },
          { a: "MIDNIGHT", c: "The spookiest hour, when both hands point up" },
          { a: "GRAVEYARD", c: "A quiet field of stones and old names" },
          { a: "MUMMIES", c: "Wrapped-up sleepers from ancient tombs" },
          { a: "HAUNTED", c: "What a ghost-filled house is said to be" },
          { a: "LANTERN", c: "A glowing light you carry in the dark" },
          { a: "COBWEBS", c: "Dusty old threads in a spooky corner" },
          { a: "SHADOWS", c: "Dark shapes that follow you at night" }
        ]
      }
    },

    valentines: {
      name: "Valentine's Day",
      emoji: "\uD83D\uDC9D",
      blurb: "Sweet hearts and lots of love!",
      levels: {
        easy: [
          { a: "LOVE", c: "A warm feeling for someone special" },
          { a: "ROSE", c: "A red flower people give on this day" },
          { a: "HUG", c: "You wrap your arms around someone" },
          { a: "PINK", c: "A soft color, like a light red" },
          { a: "CARD", c: "You write a sweet note inside it" },
          { a: "KISS", c: "A little smooch on the cheek" },
          { a: "CAKE", c: "A sweet treat with frosting on top" },
          { a: "GIFT", c: "A wrapped-up present" },
          { a: "BOW", c: "A pretty knot on top of a gift" },
          { a: "RED", c: "The color of a Valentine heart" },
          { a: "CUTE", c: "Adorable and sweet to look at" },
          { a: "DEAR", c: "A loving word to start a letter" }
        ],
        medium: [
          { a: "HEART", c: "The shape that means love" },
          { a: "CUPID", c: "A baby angel who shoots love arrows" },
          { a: "FLOWER", c: "A pretty bloom you give to show you care" },
          { a: "CANDY", c: "Sweet treats shaped like little hearts" },
          { a: "FRIEND", c: "Someone you care about a lot" },
          { a: "SWEET", c: "Sugary, or very kind and nice" },
          { a: "ARROW", c: "What Cupid shoots from his bow" },
          { a: "RIBBON", c: "A strip of cloth tied in a pretty bow" },
          { a: "TEDDY", c: "A soft ___ bear you can hug" },
          { a: "PRESENT", c: "Another word for a wrapped gift" },
          { a: "FAMILY", c: "The people at home who love you" },
          { a: "HONEY", c: "A sweet name for someone you love" }
        ],
        tricky: [
          { a: "VALENTINE", c: "The special someone you send a card to" },
          { a: "CHOCOLATE", c: "A sweet brown treat in a heart-shaped box" },
          { a: "FRIENDSHIP", c: "The warm bond between two good pals" },
          { a: "CUDDLE", c: "A cozy, snuggly kind of hug" },
          { a: "BOUQUET", c: "A gathered bunch of flowers tied up" },
          { a: "ADORABLE", c: "So cute it makes everyone go 'aww'" },
          { a: "SWEETHEART", c: "A tender name for the one you love" },
          { a: "AFFECTION", c: "The fond, caring feeling you show a friend" },
          { a: "ROMANCE", c: "Lovey-dovey feelings in a story" },
          { a: "DARLING", c: "An old-fashioned loving nickname" },
          { a: "CHERISH", c: "To hold someone dear and treasure them" },
          { a: "BLOSSOM", c: "What a flower does when it opens up" }
        ]
      }
    },

    christmas: {
      name: "Christmas",
      emoji: "\uD83C\uDF84",
      blurb: "Jingle bells and holiday cheer!",
      levels: {
        easy: [
          { a: "ELF", c: "A little helper at the North Pole" },
          { a: "TOY", c: "Santa brings these to good kids" },
          { a: "SNOW", c: "White flakes that fall in winter" },
          { a: "STAR", c: "It shines on top of the tree" },
          { a: "GIFT", c: "A wrapped present under the tree" },
          { a: "TREE", c: "You decorate this green plant in December" },
          { a: "BELL", c: "It jingles and rings" },
          { a: "SLED", c: "You ride it down a snowy hill" },
          { a: "RED", c: "The color of Santa's suit" },
          { a: "COLD", c: "How the winter air feels" },
          { a: "CANE", c: "A candy ___, striped and minty" },
          { a: "SOCK", c: "A stocking is a big one for gifts" }
        ],
        medium: [
          { a: "SANTA", c: "The jolly man in a red suit" },
          { a: "SLEIGH", c: "Santa's flying ride pulled by reindeer" },
          { a: "FROSTY", c: "A famous snowman's name" },
          { a: "COOKIE", c: "A sweet treat left out for Santa" },
          { a: "WINTER", c: "The cold and snowy season" },
          { a: "CANDLE", c: "A small flame that gives warm light" },
          { a: "WREATH", c: "A round ring of leaves on a door" },
          { a: "MITTEN", c: "A cozy glove with no finger gaps" },
          { a: "JINGLE", c: "The sound bells make in a song" },
          { a: "REINDEER", c: "An animal that pulls Santa's sleigh" },
          { a: "PRESENT", c: "A wrapped gift with a bow" },
          { a: "HOLLY", c: "A green plant with red berries" }
        ],
        tricky: [
          { a: "SNOWFLAKE", c: "A tiny six-armed ice star that floats down" },
          { a: "RUDOLPH", c: "The reindeer with the bright red nose" },
          { a: "STOCKING", c: "A big sock hung up by the fire for gifts" },
          { a: "ORNAMENT", c: "A shiny ball that dangles on the tree" },
          { a: "GINGERBREAD", c: "A spicy cookie shaped like a little person" },
          { a: "CHIMNEY", c: "The brick tube Santa slides down" },
          { a: "MISTLETOE", c: "Hang it up and you might get a kiss" },
          { a: "NUTCRACKER", c: "A toy soldier that cracks open nuts" },
          { a: "SNOWMAN", c: "A frosty fellow with a carrot nose" },
          { a: "GARLAND", c: "A long rope of greenery for the tree" },
          { a: "BLIZZARD", c: "A fierce storm of wind and heavy snow" },
          { a: "CAROLERS", c: "Singers who go door to door at Christmas" }
        ]
      }
    },

    space: {
      name: "Outer Space",
      emoji: "\uD83D\uDE80",
      blurb: "Blast off to the stars and beyond!",
      levels: {
        easy: [
          { a: "SUN", c: "The star at the center of our sky" },
          { a: "STAR", c: "A twinkly light far out in space" },
          { a: "MOON", c: "It glows in the night sky" },
          { a: "MARS", c: "The red planet" },
          { a: "UFO", c: "A flying saucer (initials)" },
          { a: "ZERO", c: "Count down: three, two, one, ___" },
          { a: "ORBIT", c: "The path a planet takes around the sun" },
          { a: "ALIEN", c: "A creature from another planet" },
          { a: "GLOW", c: "What stars do in the dark" },
          { a: "DARK", c: "How deep space looks" },
          { a: "JUPITER", c: "The biggest planet in our system" },
          { a: "EARTH", c: "The planet we live on" }
        ],
        medium: [
          { a: "ROCKET", c: "A ship that blasts off into space" },
          { a: "PLANET", c: "A big round world that orbits a star" },
          { a: "COMET", c: "A space snowball with a glowing tail" },
          { a: "GALAXY", c: "A huge group of billions of stars" },
          { a: "SATURN", c: "The planet famous for its rings" },
          { a: "METEOR", c: "A shooting star streaking down" },
          { a: "ROVER", c: "A robot car that explores other worlds" },
          { a: "SHUTTLE", c: "A spaceship that can fly again and again" },
          { a: "GRAVITY", c: "The force that pulls things down" },
          { a: "VENUS", c: "The hottest planet, next to Earth" },
          { a: "NEPTUNE", c: "The deep blue planet farthest out" },
          { a: "MERCURY", c: "The tiny planet closest to the sun" }
        ],
        tricky: [
          { a: "ASTRONAUT", c: "A space traveler in a puffy white suit" },
          { a: "TELESCOPE", c: "A long tube that makes faraway stars look close" },
          { a: "SPACESHIP", c: "A vehicle built to fly among the stars" },
          { a: "CONSTELLATION", c: "A picture made by connecting the stars" },
          { a: "SATELLITE", c: "A machine that circles a planet up high" },
          { a: "UNIVERSE", c: "Everything there is, all of space and time" },
          { a: "MILKYWAY", c: "The name of our home galaxy" },
          { a: "ASTEROID", c: "A space rock tumbling around the sun" },
          { a: "STARDUST", c: "Tiny glittering bits drifting in space" },
          { a: "SPACESUIT", c: "The gear that keeps an astronaut safe" },
          { a: "CRATER", c: "A bowl-shaped dent where a rock hit the moon" },
          { a: "ECLIPSE", c: "When the moon hides the sun for a while" }
        ]
      }
    },

    ocean: {
      name: "Under the Sea",
      emoji: "\uD83D\uDC20",
      blurb: "Dive deep with fish and friends!",
      levels: {
        easy: [
          { a: "FISH", c: "It swims with fins and gills" },
          { a: "CRAB", c: "It walks sideways with claws" },
          { a: "WAVE", c: "Water that rolls onto the beach" },
          { a: "SAND", c: "Tiny grains on the beach" },
          { a: "SHELL", c: "A hard home you find on the shore" },
          { a: "BOAT", c: "It floats and carries you on water" },
          { a: "SEAL", c: "A whiskered animal that barks and swims" },
          { a: "REEF", c: "A colorful underwater coral home" },
          { a: "SWIM", c: "What you do to move through water" },
          { a: "DEEP", c: "Far down below the surface" },
          { a: "WHALE", c: "The biggest animal in the sea" },
          { a: "SHARK", c: "A fish with very sharp teeth" }
        ],
        medium: [
          { a: "OCTOPUS", c: "A sea creature with eight wiggly arms" },
          { a: "DOLPHIN", c: "A smart, playful animal that leaps" },
          { a: "STARFISH", c: "A sea animal shaped like a star" },
          { a: "CORAL", c: "Colorful rocky homes for sea life" },
          { a: "ANCHOR", c: "Heavy hook that keeps a boat in place" },
          { a: "TURTLE", c: "A swimmer with a hard, round shell" },
          { a: "LOBSTER", c: "A red sea bug with big claws" },
          { a: "SEAWEED", c: "Green plants that wave underwater" },
          { a: "BUBBLES", c: "Round bits of air rising to the top" },
          { a: "JELLY", c: "A wobbly ___ fish that floats and stings" },
          { a: "ISLAND", c: "Land with water all around it" },
          { a: "SAILOR", c: "A person who works on a ship" }
        ],
        tricky: [
          { a: "SEAHORSE", c: "A tiny fish that looks like a little pony" },
          { a: "SUBMARINE", c: "A ship that travels deep underwater" },
          { a: "JELLYFISH", c: "A see-through floater with stinging strings" },
          { a: "TREASURE", c: "Gold a pirate buries on a sandy isle" },
          { a: "STINGRAY", c: "A flat, flappy fish with a whip-like tail" },
          { a: "BAREFOOT", c: "How you walk on warm beach sand" },
          { a: "SEASHELL", c: "Hold it to your ear to hear the ocean" },
          { a: "MERMAID", c: "Half girl, half fish, in old sea tales" },
          { a: "PORPOISE", c: "A small cousin of the dolphin" },
          { a: "FLOUNDER", c: "A flat fish with both eyes on one side" },
          { a: "BARNACLE", c: "A crusty critter stuck to ship bottoms" },
          { a: "PLANKTON", c: "Tiny drifting food that whales gulp up" }
        ]
      }
    },

    jungle: {
      name: "Jungle Safari",
      emoji: "\uD83E\uDD81",
      blurb: "Wild animals in the leafy green wild!",
      levels: {
        easy: [
          { a: "LION", c: "The king of the jungle, roars loud" },
          { a: "APE", c: "A big tailless cousin of the monkey" },
          { a: "BUG", c: "A tiny crawling insect" },
          { a: "VINE", c: "A long plant rope you can swing on" },
          { a: "FROG", c: "A green hopper that says ribbit" },
          { a: "TREE", c: "A tall green plant with leaves" },
          { a: "BIRD", c: "An animal with feathers that flies" },
          { a: "LEAF", c: "A flat green part of a plant" },
          { a: "ZEBRA", c: "A striped horse-like animal" },
          { a: "SNAKE", c: "A long animal with no legs" },
          { a: "TIGER", c: "A big orange cat with black stripes" },
          { a: "MUD", c: "Wet, squishy dirt animals roll in" }
        ],
        medium: [
          { a: "MONKEY", c: "A swinging animal that loves bananas" },
          { a: "PARROT", c: "A colorful bird that can copy your words" },
          { a: "JAGUAR", c: "A spotted big cat that climbs trees" },
          { a: "TOUCAN", c: "A bird with a huge colorful beak" },
          { a: "GORILLA", c: "The biggest, strongest ape" },
          { a: "PYTHON", c: "A giant snake that squeezes" },
          { a: "LEOPARD", c: "A spotted cat that hides in trees" },
          { a: "JUNGLE", c: "A thick, leafy, wild forest" },
          { a: "INSECT", c: "A little six-legged creature" },
          { a: "BEETLE", c: "A bug with a hard, shiny shell" },
          { a: "PANTHER", c: "A sleek black big cat" },
          { a: "LIZARD", c: "A scaly reptile that suns on rocks" }
        ],
        tricky: [
          { a: "ELEPHANT", c: "The biggest land animal, with a trunk" },
          { a: "CROCODILE", c: "A toothy reptile that lurks in rivers" },
          { a: "BUTTERFLY", c: "A colorful flutterer that sips flowers" },
          { a: "RHINOCEROS", c: "A heavy beast with a horn on its nose" },
          { a: "CHIMPANZEE", c: "A clever ape that uses sticks as tools" },
          { a: "WATERFALL", c: "Where a river leaps off a cliff edge" },
          { a: "ORANGUTAN", c: "A shaggy orange ape that lives in trees" },
          { a: "MOSQUITO", c: "A tiny pest that buzzes and bites" },
          { a: "FLAMINGO", c: "A pink bird that stands on one leg" },
          { a: "GAZELLE", c: "A graceful leaper of the grasslands" },
          { a: "CHAMELEON", c: "A lizard that changes its color" },
          { a: "TARANTULA", c: "A big, hairy, eight-legged crawler" }
        ]
      }
    }
  };

  return { THEMES: THEMES, DIFFICULTIES: DIFFICULTIES };
});
