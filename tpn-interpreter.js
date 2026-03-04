// TPN 2D Interpreter — Turtle Procedure Notation
// Full implementation per the TPN_2D_Interpreter_PRD.md
// Architecture: Lexer → Indentation-aware Parser → AST → Generator-based Evaluator

var tpnInterpreter = (function() {
  "use strict";

  // ============================================================
  // TOKEN TYPES
  // ============================================================
  var TT = {
    NUMBER:    'NUMBER',
    STRING:    'STRING',
    IDENT:     'IDENT',
    ARROW:     'ARROW',
    PLUS:      'PLUS',
    MINUS:     'MINUS',
    STAR:      'STAR',
    SLASH:     'SLASH',
    CARET:     'CARET',
    LPAREN:    'LPAREN',
    RPAREN:    'RPAREN',
    LBRACKET:  'LBRACKET',
    RBRACKET:  'RBRACKET',
    COMMA:     'COMMA',
    LT:        'LT',
    GT:        'GT',
    EQ:        'EQ',
    EOF:       'EOF'
  };

  // ============================================================
  // LEXER — Tokenizes a single line (no newlines in input)
  // ============================================================
  function tokenize(source) {
    var tokens = [];
    var i = 0;
    var len = source.length;

    while (i < len) {
      var ch = source[i];

      if (ch === ' ' || ch === '\t') { i++; continue; }

      // Semicolon comment — skip rest of line
      if (ch === ';') break;

      // Arrow: ← or := or <-
      if (ch === '\u2190') {
        tokens.push({ type: TT.ARROW, value: '\u2190' });
        i++; continue;
      }
      if (ch === ':' && i + 1 < len && source[i + 1] === '=') {
        tokens.push({ type: TT.ARROW, value: ':=' });
        i += 2; continue;
      }
      if (ch === '<' && i + 1 < len && source[i + 1] === '-') {
        tokens.push({ type: TT.ARROW, value: '<-' });
        i += 2; continue;
      }

      if (ch === '+') { tokens.push({ type: TT.PLUS }); i++; continue; }
      if (ch === '-') { tokens.push({ type: TT.MINUS }); i++; continue; }
      if (ch === '*') { tokens.push({ type: TT.STAR }); i++; continue; }
      if (ch === '/') { tokens.push({ type: TT.SLASH }); i++; continue; }
      if (ch === '^') { tokens.push({ type: TT.CARET }); i++; continue; }
      if (ch === '(') { tokens.push({ type: TT.LPAREN }); i++; continue; }
      if (ch === ')') { tokens.push({ type: TT.RPAREN }); i++; continue; }
      if (ch === '[') { tokens.push({ type: TT.LBRACKET }); i++; continue; }
      if (ch === ']') { tokens.push({ type: TT.RBRACKET }); i++; continue; }
      if (ch === ',') { tokens.push({ type: TT.COMMA }); i++; continue; }
      if (ch === '<') { tokens.push({ type: TT.LT }); i++; continue; }
      if (ch === '>') { tokens.push({ type: TT.GT }); i++; continue; }
      if (ch === '=') { tokens.push({ type: TT.EQ }); i++; continue; }

      // String literal
      if (ch === '"') {
        i++;
        var str = '';
        while (i < len && source[i] !== '"') { str += source[i]; i++; }
        if (i < len) i++; // closing quote
        tokens.push({ type: TT.STRING, value: str });
        continue;
      }

      // Number literal
      if (ch >= '0' && ch <= '9') {
        var num = '';
        var isReal = false;
        while (i < len && ((source[i] >= '0' && source[i] <= '9') || source[i] === '.')) {
          if (source[i] === '.') isReal = true;
          num += source[i]; i++;
        }
        tokens.push({ type: TT.NUMBER, value: isReal ? parseFloat(num) : parseInt(num, 10), isReal: isReal });
        continue;
      }

      // Identifier
      if ((ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || ch === '_' || ch === '.') {
        var ident = '';
        while (i < len) {
          var c = source[i];
          if ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') ||
              (c >= '0' && c <= '9') || c === '_' || c === '.' || c === '?') {
            ident += c; i++;
          } else break;
        }
        tokens.push({ type: TT.IDENT, value: ident.toUpperCase() });
        continue;
      }

      i++; // skip unknown
    }

    tokens.push({ type: TT.EOF });
    return tokens;
  }

  // ============================================================
  // AST NODE CONSTRUCTORS
  // ============================================================
  function NumNode(v, real) { return { type: 'Num', value: v, isReal: !!real }; }
  function StrNode(v) { return { type: 'Str', value: v }; }
  function ListNode(els) { return { type: 'List', elements: els }; }
  function IdNode(n) { return { type: 'Id', name: n }; }
  function BinNode(op, l, r) { return { type: 'Bin', op: op, left: l, right: r }; }
  function UnNode(op, x) { return { type: 'Un', op: op, operand: x }; }
  function AssignNode(tgt, val) { return { type: 'Assign', target: tgt, value: val }; }
  function ListAssignNode(names, val) { return { type: 'ListAssign', names: names, value: val }; }
  function ProcDefNode(name, params, body) { return { type: 'ProcDef', name: name, params: params, body: body }; }
  function CallNode(name, args) { return { type: 'Call', name: name, args: args }; }
  function IfNode(cond, th, el) { return { type: 'If', cond: cond, th: th, el: el }; }
  function RepeatNNode(count, body) { return { type: 'RepeatN', count: count, body: body }; }
  function RepeatForeverNode(body) { return { type: 'RepeatForever', body: body }; }
  function RepeatUntilNode(cond, body, pre) { return { type: 'RepeatUntil', cond: cond, body: body, pre: pre }; }
  function RepeatForRangeNode(v, from, to, body) { return { type: 'RepeatForRange', variable: v, from: from, to: to, body: body }; }
  function RepeatForInNode(v, list, body) { return { type: 'RepeatForIn', variable: v, list: list, body: body }; }
  function ReturnNode(val) { return { type: 'Return', value: val }; }
  function StopNode() { return { type: 'Stop' }; }
  function BlockNode(stmts) { return { type: 'Block', stmts: stmts }; }

  // ============================================================
  // EXPRESSION PARSER (operates on a token array)
  // ============================================================
  function ExprParser(tokens) {
    var pos = 0;
    function peek() { return tokens[pos]; }
    function advance() { return tokens[pos++]; }
    function at(t) { return tokens[pos] && tokens[pos].type === t; }
    function atId(n) { return at(TT.IDENT) && tokens[pos].value === n; }
    function expect(t) {
      if (!at(t)) throw new Error('Expected ' + t + ' but got ' + (tokens[pos] ? tokens[pos].type : 'EOF'));
      return advance();
    }
    function atEnd() { return at(TT.EOF); }

    function parseExpr() { return parseComparison(); }

    function parseComparison() {
      var left = parseAddSub();
      while (at(TT.GT) || at(TT.LT) || at(TT.EQ)) {
        var tok = advance();
        var op = tok.type === TT.GT ? '>' : (tok.type === TT.LT ? '<' : '=');
        left = BinNode(op, left, parseAddSub());
      }
      return left;
    }

    function parseAddSub() {
      var left = parseMulDiv();
      while (at(TT.PLUS) || at(TT.MINUS)) {
        var op = advance().type === TT.PLUS ? '+' : '-';
        left = BinNode(op, left, parseMulDiv());
      }
      return left;
    }

    function parseMulDiv() {
      var left = parsePower();
      while (at(TT.STAR) || at(TT.SLASH)) {
        var op = advance().type === TT.STAR ? '*' : '/';
        left = BinNode(op, left, parsePower());
      }
      return left;
    }

    function parsePower() {
      var base = parseUnary();
      if (at(TT.CARET)) {
        advance();
        return BinNode('^', base, parsePower()); // right-associative
      }
      return base;
    }

    function parseUnary() {
      if (at(TT.MINUS)) {
        advance();
        return UnNode('-', parseUnary());
      }
      return parsePrimary();
    }

    function parsePrimary() {
      if (at(TT.NUMBER)) {
        var t = advance();
        return NumNode(t.value, t.isReal);
      }
      if (at(TT.STRING)) {
        return StrNode(advance().value);
      }
      if (at(TT.LPAREN)) {
        advance();
        var e = parseExpr();
        expect(TT.RPAREN);
        return e;
      }
      if (at(TT.LBRACKET)) {
        return parseListLiteral();
      }
      if (at(TT.IDENT)) {
        var name = peek().value;
        if (name === 'TRUE') { advance(); return StrNode('TRUE'); }
        if (name === 'FALSE') { advance(); return StrNode('FALSE'); }

        // Built-in functions that return values
        if (isValueFunction(name)) {
          advance();
          return parseFuncArgs(name);
        }

        // State queries
        if (name === 'XCOR' || name === 'YCOR' || name === 'HEADING' || name === 'TURTLE.STATE') {
          advance();
          return CallNode(name, []);
        }

        advance();
        // If followed by (, treat as a function call (user-defined procedure)
        if (at(TT.LPAREN)) {
          var fargs = [];
          advance(); // (
          if (!at(TT.RPAREN)) {
            fargs.push(parseExpr());
            while (at(TT.COMMA)) { advance(); fargs.push(parseExpr()); }
          }
          expect(TT.RPAREN);
          return CallNode(name, fargs);
        }
        return IdNode(name);
      }
      throw new Error('Unexpected: ' + (tokens[pos] ? JSON.stringify(tokens[pos]) : 'end'));
    }

    function isValueFunction(n) {
      return n === 'SQRT' || n === 'ABS' || n === 'SIN' || n === 'COS' ||
             n === 'ATAN' || n === 'REMAINDER' || n === 'RAND' ||
             n === 'INT' || n === 'ROUND' ||
             n === 'BOTH' || n === 'EITHER' || n === 'NOT' ||
             n === 'ITEM' || n === 'FIRST' || n === 'REST';
    }

    function funcArgCount(n) {
      switch (n) {
        case 'SQRT': case 'ABS': case 'SIN': case 'COS':
        case 'INT': case 'ROUND': case 'NOT': case 'FIRST': case 'REST':
          return 1;
        case 'ATAN': case 'REMAINDER': case 'RAND':
        case 'BOTH': case 'EITHER': case 'ITEM':
          return 2;
        default: return 0;
      }
    }

    function parseFuncArgs(name) {
      var args = [];
      if (at(TT.LPAREN)) {
        advance();
        if (!at(TT.RPAREN)) {
          args.push(parseExpr());
          while (at(TT.COMMA)) { advance(); args.push(parseExpr()); }
        }
        expect(TT.RPAREN);
      } else {
        var count = funcArgCount(name);
        for (var i = 0; i < count; i++) {
          args.push(parseExpr());
        }
      }
      return CallNode(name, args);
    }

    function parseListLiteral() {
      expect(TT.LBRACKET);
      var els = [];
      while (!at(TT.RBRACKET) && !atEnd()) {
        // Use parseUnary so that [5 -1] parses as two elements (5 and -1)
        // rather than one expression (5 - 1 = 4).
        // Use parens for binary expressions inside lists: [(5 - 1)]
        els.push(parseUnary());
      }
      expect(TT.RBRACKET);
      return ListNode(els);
    }

    return {
      parseExpr: parseExpr,
      pos: function() { return pos; },
      setPos: function(p) { pos = p; },
      peek: peek,
      advance: advance,
      at: at,
      atId: atId,
      atEnd: atEnd,
      expect: expect,
      parseUnary: parseUnary,
      parsePrimary: parsePrimary,
      isValueFunction: isValueFunction,
      parseFuncArgs: parseFuncArgs,
      parseListLiteral: parseListLiteral
    };
  }

  // ============================================================
  // INDENTATION-BASED LINE PARSER
  // ============================================================
  // Split source into lines, build a tree based on indentation,
  // then parse each node into AST.

  function getIndent(line) {
    var n = 0;
    for (var i = 0; i < line.length; i++) {
      if (line[i] === ' ') n++;
      else if (line[i] === '\t') n += 4;
      else break;
    }
    return n;
  }

  // Build a tree of {text, children} from indented lines
  function buildLineTree(lines, startIdx, baseIndent) {
    var result = [];
    var i = startIdx;

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();
      if (trimmed === '' || trimmed[0] === ';') { i++; continue; }

      var indent = getIndent(line);
      if (indent < baseIndent) break;

      var node = { text: trimmed, children: [], lineIdx: i };
      i++;

      // Collect children at deeper indentation
      if (i < lines.length) {
        var nextNonEmpty = i;
        while (nextNonEmpty < lines.length && lines[nextNonEmpty].trim() === '') nextNonEmpty++;
        if (nextNonEmpty < lines.length) {
          var childIndent = getIndent(lines[nextNonEmpty]);
          if (childIndent > indent) {
            var childResult = buildLineTree(lines, i, childIndent);
            node.children = childResult.nodes;
            i = childResult.nextIdx;
          }
        }
      }

      result.push(node);
    }

    return { nodes: result, nextIdx: i };
  }

  // Parse a complete source string into an AST
  function parseSource(source) {
    var lines = source.split('\n');
    var tree = buildLineTree(lines, 0, 0);
    return parseNodeList(tree.nodes);
  }

  function parseNodeList(nodes) {
    var stmts = [];
    var i = 0;
    while (i < nodes.length) {
      var result = parseNode(nodes, i);
      if (result.stmt) stmts.push(result.stmt);
      i = result.nextIdx;
    }
    return BlockNode(stmts);
  }

  function parseNode(nodes, idx) {
    var node = nodes[idx];
    var tokens = tokenize(node.text);
    var ep = ExprParser(tokens);

    // Skip empty token lists
    if (ep.atEnd()) return { stmt: null, nextIdx: idx + 1 };

    var first = ep.peek();
    if (!first || first.type !== TT.IDENT) {
      // Try to parse as assignment with list target: [A B] <- expr
      if (first && first.type === TT.LBRACKET) {
        var stmt = parseLineAsListAssign(ep);
        return { stmt: stmt, nextIdx: idx + 1 };
      }
      return { stmt: null, nextIdx: idx + 1 };
    }

    var keyword = first.value;

    // TO definition
    if (keyword === 'TO') {
      return parseToDef(ep, node, idx);
    }

    // IF statement
    if (keyword === 'IF') {
      return parseIfStmt(ep, node, nodes, idx);
    }

    // REPEAT variants
    if (keyword === 'REPEAT') {
      return parseRepeatStmt(ep, node, nodes, idx);
    }

    // RETURN
    if (keyword === 'RETURN') {
      ep.advance();
      var val = null;
      if (!ep.atEnd()) val = ep.parseExpr();
      return { stmt: ReturnNode(val), nextIdx: idx + 1 };
    }

    // STOP
    if (keyword === 'STOP') {
      ep.advance();
      return { stmt: StopNode(), nextIdx: idx + 1 };
    }

    // Check for assignment: IDENT <- expr
    if (tokens.length >= 3 && tokens[1].type === TT.ARROW) {
      ep.advance(); // skip ident
      ep.advance(); // skip arrow
      var expr = ep.parseExpr();
      return { stmt: AssignNode(keyword, expr), nextIdx: idx + 1 };
    }

    // Command / procedure call
    ep.advance(); // consume the command name
    var stmt2 = parseCommandCall(ep, keyword);
    return { stmt: stmt2, nextIdx: idx + 1 };
  }

  function parseLineAsListAssign(ep) {
    ep.expect(TT.LBRACKET);
    var names = [];
    while (ep.at(TT.IDENT)) names.push(ep.advance().value);
    ep.expect(TT.RBRACKET);
    ep.expect(TT.ARROW);
    var val = ep.parseExpr();
    return ListAssignNode(names, val);
  }

  function parseToDef(ep, node, idx) {
    ep.advance(); // TO
    var name = ep.expect(TT.IDENT).value;
    var params = [];

    if (ep.at(TT.LPAREN)) {
      ep.advance();
      if (!ep.at(TT.RPAREN)) {
        params.push(parseProcParam(ep));
        while (ep.at(TT.COMMA)) { ep.advance(); params.push(parseProcParam(ep)); }
      }
      ep.expect(TT.RPAREN);
    } else {
      while (ep.at(TT.IDENT) || ep.at(TT.LBRACKET)) {
        if (ep.at(TT.LBRACKET)) {
          params.push(parseProcParam(ep));
        } else {
          params.push(ep.advance().value);
        }
      }
    }

    var body = parseNodeList(node.children);
    return { stmt: ProcDefNode(name, params, body), nextIdx: idx + 1 };
  }

  function parseProcParam(ep) {
    if (ep.at(TT.LBRACKET)) {
      ep.advance();
      var names = [];
      while (ep.at(TT.IDENT)) names.push(ep.advance().value);
      ep.expect(TT.RBRACKET);
      return { type: 'destructured', names: names };
    }
    return ep.expect(TT.IDENT).value;
  }

  function parseIfStmt(ep, node, nodes, idx) {
    ep.advance(); // IF

    var cond = ep.parseExpr();
    var thenBranch = null;
    var elseBranch = null;

    if (ep.atId('THEN')) {
      ep.advance();
      if (ep.atEnd()) {
        // Block THEN — body is in children
        var parsed = splitIfChildren(node.children);
        thenBranch = parseNodeList(parsed.thenNodes);
        if (parsed.elseNodes.length > 0) elseBranch = parseNodeList(parsed.elseNodes);
      } else {
        // Inline THEN — parse rest of line
        var thenStmts = [parseInlineStmt(ep)];
        thenBranch = BlockNode(thenStmts);
        if (ep.atId('ELSE')) {
          ep.advance();
          elseBranch = BlockNode([parseInlineStmt(ep)]);
        }
      }
    } else {
      // Block form without inline THEN — children contain THEN/ELSE blocks
      var parsed2 = splitIfChildren(node.children);
      thenBranch = parseNodeList(parsed2.thenNodes);
      if (parsed2.elseNodes.length > 0) elseBranch = parseNodeList(parsed2.elseNodes);
    }

    return { stmt: IfNode(cond, thenBranch, elseBranch), nextIdx: idx + 1 };
  }

  // Split IF's children into THEN and ELSE node lists,
  // handling both cases where THEN/ELSE are standalone nodes with their own children
  // and where they are inline siblings
  function splitIfChildren(children) {
    var thenNodes = [];
    var elseNodes = [];
    var inElse = false;

    for (var i = 0; i < children.length; i++) {
      var ct = children[i].text.trim().toUpperCase();
      if (ct === 'THEN') {
        // THEN node — its children become the then-body
        if (children[i].children.length > 0) {
          thenNodes = thenNodes.concat(children[i].children);
        }
        continue;
      }
      if (ct === 'ELSE') {
        inElse = true;
        // ELSE node — its children become the else-body
        if (children[i].children.length > 0) {
          elseNodes = elseNodes.concat(children[i].children);
        }
        continue;
      }
      if (inElse) {
        elseNodes.push(children[i]);
      } else {
        thenNodes.push(children[i]);
      }
    }

    return { thenNodes: thenNodes, elseNodes: elseNodes };
  }

  function parseInlineStmt(ep) {
    if (ep.atId('RETURN')) {
      ep.advance();
      var v = ep.atEnd() ? null : ep.parseExpr();
      return ReturnNode(v);
    }
    if (ep.atId('STOP')) { ep.advance(); return StopNode(); }
    if (ep.atId('IF')) return parseInlineIf(ep);

    // Check for assignment
    var saved = ep.pos();
    if (ep.at(TT.IDENT)) {
      var name = ep.peek().value;
      ep.advance();
      if (ep.at(TT.ARROW)) {
        ep.advance();
        return AssignNode(name, ep.parseExpr());
      }
      ep.setPos(saved);
    }

    // Command call
    if (ep.at(TT.IDENT)) {
      var cmdName = ep.advance().value;
      return parseCommandCall(ep, cmdName);
    }

    throw new Error('Expected statement');
  }

  function parseInlineIf(ep) {
    ep.advance(); // IF
    var cond = ep.parseExpr();
    var thenBranch = null, elseBranch = null;
    if (ep.atId('THEN')) {
      ep.advance();
      thenBranch = BlockNode([parseInlineStmt(ep)]);
      if (ep.atId('ELSE')) {
        ep.advance();
        elseBranch = BlockNode([parseInlineStmt(ep)]);
      }
    }
    return IfNode(cond, thenBranch, elseBranch);
  }

  function parseRepeatStmt(ep, node, nodes, idx) {
    ep.advance(); // REPEAT

    // REPEAT FOREVER
    if (ep.atId('FOREVER')) {
      ep.advance();
      return { stmt: RepeatForeverNode(parseNodeList(node.children)), nextIdx: idx + 1 };
    }

    // REPEAT UNTIL cond (pre-test)
    if (ep.atId('UNTIL')) {
      ep.advance();
      var cond = ep.parseExpr();
      return { stmt: RepeatUntilNode(cond, parseNodeList(node.children), true), nextIdx: idx + 1 };
    }

    // REPEAT FOR
    if (ep.atId('FOR')) {
      ep.advance();
      var varName = ep.expect(TT.IDENT).value;

      if (ep.at(TT.EQ)) {
        ep.advance();
        var from = ep.parseExpr();
        ep.expect(TT.IDENT); // TO
        var to = ep.parseExpr();
        return { stmt: RepeatForRangeNode(varName, from, to, parseNodeList(node.children)), nextIdx: idx + 1 };
      }
      if (ep.atId('IN')) {
        ep.advance();
        var list = ep.parseExpr();
        return { stmt: RepeatForInNode(varName, list, parseNodeList(node.children)), nextIdx: idx + 1 };
      }
      throw new Error('Expected = or IN after REPEAT FOR variable');
    }

    // REPEAT with nothing more on line — post-test loop
    // Body is children, last child should be UNTIL cond
    if (ep.atEnd()) {
      // Look for UNTIL among children
      var bodyChildren = [];
      var untilCond = null;
      for (var ui = 0; ui < node.children.length; ui++) {
        var ut = node.children[ui].text.trim().toUpperCase();
        if (ut.indexOf('UNTIL') === 0) {
          // Parse the UNTIL condition
          var utTokens = tokenize(node.children[ui].text);
          var uep = ExprParser(utTokens);
          uep.advance(); // skip UNTIL
          untilCond = uep.parseExpr();
        } else {
          bodyChildren.push(node.children[ui]);
        }
      }

      // Also check sibling nodes for UNTIL (when UNTIL is at same indent as REPEAT)
      if (!untilCond && idx + 1 < nodes.length) {
        var nextText = nodes[idx + 1].text.trim().toUpperCase();
        if (nextText.indexOf('UNTIL') === 0) {
          var ntTokens = tokenize(nodes[idx + 1].text);
          var nep = ExprParser(ntTokens);
          nep.advance(); // skip UNTIL
          untilCond = nep.parseExpr();
          if (bodyChildren.length === 0) bodyChildren = node.children;
          return { stmt: RepeatUntilNode(untilCond, parseNodeList(bodyChildren), false), nextIdx: idx + 2 };
        }
      }

      if (untilCond) {
        return { stmt: RepeatUntilNode(untilCond, parseNodeList(bodyChildren), false), nextIdx: idx + 1 };
      }

      // No UNTIL found — treat as error or infinite repeat
      return { stmt: RepeatForeverNode(parseNodeList(node.children)), nextIdx: idx + 1 };
    }

    // REPEAT N
    var count = ep.parseExpr();
    return { stmt: RepeatNNode(count, parseNodeList(node.children)), nextIdx: idx + 1 };
  }

  function parseCommandCall(ep, name) {
    var args = [];

    // No-arg commands
    var noArg = ['CLEARSCREEN', 'PENUP', 'PENDOWN', 'SHOWTURTLE', 'HIDETURTLE'];
    if (noArg.indexOf(name) >= 0) return CallNode(name, []);

    // Known arg counts
    var singleArg = ['FORWARD', 'BACK', 'LEFT', 'RIGHT', 'SETHEADING', 'SETPOS', 'SETTURTLE', 'PRINT', 'EXECUTE'];
    if (singleArg.indexOf(name) >= 0) {
      if (!ep.atEnd()) args.push(ep.parseExpr());
      return CallNode(name, args);
    }

    if (name === 'SETXY') {
      if (!ep.atEnd()) args.push(ep.parseExpr());
      if (!ep.atEnd()) args.push(ep.parseExpr());
      return CallNode(name, args);
    }

    // User-defined or unknown — parse args
    if (ep.at(TT.LPAREN)) {
      ep.advance();
      if (!ep.at(TT.RPAREN)) {
        args.push(ep.parseExpr());
        while (ep.at(TT.COMMA)) { ep.advance(); args.push(ep.parseExpr()); }
      }
      ep.expect(TT.RPAREN);
    } else {
      // Space-separated args until end of tokens or a keyword boundary
      while (!ep.atEnd()) {
        // Stop before keywords that belong to enclosing syntax
        if (ep.atId('ELSE') || ep.atId('THEN') || ep.atId('UNTIL')) break;
        try {
          var savedPos = ep.pos();
          args.push(ep.parseExpr());
          // Safety: if pos didn't advance, break to avoid infinite loop
          if (ep.pos() === savedPos) break;
        } catch(e) {
          break;
        }
      }
    }

    return CallNode(name, args);
  }

  // ============================================================
  // ENVIRONMENT (Scope Chain)
  // ============================================================
  function createScope(parent) {
    var vars = {};

    return {
      get: function(name) {
        if (vars.hasOwnProperty(name)) return vars[name];
        if (parent) return parent.get(name);
        throw new Error('Unbound variable: ' + name);
      },
      set: function(name, value) {
        if (vars.hasOwnProperty(name)) {
          // Exists in current scope (e.g. parameter) — update locally
          vars[name] = value;
        } else if (parent && parent.has(name)) {
          // Exists in an ancestor — update there
          parent.set(name, value);
        } else if (parent) {
          // New variable in a child scope — assign to global scope
          parent.set(name, value);
        } else {
          // Root (global) scope — assign here
          vars[name] = value;
        }
      },
      setLocal: function(name, value) {
        vars[name] = value;
      },
      has: function(name) {
        if (vars.hasOwnProperty(name)) return true;
        if (parent) return parent.has(name);
        return false;
      },
      createChild: function() {
        return createScope(this);
      }
    };
  }

  // ============================================================
  // RETURN SIGNAL
  // ============================================================
  function ReturnSignal(value) {
    this.value = value;
  }

  // ============================================================
  // EVALUATOR
  // ============================================================
  function createEvaluator(turtleInterface) {
    var globalScope = createScope(null);
    var procedures = {}; // global procedure table
    var stopRequested = false;

    function requestStop() {
      stopRequested = true;
    }

    // Evaluate an expression to a value
    function evalExpr(node, scope) {
      if (!node) throw new Error('Null expression');

      switch (node.type) {
        case 'Num': return node.value;
        case 'Str': return node.value;
        case 'List': {
          var els = [];
          for (var i = 0; i < node.elements.length; i++) els.push(evalExpr(node.elements[i], scope));
          return els;
        }
        case 'Id': return scope.get(node.name);
        case 'Bin': return evalBin(node, scope);
        case 'Un':
          if (node.op === '-') return -evalExpr(node.operand, scope);
          throw new Error('Unknown unary: ' + node.op);
        case 'Call': return evalCall(node, scope);
        default: throw new Error('Cannot eval: ' + node.type);
      }
    }

    function evalBin(node, scope) {
      var l = evalExpr(node.left, scope);
      var r = evalExpr(node.right, scope);
      switch (node.op) {
        case '+': return l + r;
        case '-': return l - r;
        case '*': return l * r;
        case '/':
          if (r === 0) throw new Error('Division by zero');
          return l / r;
        case '^': return Math.pow(l, r);
        case '>': return l > r ? 'TRUE' : 'FALSE';
        case '<': return l < r ? 'TRUE' : 'FALSE';
        case '=':
          // Use tolerance for floating point comparison
          if (typeof l === 'number' && typeof r === 'number') {
            return Math.abs(l - r) < 1e-9 ? 'TRUE' : 'FALSE';
          }
          return l === r ? 'TRUE' : 'FALSE';
        default: throw new Error('Unknown op: ' + node.op);
      }
    }

    function evalCall(node, scope) {
      var name = node.name;

      // Evaluate args
      var args = [];
      for (var i = 0; i < node.args.length; i++) {
        args.push(evalExpr(node.args[i], scope));
      }

      // Built-in functions
      switch (name) {
        case 'SQRT':
          if (args[0] < 0) throw new Error('SQRT of negative number');
          return Math.sqrt(args[0]);
        case 'ABS': return Math.abs(args[0]);
        case 'SIN': return Math.sin(args[0] * Math.PI / 180);
        case 'COS': return Math.cos(args[0] * Math.PI / 180);
        case 'ATAN': return Math.atan2(args[0], args[1]) * 180 / Math.PI;
        case 'REMAINDER': {
          if (args[1] === 0) throw new Error('REMAINDER by zero');
          var rem = args[0] % args[1];
          if (rem < 0 && args[1] > 0) rem += args[1];
          if (Math.abs(rem) < 1e-9) rem = 0;
          if (Math.abs(rem - args[1]) < 1e-9) rem = 0;
          return rem;
        }
        case 'RAND': return args[0] + Math.random() * (args[1] - args[0]);
        case 'INT': return args[0] >= 0 ? Math.floor(args[0]) : Math.ceil(args[0]);
        case 'ROUND': return Math.round(args[0]);
        case 'BOTH': return (args[0] === 'TRUE' && args[1] === 'TRUE') ? 'TRUE' : 'FALSE';
        case 'EITHER': return (args[0] === 'TRUE' || args[1] === 'TRUE') ? 'TRUE' : 'FALSE';
        case 'NOT': return args[0] === 'TRUE' ? 'FALSE' : 'TRUE';
        case 'ITEM': {
          if (!Array.isArray(args[0])) throw new Error('ITEM requires a list as first argument');
          var idx = args[1] - 1;
          if (idx < 0 || idx >= args[0].length) throw new Error('Index out of bounds');
          return args[0][idx];
        }
        case 'FIRST': {
          if (!Array.isArray(args[0])) throw new Error('FIRST requires a list');
          if (args[0].length === 0) throw new Error('FIRST of empty list');
          return args[0][0];
        }
        case 'REST': {
          if (!Array.isArray(args[0])) throw new Error('REST requires a list');
          if (args[0].length === 0) return [];
          return args[0].slice(1);
        }
        case 'XCOR': return turtleInterface.getX();
        case 'YCOR': return turtleInterface.getY();
        case 'HEADING': return turtleInterface.getHeading();
        case 'TURTLE.STATE':
          return [turtleInterface.getX(), turtleInterface.getY(), turtleInterface.getHeading()];
      }

      // User-defined procedure returning a value
      var proc = procedures[name];
      if (proc) {
        return execProcSync(proc, args, scope);
      }

      throw new Error('Unknown function: ' + name);
    }

    // Execute a procedure synchronously (for expression context)
    function execProcSync(proc, args, callerScope) {
      var childScope = globalScope.createChild();
      bindParams(proc.params, args, childScope);

      var gen = execBlock(proc.body, childScope);
      while (true) {
        var step = gen.next();
        if (step.done) {
          return (step.value instanceof ReturnSignal) ? step.value.value : undefined;
        }
        if (step.value instanceof ReturnSignal) {
          return step.value.value;
        }
        if (step.value && step.value.kind) {
          turtleInterface.execute(step.value);
        }
      }
    }

    function bindParams(params, args, scope) {
      for (var i = 0; i < params.length; i++) {
        var p = params[i];
        var a = i < args.length ? args[i] : 0;
        if (typeof p === 'object' && p.type === 'destructured') {
          if (Array.isArray(a)) {
            for (var d = 0; d < p.names.length; d++) {
              scope.setLocal(p.names[d], d < a.length ? a[d] : 0);
            }
          }
        } else {
          scope.setLocal(p, a);
        }
      }
    }

    // Generator-based execution
    function* execBlock(block, scope) {
      if (!block || !block.stmts) return;
      for (var i = 0; i < block.stmts.length; i++) {
        if (stopRequested) return;
        var r = yield* execStmt(block.stmts[i], scope);
        if (r instanceof ReturnSignal) return r;
      }
    }

    function* execStmt(node, scope) {
      if (stopRequested) return;

      switch (node.type) {
        case 'Assign':
          scope.set(node.target, evalExpr(node.value, scope));
          return;

        case 'ListAssign': {
          var lv = evalExpr(node.value, scope);
          if (Array.isArray(lv)) {
            for (var i = 0; i < node.names.length; i++) {
              scope.set(node.names[i], i < lv.length ? lv[i] : 0);
            }
          }
          return;
        }

        case 'ProcDef':
          procedures[node.name] = { name: node.name, params: node.params, body: node.body };
          return;

        case 'Call':
          return yield* execCallStmt(node, scope);

        case 'If': {
          var c = evalExpr(node.cond, scope);
          if (isTruthy(c)) {
            var r1 = yield* execBlock(node.th, scope);
            if (r1 instanceof ReturnSignal) return r1;
          } else if (node.el) {
            var r2 = yield* execBlock(node.el, scope);
            if (r2 instanceof ReturnSignal) return r2;
          }
          return;
        }

        case 'RepeatN': {
          var n = Math.floor(evalExpr(node.count, scope));
          if (n < 0) n = 0;
          for (var ri = 0; ri < n; ri++) {
            if (stopRequested) return;
            var r3 = yield* execBlock(node.body, scope);
            if (r3 instanceof ReturnSignal) return r3;
          }
          return;
        }

        case 'RepeatForever': {
          while (!stopRequested) {
            var r4 = yield* execBlock(node.body, scope);
            if (r4 instanceof ReturnSignal) return r4;
          }
          return;
        }

        case 'RepeatUntil': {
          if (node.pre) {
            // Pre-test
            while (!stopRequested) {
              if (isTruthy(evalExpr(node.cond, scope))) break;
              var r5 = yield* execBlock(node.body, scope);
              if (r5 instanceof ReturnSignal) return r5;
            }
          } else {
            // Post-test
            do {
              if (stopRequested) return;
              var r6 = yield* execBlock(node.body, scope);
              if (r6 instanceof ReturnSignal) return r6;
            } while (!isTruthy(evalExpr(node.cond, scope)));
          }
          return;
        }

        case 'RepeatForRange': {
          var from = evalExpr(node.from, scope);
          var to = evalExpr(node.to, scope);
          for (var fi = from; fi <= to; fi++) {
            if (stopRequested) return;
            scope.setLocal(node.variable, fi);
            var r7 = yield* execBlock(node.body, scope);
            if (r7 instanceof ReturnSignal) return r7;
          }
          return;
        }

        case 'RepeatForIn': {
          var list = evalExpr(node.list, scope);
          if (!Array.isArray(list)) throw new Error('REPEAT FOR ... IN requires a list');
          for (var li = 0; li < list.length; li++) {
            if (stopRequested) return;
            scope.setLocal(node.variable, list[li]);
            var r8 = yield* execBlock(node.body, scope);
            if (r8 instanceof ReturnSignal) return r8;
          }
          return;
        }

        case 'Return':
          return new ReturnSignal(node.value ? evalExpr(node.value, scope) : undefined);

        case 'Stop':
          return new ReturnSignal(undefined);

        case 'Block':
          return yield* execBlock(node, scope);

        default:
          throw new Error('Unknown stmt: ' + node.type);
      }
    }

    function isTruthy(v) {
      if (v === 'TRUE') return true;
      if (v === 'FALSE') return false;
      if (typeof v === 'number') return v !== 0;
      if (typeof v === 'boolean') return v;
      return !!v;
    }

    function* execCallStmt(node, scope) {
      var name = node.name;
      var args = [];
      for (var i = 0; i < node.args.length; i++) {
        args.push(evalExpr(node.args[i], scope));
      }

      // Turtle commands
      switch (name) {
        case 'FORWARD':
          yield { kind: 'forward', distance: args[0] };
          return;
        case 'BACK':
          yield { kind: 'backward', distance: args[0] };
          return;
        case 'LEFT':
          yield { kind: 'left', angle: args[0] };
          return;
        case 'RIGHT':
          yield { kind: 'right', angle: args[0] };
          return;
        case 'PENUP':
          yield { kind: 'penUp' };
          return;
        case 'PENDOWN':
          yield { kind: 'penDown' };
          return;
        case 'CLEARSCREEN':
          yield { kind: 'clearScreen' };
          return;
        case 'SHOWTURTLE':
          yield { kind: 'showTurtle' };
          return;
        case 'HIDETURTLE':
          yield { kind: 'hideTurtle' };
          return;
        case 'SETHEADING':
          yield { kind: 'setHeading', angle: args[0] };
          return;
        case 'SETXY':
          yield { kind: 'setXY', x: args[0], y: args[1] };
          return;
        case 'SETPOS':
          if (Array.isArray(args[0]) && args[0].length >= 2) {
            yield { kind: 'setXY', x: args[0][0], y: args[0][1] };
          } else {
            throw new Error('SETPOS requires a two-element list');
          }
          return;
        case 'SETTURTLE':
          if (Array.isArray(args[0]) && args[0].length >= 3) {
            yield { kind: 'setTurtle', state: args[0] };
          } else {
            throw new Error('SETTURTLE requires a three-element state list');
          }
          return;
        case 'PRINT':
          yield { kind: 'print', value: formatValue(args[0]) };
          return;
        case 'EXECUTE': {
          if (typeof args[0] !== 'string') throw new Error('EXECUTE requires a string');
          var ast = parseSource(args[0]);
          var r = yield* execBlock(ast, scope);
          if (r instanceof ReturnSignal) return r;
          return;
        }
      }

      // Value-returning builtins called as statements
      if (isBuiltinName(name)) {
        evalCall(node, scope);
        return;
      }

      // User-defined procedure (statement context — RETURN terminates the callee, not the caller)
      var proc = procedures[name];
      if (proc) {
        var childScope = globalScope.createChild();
        bindParams(proc.params, args, childScope);
        yield* execBlock(proc.body, childScope);
        // ReturnSignal from callee is consumed here — it should NOT propagate to the caller
        return;
      }

      throw new Error('Unknown command: ' + name);
    }

    function isBuiltinName(n) {
      return n === 'SQRT' || n === 'ABS' || n === 'SIN' || n === 'COS' ||
             n === 'ATAN' || n === 'REMAINDER' || n === 'RAND' ||
             n === 'INT' || n === 'ROUND' ||
             n === 'BOTH' || n === 'EITHER' || n === 'NOT' ||
             n === 'ITEM' || n === 'FIRST' || n === 'REST' ||
             n === 'XCOR' || n === 'YCOR' || n === 'HEADING' || n === 'TURTLE.STATE';
    }

    function formatValue(val) {
      if (val === undefined || val === null) return '';
      if (Array.isArray(val)) return '[' + val.map(formatValue).join(' ') + ']';
      return String(val);
    }

    // Create a stepper function compatible with envExec
    function createStepper(source) {
      stopRequested = false;
      var ast;
      try {
        ast = parseSource(source);
      } catch(e) {
        var errDone = false;
        return function() {
          if (errDone) return { kind: 'done' };
          errDone = true;
          return { kind: 'error', message: e.message };
        };
      }

      var gen = execBlock(ast, globalScope);
      var done = false;

      return function() {
        if (done || stopRequested) {
          done = true;
          stopRequested = false;
          return { kind: 'done' };
        }
        try {
          var result = gen.next();
          if (result.done) { done = true; return { kind: 'done' }; }
          if (result.value instanceof ReturnSignal) { done = true; return { kind: 'done' }; }
          return result.value || { kind: 'done' };
        } catch(e) {
          done = true;
          return { kind: 'error', message: e.message };
        }
      };
    }

    return Object.freeze({
      createStepper: createStepper,
      requestStop: requestStop
    });
  }

  // ============================================================
  // PUBLIC API
  // ============================================================
  return Object.freeze({
    createEvaluator: createEvaluator
  });
})();
