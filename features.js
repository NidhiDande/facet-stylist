// "Your best features": the things that stand out most in her own photo, said kindly and truthfully.
// Every face gets three. No score, no ranking against anyone, and nothing is called a flaw.
// Each trait runs 0 to 1. The lines are for the low end and the high end: [name, what is lovely, how to show it off].
const LINES = {
  eyes: [['Your big, round eyes', 'They look open and bright, so people notice them first.', 'Curl your lashes and wear your hair off your face.'],
    ['Your almond eyes', 'Long and elegant, with a naturally lifted look.', 'A thin wing of kajal or liner follows their shape.']],
  brows: [['Your straight brows', 'They give you a calm, youthful look.', 'Brush them up and leave the shape as it is.'],
    ['Your arched brows', 'They frame your eyes and give your face expression.', 'Keep the arch natural, and try a middle part.']],
  lips: [['Your delicate lips', 'Finely drawn and graceful.', 'A rosy tint or gloss looks lovely on you.'],
    ['Your full lips', 'Soft and generous. They need no help.', 'Go for one strong lip colour and keep the eyes simple.']],
  jaw: [['Your soft jawline', 'Smooth curves give your face warmth.', 'Round or sweetheart necklines and small hoops echo it.'],
    ['Your defined jawline', 'Strong, clean lines that photograph beautifully.', 'Tie your hair up and let it show.']],
  chin: [['Your gentle chin', 'It rounds off your face softly.', 'Short necklaces sit beautifully under it.'],
    ['Your neat, tapered chin', 'It gives your face a lovely finish.', 'V-necks and drop earrings draw the same line.']],
  length: [['Your full cheeks', 'They keep your face fresh and glowing.', 'A little blush high on the cheeks is enough.'],
    ['Your elegant face length', 'It gives you a graceful, statuesque look.', 'Wide earrings and soft side waves look great.']],
  scale: [['Your fine features', 'Delicate and balanced, with a soft presence.', 'Small jewellery and light fabrics suit them.'],
    ['Your striking features', 'Your eyes and mouth have real presence. Faces like this are remembered.', 'You can carry bold earrings, prints and colour.']],
};
const SMILE = ['Your smile', 'It lights up your whole face in your photo.', 'Wear it often. A berry or coral lip sets it off.'];
const HARMONY = ['Your harmonious face', 'Your features sit in easy balance, and nothing competes.', 'Almost any neckline, parting or earring works, so play.'];
const EVEN = .15; // this close to the middle counts as balanced

export function bestFeatures(traits, smiled = false) {
  const far = Object.keys(LINES).map(id => ({ id, d: Math.abs(traits[id] - .5) })).sort((a, b) => b.d - a.d);
  const out = [];
  if (smiled) out.push(SMILE);
  if (far.filter(x => x.d <= EVEN).length >= 4) out.push(HARMONY);
  for (const { id } of far) if (out.length < 3) out.push(LINES[id][traits[id] < .5 ? 0 : 1]);
  return out.map(([name, why, tip]) => ({ name, why, tip }));
}
