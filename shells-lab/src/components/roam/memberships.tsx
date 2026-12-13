"use client";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { MEMBERSHIPS } from "@/lib/fixture";
import { roam, useRoam } from "@/lib/store";

// Chips only. No balance is asked for here: a card or member price is checked on the stay, on the card's own site.
export function Memberships() {
  const s = useRoam();
  return (
    <Sheet open={s.membersOpen} onOpenChange={(o) => roam.members({ membersOpen: o })}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader><SheetTitle className="font-heading text-2xl">Cards and memberships</SheetTitle>
          <SheetDescription className="sr-only">Tap the ones you have.</SheetDescription></SheetHeader>
        <div className="flex flex-col gap-5 overflow-y-auto px-4 pb-6">
          <ToggleGroup type="multiple" variant="outline" spacing={2} className="flex-wrap" aria-label="Cards and memberships" value={s.members}
            onValueChange={(v) => roam.members({ members: v, membersUndecided: v.length ? false : s.membersUndecided })}>
            {MEMBERSHIPS.map((m) => <ToggleGroupItem key={m} value={m} className="h-11 px-4">{m}</ToggleGroupItem>)}
          </ToggleGroup>
          <Toggle pressed={s.membersUndecided} onPressedChange={(p) => roam.members({ membersUndecided: p, members: p ? [] : s.members })}
            className="h-11 w-fit border border-dashed px-4 text-muted-foreground">Not decided yet</Toggle>
        </div>
      </SheetContent>
    </Sheet>
  );
}
