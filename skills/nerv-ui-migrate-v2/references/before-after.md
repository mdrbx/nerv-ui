# NERV-UI v1 → v2 Concrete Before / After Migration Recipes

## 1. Root Layout (Next.js App Router)

### Before (v1.0.8)
```tsx
// app/layout.tsx
import { ThemeProvider, ToastContainer } from "@mdrbx/nerv-ui";
import "@mdrbx/nerv-ui/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <ToastContainer />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### After (v2.0.0: Standalone CSS, SSR Hydration)
```tsx
// app/layout.tsx (Server Component)
import Script from "next/script";
import { getNervThemeInitScript } from "@mdrbx/nerv-ui/server";
import "@mdrbx/nerv-ui/styles.css";
import { AppShell } from "./AppShell";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="nerv-theme-init" strategy="beforeInteractive">
          {getNervThemeInitScript({ storageKey: "my-app", defaultTheme: "original" })}
        </Script>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
```

```tsx
// app/AppShell.tsx
"use client";
import { NervShell, NervTooltipProvider, NervToastProvider } from "@mdrbx/nerv-ui";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <NervShell defaultTheme="original" persistKey="my-app" grid scanlines fxShortcut>
      <NervTooltipProvider>
        <NervToastProvider>{children}</NervToastProvider>
      </NervTooltipProvider>
    </NervShell>
  );
}
```

---

## 2. Forms, Dialogs & Classified Overlay (Boolean Inversion!)

### Before (v1.0.8)
```tsx
import {
  InputField,
  SelectMenu,
  Toggle,
  ClassifiedOverlay,
  Accordion,
  AccordionItem,
  useToast,
} from "@mdrbx/nerv-ui";

const { addToast } = useToast();

<InputField label="CALLSIGN" color="orange" />
<SelectMenu label="SECTOR" options={opts} value={val} onChange={setVal} />
<Toggle label="ARM" checked={armed} onChange={setArmed} />
<ClassifiedOverlay isUnlocked={authorized} text="TOP SECRET">
  <SecretData />
</ClassifiedOverlay>
<Accordion>
  <AccordionItem id="a" title="MAGI">Details</AccordionItem>
</Accordion>
```

### After (v2.0.0)
```tsx
import {
  Input,
  Select,
  Switch,
  ClassifiedOverlay,
  Accordion,
  useNervToast,
} from "@mdrbx/nerv-ui";

const toast = useNervToast();
// toast.add({ title: "COMMITTED", description: "MAGI updated.", tone: "nominal" });

<Input label="CALLSIGN" />
<Select label="SECTOR" options={opts} value={val} onValueChange={(v) => v && setVal(v)} />
<Switch label="ARM" checked={armed} onCheckedChange={setArmed} />
{/* NOTE: isUnlocked -> locked (INVERTED!) */}
<ClassifiedOverlay locked={!authorized} classification="TOP SECRET">
  <SecretData />
</ClassifiedOverlay>
<Accordion items={[{ value: "a", title: "MAGI", content: "Details" }]} />
```

---

## 3. Telemetry, MAGI & Real-Time Instruments

### Before (v1.0.8)
```tsx
import {
  MagiSystemPanel,
  SyncRatioChart,
  CountdownTimer,
  TerminalDisplay,
  PatternAlert,
  StatusStamp,
  SeeleMonolith,
  PilotCard,
} from "@mdrbx/nerv-ui";

<MagiSystemPanel votes={{ melchior: "ACCEPT", balthasar: "ACCEPT", casper: "DENY" }} />
<SyncRatioChart />
<CountdownTimer initialSeconds={300} />
<TerminalDisplay lines={["MAGI ONLINE", "SYNC OK"]} typewriter />
<PatternAlert bloodType="BLUE" designation="ANGEL-05" />
<StatusStamp text="REFUSED" rotation={-5} repeat />
<SeeleMonolith id={1} isSpeaking />
<PilotCard code="EVA-01" name="OPERATOR 01" syncRatio={82} />
```

### After (v2.0.0)
```tsx
import {
  SystemMap,
  SyncBlock,
  Countdown,
  TerminalConsole,
  PatternSpectrum,
  StatusStamp,
  SeeleMonolith,
  UnitDossier,
} from "@mdrbx/nerv-ui";

<SystemMap
  mode="triad"
  triadNodes={[
    { id: "balthasar", name: "BALTHASAR-2", role: "MOTHER", state: "accepted" },
    { id: "melchior", name: "MELCHIOR-1", role: "SCIENTIST", state: "accepted" },
    { id: "casper", name: "CASPER-3", role: "WOMAN", state: "rejected" },
  ]}
/>
<SyncBlock scenario="drift" channelCount={6} />
<Countdown initialSeconds={300} />
<TerminalConsole
  interactive={false}
  typewriter
  lines={[
    { id: "1", text: "MAGI ONLINE", tone: "nominal" },
    { id: "2", text: "SYNC OK", tone: "info" },
  ]}
/>
<PatternSpectrum pattern="blue" designation="ANGEL-05" cameraPlaque />
<StatusStamp text="REFUSED" rotateDeg={-5} repeat />
<SeeleMonolith number={1} speaking />
<UnitDossier code="EVA-01" name="OPERATOR 01" syncRatio={82} />
```
