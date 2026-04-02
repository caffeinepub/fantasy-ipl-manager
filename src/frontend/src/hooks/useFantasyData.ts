import { useCallback, useEffect, useRef, useState } from "react";
import { INITIAL_PLAYERS, INITIAL_TEAMS } from "../data/initialData";
import type { Player, Team } from "../types/fantasy";
import { useActor } from "./useActor";

const LS_TEAMS_KEY = "fantasy_ipl_teams";
const LS_PLAYERS_KEY = "fantasy_ipl_players";

function loadFromLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    // Parse with bigint revival for scores
    return JSON.parse(raw, (k, v) => {
      if (k === "scores" && Array.isArray(v)) {
        return v.map((s: string | number) => BigInt(s));
      }
      return v;
    }) as T;
  } catch {
    return fallback;
  }
}

function saveToLS<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function generateId(): string {
  return `p${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function useFantasyData() {
  const { actor, isFetching: actorFetching } = useActor();
  const [teams, setTeams] = useState<Team[]>(() =>
    loadFromLS<Team[]>(LS_TEAMS_KEY, INITIAL_TEAMS),
  );
  const [players, setPlayers] = useState<Player[]>(() =>
    loadFromLS<Player[]>(LS_PLAYERS_KEY, INITIAL_PLAYERS),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [savingRows, setSavingRows] = useState<Set<string>>(new Set());
  const bootstrapped = useRef(false);

  // Persist to localStorage whenever data changes
  useEffect(() => {
    saveToLS(LS_TEAMS_KEY, teams);
  }, [teams]);

  useEffect(() => {
    saveToLS(LS_PLAYERS_KEY, players);
  }, [players]);

  // Attempt backend sync on actor ready
  useEffect(() => {
    if (!actor || actorFetching || bootstrapped.current) return;
    bootstrapped.current = true;

    const fetchAll = async () => {
      setIsLoading(true);
      try {
        const [backendTeams, backendPlayers] = await Promise.all([
          (actor as any).getTeams?.() as Promise<Team[]> | undefined,
          (actor as any).getPlayers?.() as Promise<Player[]> | undefined,
        ]);
        if (backendTeams && backendTeams.length > 0) {
          setTeams(backendTeams);
        }
        if (backendPlayers && backendPlayers.length > 0) {
          setPlayers(backendPlayers);
        }
      } catch {
        // Backend not seeded yet or unavailable - use localStorage data
      } finally {
        setIsLoading(false);
      }
    };

    fetchAll();
  }, [actor, actorFetching]);

  // ---- Teams ----
  const addTeam = useCallback(
    async (
      id: string,
      name: string,
    ): Promise<{ ok: boolean; error?: string }> => {
      if (teams.find((t) => t.id === id)) {
        return { ok: false, error: `Team ID "${id}" already exists` };
      }
      const newTeam: Team = { id, name, playerIds: [] };
      setTeams((prev) => [...prev, newTeam]);
      try {
        await (actor as any)?.addTeam?.(id, name);
      } catch {
        // local-only
      }
      return { ok: true };
    },
    [actor, teams],
  );

  const updateTeam = useCallback(
    async (
      id: string,
      name: string,
    ): Promise<{ ok: boolean; error?: string }> => {
      setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, name } : t)));
      try {
        await (actor as any)?.updateTeam?.(id, name);
      } catch {
        // local-only
      }
      return { ok: true };
    },
    [actor],
  );

  const deleteTeam = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      setTeams((prev) => prev.filter((t) => t.id !== id));
      setPlayers((prev) => prev.filter((p) => p.fantasyTeamId !== id));
      try {
        await (actor as any)?.deleteTeam?.(id);
      } catch {
        // local-only
      }
      return { ok: true };
    },
    [actor],
  );

  // ---- Players ----
  const addPlayer = useCallback(
    async (
      name: string,
      iplTeam: string,
      fantasyTeamId: string,
    ): Promise<{ ok: boolean; error?: string; player?: Player }> => {
      const id = generateId();
      const newPlayer: Player = {
        id,
        name,
        iplTeam,
        fantasyTeamId,
        scores: Array(16).fill(0n),
      };
      setPlayers((prev) => [...prev, newPlayer]);
      setTeams((prev) =>
        prev.map((t) =>
          t.id === fantasyTeamId
            ? { ...t, playerIds: [...t.playerIds, id] }
            : t,
        ),
      );
      try {
        await (actor as any)?.addPlayer?.(name, iplTeam, fantasyTeamId);
      } catch {
        // local-only
      }
      return { ok: true, player: newPlayer };
    },
    [actor],
  );

  const updatePlayer = useCallback(
    async (
      id: string,
      name: string,
      iplTeam: string,
      fantasyTeamId: string,
    ): Promise<{ ok: boolean; error?: string }> => {
      setPlayers((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, name, iplTeam, fantasyTeamId } : p,
        ),
      );
      // Update team playerIds if fantasyTeamId changed
      const oldPlayer = players.find((p) => p.id === id);
      if (oldPlayer && oldPlayer.fantasyTeamId !== fantasyTeamId) {
        setTeams((prev) =>
          prev.map((t) => {
            if (t.id === oldPlayer.fantasyTeamId) {
              return {
                ...t,
                playerIds: t.playerIds.filter((pid) => pid !== id),
              };
            }
            if (t.id === fantasyTeamId) {
              return { ...t, playerIds: [...t.playerIds, id] };
            }
            return t;
          }),
        );
      }
      try {
        await (actor as any)?.updatePlayer?.(id, name, iplTeam, fantasyTeamId);
      } catch {
        // local-only
      }
      return { ok: true };
    },
    [actor, players],
  );

  const deletePlayer = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      setPlayers((prev) => prev.filter((p) => p.id !== id));
      setTeams((prev) =>
        prev.map((t) => ({
          ...t,
          playerIds: t.playerIds.filter((pid) => pid !== id),
        })),
      );
      try {
        await (actor as any)?.deletePlayer?.(id);
      } catch {
        // local-only
      }
      return { ok: true };
    },
    [actor],
  );

  const updateMatchScore = useCallback(
    async (
      playerId: string,
      matchIndex: number,
      score: number,
    ): Promise<{ ok: boolean; error?: string }> => {
      setSavingRows((prev) => new Set(prev).add(playerId));
      setPlayers((prev) =>
        prev.map((p) => {
          if (p.id !== playerId) return p;
          const newScores = [...p.scores];
          newScores[matchIndex] = BigInt(score);
          return { ...p, scores: newScores };
        }),
      );
      try {
        await (actor as any)?.updateMatchScore?.(
          playerId,
          BigInt(matchIndex),
          BigInt(score),
        );
      } catch {
        // local-only
      } finally {
        setSavingRows((prev) => {
          const next = new Set(prev);
          next.delete(playerId);
          return next;
        });
      }
      return { ok: true };
    },
    [actor],
  );

  // Derived: team total score
  const getTeamScore = useCallback(
    (teamId: string): number => {
      const teamPlayers = players.filter((p) => p.fantasyTeamId === teamId);
      return teamPlayers.reduce(
        (sum, p) => sum + p.scores.reduce((s, v) => s + Number(v), 0),
        0,
      );
    },
    [players],
  );

  const getPlayerTotal = useCallback(
    (player: Player): number =>
      player.scores.reduce((s, v) => s + Number(v), 0),
    [],
  );

  return {
    teams,
    players,
    isLoading: isLoading || actorFetching,
    savingRows,
    addTeam,
    updateTeam,
    deleteTeam,
    addPlayer,
    updatePlayer,
    deletePlayer,
    updateMatchScore,
    getTeamScore,
    getPlayerTotal,
  };
}
