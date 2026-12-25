/** The emblem of a team, or an empty square for a team without one. */
export function TeamIcon({ team, className }: { team: { name: string; icon_url: string | null }; className: string }): React.ReactElement {
  return team.icon_url ? (
    <img src={team.icon_url} alt={`${team.name} team icon`} className={`${className} rounded object-contain shrink-0`} />
  ) : (
    <div role="img" aria-label={`${team.name} has no icon`} className={`${className} rounded bg-muted shrink-0`} />
  );
}
