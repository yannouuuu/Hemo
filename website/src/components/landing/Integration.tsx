import { Component, createSignal, onMount } from 'solid-js';
import gsap from 'gsap';

type Language = 'CLI' | 'TypeScript' | 'Rust' | 'Swift' | 'Python' | 'Java' | 'Kotlin' | 'Go';

const languages: Language[] = ['CLI', 'TypeScript', 'Rust', 'Swift', 'Python', 'Java', 'Kotlin', 'Go'];

const codeSamples: Record<Language, { code: string; lines: number }> = {
  CLI: {
    lines: 3,
    code: `$ blood run hemo.cli.main -- moodle courses --live -u lille
{
  "courses": [...],
  "total": 42
}`,
  },
  TypeScript: {
    lines: 10,
    code: `import { execSync } from 'child_process';

const result = execSync(
  'blood run hemo.cli.main -- moodle courses',
  { encoding: 'utf-8' }
);

const courses = JSON.parse(result);
console.log(courses);`,
  },
  Rust: {
    lines: 12,
    code: `use std::process::Command;

let output = Command::new("blood")
    .args(["run", "hemo.cli.main", "--", "moodle", "courses"])
    .output()
    .expect("failed to execute");

let courses: serde_json::Value =
    serde_json::from_slice(&output.stdout)?;
println!("{:?}", courses);`,
  },
  Swift: {
    lines: 11,
    code: `import Foundation

let process = Process()
process.executableURL = URL(fileURLWithPath: "/usr/local/bin/blood")
process.arguments = ["run", "hemo.cli.main", "--", "moodle", "courses"]

let pipe = Pipe()
process.standardOutput = pipe
try process.run()

let data = pipe.fileHandleForReading.readDataToEndOfFile()
let courses = try JSONSerialization.jsonObject(with: data)`,
  },
  Python: {
    lines: 10,
    code: `import json
import subprocess

result = subprocess.run(
    ["hemo", "moodle", "courses"],
    capture_output=True, text=True,
    check=True,
)
courses = json.loads(result.stdout)
print(courses)`,
  },
  Java: {
    lines: 14,
    code: `import java.io.*;
import com.fasterxml.jackson.databind.*;

Process p = Runtime.getRuntime().exec(
    new String[]{"blood", "run", "hemo.cli.main",
                 "--", "moodle", "courses"}
);

ObjectMapper mapper = new ObjectMapper();
JsonNode courses = mapper.readTree(
    p.getInputStream()
);
System.out.println(courses);`,
  },
  Kotlin: {
    lines: 10,
    code: `import kotlinx.serialization.json.*

val process = Runtime.getRuntime().exec(
    arrayOf("blood", "run", "hemo.cli.main",
            "--", "moodle", "courses")
)

val courses = Json.parseToJsonElement(
    process.inputStream.bufferedReader().readText()
)
println(courses)`,
  },
  Go: {
    lines: 12,
    code: `package main

import ("os/exec"; "encoding/json"; "fmt")

func main() {
    out, _ := exec.Command("blood", "run",
        "hemo.cli.main", "--", "moodle", "courses").Output()
    
    var courses interface{}
    json.Unmarshal(out, &courses)
    fmt.Println(courses)
}`,
  },
};

const Integration: Component = () => {
  const [activeLang, setActiveLang] = createSignal<Language>('Python');
  let sectionRef!: HTMLElement;

  onMount(() => {
    const ctx = gsap.context(() => {
      gsap.from(sectionRef.querySelectorAll('.integration__reveal'), {
        scrollTrigger: {
          trigger: sectionRef,
          start: 'top 70%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
      });
    }, sectionRef);
    return () => ctx.revert();
  });

  const sample = () => codeSamples[activeLang()];

  return (
    <section id="integration" class="integration" ref={sectionRef}>
      <div class="integration__grid">
        <div class="integration__content">
          <div class="integration__reveal">
            <h2 class="section-title">
              <p>One CLI, every</p>
              <p>language.</p>
            </h2>
            <p class="section-desc">
              Call the hemo binary from any language. A single JSON contract for stdout and stderr, backed by JSON Schemas, means no extra SDKs.
            </p>
          </div>
          <a href="/docs#cli-reference" class="text-link integration__reveal">
            <span>Explore the CLI reference</span>
            <img src="/assets/icons/arrow-right-small.svg" alt="" width={18} height={18} />
          </a>
        </div>

        <div class="integration__code integration__reveal">
          <div class="code-window">
            <div class="code-window__header">
              <div class="code-window__tabs">
                {languages.map((lang) => (
                  <button
                    class={`code-window__tab ${activeLang() === lang ? 'code-window__tab--active' : ''}`}
                    onClick={() => setActiveLang(lang)}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <button class="code-window__copy" aria-label="Copy code">
                <img src="/assets/icons/copy.svg" alt="" width={18} height={18} />
              </button>
            </div>
            <div class="code-window__body">
              <div class="code-window__lines">
                {Array.from({ length: sample().lines }, (_, i) => (
                  <span>{i + 1}</span>
                ))}
              </div>
              <pre class="code-window__code"><code>{sample().code}</code></pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Integration;
