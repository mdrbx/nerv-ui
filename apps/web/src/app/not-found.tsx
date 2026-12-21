"use client";

import Link from "next/link";
import { Card, StatusStamp } from "@mdrbx/nerv-ui";

export default function NotFound() {
  return (
    <div className="site-stack" style={{ paddingBlock: "var(--nerv-space-6)" }}>
      <Card title="MAGI ROUTE INTERCEPT // HTTP 404" subtitle="SECTOR NOT FOUND · 信号消失" tone="alert" bracketed>
        <div
          className="site-stack"
          style={{ alignItems: "center", textAlign: "center", paddingBlock: "var(--nerv-space-6)" }}
        >
          <StatusStamp label="SIGNAL LOST // 404" subtitle="REQUESTED ROUTE DOES NOT EXIST IN GEOFRONT REGISTRY" tone="alert" rotateDeg={-3} />
          <p className="site-page-desc" style={{ maxWidth: "48ch" }}>
            The requested telemetry path could not be resolved across MELCHIOR-1, BALTHASAR-2, and CASPER-3.
            Return to the primary Control Room Overview or browse the full component catalog.
          </p>
          <div className="site-row">
            <Link href="/" className="nerv-btn nerv-pressable" data-variant="primary" data-size="md" style={{ textDecoration: "none" }}>
              RETURN TO CONTROL ROOM
            </Link>
            <Link href="/components/" className="nerv-btn nerv-pressable" data-variant="outline" data-size="md" style={{ textDecoration: "none" }}>
              COMPONENT CATALOG
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
