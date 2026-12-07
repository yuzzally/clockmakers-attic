// The Clockmaker's Attic: every spoken line, and the owl's memory.
// One job: dialogue text and the choices that carry it. The owl remembers
// whether Wren promised to wind it and whether she kept that promise, and
// its later lines change with what she did.

// A dialogue is { speaker, text, options? }. Options are buttons the player
// picks; a plain line advances on click. `say` hands the game a line to show.
export function line(speaker, text, options) {
  return { speaker, text, options: options || null };
}

export function option(label, apply) {
  return { label, apply };
}

// The owl's opening talk. What it says depends on what Wren has done:
// wound it, promised it, or neither. This is the NPC that remembers.
export function owlGreeting(state) {
  if (state.flags.owlWound) {
    return line(
      'Brass Owl',
      'Hoo-hoo! My spring sings, little wren. Three, remember: three hoots, three o\'clock. Set the hands to three, and the town wakes.',
    );
  }
  if (state.flags.promisedOwl) {
    return line(
      'Brass Owl',
      'You promised, little wren, and a promise is a fine thing. Three hoots, then: set the hands to three, the hour the baker rises.',
      [
        option('Wind the owl now', (s) => {
          if (!s.inventory.includes('key')) {
            return line('Brass Owl', 'Your hands are empty, little wren. The key is where Tobin left it. Find it first.');
          }
          s.flags.owlWound = true;
          s.sounds.wind();
          return line('Brass Owl', 'Whirr-click! Oh, that feels grand. Three, little wren. Three hoots, three o\'clock. Go on, set the clock.');
        }),
        option('Ask about the hour', (s) => owlHourLine(s)),
        option('Step away', () => null),
      ],
    );
  }
  return line(
    'Brass Owl',
    'Hoo. Up past midnight, little Wren? The clock is stopped, and dawn is coming. I know the hour it must show... for a price.',
    [
      option('What hour should it show?', (s) => owlHourLine(s)),
      option('I promise to wind your spring', (s) => {
        s.flags.promisedOwl = true;
        return line('Brass Owl', 'A promise! Hold to it, little wren, and I will hold to mine. Ask me the hour, and I will tell you true.');
      }),
      option('Step away', () => null),
    ],
  );
}

// What the owl says when asked the hour: it only tells once Wren has
// promised or wound it. Before that it holds the answer back.
export function owlHourLine(state) {
  if (state.flags.owlWound) {
    return line('Brass Owl', 'Three hoots, little wren. Three o\'clock. Set the hands to three, and the clock will strike the town awake.');
  }
  if (state.flags.promisedOwl) {
    return line('Brass Owl', 'Three. I promised to tell, and I do: three hoots, three o\'clock. The baker rises at three, and so must the clock.');
  }
  return line('Brass Owl', 'A promise first, little wren. Wind my spring, or swear to it, and the hour is yours. An owl keeps its bargains.');
}

// The workbench: where Tobin left the key, and the drawer that hides it.
export function workbenchLines(state) {
  if (!state.flags.keyFound) {
    return [
      line('Wren', 'Tobin\'s bench. Hammers, springs, a half-finished cuckoo... and the little drawer he always kept locked.'),
      line('Wren', 'It slides open! Tucked under the spare springs — the brass winding key! Tobin always did hide things in plain sight.'),
    ];
  }
  return [
    line('Wren', 'Tobin\'s bench. The drawer hangs open now, empty of its key. Hammers and springs, waiting for morning.'),
  ];
}

// The window: the town asleep, and the reason the clock matters.
export function windowLines(state) {
  if (state.flags.clockSet) {
    return [line('Wren', 'The rooftops are turning gold. Dawn is here, and the clock is ticking. The town will wake on time.')];
  }
  return [
    line('Wren', 'Moonlight over the rooftops. Every window dark, every soul asleep... and the clock stopped at midnight.'),
    line('Wren', 'Dawn is coming. If the clock does not tick before it, the town wakes late, and Tobin would never forgive me.'),
  ];
}

// The clock itself, examined: what it needs depends on the puzzle state.
export function clockLines(state) {
  if (state.flags.clockSet) {
    return [line('Wren', 'Tick... tock... tick... tock. The great clock lives again. Three o\'clock, struck true.')];
  }
  if (!state.flags.gearsOiled) {
    return [
      line('Wren', 'The great clock, stopped at midnight. Its gears are bone dry — they would grind themselves to dust if I wound them now.'),
      line('Wren', 'The oil can. The gears need oil before anything else.'),
    ];
  }
  if (!state.flags.wound) {
    return [
      line('Wren', 'The gears gleam with oil now, ready to turn. The winding key will set them going — if I have it.'),
    ];
  }
  return [
    line('Wren', 'The clock is wound and ticking... but the hands still point at midnight. The owl said three. I must set the hands.'),
    line('Wren', 'Click the clock face to move the hands forward, one hour at a time. Three is the hour.'),
  ];
}

// Lines for using an item on the wrong thing, and for the right thing done.
export function wrongUseLines(itemId, hotspotId) {
  if (itemId === 'oil' && hotspotId === 'owl') {
    return [line('Wren', 'Oil the owl? He would squeak, but he would not thank me. The gears are the thirsty ones.')];
  }
  if (itemId === 'oil' && hotspotId === 'workbench') {
    return [line('Wren', 'The bench is wood and dust, not gears. The oil belongs in the clockworks.')];
  }
  if (itemId === 'key' && hotspotId === 'owl') {
    return [line('Wren', 'The owl has his own little spring, wound by hand. The key is for the great clock.')];
  }
  if (itemId === 'key' && hotspotId === 'workbench') {
    return [line('Wren', 'The key is already mine. The drawer has nothing left to wind.')];
  }
  return [line('Wren', 'That does not belong there. The attic is patient, but the clock is not.')];
}

// The moment the gears drink the oil.
export function oiledLines() {
  return [
    line('Wren', 'A drop here, a drop there... the gears drink the oil and stop their complaining squeak.'),
    line('Wren', 'Now they will turn. Now the key can wind them.'),
  ];
}

// The moment the clock is wound.
export function woundLines() {
  return [
    line('Wren', 'Click... click... click. The key turns, the spring tightens, and deep inside the clock something wakes.'),
    line('Wren', 'It ticks! But the hands still say midnight. The owl said three — I must set the hands to three.'),
  ];
}

// The win: the clock strikes three and dawn breaks.
export function winLines() {
  return [
    line('The Great Clock', 'DONG... DONG... DONG...'),
    line('Wren', 'Three o\'clock. The town wakes, the baker rises, and the clock ticks on — because I remembered.'),
  ];
}
