import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { getAccounts } from "@/api/accounts";
import { AreaNote } from "@/components/members/AreaHead";
import { YearlyGoalsCard } from "@/components/profile/YearlyGoalsCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { YearSlider } from "./GoalControls";
import { thisYear, yearsOf } from "./goalLists";

/** The goal editor of the profile page, for this year and the years after it. */
function EditorDialog({ year, onClose }: { year: number; onClose: () => void }): React.ReactElement {
  const { data: accounts, isError } = useQuery({ queryKey: queryKeys.members.accounts(), queryFn: getAccounts, staleTime: 300_000 });
  const [picked, setPicked] = useState(Math.max(year, thisYear()));
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="fb-dialog cg-editor sm:max-w-2xl" aria-describedby={undefined}>
        <DialogHeader><DialogTitle className="font-rs-bold text-2xl">Your goals</DialogTitle></DialogHeader>
        {!accounts && <AreaNote>{isError ? "Your accounts could not be loaded. Try again later." : "Loading..."}</AreaNote>}
        {accounts?.length === 0 && <AreaNote>Link your RSN on your <Link to="/members/profile">profile</Link> first.</AreaNote>}
        {!!accounts?.length && <><YearSlider years={yearsOf([])} year={picked} onYear={setPicked} /><YearlyGoalsCard accounts={accounts} year={picked} /></>}
      </DialogContent>
    </Dialog>
  );
}

/** Opens the goal editor. A visitor goes to the login page first. */
export function AddGoal({ year }: { year: number }): React.ReactElement {
  const { user } = useAuth();
  const [isOpen, setOpen] = useState(false);
  if (!user) return <Button asChild><Link to="/login">Log in to add a goal</Link></Button>;
  return <><Button onClick={() => setOpen(true)}>Add a goal</Button>{isOpen && <EditorDialog year={year} onClose={() => setOpen(false)} />}</>;
}
