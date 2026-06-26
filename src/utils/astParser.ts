/**
 * Highly Robust Offline AST Syntactic Parser & Static Analyzer
 * Designed for JavaScript / TypeScript parsing, code-intelligence, and visualization.
 */

export interface SourceLocation {
  start: { line: number; column: number; index: number };
  end: { line: number; column: number; index: number };
}

export interface ASTNode {
  id: string;
  type: string;
  name?: string;
  value?: string;
  loc: SourceLocation;
  children: ASTNode[];
  raw: string;
  details?: Record<string, any>;
}

export type TokenType =
  | 'Keyword'
  | 'Identifier'
  | 'Number'
  | 'String'
  | 'Operator'
  | 'Punctuation'
  | 'Comment'
  | 'Unknown';

export interface Token {
  type: TokenType;
  value: string;
  start: number;
  end: number;
  line: number;
  column: number;
}

// Custom JS/TS Lexer
export function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  const length = code.length;
  
  let line = 1;
  let column = 0;

  const keywords = new Set([
    'const', 'let', 'var', 'function', 'class', 'import', 'from', 'export',
    'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'return',
    'break', 'continue', 'new', 'this', 'throw', 'try', 'catch', 'finally',
    'async', 'await', 'interface', 'type', 'extends', 'implements', 'public',
    'private', 'protected', 'static', 'readonly', 'as', 'of', 'in'
  ]);

  const operators = new Set([
    '=', '==', '===', '!=', '!==', '+', '-', '*', '/', '%', '++', '--',
    '+=', '-=', '*=', '/=', '&&', '||', '!', '?', ':', '=>', '>', '<', '>=', '<=',
    '&', '|', '^', '~', '<<', '>>', '>>>'
  ]);

  const punctuations = new Set([
    '(', ')', '{', '}', '[', ']', ';', ',', '.', '`', '"', "'"
  ]);

  const advance = (num = 1) => {
    for (let i = 0; i < num; i++) {
      if (code[index] === '\n') {
        line++;
        column = 0;
      } else {
        column++;
      }
      index++;
    }
  };

  while (index < length) {
    const char = code[index];

    // Handle whitespace
    if (/\s/.test(char)) {
      advance();
      continue;
    }

    // Handle single-line and multi-line comments
    if (char === '/' && code[index + 1] === '/') {
      const start = index;
      const startCol = column;
      const startLine = line;
      advance(2);
      while (index < length && code[index] !== '\n') {
        advance();
      }
      tokens.push({
        type: 'Comment',
        value: code.slice(start, index),
        start,
        end: index,
        line: startLine,
        column: startCol,
      });
      continue;
    }

    if (char === '/' && code[index + 1] === '*') {
      const start = index;
      const startCol = column;
      const startLine = line;
      advance(2);
      while (index < length && !(code[index] === '*' && code[index + 1] === '/')) {
        advance();
      }
      if (index < length) {
        advance(2); // Consume '*/'
      }
      tokens.push({
        type: 'Comment',
        value: code.slice(start, index),
        start,
        end: index,
        line: startLine,
        column: startCol,
      });
      continue;
    }

    // Handle numbers
    if (/\d/.test(char)) {
      const start = index;
      const startCol = column;
      const startLine = line;
      let hasDot = false;
      while (index < length && (/\d/.test(code[index]) || (code[index] === '.' && !hasDot))) {
        if (code[index] === '.') hasDot = true;
        advance();
      }
      tokens.push({
        type: 'Number',
        value: code.slice(start, index),
        start,
        end: index,
        line: startLine,
        column: startCol,
      });
      continue;
    }

    // Handle strings
    if (char === '"' || char === "'" || char === '`') {
      const start = index;
      const startCol = column;
      const startLine = line;
      const quoteType = char;
      advance(); // skip opening quote
      
      let escaped = false;
      while (index < length) {
        const curr = code[index];
        if (escaped) {
          escaped = false;
          advance();
        } else if (curr === '\\') {
          escaped = true;
          advance();
        } else if (curr === quoteType) {
          advance(); // skip closing quote
          break;
        } else {
          advance();
        }
      }
      tokens.push({
        type: 'String',
        value: code.slice(start, index),
        start,
        end: index,
        line: startLine,
        column: startCol,
      });
      continue;
    }

    // Handle identifiers and keywords
    if (/[a-zA-Z_$]/.test(char)) {
      const start = index;
      const startCol = column;
      const startLine = line;
      while (index < length && /[a-zA-Z0-9_$]/.test(code[index])) {
        advance();
      }
      const val = code.slice(start, index);
      const isKw = keywords.has(val);
      tokens.push({
        type: isKw ? 'Keyword' : 'Identifier',
        value: val,
        start,
        end: index,
        line: startLine,
        column: startCol,
      });
      continue;
    }

    // Handle operators (match multi-char operators first)
    let matchedOp = '';
    for (let i = 3; i >= 1; i--) {
      if (index + i <= length) {
        const potentialOp = code.slice(index, index + i);
        if (operators.has(potentialOp)) {
          matchedOp = potentialOp;
          break;
        }
      }
    }

    if (matchedOp) {
      const start = index;
      const startCol = column;
      const startLine = line;
      advance(matchedOp.length);
      tokens.push({
        type: 'Operator',
        value: matchedOp,
        start,
        end: index,
        line: startLine,
        column: startCol,
      });
      continue;
    }

    // Handle punctuation
    if (punctuations.has(char)) {
      const start = index;
      const startCol = column;
      const startLine = line;
      advance();
      tokens.push({
        type: 'Punctuation',
        value: char,
        start,
        end: index,
        line: startLine,
        column: startCol,
      });
      continue;
    }

    // Unknown char
    const start = index;
    const startCol = column;
    const startLine = line;
    advance();
    tokens.push({
      type: 'Unknown',
      value: char,
      start,
      end: index,
      line: startLine,
      column: startCol,
    });
  }

  return tokens;
}

// AST Syntactic Parser class
export class ASTParser {
  private tokens: Token[];
  private current = 0;
  private code: string;
  private nodeIdCounter = 0;

  constructor(tokens: Token[], code: string) {
    this.tokens = tokens.filter(t => t.type !== 'Comment'); // Skip comments for main parsing, but store them
    this.code = code;
  }

  private nextId(): string {
    this.nodeIdCounter++;
    return `node_${this.nodeIdCounter}`;
  }

  private peek(): Token | undefined {
    return this.tokens[this.current];
  }

  private peekAhead(steps = 1): Token | undefined {
    return this.tokens[this.current + steps];
  }

  private consume(expectedValue?: string, errorMsg?: string): Token {
    const tok = this.peek();
    if (!tok) {
      throw new Error(errorMsg || `Unexpected end of file`);
    }
    if (expectedValue !== undefined && tok.value !== expectedValue) {
      throw new Error(errorMsg || `Expected '${expectedValue}' but found '${tok.value}' at line ${tok.line}`);
    }
    this.current++;
    return tok;
  }

  private createLocation(startTok: Token, endTok: Token): SourceLocation {
    return {
      start: { line: startTok.line, column: startTok.column, index: startTok.start },
      end: { line: endTok.line, column: endTok.column + endTok.value.length, index: endTok.end }
    };
  }

  public parse(): ASTNode {
    const rootNode: ASTNode = {
      id: 'root',
      type: 'Program',
      name: 'GlobalScope',
      loc: {
        start: { line: 1, column: 0, index: 0 },
        end: { line: 1, column: 0, index: 0 }
      },
      children: [],
      raw: this.code
    };

    const startTok = this.tokens[0];
    const endTok = this.tokens[this.tokens.length - 1];
    if (startTok && endTok) {
      rootNode.loc = this.createLocation(startTok, endTok);
    }

    while (this.current < this.tokens.length) {
      const prevCurrent = this.current;
      try {
        const node = this.parseStatement();
        if (node) {
          rootNode.children.push(node);
        }
      } catch (err) {
        // Safe fail-recovery to parse as much as possible
      }
      if (this.current === prevCurrent) {
        this.current++;
      }
    }

    return rootNode;
  }

  private parseStatement(): ASTNode | null {
    const tok = this.peek();
    if (!tok) return null;

    if (tok.type === 'Keyword') {
      switch (tok.value) {
        case 'import':
          return this.parseImportDeclaration();
        case 'const':
        case 'let':
        case 'var':
          return this.parseVariableDeclaration();
        case 'function':
          return this.parseFunctionDeclaration();
        case 'class':
          return this.parseClassDeclaration();
        case 'if':
          return this.parseIfStatement();
        case 'for':
          return this.parseForStatement();
        case 'while':
          return this.parseWhileStatement();
        case 'return':
          return this.parseReturnStatement();
        default:
          return this.parseGenericKeywordStatement();
      }
    }

    // Default to fallback expression statement
    return this.parseExpressionStatement();
  }

  private parseImportDeclaration(): ASTNode {
    const startTok = this.consume('import');
    const specifiers: string[] = [];
    let source = '';

    let endTok = startTok;
    
    // Simple import specifier parser
    let curr = this.peek();
    while (curr && curr.value !== 'from' && curr.value !== ';') {
      if (curr.type === 'Identifier') {
        specifiers.push(curr.value);
      }
      endTok = this.consume();
      curr = this.peek();
    }

    if (curr && curr.value === 'from') {
      endTok = this.consume('from');
      const srcTok = this.peek();
      if (srcTok && srcTok.type === 'String') {
        source = srcTok.value.replace(/['"`]/g, '');
        endTok = this.consume();
      }
    }

    if (this.peek()?.value === ';') {
      endTok = this.consume(';');
    }

    return {
      id: this.nextId(),
      type: 'ImportDeclaration',
      name: source,
      details: { specifiers, source },
      loc: this.createLocation(startTok, endTok),
      children: [],
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseVariableDeclaration(): ASTNode {
    const startTok = this.peek()!;
    const kind = this.consume().value; // let, const, var
    const nameTok = this.consume(undefined, `Expected variable name after ${kind}`);
    const name = nameTok.value;
    
    const children: ASTNode[] = [];
    let endTok = nameTok;
    let isArrowFunction = false;

    // Check for initialization
    if (this.peek()?.value === '=') {
      this.consume('=');
      
      // Lookahead for arrow function
      const nextTok = this.peek();
      const nextNext = this.peekAhead(1);
      
      if (nextTok && nextTok.value === '(') {
        // Potential arrow function signature or expression
        let scan = this.current;
        while (scan < this.tokens.length && this.tokens[scan].value !== '=>') {
          scan++;
        }
        if (scan < this.tokens.length && this.tokens[scan].value === '=>') {
          isArrowFunction = true;
        }
      } else if (nextTok && nextTok.type === 'Identifier' && nextNext && nextNext.value === '=>') {
        isArrowFunction = true;
      }

      if (isArrowFunction) {
        const arrowFunc = this.parseArrowFunction(name);
        children.push(arrowFunc);
        endTok = this.tokens[this.current - 1] || startTok;
      } else {
        // Generic expression initializer
        const exprNode = this.parseExpression();
        if (exprNode) {
          children.push(exprNode);
        }
        endTok = this.tokens[this.current - 1] || startTok;
      }
    }

    if (this.peek()?.value === ';') {
      endTok = this.consume(';');
    }

    return {
      id: this.nextId(),
      type: isArrowFunction ? 'ArrowFunctionDeclaration' : 'VariableDeclaration',
      name,
      details: { kind, variableName: name, isArrow: isArrowFunction },
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseArrowFunction(variableName: string): ASTNode {
    const startTok = this.peek()!;
    const params: string[] = [];
    
    // Parse params
    if (this.peek()?.value === '(') {
      this.consume('(');
      while (this.peek() && this.peek()?.value !== ')') {
        const p = this.peek()!;
        if (p.type === 'Identifier') {
          params.push(p.value);
        }
        this.consume();
        if (this.peek()?.value === ',') this.consume(',');
      }
      this.consume(')');
    } else if (this.peek()?.type === 'Identifier') {
      params.push(this.consume().value);
    }

    this.consume('=>');

    const children: ASTNode[] = [];
    let endTok = startTok;

    if (this.peek()?.value === '{') {
      const block = this.parseBlockStatement();
      children.push(block);
      endTok = this.tokens[this.current - 1];
    } else {
      const expr = this.parseExpression();
      if (expr) children.push(expr);
      endTok = this.tokens[this.current - 1];
    }

    return {
      id: this.nextId(),
      type: 'ArrowFunctionExpression',
      name: variableName,
      details: { params },
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseFunctionDeclaration(): ASTNode {
    const startTok = this.consume('function');
    let name = 'anonymous';
    
    if (this.peek()?.type === 'Identifier') {
      name = this.consume().value;
    }

    const params: string[] = [];
    this.consume('(');
    while (this.peek() && this.peek()?.value !== ')') {
      const p = this.peek()!;
      if (p.type === 'Identifier') {
        params.push(p.value);
      }
      this.consume();
      if (this.peek()?.value === ',') this.consume(',');
    }
    this.consume(')');

    const children: ASTNode[] = [];
    let endTok = startTok;
    if (this.peek()?.value === '{') {
      const block = this.parseBlockStatement();
      children.push(block);
      endTok = this.tokens[this.current - 1];
    }

    return {
      id: this.nextId(),
      type: 'FunctionDeclaration',
      name,
      details: { params },
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseClassDeclaration(): ASTNode {
    const startTok = this.consume('class');
    const nameTok = this.consume(undefined, 'Expected class identifier');
    const name = nameTok.value;
    const children: ASTNode[] = [];

    let extendsClass = '';
    if (this.peek()?.value === 'extends') {
      this.consume('extends');
      const extTok = this.consume();
      extendsClass = extTok.value;
    }

    this.consume('{');
    while (this.peek() && this.peek()?.value !== '}') {
      const prevCurrent = this.current;
      try {
        const member = this.parseClassMember();
        if (member) children.push(member);
      } catch {
        // Safe fail-recovery
      }
      if (this.current === prevCurrent) {
        this.consume();
      }
    }
    const endTok = this.consume('}');

    return {
      id: this.nextId(),
      type: 'ClassDeclaration',
      name,
      details: { name, extends: extendsClass },
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseClassMember(): ASTNode | null {
    const tok = this.peek();
    if (!tok || tok.value === '}') return null;

    const startTok = tok;
    let name = '';
    let isMethod = false;

    // Fast check if it's static/public/private
    while (this.peek() && ['public', 'private', 'protected', 'static', 'readonly', 'async'].includes(this.peek()!.value)) {
      this.consume();
    }

    const nameTok = this.consume();
    name = nameTok.value;

    const children: ASTNode[] = [];
    let endTok = nameTok;

    if (this.peek()?.value === '(') {
      isMethod = true;
      this.consume('(');
      while (this.peek() && this.peek()?.value !== ')') {
        this.consume();
      }
      this.consume(')');
      
      if (this.peek()?.value === '{') {
        const body = this.parseBlockStatement();
        children.push(body);
        endTok = this.tokens[this.current - 1];
      }
    } else {
      // Property assignment or declaration
      if (this.peek()?.value === '=') {
        this.consume('=');
        const expr = this.parseExpression();
        if (expr) children.push(expr);
      }
      if (this.peek()?.value === ';') {
        endTok = this.consume(';');
      } else {
        endTok = this.tokens[this.current - 1] || startTok;
      }
    }

    return {
      id: this.nextId(),
      type: isMethod ? 'MethodDefinition' : 'PropertyDefinition',
      name,
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseIfStatement(): ASTNode {
    const startTok = this.consume('if');
    this.consume('(');
    const testNode = this.parseExpression();
    this.consume(')');

    const children: ASTNode[] = [];
    if (testNode) {
      testNode.type = 'TestCondition';
      children.push(testNode);
    }

    // Parse main consequent statement
    const consequent = this.parseStatement();
    if (consequent) children.push(consequent);

    let endTok = this.tokens[this.current - 1] || startTok;

    // Parse alternate 'else'
    if (this.peek()?.value === 'else') {
      this.consume('else');
      const alternate = this.parseStatement();
      if (alternate) {
        alternate.type = 'AlternateBranch';
        children.push(alternate);
      }
      endTok = this.tokens[this.current - 1] || startTok;
    }

    return {
      id: this.nextId(),
      type: 'IfStatement',
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseForStatement(): ASTNode {
    const startTok = this.consume('for');
    this.consume('(');
    
    // Consume internal loop specs simply
    while (this.peek() && this.peek()?.value !== ')') {
      this.consume();
    }
    this.consume(')');

    const children: ASTNode[] = [];
    const body = this.parseStatement();
    if (body) children.push(body);

    const endTok = this.tokens[this.current - 1] || startTok;

    return {
      id: this.nextId(),
      type: 'ForStatement',
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseWhileStatement(): ASTNode {
    const startTok = this.consume('while');
    this.consume('(');
    const test = this.parseExpression();
    this.consume(')');

    const children: ASTNode[] = [];
    if (test) {
      test.type = 'TestCondition';
      children.push(test);
    }

    const body = this.parseStatement();
    if (body) children.push(body);

    const endTok = this.tokens[this.current - 1] || startTok;

    return {
      id: this.nextId(),
      type: 'WhileStatement',
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseReturnStatement(): ASTNode {
    const startTok = this.consume('return');
    const children: ASTNode[] = [];
    let endTok = startTok;

    if (this.peek() && this.peek()?.value !== ';') {
      const expr = this.parseExpression();
      if (expr) {
        children.push(expr);
      }
    }

    if (this.peek()?.value === ';') {
      endTok = this.consume(';');
    } else {
      endTok = this.tokens[this.current - 1] || startTok;
    }

    return {
      id: this.nextId(),
      type: 'ReturnStatement',
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseGenericKeywordStatement(): ASTNode {
    const startTok = this.consume();
    let endTok = startTok;

    while (this.peek() && this.peek()?.value !== ';') {
      endTok = this.consume();
    }
    if (this.peek()?.value === ';') {
      endTok = this.consume(';');
    }

    return {
      id: this.nextId(),
      type: 'KeywordStatement',
      name: startTok.value,
      loc: this.createLocation(startTok, endTok),
      children: [],
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseBlockStatement(): ASTNode {
    const startTok = this.consume('{');
    const children: ASTNode[] = [];

    while (this.peek() && this.peek()?.value !== '}') {
      const prevCurrent = this.current;
      try {
        const stmt = this.parseStatement();
        if (stmt) children.push(stmt);
      } catch {
        // Safe fail-recovery
      }
      if (this.current === prevCurrent) {
        this.consume();
      }
    }
    const endTok = this.consume('}');

    return {
      id: this.nextId(),
      type: 'BlockStatement',
      loc: this.createLocation(startTok, endTok),
      children,
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseExpressionStatement(): ASTNode {
    const startTok = this.peek()!;
    const exprNode = this.parseExpression();
    let endTok = this.tokens[this.current - 1] || startTok;

    if (this.peek()?.value === ';') {
      endTok = this.consume(';');
    }

    return {
      id: this.nextId(),
      type: 'ExpressionStatement',
      loc: this.createLocation(startTok, endTok),
      children: exprNode ? [exprNode] : [],
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }

  private parseExpression(): ASTNode | null {
    const tok = this.peek();
    if (!tok || tok.value === ';' || tok.value === '}' || tok.value === ')') return null;

    const startTok = tok;
    let name = tok.value;
    let type = 'Expression';

    // Quick parse CallExpression
    if (tok.type === 'Identifier' && this.peekAhead(1)?.value === '(') {
      type = 'CallExpression';
      this.consume(); // identifier
      this.consume('('); // '('
      
      const children: ASTNode[] = [];
      while (this.peek() && this.peek()?.value !== ')') {
        const prevCurrent = this.current;
        const arg = this.parseExpression();
        if (arg) children.push(arg);
        if (this.peek()?.value === ',') {
          this.consume(',');
        }
        if (this.current === prevCurrent) {
          this.consume();
        }
      }
      this.consume(')');
      const endTok = this.tokens[this.current - 1] || startTok;

      return {
        id: this.nextId(),
        type,
        name,
        loc: this.createLocation(startTok, endTok),
        children,
        raw: this.code.slice(startTok.start, endTok.end)
      };
    }

    // Generic terminal or flat expression parsing
    let endTok = startTok;
    while (this.peek() && ![';', '}', ')', ',', ']', '==', '===', '=', '=>'].includes(this.peek()!.value)) {
      endTok = this.consume();
    }

    return {
      id: this.nextId(),
      type,
      name,
      loc: this.createLocation(startTok, endTok),
      children: [],
      raw: this.code.slice(startTok.start, endTok.end)
    };
  }
}

// Static Analysis and Refactor rules
export interface CodeMetrics {
  totalLines: number;
  totalTokens: number;
  cognitiveComplexity: number;
  maintainabilityIndex: number;
  declarationsCount: {
    functions: number;
    classes: number;
    variables: number;
    imports: number;
  };
}

export interface CodeRefactorIssue {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  loc?: SourceLocation;
  suggestion: string;
}

export function analyzeAST(root: ASTNode, tokens: Token[], rawCode: string): {
  metrics: CodeMetrics;
  issues: CodeRefactorIssue[];
} {
  let functions = 0;
  let classes = 0;
  let variables = 0;
  let imports = 0;
  let nestingDepth = 0;
  let maxNestingDepth = 0;
  let cognitiveComplexity = 0;

  const issues: CodeRefactorIssue[] = [];

  const visit = (node: ASTNode, depth = 0) => {
    if (node.type === 'FunctionDeclaration' || node.type === 'ArrowFunctionExpression' || node.type === 'ArrowFunctionDeclaration') {
      functions++;
      cognitiveComplexity += depth; // Function declarations add to cognitive load
    }
    if (node.type === 'ClassDeclaration') {
      classes++;
    }
    if (node.type === 'VariableDeclaration') {
      variables++;
      
      // Recommendation: unused or checking const vs let
      const kind = node.details?.kind;
      const isArrow = node.details?.isArrow;
      if (kind === 'var') {
        issues.push({
          id: `var_${node.id}`,
          title: 'Legacy "var" Keyword Used',
          description: `Variable \`${node.name}\` declared with legacy \`var\` keyword.`,
          severity: 'medium',
          loc: node.loc,
          suggestion: `Replace \`var\` with \`const\` (preferable) or \`let\` to enforce block scoping.`
        });
      }
    }
    if (node.type === 'ImportDeclaration') {
      imports++;
    }

    if (node.type === 'IfStatement' || node.type === 'ForStatement' || node.type === 'WhileStatement') {
      cognitiveComplexity += (depth + 1);
      if (depth + 1 > maxNestingDepth) {
        maxNestingDepth = depth + 1;
      }
      if (depth >= 3) {
        issues.push({
          id: `nesting_${node.id}`,
          title: 'Deeply Nested Syntactic Branch',
          description: `Nesting depth is too high here (depth: ${depth + 1}).`,
          severity: 'high',
          loc: node.loc,
          suggestion: `Refactor this logic into smaller, dedicated helper functions, or use guard clauses (early returns) to flatten branches.`
        });
      }
    }

    // Traverse children
    node.children.forEach(c => visit(c, depth + (node.type === 'BlockStatement' ? 1 : 0)));
  };

  visit(root);

  // Compute Lines of Code
  const lines = rawCode.split('\n');
  const totalLines = lines.length;

  // Simple Halstead Metrics approximation for Maintainability Index
  const volume = tokens.length * Math.log2(Math.max(1, new Set(tokens.map(t => t.value)).size));
  const maintainabilityIndex = Math.min(
    100,
    Math.max(
      0,
      Math.round(171 - 5.2 * Math.log(volume) - 0.23 * cognitiveComplexity - 16.2 * Math.log(totalLines))
    )
  );

  // General heuristics for other code issues
  if (functions > 10) {
    issues.push({
      id: 'high_function_count',
      title: 'High Function Density',
      description: `This file contains ${functions} functions, exceeding recommended cohesion guidelines.`,
      severity: 'low',
      suggestion: 'Split this file into modular components or utility folders to improve maintainability.'
    });
  }

  // Look for leftover console.log statements from tokens
  const consoleLogs = tokens.filter((t, idx) => 
    t.value === 'console' && 
    tokens[idx + 1]?.value === '.' && 
    tokens[idx + 2]?.value === 'log'
  );

  consoleLogs.forEach((cl, i) => {
    issues.push({
      id: `console_log_${i}`,
      title: 'Production Console Log Leftover',
      description: 'Avoid pushing code with console.log statements to production.',
      severity: 'low',
      loc: {
        start: { line: cl.line, column: cl.column, index: cl.start },
        end: { line: cl.line, column: cl.column + 11, index: cl.start + 11 }
      },
      suggestion: 'Remove or use a custom system logger that filters diagnostic levels in production.'
    });
  });

  return {
    metrics: {
      totalLines,
      totalTokens: tokens.length,
      cognitiveComplexity,
      maintainabilityIndex,
      declarationsCount: {
        functions,
        classes,
        variables,
        imports
      }
    },
    issues
  };
}
