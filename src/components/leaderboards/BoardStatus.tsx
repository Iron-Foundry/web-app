/** What a leaderboard shows while its records load, or when they do not load. */
export function BoardStatus({ hasFailed }: { hasFailed: boolean }): React.ReactElement {
  return hasFailed
    ? <p role="alert" className="text-muted-foreground">The leaderboard did not load. Refresh the page to try again.</p>
    : <p role="status" className="text-muted-foreground">Loading...</p>;
}
