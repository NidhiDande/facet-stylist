// Brands by where they come from: [name, shop address in the catalogue]. Used by the server to search and by the page to show the list.
export const BRANDS = {
  ethnic: [['Libas', 'www.libas.in'], ['Fabindia', 'www.fabindia.com'], ['Suta', 'suta.in'], ['Koskii', 'www.koskii.com'], ['Janasya', 'www.janasya.com'], ['Varanga', 'varanga.in'], ['Neeru’s', 'www.neerus.com'], ['Meena Bazaar', 'meenabazaar.com'], ['Nalli', 'www.nalli.com'], ['Inddus', 'www.inddus.in'], ['Jaipur Kurti', 'jaipurkurti.com'], ['Gillori', 'gillori.com'], ['House of Masaba', 'www.houseofmasaba.com'], ['Okhai', 'okhai.org'], ['Bunaai', 'bunaai.com'], ['The Indian Ethnic Co', 'theindianethnicco.com'], ['Mulmul', 'www.mulmul.com']],
  modern: [['Westside', 'www.westside.com'], ['Outzidr', 'www.outzidr.com'], ['Littlebox', 'www.littleboxindia.com'], ['Sassafras', 'sassafras.in'], ['Kazo', 'kazo.com'], ['Virgio', 'www.virgio.com'], ['The Label Life', 'thelabellife.com'], ['Nicobar', 'www.nicobar.com'], ['Bonkers Corner', 'www.bonkerscorner.com'], ['Style Union', 'www.styleunion.in'], ['Kotty', 'www.kotty.in'], ['Spykar', 'www.spykar.com'], ['Offduty', 'offduty.in']],
  global: [['U.S. Polo Assn.', 'www.uspoloassn.in'], ['Tommy Hilfiger', 'in.tommy.com'], ['Levi’s', 'www.levi.in'], ['Vero Moda', 'www.veromoda.in'], ['Only', 'www.only.in'], ['Benetton', 'in.benetton.com'], ['Forever New', 'www.forevernew.co.in'], ['French Connection', 'www.frenchconnection.com'], ['Princess Polly', 'us.princesspolly.com'], ['Edikted', 'edikted.com'], ['Motel Rocks', 'www.motelrocks.com'], ['Peppermayo', 'www.peppermayo.com'], ['Petal & Pup', 'www.petalandpup.com']],
};
// Brands that are not in the catalogue, so their clothes cannot be shown here: a plain link to each.
export const ELSEWHERE = {
  in: [['BIBA', 'https://www.biba.in/'], ['W', 'https://www.myntra.com/w'], ['Aurelia', 'https://www.myntra.com/aurelia'], ['Global Desi', 'https://www.myntra.com/global-desi'], ['Soch', 'https://www.myntra.com/soch']],
  global: [['H&M', 'https://www2.hm.com/en_in/ladies.html'], ['Zara', 'https://www.zara.com/in/'], ['Mango', 'https://shop.mango.com/in/en'], ['Gap', 'https://www.myntra.com/gap-women']],
};
const plain = host => host.replace(/^www\./, '');
const GLOBAL = new Set(BRANDS.global.map(b => plain(b[1])));
export const isGlobal = host => GLOBAL.has(plain(host));
export const brandAt = host => Object.values(BRANDS).flat().find(b => b[1] === host);
// Does a product's shop belong to what she picked: all, Indian brands, global brands or one brand?
export const fromBrand = (host, brand) => !brand || (brand === 'in' ? !isGlobal(host) : brand === 'global' ? isGlobal(host) : plain(host) === plain(brand));
