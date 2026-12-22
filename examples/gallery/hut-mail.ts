import {
  batteryLog,
  detour,
  loadList,
  roof,
  rotationPlan,
  stoveDoor,
  waterReport,
  type Attachment,
} from './hut-files';

export type Person = { name: string; email: string };
export type Message = {
  id: string;
  from: Person;
  to: Person[];
  cc?: Person[];
  at: number;
  html: string;
  files: Attachment[];
  sending?: boolean;
};
export type Thread = {
  id: string;
  subject: string;
  folder: string;
  unread: boolean;
  messages: Message[];
};

export const folders = [
  { id: 'inbox', name: 'Inbox', icon: 'M3 13h5l2 3h4l2-3h5M3 13l3-8h12l3 8v6H3z' },
  { id: 'drafts', name: 'Drafts', icon: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4' },
  { id: 'sent', name: 'Sent', icon: 'M3 11l18-8-6 18-4-8zM11 13l10-10' },
  { id: 'archive', name: 'Archive', icon: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4' },
  { id: 'trash', name: 'Trash', icon: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13' },
  { id: 'flight', name: 'Supply flight', season: true },
  { id: 'opening', name: 'Opening weekend', season: true },
  { id: 'building', name: 'Building', season: true },
  { id: 'guests', name: 'Guests', season: true },
];

export const folderName = (id: string) => folders.find((folder) => folder.id === id)!.name;

/** The sample day is Tuesday, 9 June 2026, ten days before the hut opens. */
const morning = new Date(2026, 5, 9, 10, 20).getTime();
const started = Date.now();
export const clock = () => morning + Date.now() - started;

export const me: Person = { name: 'Jonna Falk', email: 'jonna@kesselhut.example' };
const pascal = { name: 'Pascal Imhof', email: 'pascal@imhof-air.example' };
const ilse = { name: 'Ilse Brandt', email: 'ilse@pathcrew.example' };
const vroni = { name: 'Vroni Egli', email: 'vroni@oberalp.example' };
const tomasz = { name: 'Tomasz Wilk', email: 't.wilk@lindenschool.example' };
const aron = { name: 'Aron Keller', email: 'aron@keller-roofs.example' };
const yusuf = { name: 'Yusuf Demir', email: 'yusuf@kesselhut.example' };
const lea = { name: 'Lea Arnet', email: 'lea@kesselhut.example' };
const clara = { name: 'Clara Benning', email: 'clara.benning@post.example' };
const rafael = { name: 'Rafael Nunes', email: 'rafael@nunes-electric.example' };
const birgit = { name: 'Birgit Lohse', email: 'birgit@lohse-stoves.example' };
const nils = { name: 'Nils Ott', email: 'nils@valleyrescue.example' };
const madlen = { name: 'Madlen Roth', email: 'madlen@rothbakery.example' };
const kaethe = { name: 'Käthe Arn', email: 'kaethe@arn-gas.example' };
const femke = { name: 'Femke Aalders', email: 'femke@valleylab.example' };
const ruben = { name: 'Ruben Sager', email: 'ruben@sagerlaundry.example' };
const omar = { name: 'Omar Haddad', email: 'omar@alpinecover.example' };
const jule = { name: 'Jule Winter', email: 'jule.winter@post.example' };
const offers = { name: 'Sunroof Deals', email: 'offers@sunroof.example' };

export const contacts = [
  pascal,
  ilse,
  vroni,
  tomasz,
  aron,
  yusuf,
  lea,
  clara,
  rafael,
  birgit,
  nils,
  madlen,
  kaethe,
  femke,
  ruben,
  omar,
  jule,
];

type Line = [from: Person, day: string, text: string, files?: Attachment[], cc?: Person[]];

function thread(
  [folder, subject, unread]: [folder: string, subject: string, unread?: boolean],
  other: Person,
  ...lines: Line[]
): Thread {
  const id = subject.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    id,
    subject,
    folder,
    unread: Boolean(unread),
    messages: lines.map(([from, day, text, files = [], cc], index) => ({
      id: `${id}-${index}`,
      from,
      to: from === me ? [other] : [me],
      cc,
      // Days count from 1 May, so 40 is 9 June.
      at: new Date(2026, 4, +day.slice(0, 2), +day.slice(3, 5), +day.slice(6)).getTime(),
      html: text
        .split('\n')
        .map((part) => (part.startsWith('<') ? part : `<p>${part}</p>`))
        .join(''),
      files,
    })),
  };
}

export const mail: Thread[] = [
  thread(
    ['inbox', 'Thursday’s flight: load list by 17:00', true],
    pascal,
    [
      pascal,
      '36 14:05',
      'Hello Jonna,\nyour two rotations are booked for Thursday, 11 June, from the Unterboden ' +
        'car park. The limit is <strong>750 kg per rotation</strong>, nets and straps included.\n' +
        'Please send me a list with weights early next week.\nPascal',
    ],
    [
      me,
      '39 18:22',
      'Hello Pascal,\nhere is the list. Rotation 1 comes to 682 kg and rotation 2 to 611 kg. ' +
        'The batteries have to stay upright.\nJonna',
      [loadList],
    ],
    [
      pascal,
      '40 09:48',
      'Morning Jonna,\nboth loads fit. The forecast has north wind on the ridge from nine, so I ' +
        'would like to start earlier:\n<ul><li>Rotation 1 lifts off at <strong>06:50</strong>, ' +
        'not 07:40.</li><li>Rotation 2 follows at 07:25.</li><li>Four empty gas bottles and the ' +
        'two old batteries come down with me.</li></ul>\nCan your crew have the nets packed by ' +
        '06:30? I need a yes and any change in weight <strong>by 17:00 today</strong>.\nPascal',
      [rotationPlan],
    ],
  ),
  thread(['inbox', 'Snow below the saddle, path closed until Saturday', true], ilse, [
    ilse,
    '40 08:12',
    'Hi Jonna,\nwe walked up to the saddle yesterday. There are still two metres of snow in the ' +
      'gully and it is hollow underneath. The marked path stays closed until Saturday.\n' +
      'The detour along the lower edge is safe and takes 25 minutes longer. We put up red poles. ' +
      'Could you pin the sketch to the hut door and tell anyone who comes up for the flight?\nIlse',
    [detour],
    [nils],
  ]),
  thread(
    ['inbox', 'Your cheese is packed', true],
    vroni,
    [
      me,
      '39 12:10',
      'Hello Vroni,\ncan you bring the cheese to Unterboden on Wednesday evening? Twelve wheels, ' +
        'as in our order.\nJonna',
    ],
    [
      vroni,
      '40 07:31',
      'Dear Jonna,\nall forty wheels are packed, five kilos each. I will be at the car park on ' +
        'Wednesday at six.\nIs the helicopter big enough?\nVroni',
    ],
  ),
  thread(
    ['inbox', 'Rota for opening week', true],
    yusuf,
    [
      yusuf,
      '38 19:14',
      'I can cook from the 18th to the 25th. On the 21st I need the afternoon off for my ' +
        'sister’s birthday.',
      [],
      [lea],
    ],
    [
      me,
      '39 07:50',
      'Thank you, Yusuf. Lea, could you take the kitchen on Sunday the 21st from two o’clock?',
      [],
      [lea],
    ],
    [
      lea,
      '39 13:02',
      'Yes, if somebody else does the rooms. I can make soup and dumplings, nothing with an ' +
        'oven timer.',
      [],
      [yusuf],
    ],
    [
      yusuf,
      '39 20:05',
      'Soup and dumplings is perfect. I will leave the dough in the cold room and the sheet with ' +
        'quantities on the hatch.\nWho opens the hut on the 19th? The first group wants coffee ' +
        'at eleven.',
      [],
      [lea],
    ],
  ),
  thread(
    ['inbox', 'Class 7b: 23 beds, 24 to 26 June'],
    tomasz,
    [
      tomasz,
      '33 10:30',
      'Dear Ms Falk,\nwe are coming with 21 pupils and two teachers from 24 to 26 June. Is the ' +
        'large dormitory still free?\nTomasz Wilk',
    ],
    [
      me,
      '34 08:15',
      'Dear Mr Wilk,\nyes, the dormitory has 24 beds and it is yours for both nights. Please send ' +
        'me allergies and the time you expect to arrive.\nJonna Falk',
    ],
    [
      tomasz,
      '39 16:40',
      'Dear Ms Falk,\nthank you. We take the bus to Unterboden and should reach you at about ' +
        '15:30 on Wednesday.\n<ul><li>2 pupils without gluten</li><li>1 pupil without nuts</li>' +
        '<li>5 vegetarians</li></ul>\nDo the children need sleeping bags or only liners?\n' +
        'Tomasz Wilk',
    ],
  ),
  thread(['inbox', 'North roof: two bundles short'], aron, [
    aron,
    '39 11:20',
    'Hi Jonna,\nthe storm took more off the north side than I could see from the ground. I need ' +
      'two more bundles of larch shingles, 27 kg each. Can they go on your flight?\n' +
      'If they arrive on Thursday, the roof is closed by Friday evening.\nAron',
    [roof],
  ]),
  thread(['inbox', 'Arriving after 20:00 on the 19th'], clara, [
    clara,
    '38 21:47',
    'Hello,\nwe booked two beds for the opening night. Our train gets in late, so we will be at ' +
      'the hut between eight and half past. Is there still something to eat, and will somebody ' +
      'be at the door?\nClara Benning',
  ]),
  thread(['inbox', 'Battery readings, week 22'], rafael, [
    rafael,
    '36 09:05',
    'Hi Jonna,\nthe old bank drops below 23 volts after two grey days. That is fine for lights and ' +
      'too little for the cold room. Four new batteries are ready at my workshop, 61 kg each.\n' +
      'I can bring them to the car park on Wednesday.\nRafael',
    [batteryLog],
  ]),
  thread(['inbox', 'Stove door: 312 or 321 mm?'], birgit, [
    birgit,
    '36 08:20',
    'Good morning,\nyour order says 321 mm for the glass and the old invoice says 312 mm. Before ' +
      'I cut it, could you measure once more, without the seal? The sketch shows where.\n' +
      'Birgit Lohse',
    [stoveDoor],
  ]),
  thread(['inbox', '62 blankets, clean and dry'], ruben, [
    ruben,
    '35 15:33',
    'Hello Jonna,\nall 62 blankets are washed and packed in seven bags, 94 kg together. Five need ' +
      'new edging, so I put them on top.\nPick-up is possible until 18:00 every day.\nRuben',
  ]),
  thread(['inbox', 'Radio check on channel 6'], nils, [
    nils,
    '34 17:58',
    'Hi Jonna,\nthe relay on the ridge works again. Please call us on channel 6 when you are up, ' +
      'on the hour or at half past. We listen from 07:00 to 21:00.\nNils',
  ]),
  thread(
    ['flight', 'Gas bottles: 6 full, 4 to return'],
    kaethe,
    [
      me,
      '32 09:12',
      'Hello Käthe,\nI need six full bottles for the summer. What does one weigh?\nJonna',
    ],
    [
      kaethe,
      '33 08:44',
      'Hello Jonna,\na full one weighs 23 kg. You still have four empty bottles of ours at the ' +
        'hut. Please send them down with the flight.\nKäthe',
    ],
  ),
  thread(
    ['opening', 'Bread for the opening weekend'],
    madlen,
    [
      me,
      '31 14:20',
      'Hello Madlen,\nwe expect 48 guests on Friday and 52 on Saturday. How many loaves would you ' +
        'plan?\nJonna',
    ],
    [
      madlen,
      '32 05:52',
      'Hello Jonna,\ntake 14 loaves of rye for both days, it keeps. I can have them at the cable ' +
        'lift at 07:15 on Friday the 19th.\nMadlen',
    ],
  ),
  thread(['building', 'Spring water: fit to drink'], femke, [
    femke,
    '28 11:06',
    'Dear Ms Falk,\nthe sample from 26 May is clean. You can serve the water without boiling it. ' +
      'Please hang the report in the kitchen.\nFemke Aalders',
    [waterReport],
  ]),
  thread(['guests', 'A grey glove from room 3'], jule, [
    jule,
    '30 18:25',
    'Hello,\nI left a grey wool glove in room 3 last September. It is the left one. Did it survive ' +
      'the winter?\nJule Winter',
  ]),
  thread(['archive', 'Cover renewed until May 2027'], omar, [
    omar,
    '20 10:00',
    'Dear Ms Falk,\nyour cover for storm, fire and guests is renewed until 31 May 2027. The storm ' +
      'damage on the north roof is accepted. Please keep Mr Keller’s invoice.\nOmar Haddad',
  ]),
  thread(['archive', 'Hut wardens’ meeting: dates'], nils, [
    nils,
    '12 13:15',
    'Hello everyone,\nthe rescue exercise is on 5 September. Please note which huts can take six ' +
      'people overnight.\nNils',
  ]),
  thread(['sent', 'Hut open from 19 June'], nils, [
    me,
    '33 19:40',
    'Hi Nils,\nwe open on Friday, 19 June. Lea and Yusuf are up from the 18th. The spare key is ' +
      'with Käthe at the gas depot.\nJonna',
  ]),
  thread(['trash', 'Solar panels at half price'], offers, [
    offers,
    '27 03:12',
    'Only this week: twelve panels for the price of six. Order now and pay later.',
  ]),
];
