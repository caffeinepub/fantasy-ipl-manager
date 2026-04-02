import type { Principal } from "@icp-sdk/core/principal";

export interface Some<T> {
  __kind__: "Some";
  value: T;
}
export interface None {
  __kind__: "None";
}
export type Option<T> = Some<T> | None;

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

export interface backendInterface {
  getTeams(): Promise<Team[]>;
  addTeam(id: string, name: string): Promise<Result<Team, string>>;
  updateTeam(id: string, name: string): Promise<Result<Team, string>>;
  deleteTeam(id: string): Promise<Result<null, string>>;

  getPlayers(): Promise<Player[]>;
  addPlayer(name: string, iplTeam: string, fantasyTeamId: string): Promise<Result<Player, string>>;
  updatePlayer(id: string, name: string, iplTeam: string, fantasyTeamId: string): Promise<Result<Player, string>>;
  deletePlayer(id: string): Promise<Result<null, string>>;
  updateMatchScore(playerId: string, matchIndex: bigint, score: bigint): Promise<Result<Player, string>>;
}
