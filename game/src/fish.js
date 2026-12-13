// The lake's residents. Each species has a depth band, a favourite bait,
// a temperament (how hard it fights) and what Bu Lastri's warung pays for it.
(function (global) {
  "use strict";
  const SPECIES = [
    { id: "wader",   name: "Wader Pari",   latin: "Rasbora argyrotaenia", depth: [0.08, 0.30], bait: "cacing",
      kg: [0.05, 0.25], fight: 0.25, price: 4000,  color: "#c8d6df", belly: "#eef4f7", rarity: 30,
      note: "Goreng kering, sambal terasi. Laris manis." },
    { id: "nila",    name: "Nila Merah",   latin: "Oreochromis niloticus", depth: [0.25, 0.55], bait: "pelet",
      kg: [0.3, 1.2],  fight: 0.45, price: 16000, color: "#d98a7a", belly: "#f6d9c8", rarity: 26,
      note: "Bakar bumbu kuning, menu andalan warung." },
    { id: "gurame",  name: "Gurame",       latin: "Osphronemus goramy", depth: [0.35, 0.65], bait: "daun",
      kg: [0.8, 2.6],  fight: 0.6,  price: 38000, color: "#8a9a6b", belly: "#d9dec0", rarity: 16,
      note: "Asam manis. Bu Lastri tersenyum lebar." },
    { id: "lele",    name: "Lele Dumbo",   latin: "Clarias gariepinus", depth: [0.7, 0.98], bait: "cacing",
      kg: [0.5, 3.2],  fight: 0.75, price: 22000, color: "#4c5560", belly: "#9aa3ab", rarity: 15,
      note: "Pecel lele tengah malam. Kumisnya galak." },
    { id: "patin",   name: "Patin",        latin: "Pangasianodon hypophthalmus", depth: [0.55, 0.9], bait: "pelet",
      kg: [1.0, 4.5],  fight: 0.85, price: 30000, color: "#aebfc9", belly: "#eef3f6", rarity: 9,
      note: "Pindang patin, kuahnya bening segar." },
    { id: "koi",     name: "Koi Emas Senja", latin: "Cyprinus rubrofuscus", depth: [0.3, 0.7], bait: "daun",
      kg: [0.6, 1.8],  fight: 0.95, price: 150000, color: "#f2a541", belly: "#ffe3ae", rarity: 2,
      note: "Legenda danau. Lepaskan, atau bawa pulang?" },
    { id: "sepatu",  name: "Sepatu Kiri Pak RT", latin: "Calceus perditus", depth: [0.6, 1.0], bait: "cacing",
      kg: [0.4, 0.4],  fight: 0.1,  price: 0,     color: "#7a5c48", belly: "#a98a6f", rarity: 2,
      note: "Sudah tiga bulan dicari. Ukuran 42." },
  ];
  const BAITS = [
    { id: "cacing", name: "Cacing tanah", key: "1" },
    { id: "pelet",  name: "Pelet apung",  key: "2" },
    { id: "daun",   name: "Daun talas",   key: "3" },
  ];
  function pickSpecies(rand, depth01, baitId) {
    let total = 0; const weights = SPECIES.map((s) => {
      const inBand = depth01 >= s.depth[0] && depth01 <= s.depth[1];
      let w = s.rarity * (inBand ? 1 : 0.12);
      if (s.bait === baitId) w *= 2.4;
      total += w; return w;
    });
    let r = rand() * total;
    for (let i = 0; i < SPECIES.length; i++) { r -= weights[i]; if (r <= 0) return SPECIES[i]; }
    return SPECIES[0];
  }
  global.FISH = { SPECIES, BAITS, pickSpecies };
})(typeof window !== "undefined" ? window : globalThis);
