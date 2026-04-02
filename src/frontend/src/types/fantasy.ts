export interface Team {
  id: string;
  name: string;
  playerIds: string[];
}

export interface Player {
  id: string;
  name: string;
  iplTeam: string;
  fantasyTeamId: string;
  scores: bigint[];
}

export type Result<T, E> =
  | { __kind__: "Ok"; value: T }
  | { __kind__: "Err"; value: E };

export interface FantasyData {
  teams: Team[];
  players: Player[];
}
