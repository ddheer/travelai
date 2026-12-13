"use client";
import { ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { MEMBERSHIPS } from "@/lib/fixture";
import { roam, useRoam } from "@/lib/store";

// Chips only. Nothing typed here is stored; it lives in memory for this page.
export function Memberships() {
  const s = useRoam();
  return (
    <Sheet open={s.membersOpen} onOpenChange={(o) => roam.members({ membersOpen: o })}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader><SheetTitle className="font-heading text-2xl">Cards and memberships</SheetTitle>
          <SheetDescription>Tap the ones you have.</SheetDescription></SheetHeader>
        <div className="flex flex-col gap-5 overflow-y-auto px-4 pb-6">
          <ToggleGroup type="multiple" variant="outline" spacing={2} className="flex-wrap" aria-label="Cards and memberships" value={s.members}
            onValueChange={(v) => roam.members({ members: v, membersUndecided: v.length ? false : s.membersUndecided })}>
            {MEMBERSHIPS.map((m) => <ToggleGroupItem key={m} value={m} className="h-11 px-4">{m}</ToggleGroupItem>)}
          </ToggleGroup>
          <Toggle pressed={s.membersUndecided} onPressedChange={(p) => roam.members({ membersUndecided: p, members: p ? [] : s.members })}
            className="h-11 w-fit border border-dashed px-4 text-muted-foreground">Not decided yet</Toggle>
          {s.members.length > 0 && (
            <Collapsible>
              <CollapsibleTrigger className="group flex h-11 items-center gap-1.5 text-sm text-muted-foreground">
                Points balance (optional)<ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" aria-hidden />
              </CollapsibleTrigger>
              <CollapsibleContent className="flex flex-col gap-3 pt-2">
                {s.members.map((m) => (
                  <div key={m} className="grid grid-cols-[1fr_8rem] items-center gap-3">
                    <Label htmlFor={"pts-" + m} className="text-sm font-normal">{m}</Label>
                    <Input id={"pts-" + m} inputMode="numeric" placeholder="Points" className="num h-11" />
                  </div>
                ))}
              </CollapsibleContent>
            </Collapsible>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
