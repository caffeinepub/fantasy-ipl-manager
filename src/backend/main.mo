import HashMap "mo:base/HashMap";
import Text "mo:base/Text";
import Array "mo:base/Array";
import Iter "mo:base/Iter";
import Result "mo:base/Result";
import Int "mo:base/Int";
import Nat "mo:base/Nat";

persistent actor FantasyIPL {

  // ─── Types ───────────────────────────────────────────────────────────────

  type Team = {
    id : Text;
    name : Text;
    playerIds : [Text];
  };

  type Player = {
    id : Text;
    name : Text;
    iplTeam : Text;
    fantasyTeamId : Text;
    scores : [Int];
  };

  // ─── Stable storage (arrays survive upgrades; HashMaps are rebuilt) ──────

  var teamsEntries   : [(Text, Team)]   = [];
  var playersEntries : [(Text, Player)] = [];
  var seeded         : Bool             = false;
  var nextPlayerId   : Nat              = 1;

  // Mutable working state — transient (rebuilt from stable arrays on upgrade)
  transient var teams : HashMap.HashMap<Text, Team> =
    HashMap.fromIter(teamsEntries.vals(), 16, Text.equal, Text.hash);
  transient var players : HashMap.HashMap<Text, Player> =
    HashMap.fromIter(playersEntries.vals(), 64, Text.equal, Text.hash);

  // ─── Upgrade hooks ───────────────────────────────────────────────────────

  system func preupgrade() {
    teamsEntries   := Iter.toArray(teams.entries());
    playersEntries := Iter.toArray(players.entries());
  };

  system func postupgrade() {
    teams   := HashMap.fromIter(teamsEntries.vals(),   16, Text.equal, Text.hash);
    players := HashMap.fromIter(playersEntries.vals(), 64, Text.equal, Text.hash);
    teamsEntries   := [];
    playersEntries := [];
  };

  // ─── Helpers ─────────────────────────────────────────────────────────────

  func zeroScores() : [Int] {
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  };

  func m1Scores(m1 : Int) : [Int] {
    [m1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  };

  func m1m2Scores(m1 : Int, m2 : Int) : [Int] {
    [m1, m2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  };

  func addPlayerToTeam(teamId : Text, playerId : Text) {
    switch (teams.get(teamId)) {
      case (?team) {
        let updated : Team = {
          id        = team.id;
          name      = team.name;
          playerIds = Array.append(team.playerIds, [playerId]);
        };
        teams.put(teamId, updated);
      };
      case null {};
    };
  };

  func removePlayerFromTeam(teamId : Text, playerId : Text) {
    switch (teams.get(teamId)) {
      case (?team) {
        let updated : Team = {
          id        = team.id;
          name      = team.name;
          playerIds = Array.filter<Text>(team.playerIds, func(pid) { pid != playerId });
        };
        teams.put(teamId, updated);
      };
      case null {};
    };
  };

  func genPlayerId() : Text {
    let id = "P" # Nat.toText(nextPlayerId);
    nextPlayerId += 1;
    id
  };

  func seedPlayerWithScores(pid : Text, pname : Text, iplTeam : Text, fantasyTeamId : Text, sc : [Int]) {
    let p : Player = {
      id            = pid;
      name          = pname;
      iplTeam       = iplTeam;
      fantasyTeamId = fantasyTeamId;
      scores        = sc;
    };
    players.put(pid, p);
    addPlayerToTeam(fantasyTeamId, pid);
  };

  // ─── Seeding ─────────────────────────────────────────────────────────────

  func seed() {
    let teamDefs : [(Text, Text)] = [
      ("MDRE", "MDRE"), ("HJCI", "HJCI"), ("PUH",  "PUH"),
      ("MEH",  "MEH"),  ("HDR",  "HDR"),  ("NIF",  "NIF"),
      ("MYD",  "MYD"),  ("PRRR", "PRRR"), ("BAY",  "BAY"),
      ("VAJ",  "VAJ")
    ];
    for ((tid, tname) in teamDefs.vals()) {
      teams.put(tid, { id = tid; name = tname; playerIds = [] });
    };

    // MDRE
    seedPlayerWithScores(genPlayerId(), "Abhishek",  "SRH", "MDRE", m1m2Scores(17, 103));
    seedPlayerWithScores(genPlayerId(), "Patidar",   "RCB", "MDRE", m1Scores(71));
    seedPlayerWithScores(genPlayerId(), "Rashid",    "GT",  "MDRE", m1Scores(52));
    seedPlayerWithScores(genPlayerId(), "Siraj",     "GT",  "MDRE", m1Scores(10));
    seedPlayerWithScores(genPlayerId(), "C. Green",  "KKR", "MDRE", m1m2Scores(38, 14));

    // HJCI
    seedPlayerWithScores(genPlayerId(), "Sudarshan", "GT",  "HJCI", m1Scores(25));
    seedPlayerWithScores(genPlayerId(), "Suryo",     "MI",  "HJCI", m1Scores(32));
    seedPlayerWithScores(genPlayerId(), "Axar",      "DC",  "HJCI", m1Scores(52));
    seedPlayerWithScores(genPlayerId(), "Noor",      "CSK", "HJCI", m1Scores(5));
    seedPlayerWithScores(genPlayerId(), "K. Pandya", "RCB", "HJCI", m1Scores(0));

    // PUH
    seedPlayerWithScores(genPlayerId(), "Surayvanshi",  "RR",  "PUH", m1Scores(116));
    seedPlayerWithScores(genPlayerId(), "Tilak",         "MI",  "PUH", m1Scores(58));
    seedPlayerWithScores(genPlayerId(), "P. Arya",       "PK",  "PUH", m1Scores(17));
    seedPlayerWithScores(genPlayerId(), "Arshdeep",      "PK",  "PUH", m1Scores(27));
    seedPlayerWithScores(genPlayerId(), "Raghuvanshi",   "KKR", "PUH", m1m2Scores(105, 106));

    // MEH
    seedPlayerWithScores(genPlayerId(), "Jaishwal",  "RR",  "MEH", m1Scores(72));
    seedPlayerWithScores(genPlayerId(), "T. Head",   "SRH", "MEH", m1m2Scores(23, 102));
    seedPlayerWithScores(genPlayerId(), "Narine",    "KKR", "MEH", m1m2Scores(38, 34));
    seedPlayerWithScores(genPlayerId(), "Klassen",   "SRH", "MEH", m1m2Scores(71, 88));
    seedPlayerWithScores(genPlayerId(), "F. Allen",  "KKR", "MEH", m1m2Scores(87, 64));

    // HDR
    seedPlayerWithScores(genPlayerId(), "Kohli",       "RCB", "HDR", m1Scores(145));
    seedPlayerWithScores(genPlayerId(), "Gaikwad",     "CSK", "HDR", m1Scores(10));
    seedPlayerWithScores(genPlayerId(), "Pant",        "LSG", "HDR", m1Scores(23));
    seedPlayerWithScores(genPlayerId(), "Chakarvati",  "KKR", "HDR", m1m2Scores(5, 15));
    seedPlayerWithScores(genPlayerId(), "Nitish Rana", "DC",  "HDR", m1Scores(33));

    // NIF
    seedPlayerWithScores(genPlayerId(), "Samson",  "CSK", "NIF", m1Scores(14));
    seedPlayerWithScores(genPlayerId(), "Salt",    "RCB", "NIF", m1Scores(48));
    seedPlayerWithScores(genPlayerId(), "Hardik",  "MI",  "NIF", m1Scores(77));
    seedPlayerWithScores(genPlayerId(), "Shami",   "LSG", "NIF", m1Scores(49));
    seedPlayerWithScores(genPlayerId(), "Stoinis", "PK",  "NIF", m1Scores(2));

    // MYD
    seedPlayerWithScores(genPlayerId(), "S. Iyer",   "PK",  "MYD", m1Scores(46));
    seedPlayerWithScores(genPlayerId(), "Bumrah",    "MI",  "MYD", m1Scores(7));
    seedPlayerWithScores(genPlayerId(), "Pooran",    "LSG", "MYD", m1Scores(16));
    seedPlayerWithScores(genPlayerId(), "R. Jadeja", "RR",  "MYD", m1Scores(85));
    seedPlayerWithScores(genPlayerId(), "D. Brevis", "CSK", "MYD", m1Scores(0));

    // PRRR
    seedPlayerWithScores(genPlayerId(), "Gill",     "GT",  "PRRR", m1Scores(89));
    seedPlayerWithScores(genPlayerId(), "Rohit",    "MI",  "PRRR", m1Scores(160));
    seedPlayerWithScores(genPlayerId(), "Markram",  "LSG", "PRRR", m1Scores(27));
    seedPlayerWithScores(genPlayerId(), "Mahtre",   "CSK", "PRRR", m1Scores(2));
    seedPlayerWithScores(genPlayerId(), "Rahane",   "KKR", "PRRR", m1m2Scores(125, 20));

    // BAY
    seedPlayerWithScores(genPlayerId(), "I. Kishan", "SRH", "BAY", m1m2Scores(164, 46));
    seedPlayerWithScores(genPlayerId(), "Buttler",   "GT",  "BAY", m1Scores(78));
    seedPlayerWithScores(genPlayerId(), "P. Singh",  "PK",  "BAY", m1Scores(77));
    seedPlayerWithScores(genPlayerId(), "Boult",     "MI",  "BAY", m1Scores(11));
    seedPlayerWithScores(genPlayerId(), "Stubb",     "DC",  "BAY", m1Scores(81));

    // VAJ
    seedPlayerWithScores(genPlayerId(), "K.L. Rahul", "DC",  "VAJ", m1Scores(10));
    seedPlayerWithScores(genPlayerId(), "M. Marsh",   "LSG", "VAJ", m1Scores(69));
    seedPlayerWithScores(genPlayerId(), "Parag",      "RR",  "VAJ", m1Scores(28));
    seedPlayerWithScores(genPlayerId(), "Dube",       "CSK", "VAJ", m1Scores(16));
    seedPlayerWithScores(genPlayerId(), "Hetmyer",    "RR",  "VAJ", m1Scores(10));
  };

  if (not seeded) {
    seed();
    seeded := true;
  };

  // ─── Team functions ───────────────────────────────────────────────────────

  public query func getTeams() : async [Team] {
    Iter.toArray(teams.vals())
  };

  public func addTeam(id : Text, name : Text) : async Result.Result<Team, Text> {
    switch (teams.get(id)) {
      case (?_) { #err("Team ID already exists") };
      case null {
        let team : Team = { id = id; name = name; playerIds = [] };
        teams.put(id, team);
        #ok(team)
      };
    }
  };

  public func updateTeam(id : Text, name : Text) : async Result.Result<Team, Text> {
    switch (teams.get(id)) {
      case null { #err("Team not found") };
      case (?team) {
        let updated : Team = { id = team.id; name = name; playerIds = team.playerIds };
        teams.put(id, updated);
        #ok(updated)
      };
    }
  };

  public func deleteTeam(id : Text) : async Result.Result<(), Text> {
    switch (teams.get(id)) {
      case null { #err("Team not found") };
      case (?team) {
        for (pid in team.playerIds.vals()) {
          players.delete(pid);
        };
        teams.delete(id);
        #ok(())
      };
    }
  };

  // ─── Player functions ─────────────────────────────────────────────────────

  public query func getPlayers() : async [Player] {
    Iter.toArray(players.vals())
  };

  public func addPlayer(name : Text, iplTeam : Text, fantasyTeamId : Text) : async Result.Result<Player, Text> {
    let pid = genPlayerId();
    let p : Player = {
      id            = pid;
      name          = name;
      iplTeam       = iplTeam;
      fantasyTeamId = fantasyTeamId;
      scores        = zeroScores();
    };
    players.put(pid, p);
    addPlayerToTeam(fantasyTeamId, pid);
    #ok(p)
  };

  public func updatePlayer(id : Text, name : Text, iplTeam : Text, fantasyTeamId : Text) : async Result.Result<Player, Text> {
    switch (players.get(id)) {
      case null { #err("Player not found") };
      case (?p) {
        if (p.fantasyTeamId != fantasyTeamId) {
          removePlayerFromTeam(p.fantasyTeamId, id);
          addPlayerToTeam(fantasyTeamId, id);
        };
        let updated : Player = {
          id            = p.id;
          name          = name;
          iplTeam       = iplTeam;
          fantasyTeamId = fantasyTeamId;
          scores        = p.scores;
        };
        players.put(id, updated);
        #ok(updated)
      };
    }
  };

  public func deletePlayer(id : Text) : async Result.Result<(), Text> {
    switch (players.get(id)) {
      case null { #err("Player not found") };
      case (?p) {
        removePlayerFromTeam(p.fantasyTeamId, id);
        players.delete(id);
        #ok(())
      };
    }
  };

  public func updateMatchScore(playerId : Text, matchIndex : Int, score : Int) : async Result.Result<Player, Text> {
    switch (players.get(playerId)) {
      case null { #err("Player not found") };
      case (?p) {
        if (matchIndex < 0 or matchIndex > 15) {
          return #err("Match index must be 0-15");
        };
        let idx = Int.abs(matchIndex);
        let newScores = Array.tabulate(16, func(i : Nat) : Int {
          if (i == idx) { score } else { p.scores[i] }
        });
        let updated : Player = {
          id            = p.id;
          name          = p.name;
          iplTeam       = p.iplTeam;
          fantasyTeamId = p.fantasyTeamId;
          scores        = newScores;
        };
        players.put(playerId, updated);
        #ok(updated)
      };
    }
  };
}
