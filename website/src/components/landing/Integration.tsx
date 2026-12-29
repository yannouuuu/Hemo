import { Component, createSignal, onMount, onCleanup, Show } from 'solid-js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '../../i18n/I18nContext';
import CodeBlock from '../CodeBlock';

gsap.registerPlugin(ScrollTrigger);

type Language = 'CLI' | 'TypeScript' | 'Rust' | 'Swift' | 'Python' | 'Java' | 'Kotlin' | 'Go';

const languages: Language[] = ['CLI', 'TypeScript', 'Rust', 'Swift', 'Python', 'Java', 'Kotlin', 'Go'];

const codeSamples: Record<Language, string> = {
  CLI: `$ blood run hemo.cli.main -- moodle courses --live --profile campus.json
{
  "courses": [
    { "id": 101, "name": "Distributed Systems" },
    { "id": 102, "name": "Database Engineering" }
  ],
  "total": 2
}`,
  TypeScript: `import { execSync } from 'node:child_process';

const result = execSync(
  'blood run hemo.cli.main -- moodle courses',
  { encoding: 'utf-8' }
);

const courses = JSON.parse(result);
console.log(courses);`,
  Rust: `use std::process::Command;

let output = Command::new("blood")
    .args(["run", "hemo.cli.main", "--", "moodle", "courses"])
    .output()
    .expect("failed to execute");

let courses: serde_json::Value =
    serde_json::from_slice(&output.stdout)?;
println!("{:?}", courses);`,
  Swift: `import Foundation

let process = Process()
process.executableURL = URL(fileURLWithPath: "/usr/local/bin/blood")
process.arguments = ["run", "hemo.cli.main", "--", "moodle", "courses"]

let pipe = Pipe()
process.standardOutput = pipe
try process.run()

let data = pipe.fileHandleForReading.readDataToEndOfFile()
let courses = try JSONSerialization.jsonObject(with: data)`,
  Python: `import json
import subprocess

result = subprocess.run(
    ["hemo", "moodle", "courses"],
    capture_output=True, text=True,
    check=True,
)
courses = json.loads(result.stdout)
print(courses)`,
  Java: `import java.io.*;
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
  Kotlin: `import kotlinx.serialization.json.*

val process = Runtime.getRuntime().exec(
    arrayOf("blood", "run", "hemo.cli.main",
            "--", "moodle", "courses")
)

val courses = Json.parseToJsonElement(
    process.inputStream.bufferedReader().readText()
)
println(courses)`,
  Go: `package main

import ("os/exec"; "encoding/json"; "fmt")

func main() {
    out, _ := exec.Command("blood", "run",
        "hemo.cli.main", "--", "moodle", "courses").Output()

    var courses interface{}
    json.Unmarshal(out, &courses)
    fmt.Println(courses)
}`,
};

const Integration: Component = () => {
  const { t } = useI18n();
  const [activeLang, setActiveLang] = createSignal<Language>('Python');
  const [copied, setCopied] = createSignal(false);
  let sectionRef!: HTMLElement;
  let ctx: gsap.Context | undefined;

  onMount(() => {
    ctx = gsap.context(() => {
      gsap.from(sectionRef.querySelectorAll('.integration__reveal'), {
        scrollTrigger: {
          trigger: sectionRef,
          start: 'top 75%',
          toggleActions: 'play none none none',
        },
        y: 50,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: 'power3.out',
      });
    }, sectionRef);
  });

  onCleanup(() => ctx?.revert());

  const copyCode = async () => {
    await navigator.clipboard.writeText(codeSamples[activeLang()]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="integration" class="integration" ref={sectionRef}>
      <div class="integration__grid">
        <div class="integration__content">
          <div class="integration__reveal">
            <h2 class="section-title">
              <p>{t().integration.title1}</p>
              <p>{t().integration.title2}</p>
            </h2>
            <p class="section-desc">{t().integration.description}</p>
          </div>
          <a href="/docs#cli-reference" class="text-link integration__reveal">
            <span>{t().integration.exploreCli}</span>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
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
              <button
                class="code-window__copy"
                onClick={copyCode}
                aria-label={t().integration.copyCode}
                title={copied() ? t().integration.copied : t().integration.copyCode}
              >
                <Show
                  when={copied()}
                  fallback={
                    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                      <rect x={9} y={9} width={13} height={13} rx={2} />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  }
                >
                  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </Show>
              </button>
            </div>
            <CodeBlock code={codeSamples[activeLang()]} lang={activeLang()} showLines={true} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Integration;
