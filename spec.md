# Fantasy IPL Manager

## Current State
New project. No existing application code. Scaffolded Motoko actor stub and empty React frontend.

## Requested Changes (Diff)

### Add
- Full Motoko backend with stable storage for teams, players, and match scores (M1–M16)
- Seed data: 10 fantasy teams, 50 players (5 per team) with IPL team associations
- Backend CRUD: addTeam, updateTeam, deleteTeam, getTeams, addPlayer, updatePlayer, deletePlayer, getPlayers, updateMatchScore
- React SPA with 4 tabs: Leaderboard, Teams, Players, Admin Match Scores
- Leaderboard: ranked table sorted by total team score, gold trophy on rank #1
- Teams tab: grid of 10 cards with player roster, edit (rename) and delete per card, add new team button, search bar
- Players tab: table of 50 players with columns Name/IPL Team/Fantasy Team/Total Points, search, add, edit (modal), delete
- Admin Match Scores tab: editable grid rows=players cols=M1–M16 with inline editing, row totals, search/filter
- IPL dark aesthetic: #0a0a1a background, gold #FFD700, royal blue #1a3a8f, purple #7c3aed, navy card #0f172a, white text
- Glowing borders and gradient highlights on cards
- Toast notifications for all save/delete actions
- Loading states on backend fetch
- localStorage cache layer for instant UI updates
- Numeric-only inputs for match scores

### Modify
- Replace scaffolded Motoko actor with full implementation
- Replace empty React app with full Fantasy IPL SPA

### Remove
- Nothing to remove (new project)

## Implementation Plan
1. Write Motoko actor with stable HashMap for teams and players; expose query/update functions for all CRUD ops; include seeding logic on empty state
2. Generate backend bindings (backend.d.ts)
3. Build React frontend:
   - App shell with tab navigation and IPL dark theme
   - Leaderboard component
   - Teams component with cards, search, add/edit/delete
   - Players component with table, search, modal edit, add/delete
   - AdminScores component with editable grid
   - Custom hooks for backend integration + localStorage caching
   - Toast notification system
   - Loading skeletons
