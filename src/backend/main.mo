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

  func seedPlayer(pid : Text, pname : Text, iplTeam : Text, fantasyTeamId : Text) {
    let p : Player = {
      id            = pid;
      name          = pname;
      iplTeam       = iplTeam;
      fantasyTeamId = fantasyTeamId;
      scores        = zeroScores();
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

    seedPlayer(genPlayerId(), "Rashid Khan",           "GT",   "MDRE");
    seedPlayer(genPlayerId(), "Mohammed Siraj",        "RCB",  "MDRE");
    seedPlayer(genPlayerId(), "Cameron Green",         "MI",   "MDRE");
    seedPlayer(genPlayerId(), "Sai Sudarshan",         "GT",   "MDRE");
    seedPlayer(genPlayerId(), "Surya Kumar Yadav",     "MI",   "MDRE");

    seedPlayer(genPlayerId(), "Sunil Narine",          "KKR",  "MEH");
    seedPlayer(genPlayerId(), "Virat Kohli",           "RCB",  "MEH");
    seedPlayer(genPlayerId(), "Heinrich Klaasen",      "SRH",  "MEH");
    seedPlayer(genPlayerId(), "Finn Allen",            "RCB",  "MEH");
    seedPlayer(genPlayerId(), "Ruturaj Gaikwad",       "CSK",  "MEH");

    seedPlayer(genPlayerId(), "Shubman Gill",          "GT",   "HJCI");
    seedPlayer(genPlayerId(), "Jasprit Bumrah",        "MI",   "HJCI");
    seedPlayer(genPlayerId(), "Trent Boult",           "RR",   "HJCI");
    seedPlayer(genPlayerId(), "Yashasvi Jaiswal",      "RR",   "HJCI");
    seedPlayer(genPlayerId(), "KL Rahul",              "LSG",  "HJCI");

    seedPlayer(genPlayerId(), "Rohit Sharma",          "MI",   "PUH");
    seedPlayer(genPlayerId(), "Hardik Pandya",         "MI",   "PUH");
    seedPlayer(genPlayerId(), "Rishabh Pant",          "DC",   "PUH");
    seedPlayer(genPlayerId(), "Ravindra Jadeja",       "CSK",  "PUH");
    seedPlayer(genPlayerId(), "Yuzvendra Chahal",      "RR",   "PUH");

    seedPlayer(genPlayerId(), "MS Dhoni",              "CSK",  "HDR");
    seedPlayer(genPlayerId(), "Pat Cummins",           "SRH",  "HDR");
    seedPlayer(genPlayerId(), "Travis Head",           "SRH",  "HDR");
    seedPlayer(genPlayerId(), "Abhishek Sharma",       "SRH",  "HDR");
    seedPlayer(genPlayerId(), "Nitish Reddy",          "SRH",  "HDR");

    seedPlayer(genPlayerId(), "David Warner",          "DC",   "NIF");
    seedPlayer(genPlayerId(), "Axar Patel",            "DC",   "NIF");
    seedPlayer(genPlayerId(), "Mitchell Starc",        "KKR",  "NIF");
    seedPlayer(genPlayerId(), "Andre Russell",         "KKR",  "NIF");
    seedPlayer(genPlayerId(), "Quinton de Kock",       "KKR",  "NIF");

    seedPlayer(genPlayerId(), "Faf du Plessis",        "RCB",  "MYD");
    seedPlayer(genPlayerId(), "Glenn Maxwell",         "RCB",  "MYD");
    seedPlayer(genPlayerId(), "Dinesh Karthik",        "RCB",  "MYD");
    seedPlayer(genPlayerId(), "Harshal Patel",         "RCB",  "MYD");
    seedPlayer(genPlayerId(), "Mohammed Azharuddeen",  "RCB",  "MYD");

    seedPlayer(genPlayerId(), "Jos Buttler",           "RR",   "PRRR");
    seedPlayer(genPlayerId(), "Sanju Samson",          "RR",   "PRRR");
    seedPlayer(genPlayerId(), "Shimron Hetmyer",       "RR",   "PRRR");
    seedPlayer(genPlayerId(), "Devdutt Padikkal",      "RR",   "PRRR");
    seedPlayer(genPlayerId(), "Sandeep Sharma",        "RR",   "PRRR");

    seedPlayer(genPlayerId(), "Shikhar Dhawan",        "PBKS", "BAY");
    seedPlayer(genPlayerId(), "Liam Livingstone",      "PBKS", "BAY");
    seedPlayer(genPlayerId(), "Sam Curran",            "PBKS", "BAY");
    seedPlayer(genPlayerId(), "Arshdeep Singh",        "PBKS", "BAY");
    seedPlayer(genPlayerId(), "Jonny Bairstow",        "PBKS", "BAY");

    seedPlayer(genPlayerId(), "Nicholas Pooran",       "LSG",  "VAJ");
    seedPlayer(genPlayerId(), "Marcus Stoinis",        "LSG",  "VAJ");
    seedPlayer(genPlayerId(), "Krunal Pandya",         "LSG",  "VAJ");
    seedPlayer(genPlayerId(), "Ravi Bishnoi",          "LSG",  "VAJ");
    seedPlayer(genPlayerId(), "Avesh Khan",            "LSG",  "VAJ");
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
