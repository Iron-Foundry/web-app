import { useState } from "react";
import { KeyRound } from "lucide-react";
import { npcImageUrl } from "@/api/osrsAssets";
import { KOVAC_AT_WORK } from "@/components/lava/forgePlans";
import { createForge } from "@/components/lava/forgeScene";
import { HotTitle } from "@/components/lava/HotTitle";
import { LavaPage } from "@/components/lava/LavaPage";
import { DiscordIcon } from "@/components/layout/FooterIcons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStageScene } from "@/hooks/useStageScene";
import { cn } from "@/lib/utils";
import { useSignIn, type SignIn } from "./useSignIn";

const LABEL = "Kovac, the giant smith, in the Giants' Foundry";
const KOVAC_STILL = npcImageUrl(11472);

/** The 3D forge. A browser without WebGL gets the still of Kovac, so the page always signs a member in. */
function Forge(): React.ReactElement {
  const [hasSmith, setSmith] = useState(true);
  const { host, hasFailed } = useStageScene((box) => createForge(box, KOVAC_AT_WORK, LABEL, setSmith), "forge");
  const showsStill = hasFailed || !hasSmith;
  return (
    <div className="login-forge">
      <div ref={host} className={cn("absolute inset-0", showsStill && "invisible")} />
      {showsStill && <img src={KOVAC_STILL} alt={LABEL} />}
    </div>
  );
}

function DiscordWay({ openDiscord }: SignIn): React.ReactElement {
  return (
    <section className="login-way">
      <h2 className="font-rs-bold">Discord</h2>
      <p>One-click login with your Discord account. You must be a member of the Iron Foundry server.</p>
      <Button size="lg" onClick={openDiscord} className="login-discord"><DiscordIcon />Login with Discord</Button>
    </section>
  );
}

function KeyWay({ apiKey, setApiKey, error, isSubmitting, submitKey }: SignIn): React.ReactElement {
  return (
    <section className="login-way">
      <h2 className="font-rs-bold">API Key</h2>
      <p>Run <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">/userkey action:'new'</code> to request one on Discord.</p>
      <form onSubmit={(event) => void submitKey(event)}>
        <label className="text-sm text-muted-foreground">
          Key
          <Input type="password" placeholder="your-key-here" value={apiKey} onChange={(event) => setApiKey(event.target.value)} aria-invalid={error !== null} required />
        </label>
        <Button type="submit" variant="outline" disabled={isSubmitting}><KeyRound />{isSubmitting ? "Logging in…" : "Login"}</Button>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </form>
    </section>
  );
}

function SignInWays(): React.ReactElement {
  const signIn = useSignIn();
  return (
    <>
      <HotTitle words={["Sign", "In"]} />
      <DiscordWay {...signIn} />
      <KeyWay {...signIn} />
      <p className="login-note text-sm text-muted-foreground">Only members of the Iron Foundry clan Discord can access the member area.</p>
    </>
  );
}

/** The way in at the left, and Kovac large on a basalt floor at the right. On the way back from Discord it shows the title alone. */
export function LoginPage({ isReturning = false }: { isReturning?: boolean }): React.ReactElement {
  return (
    <LavaPage name="login">
      <div className="lava-inner login-stage has-forge is-close">
        <Forge />
        <div className="login-column">{isReturning ? <HotTitle words={["Logging", "in…"]} /> : <SignInWays />}</div>
      </div>
    </LavaPage>
  );
}
