// Filipino, Indonesian, Spanish and French for the words that repeat across groups and members, by their English text in lower case.
// These languages keep names as they are in data.ts. Places without a spelling of their own are left out and stay as they are.
// Spanish and French name the country or the role itself, so nothing has to say "he" or "she".
export type Latin = "fil" | "id" | "es" | "fr";
type Four = [fil: string, id: string, es: string, fr: string];
const ORDER: Latin[] = ["fil", "id", "es", "fr"];

export const values: Record<string, Four> = {
  leader: ["Leader", "Leader", "Líder", "Leader"],
  center: ["Center", "Center", "Centro", "Centre"],
  visual: ["Visual", "Visual", "Visual", "Visuel"],
  "youngest member": ["Pinakabata", "Member termuda", "Menor del grupo", "Plus jeune du groupe"],
  vocalist: ["Vocalist", "Vokalis", "Vocalista", "Chant"],
  "main vocalist": ["Main vocalist", "Vokalis utama", "Vocalista principal", "Chant principal"],
  "lead vocalist": ["Lead vocalist", "Lead vokalis", "Segunda voz principal", "Second chant principal"],
  "sub-vocalist": ["Sub-vocalist", "Sub-vokalis", "Voz de apoyo", "Chant secondaire"],
  rapper: ["Rapper", "Rapper", "Rap", "Rap"],
  "main rapper": ["Main rapper", "Rapper utama", "Rap principal", "Rap principal"],
  "lead rapper": ["Lead rapper", "Lead rapper", "Segundo rap principal", "Second rap principal"],
  "sub-rapper": ["Sub-rapper", "Sub-rapper", "Rap de apoyo", "Rap secondaire"],
  dancer: ["Dancer", "Penari", "Baile", "Danse"],
  "main dancer": ["Main dancer", "Penari utama", "Baile principal", "Danse principale"],
  "lead dancer": ["Lead dancer", "Lead dancer", "Segundo baile principal", "Seconde danse principale"],
  producer: ["Producer", "Produser", "Producción", "Production"],
  capricorn: ["Capricorn", "Capricorn", "Capricornio", "Capricorne"],
  aquarius: ["Aquarius", "Aquarius", "Acuario", "Verseau"],
  pisces: ["Pisces", "Pisces", "Piscis", "Poissons"],
  aries: ["Aries", "Aries", "Aries", "Bélier"],
  taurus: ["Taurus", "Taurus", "Tauro", "Taureau"],
  gemini: ["Gemini", "Gemini", "Géminis", "Gémeaux"],
  cancer: ["Cancer", "Cancer", "Cáncer", "Cancer"],
  leo: ["Leo", "Leo", "Leo", "Lion"],
  virgo: ["Virgo", "Virgo", "Virgo", "Vierge"],
  libra: ["Libra", "Libra", "Libra", "Balance"],
  scorpio: ["Scorpio", "Scorpio", "Escorpio", "Scorpion"],
  sagittarius: ["Sagittarius", "Sagitarius", "Sagitario", "Sagittaire"],
  "south korea": ["South Korea", "Korea Selatan", "Corea del Sur", "Corée du Sud"],
  indonesia: ["Indonesia", "Indonesia", "Indonesia", "Indonésie"],
  philippines: ["Pilipinas", "Filipina", "Filipinas", "Philippines"],
  japan: ["Japan", "Jepang", "Japón", "Japon"],
  thailand: ["Thailand", "Thailand", "Tailandia", "Thaïlande"],
  china: ["China", "Tiongkok", "China", "Chine"],
  taiwan: ["Taiwan", "Taiwan", "Taiwán", "Taïwan"],
  "new zealand": ["New Zealand", "Selandia Baru", "Nueva Zelanda", "Nouvelle-Zélande"],
  "united states": ["United States", "Amerika Serikat", "Estados Unidos", "États-Unis"],
  australia: ["Australia", "Australia", "Australia", "Australie"],
  "south korean": ["South Korean", "Korea Selatan", "Corea del Sur", "Corée du Sud"],
  indonesian: ["Indonesian", "Indonesia", "Indonesia", "Indonésie"],
  filipino: ["Filipino", "Filipina", "Filipinas", "Philippines"],
  japanese: ["Japanese", "Jepang", "Japón", "Japon"],
  thai: ["Thai", "Thailand", "Tailandia", "Thaïlande"],
  chinese: ["Chinese", "Tiongkok", "China", "Chine"],
  taiwanese: ["Taiwanese", "Taiwan", "Taiwán", "Taïwan"],
  "south korean and new zealander": ["South Korean at New Zealander", "Korea Selatan dan Selandia Baru", "Corea del Sur y Nueva Zelanda", "Corée du Sud et Nouvelle-Zélande"],
  "japanese and korean": ["Japanese at Korean", "Jepang dan Korea", "Japón y Corea del Sur", "Japon et Corée du Sud"],
  "korean american": ["Korean American", "Amerika keturunan Korea", "Estados Unidos, origen coreano", "États-Unis, origine coréenne"],
  "korean canadian": ["Korean Canadian", "Kanada keturunan Korea", "Canadá, origen coreano", "Canada, origine coréenne"],
  "korean australian": ["Korean Australian", "Australia keturunan Korea", "Australia, origen coreano", "Australie, origine coréenne"],
  "buriram province": ["Buriram Province", "Provinsi Buriram", "Provincia de Buriram", "Province de Buriram"],
  "yamaguchi prefecture": ["Yamaguchi Prefecture", "Prefektur Yamaguchi", "Prefectura de Yamaguchi", "Préfecture de Yamaguchi"],
  "los angeles, california": ["Los Angeles, California", "Los Angeles, California", "Los Ángeles, California", "Los Angeles, Californie"],
  "new york": ["New York", "New York", "Nueva York", "New York"],
  "cebu city": ["Cebu City", "Kota Cebu", "Ciudad de Cebú", "Cebu"],
  seoul: ["Seoul", "Seoul", "Seúl", "Séoul"],
  tokyo: ["Tokyo", "Tokyo", "Tokio", "Tokyo"],
  bangkok: ["Bangkok", "Bangkok", "Bangkok", "Bangkok"],
  sydney: ["Sydney", "Sydney", "Sídney", "Sydney"],
  hawaii: ["Hawaii", "Hawaii", "Hawái", "Hawaï"],
  "mini-album, 2026": ["Mini-album, 2026", "Mini album, 2026", "Miniálbum, 2026", "Mini-album, 2026"],
  "digital single, 2026": ["Digital single, 2026", "Single digital, 2026", "Sencillo digital, 2026", "Single numérique, 2026"],
  "single, 2026": ["Single, 2026", "Single, 2026", "Sencillo, 2026", "Single, 2026"],
  "best album, 2026": ["Best album, 2026", "Album terbaik, 2026", "Álbum recopilatorio, 2026", "Best of, 2026"],
  "japanese mini-album, 2026": ["Japanese mini-album, 2026", "Mini album Jepang, 2026", "Miniálbum japonés, 2026", "Mini-album japonais, 2026"],
  "ep, 2026": ["EP, 2026", "EP, 2026", "EP, 2026", "EP, 2026"],
  "single album, 2026": ["Single album, 2026", "Album single, 2026", "Álbum sencillo, 2026", "Single album, 2026"],
};

export const latinValue = (lang: Latin, english: string) => values[english.toLowerCase()]?.[ORDER.indexOf(lang)];

/** The line under a group's name. */
export const aboutLine: Record<Latin, (members: number, debut: string, fans: string) => string> = {
  fil: (n, debut, fans) => `${n} member, nag-debut noong ${debut}. ${fans} ang tawag sa mga fan nila.`,
  id: (n, debut, fans) => `${n} member, debut pada ${debut}. Nama fan mereka ${fans}.`,
  es: (n, debut, fans) => `${n} integrantes, debut el ${debut}. Sus fans se llaman ${fans}.`,
  fr: (n, debut, fans) => `${n} membres, débuts le ${debut}. Leurs fans s’appellent ${fans}.`,
};

const MONTHS: Record<Latin, string[]> = {
  fil: ["Enero", "Pebrero", "Marso", "Abril", "Mayo", "Hunyo", "Hulyo", "Agosto", "Setyembre", "Oktubre", "Nobyembre", "Disyembre"],
  id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
};
type Born = { year: number; month: number; day: number };
/** A full date, the way each language writes it. */
export const dates: Record<Latin, (d: Born) => string> = {
  fil: (d) => `${MONTHS.fil[d.month - 1]} ${d.day}, ${d.year}`,
  id: (d) => `${d.day} ${MONTHS.id[d.month - 1]} ${d.year}`,
  es: (d) => `${d.day} de ${MONTHS.es[d.month - 1]} de ${d.year}`,
  fr: (d) => `${d.day === 1 ? "1er" : d.day} ${MONTHS.fr[d.month - 1]} ${d.year}`,
};
