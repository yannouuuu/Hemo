# Using Hemo from Any Language (Universal CLI JSON Contract)

Hemo stays **100% Blood** with **zero hand-maintained FFI or per-language SDKs**. Compile the `hemo` binary once (`blood build hemo.cli.main -o hemo`) and call it as a fast, stateless subprocess from **TypeScript, Python, Swift, Rust, Go**, or any other runtime.

## Wire Contract (`stdout` / `stderr` / Exit Codes)

- **`stdout` (success, exit `0`):** Strict machine-readable JSON envelope (`ok: true`, `schema_version: "1.0"`, `service`, `command`, `cache`, `data`). Compact single-line JSON is emitted automatically whenever `stdout` is piped (`!isatty(1)`) or `--json` is passed; interactive TTYs pretty-print by default.
- **`stderr` (failure, exit `1`..`7`):** Single-line JSON error envelope matching [`schema/error.schema.json`](../schema/error.schema.json) (`ok: false`, `schema_version`, `exit_code`, `locale`, `kind`, `message_key`, `status`, `detail`, `message`, `help_url`). When `kind` is `Unsupported` (exit code `6`), `help_url` points directly to the GitHub `new_service.yml` issue form. `stdout` remains empty on failure.
- **Credentials:** Passed strictly via environment variables (`HEMO_CAS_USER`, `HEMO_CAS_PASS`, `HEMO_MOODLE_TOKEN`, `HEMO_SCODOC_TOKEN`, `HEMO_SCODOC_COOKIE`, `HEMO_ENT_COOKIE`) — never logged or persisted.

| Exit Code | Meaning | `ErrorKind` |
|---|---|---|
| `0` | Success | — |
| `1` | Unexpected runtime / I/O error | `IoError` |
| `2` | Invalid arguments or unknown command | `InvalidInput` |
| `3` | Authentication, authorization, or CAS failure | `AuthRequired`, `AuthExpired`, `AccessDenied`, `CasRejected` |
| `4` | Network transport or upstream HTTP error | `HttpTransport`, `HttpStatus` |
| `5` | Upstream payload normalization error | `Parse` |
| `6` | Unsupported provider or feature | `Unsupported` |
| `7` | Local fixture read error | `Fixture` |

## Generate Typed Models from `schema/` (1-Liner)

Every module publishes one self-contained Draft 2020-12 JSON Schema under [`schema/`](../schema/):

- [`schema/error.schema.json`](../schema/error.schema.json)
- [`schema/scodoc.schema.json`](../schema/scodoc.schema.json)
- [`schema/moodle.schema.json`](../schema/moodle.schema.json)
- [`schema/ent.schema.json`](../schema/ent.schema.json)
- [`schema/izly.schema.json`](../schema/izly.schema.json)
- [`schema/crous.schema.json`](../schema/crous.schema.json)
- [`schema/discover.schema.json`](../schema/discover.schema.json)

Generate strongly typed structs/interfaces directly in your target language without maintaining manual bindings:

```sh
# TypeScript (swap -o extension or -l for swift, python, rust, go, kotlin, ...)
npx quicktype -s schema schema/scodoc.schema.json -o scodoc.ts
```

## Subprocess Examples (~10 Lines)

### TypeScript (Node / Bun / Deno)

```ts
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

export async function hemo<T>(args: string[], env = process.env): Promise<T> {
  try {
    const { stdout } = await exec("hemo", [...args, "--json"], { env });
    return JSON.parse(stdout).data as T;
  } catch (err: any) {
    throw JSON.parse(err.stderr || "{}");
  }
}
// const profile = await hemo(["discover", "example.edu", "--live"]);
// const bulletin = await hemo(["scodoc", "bulletin", "--live", "--profile", "campus.json"]);
```

### Python

```python
import json, os, subprocess

def hemo(args: list[str], env: dict[str, str] | None = None):
    proc = subprocess.run(
        ["hemo", *args, "--json"],
        capture_output=True, text=True, env={**os.environ, **(env or {})},
    )
    if proc.returncode != 0:
        raise RuntimeError(json.loads(proc.stderr))
    return json.loads(proc.stdout)["data"]
# courses = hemo(["moodle", "courses", "--live", "--profile", "campus.json"])
```

### Swift

```swift
import Foundation

func runHemo(_ args: [String], env: [String: String] = ProcessInfo.processInfo.environment) throws -> Data {
    let p = Process()
    let out = Pipe(), err = Pipe()
    p.executableURL = URL(fileURLWithPath: "/usr/local/bin/hemo")
    p.arguments = args + ["--json"]
    p.environment = env
    p.standardOutput = out; p.standardError = err
    try p.run(); p.waitUntilExit()
    if p.terminationStatus != 0 { throw NSError(domain: "Hemo", code: Int(p.terminationStatus), userInfo: [NSLocalizedDescriptionKey: String(data: err.fileHandleForReading.readDataToEndOfFile(), encoding: .utf8) ?? ""]) }
    return out.fileHandleForReading.readDataToEndOfFile()
}
```

### Rust

```rust
use std::process::Command;

pub fn hemo(args: &[&str]) -> Result<serde_json::Value, serde_json::Value> {
    let out = Command::new("hemo").args(args).arg("--json").output().expect("spawn hemo");
    if out.status.success() {
        Ok(serde_json::from_slice(&out.stdout).unwrap())
    } else {
        Err(serde_json::from_slice(&out.stderr).unwrap())
    }
}
```

### Go

```go
func Hemo(args ...string) ([]byte, error) {
	cmd := exec.Command("hemo", append(args, "--json")...)
	var stdout, stderr bytes.Buffer
	cmd.Stdout, cmd.Stderr = &stdout, &stderr
	if err := cmd.Run(); err != nil {
		return nil, fmt.Errorf("hemo exit error: %s", stderr.String())
	}
	return stdout.Bytes(), nil
}
```
