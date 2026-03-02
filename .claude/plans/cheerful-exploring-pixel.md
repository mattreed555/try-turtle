# TPN 2D Full Interpreter — Implementation Plan

## Overview
Replace the existing basic parser + environment with a full TPN interpreter per the PRD.
New file `tpn-interpreter.js` contains lexer, parser, and evaluator. Modify `turtle.js` to
extend turtle graphics with new commands and wire up the new interpreter.

## Phase 1: Lexer + Parser + Core Evaluator + Basic Commands
- Lexer: tokenize all TPN token types (numbers, strings, identifiers, operators, brackets, arrow, comments)
- Recursive descent parser producing AST nodes
- Generator-based evaluator for async animation compatibility
- Expression evaluation: arithmetic (+,-,*,/,^), comparisons (>,<,=), unary negation, parentheses
- Variables and assignment (← and <-)
- Basic turtle commands: FORWARD, BACK, LEFT, RIGHT, PENUP, PENDOWN, CLEARSCREEN, SHOWTURTLE, HIDETURTLE
- PRINT command
- Case-insensitivity, semicolon comments
- Wire new interpreter to existing jQuery console UI (replace old parser.js + createEnvironment)

## Phase 2: Procedures + Control Flow
- TO procedure definitions with parameters (space-separated and parenthesized/comma forms)
- Procedure calls (both calling conventions)
- Scoped environments (linked frames for local params vs globals)
- RETURN (with and without value) and STOP
- Recursion (direct and mutual)
- IF / THEN / ELSE (inline and block forms)
- REPEAT N (definite count)
- REPEAT FOREVER
- REPEAT UNTIL (pre-test)
- REPEAT ... UNTIL (post-test)
- REPEAT FOR I = X TO Y (range)
- REPEAT FOR I IN [list]

## Phase 3: Built-in Functions + Extended Turtle Commands + Lists
- Math: SQRT, ABS, SIN, COS, ATAN, REMAINDER, RAND, INT, ROUND
- Logical: BOTH, EITHER, NOT
- Extended turtle: SETHEADING, SETXY, SETPOS
- State queries: XCOR, YCOR, HEADING, TURTLE.STATE, SETTURTLE
- Lists: literal syntax [1 2 3], nested lists, ITEM, FIRST, REST
- Structure-directed assignment: [A B C] <- [10 20 30]
- Structure-directed procedure inputs

## Phase 4: EXECUTE + Error Handling + Reference Programs
- EXECUTE command (runtime string evaluation)
- Comprehensive error handling (graceful messages, no crashes)
- Validate all reference programs from PRD §13
- Edge cases from test plan T31
- Stop button / interrupt support for infinite loops
