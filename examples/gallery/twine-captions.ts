export const duration = 73.8;

/* The film has no voice, so its captions carry the instructions and name the sounds that matter. */
export const english = `WEBVTT

00:00.300 --> 00:03.400
Start with a cotton shirt that is past mending.

00:03.700 --> 00:05.500
Snip into the hem, three centimetres up.

00:05.700 --> 00:09.300
Now pull. Cotton tears straight along the weave.
[cloth tearing]

00:09.600 --> 00:11.700
Tear a second strip in another colour.

00:12.000 --> 00:14.700
Lay the two ends together.

00:14.900 --> 00:18.300
Tie them in one knot and pull it tight.

00:18.500 --> 00:20.500
Hold the knot in your left hand, one strip above the other.

00:20.700 --> 00:22.900
Twist the upper strip away from you.

00:23.000 --> 00:25.100
Then bring it over the front, towards you.

00:25.300 --> 00:27.500
The other strip is now on top. Twist it away.

00:27.600 --> 00:29.800
And bring it over, towards you.

00:30.000 --> 00:35.000
Always the same two moves: away, then over.

00:35.300 --> 00:39.300
The cord grows out of your left hand.

00:39.500 --> 00:42.900
Let go now and it stays twisted. The two turns hold each other.

00:43.200 --> 00:46.200
One strip is running out. Lay a new one beside its tail.

00:46.400 --> 00:50.200
Twist both together as if they were one.

00:50.400 --> 00:54.200
After a few turns the new strip is held fast.

00:54.400 --> 00:58.200
Never let both strips run out in the same place.

00:58.500 --> 01:01.400
At the end, make a loop with the whole cord.

01:01.500 --> 01:03.500
Draw the knot tight.

01:03.700 --> 01:06.900
Pull hard, twice. A good cord stays round.

01:07.100 --> 01:10.900
Wind it up from the middle.

01:11.200 --> 01:13.700
Enough for one row of beans.
`;

export const german = `WEBVTT

00:00.300 --> 00:03.400
Nimm ein Baumwollhemd, das sich nicht mehr flicken lässt.

00:03.700 --> 00:05.500
Schneide den Saum drei Zentimeter hoch ein.

00:05.700 --> 00:09.300
Jetzt ziehen. Baumwolle reißt gerade am Faden entlang.
[Stoff reißt]

00:09.600 --> 00:11.700
Reiß einen zweiten Streifen in einer anderen Farbe.

00:12.000 --> 00:14.700
Leg die beiden Enden zusammen.

00:14.900 --> 00:18.300
Mach einen gemeinsamen Knoten und zieh ihn fest.

00:18.500 --> 00:20.500
Halte den Knoten links, einen Streifen über dem anderen.

00:20.700 --> 00:22.900
Dreh den oberen Streifen von dir weg.

00:23.000 --> 00:25.100
Führ ihn dann vorn herüber, zu dir hin.

00:25.300 --> 00:27.500
Jetzt liegt der andere oben. Dreh ihn von dir weg.

00:27.600 --> 00:29.800
Und führ ihn herüber, zu dir hin.

00:30.000 --> 00:35.000
Immer dieselben zwei Bewegungen: weg, dann herüber.

00:35.300 --> 00:39.300
Die Schnur wächst aus deiner linken Hand heraus.

00:39.500 --> 00:42.900
Lass los: Sie bleibt verdreht. Die beiden Drehungen halten einander.

00:43.200 --> 00:46.200
Ein Streifen geht zu Ende. Leg einen neuen neben den Rest.

00:46.400 --> 00:50.200
Dreh beide zusammen, als wären sie einer.

00:50.400 --> 00:54.200
Nach ein paar Drehungen sitzt der neue Streifen fest.

00:54.400 --> 00:58.200
Lass nie beide Streifen an derselben Stelle enden.

00:58.500 --> 01:01.400
Leg am Ende eine Schlinge aus der ganzen Schnur.

01:01.500 --> 01:03.500
Zieh den Knoten fest.

01:03.700 --> 01:06.900
Zieh zweimal kräftig. Eine gute Schnur bleibt rund.

01:07.100 --> 01:10.900
Wickle sie von der Mitte her auf.

01:11.200 --> 01:13.700
Das reicht für eine Reihe Bohnen.
`;

export const englishChapters = `WEBVTT

00:00.000 --> 00:12.000
Tear two strips

00:12.000 --> 00:20.700
Knot them together

00:20.700 --> 00:43.100
Twist away, bring over

00:43.100 --> 00:58.400
Add a new strip

00:58.400 --> 01:13.800
Finish and test
`;

export const germanChapters = `WEBVTT

00:00.000 --> 00:12.000
Zwei Streifen reißen

00:12.000 --> 00:20.700
Zusammenknoten

00:20.700 --> 00:43.100
Wegdrehen, herüberführen

00:43.100 --> 00:58.400
Einen Streifen ansetzen

00:58.400 --> 01:13.800
Abschließen und prüfen
`;

/* A data URL also loads when the page is opened from disk, where browsers block track files. */
export function trackUrl(source: string) {
  return 'data:text/vtt;charset=utf-8,' + encodeURIComponent(source);
}
