import { Component, For, Show } from 'solid-js';

interface CodeBlockProps {
  code: string;
  lang: string;
  showLines?: boolean;
}

type TokenType = 'keyword' | 'string' | 'comment' | 'function' | 'number' | 'operator' | 'punctuation' | 'plain';

interface Token {
  type: TokenType;
  value: string;
}

const langDefs: Record<string, {
  keywords: string[];
  lineComment?: string;
  strings?: string[];
}> = {
  bash: {
    keywords: ['if', 'then', 'else', 'fi', 'for', 'while', 'do', 'done', 'echo', 'exit', 'return', 'local', 'export'],
    lineComment: '#',
    strings: ['"', "'"],
  },
  typescript: {
    keywords: ['import', 'from', 'export', 'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'new', 'await', 'async', 'type', 'interface', 'class', 'extends', 'implements', 'public', 'private', 'readonly'],
    lineComment: '//',
    strings: ['"', "'", '`'],
  },
  rust: {
    keywords: ['use', 'let', 'mut', 'fn', 'pub', 'struct', 'enum', 'impl', 'trait', 'for', 'in', 'if', 'else', 'match', 'return', 'move', 'async', 'await', 'mod', 'crate', 'self', 'super', 'where', 'dyn'],
    lineComment: '//',
    strings: ['"'],
  },
  swift: {
    keywords: ['import', 'let', 'var', 'func', 'class', 'struct', 'enum', 'protocol', 'extension', 'if', 'else', 'for', 'in', 'while', 'return', 'guard', 'defer', 'try', 'catch', 'throw', 'throws', 'public', 'private', 'internal', 'fileprivate', 'open', 'static', 'override', 'init', 'deinit', 'self', 'super', 'nil', 'true', 'false'],
    lineComment: '//',
    strings: ['"'],
  },
  python: {
    keywords: ['import', 'from', 'as', 'def', 'class', 'if', 'elif', 'else', 'for', 'while', 'return', 'yield', 'raise', 'try', 'except', 'finally', 'with', 'lambda', 'pass', 'break', 'continue', 'and', 'or', 'not', 'in', 'is', 'None', 'True', 'False', 'print'],
    lineComment: '#',
    strings: ['"', "'"],
  },
  java: {
    keywords: ['import', 'package', 'public', 'private', 'protected', 'class', 'interface', 'extends', 'implements', 'static', 'final', 'void', 'int', 'long', 'double', 'float', 'boolean', 'char', 'String', 'new', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'throws', 'null', 'true', 'false', 'this', 'super'],
    lineComment: '//',
    strings: ['"'],
  },
  kotlin: {
    keywords: ['import', 'package', 'fun', 'val', 'var', 'class', 'object', 'interface', 'if', 'else', 'for', 'while', 'return', 'when', 'is', 'as', 'in', 'null', 'true', 'false', 'this', 'super', 'public', 'private', 'protected', 'internal', 'override', 'open', 'data', 'sealed', 'companion', 'init'],
    lineComment: '//',
    strings: ['"'],
  },
  go: {
    keywords: ['package', 'import', 'func', 'var', 'const', 'type', 'struct', 'interface', 'map', 'chan', 'go', 'defer', 'if', 'else', 'for', 'range', 'return', 'break', 'continue', 'switch', 'case', 'default', 'fallthrough', 'select', 'nil', 'true', 'false', 'make', 'new', 'len', 'cap', 'append', 'copy', 'delete', 'panic', 'recover'],
    lineComment: '//',
    strings: ['"', '`'],
  },
};

function tokenizeLine(line: string, def: typeof langDefs[string]): Token[] {
  const tokens: Token[] = [];
  let remaining = line;

  while (remaining.length > 0) {
    // Line comment
    if (def.lineComment && remaining.startsWith(def.lineComment)) {
      tokens.push({ type: 'comment', value: remaining });
      break;
    }

    // String
    let matched = false;
    for (const quote of def.strings || ['"']) {
      if (remaining.startsWith(quote)) {
        const endIdx = remaining.indexOf(quote, quote.length);
        if (endIdx !== -1) {
          tokens.push({ type: 'string', value: remaining.slice(0, endIdx + quote.length) });
          remaining = remaining.slice(endIdx + quote.length);
          matched = true;
          break;
        }
      }
    }
    if (matched) continue;

    // Keyword
    let kwMatched = false;
    for (const kw of def.keywords) {
      if (remaining.startsWith(kw) && !/[a-zA-Z0-9_]/.test(remaining[kw.length] || '')) {
        tokens.push({ type: 'keyword', value: kw });
        remaining = remaining.slice(kw.length);
        kwMatched = true;
        break;
      }
    }
    if (kwMatched) continue;

    // Function call
    const funcMatch = remaining.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/);
    if (funcMatch) {
      tokens.push({ type: 'function', value: funcMatch[1] });
      remaining = remaining.slice(funcMatch[1].length);
      continue;
    }

    // Number
    const numMatch = remaining.match(/^\d+(\.\d+)?/);
    if (numMatch) {
      tokens.push({ type: 'number', value: numMatch[0] });
      remaining = remaining.slice(numMatch[0].length);
      continue;
    }

    // Operator
    const opMatch = remaining.match(/^[+\-*/%=<>!&|^~?:]+/);
    if (opMatch) {
      tokens.push({ type: 'operator', value: opMatch[0] });
      remaining = remaining.slice(opMatch[0].length);
      continue;
    }

    // Punctuation
    const punctMatch = remaining.match(/^[(){}\[\],;.:]/);
    if (punctMatch) {
      tokens.push({ type: 'punctuation', value: punctMatch[0] });
      remaining = remaining.slice(1);
      continue;
    }

    // Plain text run
    const plainMatch = remaining.match(/^[^\s"'#+\-*/%=<>!&|^~?:(){}\[\],;.:]+/);
    if (plainMatch) {
      tokens.push({ type: 'plain', value: plainMatch[0] });
      remaining = remaining.slice(plainMatch[0].length);
    } else {
      tokens.push({ type: 'plain', value: remaining[0] });
      remaining = remaining.slice(1);
    }
  }

  return tokens;
}

const langMap: Record<string, string> = {
  CLI: 'bash',
  TypeScript: 'typescript',
  Rust: 'rust',
  Swift: 'swift',
  Python: 'python',
  Java: 'java',
  Kotlin: 'kotlin',
  Go: 'go',
};

const CodeBlock: Component<CodeBlockProps> = (props) => {
  const lang = () => langMap[props.lang] || 'bash';
  const def = () => langDefs[lang()] || langDefs.bash;
  const codeLines = () => (props.code || '').split('\n');
  const lineTokens = () => codeLines().map((line) => tokenizeLine(line, def()));

  return (
    <div class="code-window__body">
      <Show when={props.showLines !== false}>
        <div class="code-window__lines">
          <For each={codeLines()}>
            {(_, i) => <span>{i() + 1}</span>}
          </For>
        </div>
      </Show>
      <pre class="code-window__code"><code>
        <For each={lineTokens()}>
          {(tokens, lineIdx) => (
            <>
              <For each={tokens}>
                {(token) => (
                  <Show
                    when={token.type !== 'plain'}
                    fallback={token.value}
                  >
                    <span class={`token ${token.type}`}>{token.value}</span>
                  </Show>
                )}
              </For>
              {lineIdx() < lineTokens().length - 1 ? '\n' : ''}
            </>
          )}
        </For>
      </code></pre>
    </div>
  );
};

export default CodeBlock;
