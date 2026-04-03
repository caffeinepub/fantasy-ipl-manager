import type { Player, Team } from "../types/fantasy";

export const INITIAL_TEAMS: Team[] = [
  { id: "MDRE", name: "MDRE", playerIds: ["p1", "p2", "p3", "p4", "p5"] },
  { id: "HJCI", name: "HJCI", playerIds: ["p6", "p7", "p8", "p9", "p10"] },
  { id: "PUH", name: "PUH", playerIds: ["p11", "p12", "p13", "p14", "p15"] },
  { id: "MEH", name: "MEH", playerIds: ["p16", "p17", "p18", "p19", "p20"] },
  { id: "HDR", name: "HDR", playerIds: ["p21", "p22", "p23", "p24", "p25"] },
  { id: "NIF", name: "NIF", playerIds: ["p26", "p27", "p28", "p29", "p30"] },
  { id: "MYD", name: "MYD", playerIds: ["p31", "p32", "p33", "p34", "p35"] },
  { id: "PRRR", name: "PRRR", playerIds: ["p36", "p37", "p38", "p39", "p40"] },
  { id: "BAY", name: "BAY", playerIds: ["p41", "p42", "p43", "p44", "p45"] },
  { id: "VAJ", name: "VAJ", playerIds: ["p46", "p47", "p48", "p49", "p50"] },
];

const sc = (scores: number[]): bigint[] => {
  const s = Array(16).fill(0n);
  scores.forEach((v, i) => {
    s[i] = BigInt(v);
  });
  return s;
};

export const INITIAL_PLAYERS: Player[] = [
  // MDRE
  {
    id: "p1",
    name: "Abhishek",
    iplTeam: "SRH",
    fantasyTeamId: "MDRE",
    scores: sc([17, 103]),
  },
  {
    id: "p2",
    name: "Patidar",
    iplTeam: "RCB",
    fantasyTeamId: "MDRE",
    scores: sc([71]),
  },
  {
    id: "p3",
    name: "Rashid",
    iplTeam: "GT",
    fantasyTeamId: "MDRE",
    scores: sc([52]),
  },
  {
    id: "p4",
    name: "Siraj",
    iplTeam: "GT",
    fantasyTeamId: "MDRE",
    scores: sc([10]),
  },
  {
    id: "p5",
    name: "C. Green",
    iplTeam: "KKR",
    fantasyTeamId: "MDRE",
    scores: sc([38, 14]),
  },

  // HJCI
  {
    id: "p6",
    name: "Sudarshan",
    iplTeam: "GT",
    fantasyTeamId: "HJCI",
    scores: sc([25]),
  },
  {
    id: "p7",
    name: "Suryo",
    iplTeam: "MI",
    fantasyTeamId: "HJCI",
    scores: sc([32]),
  },
  {
    id: "p8",
    name: "Axar",
    iplTeam: "DC",
    fantasyTeamId: "HJCI",
    scores: sc([52]),
  },
  {
    id: "p9",
    name: "Noor",
    iplTeam: "CSK",
    fantasyTeamId: "HJCI",
    scores: sc([5]),
  },
  {
    id: "p10",
    name: "K. Pandya",
    iplTeam: "RCB",
    fantasyTeamId: "HJCI",
    scores: sc([0]),
  },

  // PUH
  {
    id: "p11",
    name: "Surayvanshi",
    iplTeam: "RR",
    fantasyTeamId: "PUH",
    scores: sc([116]),
  },
  {
    id: "p12",
    name: "Tilak",
    iplTeam: "MI",
    fantasyTeamId: "PUH",
    scores: sc([58]),
  },
  {
    id: "p13",
    name: "P. Arya",
    iplTeam: "PK",
    fantasyTeamId: "PUH",
    scores: sc([17]),
  },
  {
    id: "p14",
    name: "Arshdeep",
    iplTeam: "PK",
    fantasyTeamId: "PUH",
    scores: sc([27]),
  },
  {
    id: "p15",
    name: "Raghuvanshi",
    iplTeam: "KKR",
    fantasyTeamId: "PUH",
    scores: sc([105, 106]),
  },

  // MEH
  {
    id: "p16",
    name: "Jaishwal",
    iplTeam: "RR",
    fantasyTeamId: "MEH",
    scores: sc([72]),
  },
  {
    id: "p17",
    name: "T. Head",
    iplTeam: "SRH",
    fantasyTeamId: "MEH",
    scores: sc([23, 102]),
  },
  {
    id: "p18",
    name: "Narine",
    iplTeam: "KKR",
    fantasyTeamId: "MEH",
    scores: sc([38, 34]),
  },
  {
    id: "p19",
    name: "Klassen",
    iplTeam: "SRH",
    fantasyTeamId: "MEH",
    scores: sc([71, 88]),
  },
  {
    id: "p20",
    name: "F. Allen",
    iplTeam: "KKR",
    fantasyTeamId: "MEH",
    scores: sc([87, 64]),
  },

  // HDR
  {
    id: "p21",
    name: "Kohli",
    iplTeam: "RCB",
    fantasyTeamId: "HDR",
    scores: sc([145]),
  },
  {
    id: "p22",
    name: "Gaikwad",
    iplTeam: "CSK",
    fantasyTeamId: "HDR",
    scores: sc([10]),
  },
  {
    id: "p23",
    name: "Pant",
    iplTeam: "LSG",
    fantasyTeamId: "HDR",
    scores: sc([23]),
  },
  {
    id: "p24",
    name: "Chakarvati",
    iplTeam: "KKR",
    fantasyTeamId: "HDR",
    scores: sc([5, 15]),
  },
  {
    id: "p25",
    name: "Nitish Rana",
    iplTeam: "DC",
    fantasyTeamId: "HDR",
    scores: sc([33]),
  },

  // NIF
  {
    id: "p26",
    name: "Samson",
    iplTeam: "CSK",
    fantasyTeamId: "NIF",
    scores: sc([14]),
  },
  {
    id: "p27",
    name: "Salt",
    iplTeam: "RCB",
    fantasyTeamId: "NIF",
    scores: sc([48]),
  },
  {
    id: "p28",
    name: "Hardik",
    iplTeam: "MI",
    fantasyTeamId: "NIF",
    scores: sc([77]),
  },
  {
    id: "p29",
    name: "Shami",
    iplTeam: "LSG",
    fantasyTeamId: "NIF",
    scores: sc([49]),
  },
  {
    id: "p30",
    name: "Stoinis",
    iplTeam: "PK",
    fantasyTeamId: "NIF",
    scores: sc([2]),
  },

  // MYD
  {
    id: "p31",
    name: "S. Iyer",
    iplTeam: "PK",
    fantasyTeamId: "MYD",
    scores: sc([46]),
  },
  {
    id: "p32",
    name: "Bumrah",
    iplTeam: "MI",
    fantasyTeamId: "MYD",
    scores: sc([7]),
  },
  {
    id: "p33",
    name: "Pooran",
    iplTeam: "LSG",
    fantasyTeamId: "MYD",
    scores: sc([16]),
  },
  {
    id: "p34",
    name: "R. Jadeja",
    iplTeam: "RR",
    fantasyTeamId: "MYD",
    scores: sc([85]),
  },
  {
    id: "p35",
    name: "D. Brevis",
    iplTeam: "CSK",
    fantasyTeamId: "MYD",
    scores: sc([0]),
  },

  // PRRR
  {
    id: "p36",
    name: "Gill",
    iplTeam: "GT",
    fantasyTeamId: "PRRR",
    scores: sc([89]),
  },
  {
    id: "p37",
    name: "Rohit",
    iplTeam: "MI",
    fantasyTeamId: "PRRR",
    scores: sc([160]),
  },
  {
    id: "p38",
    name: "Markram",
    iplTeam: "LSG",
    fantasyTeamId: "PRRR",
    scores: sc([27]),
  },
  {
    id: "p39",
    name: "Mahtre",
    iplTeam: "CSK",
    fantasyTeamId: "PRRR",
    scores: sc([2]),
  },
  {
    id: "p40",
    name: "Rahane",
    iplTeam: "KKR",
    fantasyTeamId: "PRRR",
    scores: sc([125, 20]),
  },

  // BAY
  {
    id: "p41",
    name: "I. Kishan",
    iplTeam: "SRH",
    fantasyTeamId: "BAY",
    scores: sc([164, 46]),
  },
  {
    id: "p42",
    name: "Buttler",
    iplTeam: "GT",
    fantasyTeamId: "BAY",
    scores: sc([78]),
  },
  {
    id: "p43",
    name: "P. Singh",
    iplTeam: "PK",
    fantasyTeamId: "BAY",
    scores: sc([77]),
  },
  {
    id: "p44",
    name: "Boult",
    iplTeam: "MI",
    fantasyTeamId: "BAY",
    scores: sc([11]),
  },
  {
    id: "p45",
    name: "Stubb",
    iplTeam: "DC",
    fantasyTeamId: "BAY",
    scores: sc([81]),
  },

  // VAJ
  {
    id: "p46",
    name: "K.L. Rahul",
    iplTeam: "DC",
    fantasyTeamId: "VAJ",
    scores: sc([10]),
  },
  {
    id: "p47",
    name: "M. Marsh",
    iplTeam: "LSG",
    fantasyTeamId: "VAJ",
    scores: sc([69]),
  },
  {
    id: "p48",
    name: "Parag",
    iplTeam: "RR",
    fantasyTeamId: "VAJ",
    scores: sc([28]),
  },
  {
    id: "p49",
    name: "Dube",
    iplTeam: "CSK",
    fantasyTeamId: "VAJ",
    scores: sc([16]),
  },
  {
    id: "p50",
    name: "Hetmyer",
    iplTeam: "RR",
    fantasyTeamId: "VAJ",
    scores: sc([10]),
  },
];
