export const writers = {
  dilys: {
    name: 'Dilys Marchbank',
    job: 'Town reporter',
    about:
      'Dilys has sat through every meeting of the town council since 2014 and keeps the ' +
      'minutes the council loses. Before that, Dilys drove the library van.',
    ask:
      'Write to Dilys about planning notices, council papers and anything that has been fenced ' +
      'off for longer than promised.',
  },
  owen: {
    name: 'Owen Tasker',
    job: 'Roads, buses and buildings',
    about:
      'Owen trained as a surveyor and still carries the tape measure. Most of what Owen ' +
      'writes begins with somebody saying that a thing cannot possibly fit.',
    ask: 'Write to Owen when a bus stops coming, a bridge is weighed or a building changes hands.',
  },
  petra: {
    name: 'Petra Hale-Winter',
    job: 'The valley and its farms',
    about:
      'Petra lives above Overcrake, reads the river gauge at Mill Weir every Monday and has ' +
      'reported on eleven hop harvests.',
    ask:
      'Write to Petra about water, weather, stock and land, and leave a number. The signal in ' +
      'the valley is poor.',
  },
  jonah: {
    name: 'Jonah Abara',
    job: 'Sport and short news',
    about:
      'Jonah scores for the second eleven, runs the paper’s front desk and answers the phone. ' +
      'The short items on page one usually begin there.',
    ask: 'Write to Jonah with results before ten at night, lost animals at any time.',
  },
  maud: {
    name: 'Maud Esterling',
    job: 'Editor',
    about:
      'Maud has edited the Tally since 2018 and writes a column when something has gone ' +
      'unsaid in the news pages.',
    ask:
      'Write to Maud with a letter for print. Give your name and street. Letters are shortened, ' +
      'never sharpened.',
  },
};

export type Writer = keyof typeof writers;

export const desks = {
  town: {
    name: 'Town',
    about: 'The council, the streets and what is being built, moved or argued over in Marrowby.',
  },
  valley: {
    name: 'Valley',
    about: 'Hops, sheep, water and weather along the Ense, from Overcrake down to Mill Weir.',
  },
  sport: {
    name: 'Sport',
    about: 'Results by breakfast, for every team that sends them in.',
  },
  letters: {
    name: 'Letters',
    about: 'What readers write, and what the editor thinks. The two rarely agree.',
  },
};

export type Desk = keyof typeof desks;
