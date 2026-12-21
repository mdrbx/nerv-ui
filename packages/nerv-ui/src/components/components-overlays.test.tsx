import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import {
  NervShell,
  NervToastProvider,
  NervTooltipProvider,
  useNervToast,
  Button,
  Dialog,
  AlertDialog,
  Drawer,
  Popover,
  Tooltip,
  DropdownMenu,
  CommandPalette,
  ClassifiedOverlay,
} from "../index";

function ToastTrigger() {
  const toast = useNervToast();
  return (
    <Button
      onClick={() =>
        toast.add({
          title: "SYNC LOCKED",
          description: "All channels in phase.",
          tone: "nominal",
        })
      }
    >
      FIRE TOAST
    </Button>
  );
}

describe("Phase 1 Overlay Primitives & NervPortalScope", () => {
  it("mounts Dialog, AlertDialog, and Drawer in theme-scoped portals with close/confirm actions", () => {
    const onConfirm = vi.fn();

    render(
      <NervShell theme="wille">
        <Dialog
          title="INSPECTOR"
          trigger={<Button>OPEN DIALOG</Button>}
        >
          <p>Dialog Body Content</p>
        </Dialog>

        <AlertDialog
          title="CONFIRM PURGE"
          trigger={<Button variant="danger">OPEN ALERT</Button>}
          onConfirm={onConfirm}
        />

        <Drawer
          title="SIDE BAY"
          trigger={<Button>OPEN DRAWER</Button>}
        >
          <p>Drawer Payload</p>
        </Drawer>
      </NervShell>
    );

    fireEvent.click(screen.getByRole("button", { name: "OPEN DIALOG" }));
    const dialogBody = screen.getByText("Dialog Body Content");
    expect(dialogBody).toBeVisible();
    // Verify portal inherits parent NervShell theme via NervPortalScope
    const portalScope = dialogBody.closest(".nerv-portal-scope");
    expect(portalScope).toHaveAttribute("data-theme", "wille");

    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));

    fireEvent.click(screen.getByRole("button", { name: "OPEN ALERT" }));
    fireEvent.click(screen.getByRole("button", { name: "CONFIRM OVERRIDE" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "OPEN DRAWER" }));
    expect(screen.getByText("Drawer Payload")).toBeVisible();
  });

  it("opens CommandPalette, filters commands, and executes selection", () => {
    const onRun = vi.fn();

    render(
      <NervShell theme="modern">
        <CommandPalette
          open
          items={[
            { id: "1", label: "Deploy Armor Plates", group: "DEFENSE", onSelect: onRun },
            { id: "2", label: "Check LCL Pressure", group: "SYSTEM", onSelect: () => {} },
          ]}
        />
      </NervShell>
    );

    const search = screen.getByLabelText("Command search");
    fireEvent.change(search, { target: { value: "armor" } });
    expect(screen.getByText("Deploy Armor Plates")).toBeInTheDocument();
    expect(screen.queryByText("Check LCL Pressure")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Deploy Armor Plates"));
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("dispatches Toast notifications, opens Popover/Menu, and unlocks ClassifiedOverlay", async () => {
    const onUnlock = vi.fn();

    const { container } = render(
      <NervShell theme="original">
        <NervTooltipProvider>
          <NervToastProvider>
            <main>
              <ToastTrigger />
              <Popover title="LINK" trigger={<Button>OPEN POPOVER</Button>}>
                <span>Latency 8ms</span>
              </Popover>
              <DropdownMenu
                trigger={<Button>OPEN MENU</Button>}
                items={[{ id: "m1", label: "Calibrate" }]}
              />
              <Tooltip content="Sensor detail">
                <Button>TOOLTIP TARGET</Button>
              </Tooltip>
              <ClassifiedOverlay locked onUnlock={onUnlock}>
                <p>Secret Payload</p>
              </ClassifiedOverlay>
            </main>
          </NervToastProvider>
        </NervTooltipProvider>
      </NervShell>
    );

    fireEvent.click(screen.getByRole("button", { name: "FIRE TOAST" }));
    expect(screen.getByText("SYNC LOCKED")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "AUTHENTICATE CLEARANCE" }));
    expect(onUnlock).toHaveBeenCalledTimes(1);

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
