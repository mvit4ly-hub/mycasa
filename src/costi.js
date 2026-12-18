// Lista costi di partenza: le spese più comuni di una famiglia, per tabella. Bollette, bollo e simili stanno invece nelle scadenze.
const R = {
  Casa: 'Bombola del gas🔥,Pellet🔥,Legna🌲,Acquisto per casa🏠,Mobili🛋️,Elettrodomestico📺,Stoviglie🍽️,Biancheria per casa🛏️,Attrezzi🔨,Giardino🌱,Piante e fiori💐,Filtro dell’acqua💧,Toner🖨️,Pulizie di casa🧹,Lavanderia🧺,Computer e telefono💻',
  'Riparazioni e lavori': 'Riparazione🔧,Idraulico🚿,Elettricista💡,Muratore🔨,Imbianchino🎨,Fabbro🔑,Tecnico caldaia🔥,Tecnico elettrodomestici🔧,Falegname🚪,Giardiniere🌳,Trasloco📦',
  Supermercato: 'Supermercato🛒,Alimentari🧀,Macelleria🥩,Pescheria🐟,Fruttivendolo🍎,Panetteria🥖,Pasticceria🍰,Mercato🥬,Cantina vino🍷',
  'Spese mediche': 'Visita medica🩺,Dentista🦷,Farmacia💊,Analisi🧪,Ticket sanitario🎫,Esame medico🔬,Occhiali👓,Lenti a contatto👁️,Fisioterapia💪,Pediatra👶,Psicologo🧠,Vaccino💉,Apparecchio denti🦷,Apparecchio acustico👂,Ospedale🏥',
  Animali: 'Veterinario🩺,Crocchette🦴,Toelettatura🛁,Antiparassitario🐾,Lettiera🐱,Accessori animali🐶,Pensione animali🏠',
  'Cura persona': 'Parrucchiere💇,Barbiere💈,Estetista💅,Profumeria🌸,Massaggio💆,Trucco💄',
  'Auto e trasporti': 'Carburante⛽,Meccanico🔧,Gomme🚗,Carrozziere🚗,Autolavaggio💦,Parcheggio🅿️,Pedaggio🛣️,Multa🚓,Ricambi auto🔩,Autobus e metro🚌,Treno🚆,Taxi🚕,Bicicletta🚲',
  'Figli e scuola': 'Scuola🏫,Libri scolastici📚,Cancelleria✏️,Mensa🍽️,Gita scolastica🚌,Asilo👶,Baby-sitter👶,Ripetizioni📖,Università🎓,Giocattoli🧸,Paghetta💶',
  'Svago e sport': 'Ristorante🍝,Pizzeria🍕,Bar☕,Cinema🍿,Teatro🎭,Concerto🎵,Palestra🏋️,Piscina🏊,Calcio⚽,Viaggio✈️,Hotel🏨,Vacanza🏖️,Libri📖,Giochi🎮,Museo🖼️',
  'Abbigliamento e regali': 'Abbigliamento👕,Scarpe👟,Abiti bimbi👶,Borse👜,Gioielli💍,Sartoria🧵,Regalo🎁,Regalo di Natale🎄,Compleanno🎂,Matrimonio💒',
  'Altri costi': 'Commercialista📁,Avvocato📁,Notaio📁,CAF📁,Documenti📄,Spese bancarie🏦,Poste📮,Donazione❤️,Badante🤝,Associazioni🤝,Tabaccheria🏪',
}
export const COSTI = Object.entries(R).flatMap(([cat, l]) => l.split(',').map(x => { const [, name, pic] = x.match(/^(.*?)(\p{Extended_Pictographic}.*)?$/u); return { name, cat, pic } }))
