import { forwardRef, useEffect, useRef, useState, type HTMLAttributes } from "react";
import { useNervSfx, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface TerminalLine {
  id: string;
  timestamp?: string;
  text: string;
  tone?: NervTone;
}

export interface TerminalConsoleProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  lines?: TerminalLine[];
  interactive?: boolean;
  /** Progressively reveal log lines like a broadcast teletype stream. */
  typewriter?: boolean;
  /** Display 01, 02... line indices alongside timestamps. */
  showLineNumbers?: boolean;
  /** Show blinking terminal block cursor at the end of the latest log line. */
  showCursor?: boolean;
  prompt?: string;
  maxHeight?: number;
  /** Optional handler returning output string(s) for submitted REPL commands. */
  onCommand?: (command: string) => string | string[] | void;
}

const DEFAULT_LINES: TerminalLine[] = [
  { id: "1", timestamp: "00:01.04", text: "MAGI KERNEL v2.0 // PRIBNOW BOX ONLINE", tone: "nominal" },
  { id: "2", timestamp: "00:01.18", text: "SYNC BUS A10 CALIBRATED :: 6 CHANNELS LOCKED", tone: "info" },
  { id: "3", timestamp: "00:01.42", text: "TYPE 'help' OR 'status' TO QUERY SUBSYSTEMS", tone: "accent" },
];

export const TerminalConsole = forwardRef<HTMLDivElement, TerminalConsoleProps>(
  function TerminalConsole(
    {
      title = "MAGI COMMAND CONSOLE",
      lines: propLines,
      interactive = true,
      typewriter = false,
      showLineNumbers = false,
      showCursor = true,
      prompt = "MAGI>",
      maxHeight = 260,
      onCommand,
      className,
      ...rest
    },
    ref
  ) {
    const { play } = useNervSfx();
    const [internalLines, setInternalLines] = useState<TerminalLine[]>(propLines ?? DEFAULT_LINES);
    const [input, setInput] = useState("");
    const [history, setHistory] = useState<string[]>([]);
    const [histIdx, setHistIdx] = useState(-1);
    const logRef = useRef<HTMLDivElement | null>(null);

    const activeLines = propLines ?? internalLines;
    const [revealedCount, setRevealedCount] = useState(typewriter ? 1 : activeLines.length);

    useEffect(() => {
      if (!typewriter) {
        setRevealedCount(activeLines.length);
        return;
      }
      if (revealedCount >= activeLines.length) return;
      const timer = window.setTimeout(() => {
        setRevealedCount((c) => Math.min(activeLines.length, c + 1));
      }, 260);
      return () => window.clearTimeout(timer);
    }, [typewriter, revealedCount, activeLines.length]);

    const visibleLines = typewriter ? activeLines.slice(0, revealedCount) : activeLines;

    useEffect(() => {
      if (logRef.current) {
        logRef.current.scrollTop = logRef.current.scrollHeight;
      }
    }, [visibleLines.length]);

    const appendLines = (entries: Array<{ text: string; tone?: NervTone }>) => {
      const now = new Date();
      const ts = `${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(Math.floor(now.getMilliseconds() / 10)).padStart(2, "0")}`;
      setInternalLines((prev) => [
        ...prev,
        ...entries.map((e, i) => ({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: ts,
          text: e.text,
          tone: e.tone,
        })),
      ]);
    };

    const submit = () => {
      const cmd = input.trim();
      if (!cmd) return;
      play("confirm");
      setHistory((prev) => [cmd, ...prev.slice(0, 29)]);
      setHistIdx(-1);
      setInput("");

      if (propLines === undefined) {
        appendLines([{ text: `${prompt} ${cmd}`, tone: "accent" }]);
      }

      if (onCommand) {
        const res = onCommand(cmd);
        if (propLines === undefined && res) {
          const out = Array.isArray(res) ? res : [res];
          appendLines(out.map((line) => ({ text: line, tone: "nominal" })));
        }
        return;
      }

      // Built-in interactive diagnostic commands
      const lower = cmd.toLowerCase();
      if (lower === "clear") {
        setInternalLines([]);
      } else if (lower === "help") {
        appendLines([
          { text: "COMMANDS: help | status | hex | clear", tone: "info" },
        ]);
      } else if (lower === "status") {
        appendLines([
          { text: "MELCHIOR-01: NOMINAL // BALTHASAR-02: NOMINAL // CASPER-03: STANDBY", tone: "nominal" },
          { text: "A.T. FIELD GENERATOR: 78% · LCL PRESSURE: 1.02 BAR", tone: "info" },
        ]);
      } else if (lower === "hex") {
        appendLines([
          { text: "0x7F3A 00 4E 45 52 56 2D 55 49 20 56 32 2E 30 :: OK", tone: "harmonic" },
        ]);
      } else {
        appendLines([{ text: `ERR: UNKNOWN DIRECTIVE '${cmd}' (TRY 'help')`, tone: "alert" }]);
      }
    };

    return (
      <div ref={ref} className={cx("nerv-terminal", className)} {...rest}>
        <div className="nerv-instrument-head">
          <span className="nerv-chart-title">{title}</span>
          <span className="nerv-chart-sub">{activeLines.length} LINES</span>
        </div>

        <div
          ref={logRef}
          className="nerv-terminal-log"
          style={{ maxHeight }}
          role="log"
          aria-live="polite"
        >
          {visibleLines.map((line, idx) => (
            <div key={line.id} data-tone={line.tone ?? "neutral"} className="nerv-terminal-line">
              <span style={{ color: "var(--nerv-ink-subtle)" }}>
                {showLineNumbers ? `${String(idx + 1).padStart(2, "0")} · ` : ""}
                {line.timestamp ?? "--:--.--"}
              </span>
              <span style={{ color: line.tone ? "var(--_tone)" : "var(--nerv-ink)" }}>
                {line.text}
                {showCursor && idx === visibleLines.length - 1 && (
                  <span className="nerv-terminal-cursor nerv-blink" aria-hidden="true">
                    █
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>

        {interactive && (
          <form
            className="nerv-terminal-prompt"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <span style={{ color: "var(--nerv-accent)", fontSize: "var(--nerv-text-xs)" }}>
              {prompt}
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" && history.length > 0) {
                  e.preventDefault();
                  const nextIdx = Math.min(history.length - 1, histIdx + 1);
                  setHistIdx(nextIdx);
                  setInput(history[nextIdx] ?? "");
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const nextIdx = histIdx - 1;
                  if (nextIdx < 0) {
                    setHistIdx(-1);
                    setInput("");
                  } else {
                    setHistIdx(nextIdx);
                    setInput(history[nextIdx] ?? "");
                  }
                }
              }}
              placeholder="Enter directive (help, status, hex, clear)..."
              aria-label="Terminal command input"
              className="nerv-terminal-input"
            />
          </form>
        )}
      </div>
    );
  }
);
