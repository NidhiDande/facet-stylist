// Real photos for each hairstyle, chosen by looking at every one: [Pexels photo number, who took it].
// Free to use under the Pexels licence (https://www.pexels.com/license/). They load from Pexels; no copy is kept here.
export const HAIR_PHOTOS = {
  'long-layers-with-a-centre-part': [[8881960, 'Keith Lobo'], [17163945, 'Toni&Guy Pondicherry']],
  'curtain-bangs-with-long-layers': [[18361891, 'Antonio Friedemann'], [15603371, 'Alican Helik']],
  'butterfly-cut': [[18879154, 'Juliane Sanchez']],
  'soft-waves-with-a-side-part': [[19742170, 'Roman Iskandarov'], [17184886, 'Shovan Datta']],
  'long-curly-layers': [[20206453, 'AA’s Photography'], [14857242, 'Daniel Rocha']],
  'sleek-straight-with-a-centre-part': [[17217644, 'Pegah Sharifi'], [13179778, 'Daniele La Rosa Messina']],
  'collarbone-lob': [[19269891, 'Konstantin Mishchenko'], [19907784, 'El Gringo Photo']],
  'wavy-lob-with-curtain-bangs': [[19985033, 'Sedat Yetiş']],
  'soft-shag': [[16554635, 'Lany-Jade Mondou'], [11418920, 'Alexey Demidov']],
  'shoulder-length-curls': [[11113310, 'Nycolas Fabrício'], [6549861, 'Tima Miroshnichenko']],
  'chin-length-bob': [[17197000, 'Bardia Golzar'], [4640558, 'Antonio Conte']],
  'wavy-bob-with-a-side-part': [[20051635, 'Thanh Xuan Nguyen Ly'], [17346823, 'Chandri Anggara']],
  'long-angled-bob': [[18432415, 'Luana Ribeiro']],
  'pixie-with-height-on-top': [[19523620, 'Pegah Sharifi'], [12900365, 'Beatriz Fernandes']],
  'rounded-natural-shape': [[11830106, 'El Gringo Photo'], [7746193, 'Polina Tankilevitch']],
  'half-up-with-crown-volume': [[17185631, 'Settlemania']],
  'low-bun-with-soft-front-pieces': [[19284371, 'Avneet Kaur']],
  'high-ponytail': [[14863967, 'Pedro Photo'], [18307159, 'Bigshow Lamar Campton']],
  'loose-side-braid': [[18290491, 'Linneas Bolandgodbey']],
};
// The crop keeps the whole head of hair in view. The bun is seen from behind, so it has no face to centre on.
export const hairPhoto = n => `https://images.pexels.com/photos/${n}/pexels-photo-${n}.jpeg?auto=compress&cs=tinysrgb&fit=${n === 19284371 ? 'crop' : 'facearea&facepad=4'}&w=450&h=600`;
export const photoPage = n => `https://www.pexels.com/photo/${n}/`;
