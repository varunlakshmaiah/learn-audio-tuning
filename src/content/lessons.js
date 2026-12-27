/* i idea, d demo, t technical terms, q quiz: question, options, right index, why */
export const LS = [
  {
    s: 'Hear it',
    n: 'What frequency means',
    d: 'tone',
    i: [
      'Sound is air shaking back and forth. **Frequency** is how many times it shakes each second, counted in hertz (Hz). Few shakes sound deep. Many shakes sound high.',
      'A big drum shakes the air about 60 times a second. A voice sits mostly between 100 and 1,000. The hiss of an S is around 7,000.',
      'You need no musical notes for tuning. You only need to connect a number with a feeling, and that comes from repetition.',
    ],
    t: [
      [
        'Hertz (Hz) and kilohertz (kHz)',
        '1 kHz is 1,000 Hz. Healthy young ears hear about 20 Hz to 20 kHz. The top falls with age, so not hearing 15 kHz is normal.',
      ],
      [
        'Octave',
        'Doubling the frequency. 100 to 200 Hz is one octave, and so is 5 to 10 kHz. Your ear hears both jumps as the same size.',
      ],
      [
        'Harmonics',
        'Real sounds are a stack. A 100 Hz note also contains 200, 300, 400 Hz and more. That is why you can follow a bass line on a small speaker.',
      ],
    ],
    q: [
      [
        'Which jump sounds the same size as 100 to 200 Hz?',
        ['1,000 to 1,100 Hz', '1,000 to 2,000 Hz', '5,000 to 5,100 Hz'],
        1,
        'The ear hears ratios. Both jumps double the frequency, so both are one octave.',
      ],
    ],
  },
  {
    s: 'Hear it',
    n: 'The eight zones',
    d: 'zones',
    i: [
      'Engineers split hearing into zones so they can talk about problems. You do not need exact numbers at first. You need to know which **neighbourhood** a problem lives in.',
      'Listen to each zone alone, then to the full song, and try to still hear that zone inside it. This one habit is most of ear training.',
    ],
    t: [
      ['Band', 'A range of frequencies, for example 120 to 300 Hz.'],
      ['Solo', 'Playing one band by itself. The demo does it with a high-pass and a low-pass filter together.'],
      [
        'Equal hearing',
        'Your ear is most sensitive around 2 to 5 kHz and weak in deep bass, more so when quiet. That is why music seems to lose bass when you turn it down.',
      ],
    ],
    q: [
      [
        'A singer sounds as if they are inside a box. Where do you look first?',
        ['Air, above 9 kHz', 'Boom and body, 200 to 800 Hz', 'Sub bass, below 60 Hz'],
        1,
        'Boxy and boomy both live in the lower middle. Too much there covers the voice.',
      ],
    ],
  },
  {
    s: 'Hear it',
    n: 'Decibels without the maths',
    d: 'decibel',
    i: [
      'A **decibel** (dB) says how much louder or quieter something is compared with something else. It is a comparison, not an amount.',
      'For tuning, learn these by feel: 1 dB is barely noticeable, 3 dB is clear, 6 dB is big, and 10 dB sounds about twice as loud.',
    ],
    t: [
      ['+3 dB', 'Needs twice the amplifier power.'],
      ['+6 dB', 'Four times the power and twice the voltage.'],
      ['+10 dB', 'Ten times the power, for a sound that seems about twice as loud.'],
      [
        'dBFS and dB SPL',
        'dBFS counts down from the loudest a digital file can hold, which is 0. dB SPL measures sound in the air. About 85 dB SPL for eight hours is a common safety limit, and each extra 3 dB halves the safe time.',
      ],
    ],
    q: [
      [
        'You boost bass by 6 dB. How much more power does the amplifier need there?',
        ['About 6% more', 'Twice as much', 'Four times as much'],
        2,
        'Every 3 dB doubles the power, so 6 dB means doubling twice.',
      ],
    ],
  },
  {
    s: 'Shape it',
    n: 'The tools inside an EQ',
    d: 'filter',
    i: [
      'An **equaliser** (EQ) turns chosen frequencies up or down. A parametric EQ gives you a few flexible filters, and each one has a shape.',
      'A **peak** lifts or lowers a hill around one point. A **shelf** moves everything below or above a point. A **pass** filter removes one end completely.',
    ],
    t: [
      ['Peak (bell)', 'Use it for a boom, a harsh spot or a honk.'],
      ['Low shelf and high shelf', 'Use them for the overall amount of bass or treble.'],
      [
        'High-pass and low-pass',
        'A high-pass lets highs through and cuts lows. It protects small speakers from deep bass they cannot play.',
      ],
      ['The three numbers', 'Frequency is where, gain is how much, and Q is how wide.'],
    ],
    q: [
      [
        'The whole top end is dull. Which filter fits best?',
        ['A narrow peak at 10 kHz', 'A high shelf', 'A high-pass filter'],
        1,
        'A shelf changes the whole region evenly. A narrow peak would add one sharp spot.',
      ],
    ],
  },
  {
    s: 'Shape it',
    n: 'Q: how wide the change is',
    d: 'q',
    i: [
      '**Q** sets the width. Low Q is a wide, gentle hill. High Q is a narrow spike.',
      'Wide changes sound natural and set the overall character. Narrow ones fix a single problem. If a narrow boost sounds like ringing or whistling, it is too narrow.',
    ],
    t: [
      ['Rule of thumb', 'Q 0.5 covers about two and a half octaves, Q 1.4 covers one, and Q 4 covers about a third.'],
      [
        'Boost wide, cut narrow',
        'Narrow cuts are hard to hear as an effect. Narrow boosts are easy to hear, and usually unpleasant.',
      ],
      [
        'Sweep to find',
        'Make a narrow boost, move it slowly until the problem jumps out, then turn that boost into a cut. Keep the volume low while you sweep.',
      ],
    ],
    q: [
      [
        'One bass note booms far more than the others. What should you try?',
        ['A wide boost everywhere else', 'A fairly narrow cut at that note', 'A high shelf'],
        1,
        'One note means one small frequency area, so a narrow cut removes it and leaves the rest alone.',
      ],
    ],
  },
  {
    s: 'Shape it',
    n: 'Cut first, and leave headroom',
    d: 'preamp',
    i: [
      'Digital audio has a ceiling. If a boost pushes the sound past it, the tops of the waves are chopped off. That is **clipping**, and it sounds rough.',
      'So cut what is too loud before boosting what is too quiet. When you do boost, lower the **preamp** by the same amount.',
    ],
    t: [
      ['Preamp, or master gain', 'One volume control for the whole EQ. Set it to minus your largest total boost.'],
      ['Headroom', 'The space left between your loudest moment and the ceiling.'],
      [
        'Filters add together',
        'Two +3 dB filters in the same place make +6 dB. Look at the total curve, not at single filters.',
      ],
    ],
    q: [
      [
        'Your EQ curve peaks at +4 dB. What should the preamp be?',
        ['+4 dB', '0 dB', '\u22124 dB'],
        2,
        'Lowering everything by 4 dB brings the highest point back to 0, so nothing can clip.',
      ],
    ],
  },
  {
    s: 'Shape it',
    n: 'Comparing fairly',
    d: 'ab',
    i: [
      'The louder version almost always seems better, even when it is worse. This fools beginners and professionals alike.',
      'Always match loudness, then switch back and forth. Better means clearer, more natural and less tiring, not bigger.',
    ],
    t: [
      ['A/B test', 'Switching between two versions of the same moment.'],
      [
        'Loudness matching',
        'Adjusting one version so both seem equally loud. This page does it for you when the box is ticked.',
      ],
      ['Ear fatigue', 'After about 20 to 30 minutes your judgement drifts. Take a break, then decide.'],
      ['Reference tracks', 'Three or four songs you know very well. Use the same ones every time.'],
    ],
    q: [
      [
        'Your new EQ sounds better, and also louder. What now?',
        ['Keep it', 'Match the loudness and compare again', 'Add more'],
        1,
        'Until the loudness matches, you cannot tell whether you like the tuning or only the volume.',
      ],
    ],
  },
  {
    s: 'Measure it',
    n: 'Reading a response graph',
    d: 'graph',
    i: [
      'A **frequency response** graph shows how loud a system plays each frequency. Left is deep, right is high, up is louder.',
      'The grid looks uneven because the scale is logarithmic: every octave gets the same width, just as you hear it. Hills are too loud and valleys are too quiet.',
    ],
    t: [
      ['Log scale', 'The middle between 100 and 1,000 is about 316, not 550.'],
      [
        'Smoothing',
        'Averaging nearby points. Light smoothing suits bass. Heavier smoothing (a third of an octave) suits the rest, because that is closer to how you hear.',
      ],
      [
        'Broad or narrow',
        'A broad hill changes the tone and is worth fixing. Tiny wiggles are mostly reflections, so leave them.',
      ],
    ],
    q: [
      [
        'On this kind of graph, what sits halfway between 100 Hz and 1 kHz?',
        ['About 316 Hz', '550 Hz', '500 Hz'],
        0,
        'The scale works by multiplying: 100 times 3.16 is 316, and times 3.16 again is 1,000.',
      ],
    ],
  },
  {
    s: 'Measure it',
    n: 'Measuring a room or a car',
    d: 'mic',
    i: [
      'Play a known sound that contains every frequency, record it at your seat, and compare. The difference is what your speakers and space did to the sound.',
      'One microphone position lies a little, because reflections change every few centimetres. Averaging several positions around your head tells the truth.',
    ],
    t: [
      ['Sweep', 'A tone gliding from low to high. Accurate, and it also shows timing. Keep the microphone still.'],
      ['Pink noise', 'Equal energy in every octave. Good with a slowly moving microphone and long averaging.'],
      ['Calibration file', 'Corrects the microphone\u2019s own errors, mostly in the treble.'],
      [
        'Before you measure',
        'Turn every EQ, loudness and sound effect off, fix the volume, measure left and right separately, and write down the settings.',
      ],
    ],
    q: [
      [
        'Why measure at several spots around your head?',
        ['To make it louder', 'So one reflection does not mislead you', 'To hear more bass'],
        1,
        'A dip at one spot may vanish a few centimetres away. The average keeps only what matters.',
      ],
    ],
  },
  {
    s: 'Measure it',
    n: 'Choosing a target',
    d: 'target',
    i: [
      'A **target** is the shape you are aiming for. Perfectly flat at the seat usually sounds thin and bright.',
      'Most listeners prefer a gentle slope: some extra bass, even middle, slightly softer treble. In a car the bass lift is larger, because road noise hides bass.',
    ],
    t: [
      ['The basic sum', 'Correction = target \u2212 measured. If you want +6 and have +14, you need \u22128.'],
      [
        'Typical car target',
        'About +6 to +8 dB below 80 Hz, falling to 0 by about 160 to 200 Hz, with treble easing down.',
      ],
      ['Speakers in a room', 'A smaller lift of about +3 to +5 dB, with a gentle downward slope.'],
      [
        'Earphones',
        'They skip the room, so they use a different target, with a natural rise near 3 kHz to replace the effect of your outer ear.',
      ],
    ],
    q: [
      [
        'You measure +15 dB at 60 Hz and want +7 dB. What correction do you need?',
        ['+8 dB', '\u22128 dB', '\u221215 dB'],
        1,
        'Target minus measured: 7 \u2212 15 = \u22128.',
      ],
    ],
  },
  {
    s: 'Fix it',
    n: 'Why some dips cannot be fixed',
    d: 'comb',
    i: [
      'When the same sound reaches you twice, slightly apart in time, some frequencies cancel. A peak meets a valley and you hear almost nothing.',
      'Boosting that dip boosts **both** arrivals, so they still cancel. You waste power and add distortion. Move something, or fix the timing instead.',
    ],
    t: [
      ['Phase', 'Where a wave is in its cycle. Two waves half a cycle apart cancel.'],
      [
        'Comb filtering',
        'The row of dips that a delayed copy creates. The first dip in Hz is 500 divided by the delay in milliseconds.',
      ],
      [
        'How to spot it',
        'The dip is deep and narrow, it moves when the microphone moves, and it often disappears when only one speaker plays.',
      ],
    ],
    q: [
      [
        'There is a 15 dB dip at 450 Hz that vanishes when only the left speaker plays. What is it?',
        ['A weak speaker', 'Cancellation between left and right', 'Too little EQ'],
        1,
        'If each side is fine alone, the two are cancelling. EQ cannot fix that, but time alignment might.',
      ],
    ],
  },
  {
    s: 'Fix it',
    n: 'Time alignment and crossovers',
    d: 'align',
    i: [
      'Sound travels about 34 cm in a millisecond. In a car the near speaker arrives first, so the singer seems to sit in the door.',
      'Delay the near speaker by the difference and the singer moves to the centre. This needs a DSP, not an ordinary EQ.',
    ],
    t: [
      ['Delay in ms', 'Distance difference in cm, divided by 34.3.'],
      [
        'Crossover',
        'Splits the sound so each speaker gets only what it plays well: deep to the woofer, high to the tweeter.',
      ],
      ['Slope', 'How quickly a crossover fades, such as 12 or 24 dB per octave. Steeper protects more.'],
      ['Order of work', 'Crossovers, then levels, then delays, then EQ, then listening.'],
    ],
    q: [
      [
        'The left speaker is 80 cm away and the right is 130 cm. What do you delay?',
        ['Right, by about 1.5 ms', 'Left, by about 1.5 ms', 'Both by 1 ms'],
        1,
        'Left is nearer, so hold it back: 50 cm divided by 34.3 is about 1.5 ms.',
      ],
    ],
  },
  {
    s: 'Fix it',
    n: 'Power, distortion and safe limits',
    d: 'power',
    i: [
      'Speakers fail from too much heat or too much movement. Deep bass moves the cone most, so small speakers complain there first.',
      'Cutting deep bass they cannot play anyway makes them cleaner and louder everywhere else.',
    ],
    t: [
      ['RMS watts', 'The honest, continuous rating. Ignore peak or max watts.'],
      [
        'Sensitivity',
        'How loud a speaker is with 1 watt at 1 metre. 3 dB more sensitivity is worth doubling the amplifier.',
      ],
      ['Impedance', 'The load, usually 4 ohms in cars. Never go below what the amplifier allows.'],
      [
        'Clean maximum',
        'Raise the volume until bass flattens or buzzes, then go back two or three steps. That is your limit.',
      ],
    ],
    q: [
      [
        'A small door speaker buzzes on deep bass. What is the best first move?',
        ['Boost 40 Hz', 'Cut below about 60 to 80 Hz', 'Turn up the treble'],
        1,
        'Removing what it cannot play stops the over-movement, and often allows more clean volume.',
      ],
    ],
  },
  {
    s: 'Fix it',
    n: 'The whole job, start to finish',
    d: 'flow',
    i: [
      'Tuning is a loop: listen, measure, change one thing, compare, repeat. The order matters more than fancy tools.',
      'Stop when nothing bothers you over several songs. Chasing perfect graphs makes sound worse.',
    ],
    t: [
      ['Save versions', 'Name each one with the date and what changed, so you can go back.'],
      ['One change at a time', 'Otherwise you will not know what helped.'],
      ['Live with it', 'Listen for a day or two. Clean bass seems weak at first, after a boomy system.'],
      [
        'Tune the system, not the song',
        'If only one song sounds wrong, it is the song. If all of them do, it is the system.',
      ],
    ],
    q: [
      [
        'One song out of ten sounds too sharp. What should you do to your car EQ?',
        ['Cut treble for everything', 'Leave it', 'Cut bass'],
        1,
        'Nine songs say the system is right. Changing it for one would make the other nine dull.',
      ],
    ],
  },
];
