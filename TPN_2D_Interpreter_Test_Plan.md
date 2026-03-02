# TPN 2D Interpreter — Systematic Test Plan

> **Companion to:** `TPN_2D_Interpreter_PRD.md`
> **Coverage:** All sections of the PRD — lexer, parser, data types, operators, control flow, procedures, turtle commands, built-ins, display, and integration.

---

## How to Use This Document

Each test case specifies:
- **Input** — the TPN program to execute
- **Expected** — the observable result (printed output, turtle state, or drawn geometry)
- **Validates** — the PRD section(s) being exercised

Tests are ordered from low-level (lexer) to high-level (integration). Pass all lower-level tests before running higher-level ones. Tests that require inspecting drawn lines assume the interpreter exposes a `LINE_LOG` — a list of `(x1, y1) → (x2, y2)` segments drawn since the last `CLEARSCREEN`.

A ✓ column is provided for manual sign-off during a test run.

---

## Table of Contents

1. [T1 — Lexer and Tokenization](#t1--lexer-and-tokenization)
2. [T2 — Data Types](#t2--data-types)
3. [T3 — Arithmetic Operators and Precedence](#t3--arithmetic-operators-and-precedence)
4. [T4 — Comparison and Logical Operators](#t4--comparison-and-logical-operators)
5. [T5 — Assignment](#t5--assignment)
6. [T6 — Procedure Definition and Invocation](#t6--procedure-definition-and-invocation)
7. [T7 — Return Values and STOP](#t7--return-values-and-stop)
8. [T8 — Local Variables and Scope](#t8--local-variables-and-scope)
9. [T9 — Structure-Directed Inputs and Assignment](#t9--structure-directed-inputs-and-assignment)
10. [T10 — Recursion](#t10--recursion)
11. [T11 — Control Flow: IF / THEN / ELSE](#t11--control-flow-if--then--else)
12. [T12 — Control Flow: REPEAT (definite)](#t12--control-flow-repeat-definite)
13. [T13 — Control Flow: REPEAT FOREVER](#t13--control-flow-repeat-forever)
14. [T14 — Control Flow: REPEAT UNTIL (pre-test)](#t14--control-flow-repeat-until-pre-test)
15. [T15 — Control Flow: REPEAT … UNTIL (post-test)](#t15--control-flow-repeat--until-post-test)
16. [T16 — Control Flow: REPEAT FOR (range and list)](#t16--control-flow-repeat-for-range-and-list)
17. [T17 — Turtle Movement Commands](#t17--turtle-movement-commands)
18. [T18 — Pen Commands](#t18--pen-commands)
19. [T19 — Heading and Absolute Positioning](#t19--heading-and-absolute-positioning)
20. [T20 — State Query and Save/Restore](#t20--state-query-and-saverestore)
21. [T21 — Display Commands](#t21--display-commands)
22. [T22 — Built-In Math Functions](#t22--built-in-math-functions)
23. [T23 — REMAINDER Semantics](#t23--remainder-semantics)
24. [T24 — RAND Function](#t24--rand-function)
25. [T25 — List Operations](#t25--list-operations)
26. [T26 — EXECUTE Command](#t26--execute-command)
27. [T27 — Angle Normalization and Floating-Point](#t27--angle-normalization-and-floating-point)
28. [T28 — PRINT and I/O](#t28--print-and-io)
29. [T29 — Case Insensitivity and Comments](#t29--case-insensitivity-and-comments)
30. [T30 — Integration: Reference Programs](#t30--integration-reference-programs)
31. [T31 — Error and Edge Cases](#t31--error-and-edge-cases)

---

## T1 — Lexer and Tokenization

*PRD §3*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T1.1 | `PRINT 42` | prints `42` (integer) | Integer literal tokenization | |
| T1.2 | `PRINT 3.14` | prints `3.14` (real) | Real literal requires decimal point | |
| T1.3 | `PRINT "HELLO"` | prints `HELLO` | String literal tokenization | |
| T1.4 | `PRINT 0` | prints `0` | Zero integer literal | |
| T1.5 | `PRINT -7` | prints `-7` | Negative number (unary minus in expression) | |
| T1.6 | `PRINT 1.0` | prints `1.0` | Real with trailing zero | |
| T1.7 | `PRINT MY.VAR` (after `MY.VAR ← 5`) | prints `5` | Dot-containing identifier tokenizes as single token | |
| T1.8 | `PRINT OUT.OF.BOUNDS?` treated as one identifier | no parse error | Trailing `?` is valid in identifier | |
| T1.9 | `PRINT 10 ; this is a comment` | prints `10` (comment ignored) | Semicolon comment stripping | |
| T1.10 | `;whole line comment` then `PRINT 1` | prints `1` | Whole-line comment | |
| T1.11 | `forward 100` (lowercase) | turtle moves 100 units forward | Case-insensitivity | |
| T1.12 | `FoRwArD 50` | turtle moves 50 units forward | Mixed-case insensitivity | |
| T1.13 | `PRINT [1 2 3]` | prints `[1 2 3]` | List token with brackets | |

---

## T2 — Data Types

*PRD §4*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T2.1 | `PRINT 5 + 3` | prints `8` (integer) | Integer + integer = integer | |
| T2.2 | `PRINT 5 + 3.0` | prints `8.0` (real) | Integer + real = real | |
| T2.3 | `PRINT 7 / 2` | prints `3.5` (real) | Division always returns real | |
| T2.4 | `PRINT 6 / 2` | prints `3.0` (real, not integer 3) | Division always real, even when exact | |
| T2.5 | `PRINT 2 * 3` | prints `6` (integer) | Integer multiplication stays integer | |
| T2.6 | `PRINT 2.0 * 3` | prints `6.0` (real) | Real operand promotes result | |
| T2.7 | `PRINT "ABC"` | prints `ABC` | String value printed without quotes | |
| T2.8 | `X ← "HELLO"` then `PRINT X` | prints `HELLO` | String assigned to variable | |
| T2.9 | `PRINT TRUE` (after `X ← BOTH(1>0, 2>1)`) | prints `TRUE` | Boolean TRUE value | |
| T2.10 | `PRINT [1 2 3]` | prints `[1 2 3]` | List literal | |
| T2.11 | `PRINT [1 [2 3] 4]` | prints `[1 [2 3] 4]` | Nested list | |
| T2.12 | `PRINT []` | prints `[]` | Empty list | |
| T2.13 | `A ← [1 2]` then `PRINT A` | prints `[1 2]` | List stored in variable | |

---

## T3 — Arithmetic Operators and Precedence

*PRD §5.1*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T3.1 | `PRINT 2 + 3` | `5` | Addition | |
| T3.2 | `PRINT 10 - 4` | `6` | Subtraction | |
| T3.3 | `PRINT 3 * 4` | `12` | Multiplication | |
| T3.4 | `PRINT 10 / 4` | `2.5` | Division | |
| T3.5 | `PRINT 2 ^ 8` | `256` | Exponentiation | |
| T3.6 | `PRINT 5 + 2 * 3 - 7` | `4` | Precedence: `*` before `+/-` | |
| T3.7 | `PRINT (5 + 2) * (3 - 7)` | `-28` | Parentheses override precedence | |
| T3.8 | `PRINT 2 ^ 3 ^ 2` | `512` (right-assoc: `2^(3^2) = 2^9`) or `64` (left-assoc: `(2^3)^2`) — **document which your interpreter uses** | Exponentiation associativity (note expected value depends on implementation choice) | |
| T3.9 | `PRINT -5` | `-5` | Unary negation | |
| T3.10 | `PRINT -(3 + 2)` | `-5` | Unary negation of grouped expression | |
| T3.11 | `PRINT 1 + 2 + 3 + 4` | `10` | Left-to-right chaining | |
| T3.12 | `X ← 7` then `PRINT X * 2 + 1` | `15` | Variable in arithmetic | |

---

## T4 — Comparison and Logical Operators

*PRD §5.2–5.3*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T4.1 | `PRINT 5 > 3` | `TRUE` | Greater-than, true case | |
| T4.2 | `PRINT 3 > 5` | `FALSE` | Greater-than, false case | |
| T4.3 | `PRINT 3 > 3` | `FALSE` | Greater-than, equal case | |
| T4.4 | `PRINT 2 < 9` | `TRUE` | Less-than | |
| T4.5 | `PRINT 7 = 7` | `TRUE` | Equality, numbers | |
| T4.6 | `PRINT 7 = 8` | `FALSE` | Equality, numbers, false case | |
| T4.7 | `PRINT "ABC" = "ABC"` | `TRUE` | Equality, strings | |
| T4.8 | `PRINT "ABC" = "XYZ"` | `FALSE` | Equality, strings, false case | |
| T4.9 | `PRINT BOTH(1>0, 2>1)` | `TRUE` | BOTH: both true | |
| T4.10 | `PRINT BOTH(1>0, 2>5)` | `FALSE` | BOTH: one false | |
| T4.11 | `PRINT BOTH(1>5, 2>5)` | `FALSE` | BOTH: both false | |
| T4.12 | `PRINT EITHER(1>0, 2>5)` | `TRUE` | EITHER: one true | |
| T4.13 | `PRINT EITHER(1>5, 2>5)` | `FALSE` | EITHER: both false | |
| T4.14 | `PRINT NOT(1>0)` | `FALSE` | NOT: negates TRUE | |
| T4.15 | `PRINT NOT(1>5)` | `TRUE` | NOT: negates FALSE | |
| T4.16 | `PRINT BOTH(EITHER(1>0, 2>5), NOT(3>10))` | `TRUE` | Nested logical operators | |

---

## T5 — Assignment

*PRD §5.4*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T5.1 | `X ← 42` then `PRINT X` | `42` | Basic assignment and retrieval | |
| T5.2 | `X ← 1` then `X ← X + 1` then `PRINT X` | `2` | Re-assignment / mutation | |
| T5.3 | `A ← 5` `B ← A * 2` `PRINT B` | `10` | Assignment from expression involving variable | |
| T5.4 | `MSG ← "HELLO"` then `PRINT MSG` | `HELLO` | String assignment | |
| T5.5 | `L ← [1 2 3]` then `PRINT L` | `[1 2 3]` | List assignment | |
| T5.6 | `[A B C] ← [10 20 30]` then `PRINT A` `PRINT B` `PRINT C` | `10` `20` `30` | Structure-directed assignment | |

---

## T6 — Procedure Definition and Invocation

*PRD §6.1–6.2*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T6.1 | `TO GREET` / `PRINT "HI"` then `GREET` | prints `HI` | Zero-argument procedure definition and call | |
| T6.2 | `TO DOUBLE X` / `PRINT X * 2` then `DOUBLE 5` | prints `10` | One-argument procedure | |
| T6.3 | `TO ADD X Y` / `PRINT X + Y` then `ADD 3 4` | prints `7` | Two-argument procedure, space-separated inputs | |
| T6.4 | `TO ADD (X, Y)` / `PRINT X + Y` then `ADD(3, 4)` | prints `7` | Parenthesized/comma form, definition and call | |
| T6.5 | `ADD 3 4` and `ADD(3, 4)` both valid after same definition | both print `7` | Calling form is flexible regardless of definition form | |
| T6.6 | Define `GREET`, `DOUBLE`, `ADD` and call all three interleaved | each produces correct output | Multiple user-defined procedures coexist | |
| T6.7 | Define `TO OUTER` that calls `TO INNER` (defined first) | works correctly | Subprocedure calls | |
| T6.8 | `TO CHAIN` / `GREET` / `DOUBLE 6` then `CHAIN` | prints `HI` then `12` | Procedure with multiple body statements | |

---

## T7 — Return Values and STOP

*PRD §6.3, §7.7*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T7.1 | `TO AVG X Y` / `RETURN (X+Y)/2` then `PRINT AVG(4, 6)` | `5.0` | Procedure returns a value | |
| T7.2 | `TO MAX X Y` / `IF X > Y THEN RETURN X ELSE RETURN Y` then `PRINT MAX(3, 7)` | `7` | RETURN inside conditional | |
| T7.3 | `TO EARLY DIST` / `IF DIST > 50 THEN RETURN` / `FORWARD DIST` then `EARLY 100` | turtle does NOT move (early return) | Bare RETURN exits without value | |
| T7.4 | Same `EARLY` called with `EARLY 30` | turtle moves 30 units | RETURN only fires when condition met | |
| T7.5 | `TO P` / `PRINT 1` / `STOP` / `PRINT 2` then `P` | prints only `1` | STOP terminates before second PRINT | |
| T7.6 | `PRINT AVG(AVG(2,4), AVG(6,8))` | `5.0` | Return value used as argument to outer call | |
| T7.7 | `TO SIGN X` / `IF X > 0 THEN RETURN 1` / `IF X < 0 THEN RETURN -1` / `RETURN 0` then test all three branches | `1`, `-1`, `0` respectively | Multiple RETURN points | |

---

## T8 — Local Variables and Scope

*PRD §6.4, §11.2*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T8.1 | `X ← 10` / define `TO ABS X` / `IF X>0 THEN RETURN X ELSE RETURN -X` / `PRINT ABS(X+3)` then `PRINT X` | prints `13` then `10` | Parameter X is local; global X unchanged | |
| T8.2 | `G ← 0` / `TO INC` / `G ← G + 1` / `INC` / `INC` / `PRINT G` | prints `2` | Global variable modified inside procedure | |
| T8.3 | `TO OUTER` / `X ← 99` / `INNER` / `PRINT X` / `TO INNER` / `X ← 1` (INNER has own local X) — *if local declared* | prints `99` | Local X in INNER doesn't affect OUTER's X (when X is a param of INNER) | |
| T8.4 | Two concurrent recursive calls (via mutual recursion) each maintain their own param copies | both complete with correct independent values | Recursion stack isolation | |

---

## T9 — Structure-Directed Inputs and Assignment

*PRD §6.5*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T9.1 | `[A B] ← [3 7]` then `PRINT A` `PRINT B` | `3` then `7` | 2-element destructuring | |
| T9.2 | `[A B C] ← [10 20 30]` then `PRINT A+B+C` | `60` | 3-element destructuring | |
| T9.3 | `TO SUM ([V1 V2], [W1 W2])` / `RETURN [(V1+W1) (V2+W2)]` then `PRINT SUM([1 3], [5 -1])` | `[6 2]` | Structure-directed procedure inputs | |
| T9.4 | `TO FIRST.OF ([H T])` / `RETURN H` then `PRINT FIRST.OF([10 20])` | `10` | Single-element destructuring from list head | |

---

## T10 — Recursion

*PRD §6.6*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T10.1 | `TO FACT N` / `IF N = 0 THEN RETURN 1` / `RETURN N * FACT(N-1)` then `PRINT FACT(5)` | `120` | Direct recursion with base case | |
| T10.2 | `TO COUNT N` / `IF N > 5 THEN RETURN` / `PRINT N` / `COUNT(N+1)` then `COUNT 1` | prints `1 2 3 4 5` | Tail recursion acting as loop | |
| T10.3 | Mutual recursion: `TO EVEN N` / `IF N=0 THEN RETURN TRUE` / `RETURN ODD(N-1)` and `TO ODD N` / `IF N=0 THEN RETURN FALSE` / `RETURN EVEN(N-1)` then `PRINT EVEN 4` | `TRUE` | Mutual recursion | |
| T10.4 | Deep recursion (e.g., `FACT(10)`) completes without error | `3628800` | Stack handles reasonable depth | |
| T10.5 | `TO POLY SIDE ANGLE` / `FORWARD SIDE` / `RIGHT ANGLE` / `POLY SIDE ANGLE` then `POLY 10 90` (run until user stops) | turtle draws repeating square pattern indefinitely | Infinite tail recursion (no termination) — stop manually | |

---

## T11 — Control Flow: IF / THEN / ELSE

*PRD §7.1*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T11.1 | `IF 1 > 0 THEN PRINT "YES"` | prints `YES` | IF THEN, condition true | |
| T11.2 | `IF 0 > 1 THEN PRINT "YES"` | prints nothing | IF THEN, condition false, no ELSE | |
| T11.3 | `IF 1 > 0 THEN PRINT "YES" ELSE PRINT "NO"` | prints `YES` | IF THEN ELSE, true branch | |
| T11.4 | `IF 0 > 1 THEN PRINT "YES" ELSE PRINT "NO"` | prints `NO` | IF THEN ELSE, false branch | |
| T11.5 | Multi-command indented block (THEN block with 2 prints, ELSE with 1 print) | all commands in correct branch execute | Multi-statement branches | |
| T11.6 | Nested IF: `IF A > 0 THEN IF B > 0 THEN PRINT "BOTH" ELSE PRINT "A ONLY"` | correct branch for each combination of A, B | Nested IF | |
| T11.7 | `IF TRUE THEN PRINT "T"` | prints `T` | IF accepts boolean string value `TRUE` | |
| T11.8 | `IF FALSE THEN PRINT "T" ELSE PRINT "F"` | prints `F` | IF accepts boolean string value `FALSE` | |

---

## T12 — Control Flow: REPEAT (definite)

*PRD §7.2*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T12.1 | `REPEAT 3` / `PRINT "HI"` | prints `HI` three times | REPEAT N basic | |
| T12.2 | `REPEAT 0` / `PRINT "HI"` | prints nothing | REPEAT 0 = no iterations | |
| T12.3 | `REPEAT 1` / `PRINT "HI"` | prints `HI` once | REPEAT 1 | |
| T12.4 | `N ← 4` then `REPEAT N` / `PRINT "X"` | prints `X` four times | REPEAT with variable count | |
| T12.5 | Nested REPEAT: `REPEAT 3` / `REPEAT 2` / `PRINT "*"` | prints `*` six times | Nested REPEAT | |
| T12.6 | `TO SQUARE SIZE` / `REPEAT 4` / `FORWARD SIZE` / `RIGHT 90` then `SQUARE 100` | turtle traces a closed square: 4 segments of 100 units at 90° turns, returning to start | REPEAT used for geometry | |

---

## T13 — Control Flow: REPEAT FOREVER

*PRD §7.3*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T13.1 | `REPEAT FOREVER` / `PRINT "X"` — interrupted after N prints | prints `X` repeatedly until stopped | Runs indefinitely until interrupt | |
| T13.2 | `REPEAT FOREVER` / `FORWARD 1` / `RIGHT 1` — stop after several iterations | turtle traces an arc | REPEAT FOREVER with turtle commands | |
| T13.3 | User interrupt (Ctrl-C or stop button) cleanly returns interpreter to ready state | no crash or hang; new commands accepted | User interrupt handling | |
| T13.4 | `TO STOP.INSIDE` / `REPEAT FOREVER` / `PRINT "A"` / `RETURN` then `STOP.INSIDE` | prints `A` once then exits cleanly | RETURN inside REPEAT FOREVER exits the procedure | |

---

## T14 — Control Flow: REPEAT UNTIL (pre-test)

*PRD §7.4*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T14.1 | `N ← 1` / `REPEAT UNTIL N > 3` / `PRINT N` / `N ← N+1` | prints `1 2 3` | Pre-test loop, basic | |
| T14.2 | `N ← 5` / `REPEAT UNTIL N > 3` / `PRINT N` | prints nothing | Condition initially TRUE → body never runs | |
| T14.3 | `TURN ← 0` / `REPEAT UNTIL REMAINDER(TURN,360) = 0` / `FORWARD 10` / `LEFT 90` / `TURN ← TURN+90` | turtle moves 0 times (TURN=0 satisfies condition immediately) | POLYSTOP pattern with initial satisfaction | |
| T14.4 | Same as T14.3 but starting with `TURN ← 90` | turtle draws 3 sides of a square before TURN reaches 360 | Loop runs until accumulated 360° | |

---

## T15 — Control Flow: REPEAT … UNTIL (post-test)

*PRD §7.5*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T15.1 | `N ← 1` / `REPEAT` / `PRINT N` / `N ← N+1` / `UNTIL N > 3` | prints `1 2 3` | Post-test loop, basic | |
| T15.2 | `N ← 5` / `REPEAT` / `PRINT N` / `N ← N+1` / `UNTIL N > 3` | prints `5` (runs at least once even though condition is initially true) | Body always executes at least once | |
| T15.3 | `TO POLYSTOP SIDE ANGLE` / `TURN ← 0` / `REPEAT` / `FORWARD SIDE` / `LEFT ANGLE` / `TURN ← TURN+ANGLE` / `UNTIL REMAINDER(TURN,360)=0` then `POLYSTOP 100 90` | turtle draws a complete square (4 segments), stops | POLYSTOP reference program via post-test | |
| T15.4 | `POLYSTOP 100 120` | turtle draws equilateral triangle (3 segments, 120° each, total 360°) | POLYSTOP with 120° angle | |
| T15.5 | `POLYSTOP 100 144` | turtle draws a 5-pointed star (5 × 144° = 720° = 2 × 360°) in 5 segments — loop runs 5 times | Non-trivial REMAINDER case | |

---

## T16 — Control Flow: REPEAT FOR (range and list)

*PRD §7.6*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T16.1 | `REPEAT FOR I = 1 TO 5` / `PRINT I` | prints `1 2 3 4 5` | Range loop, basic | |
| T16.2 | `REPEAT FOR I = 3 TO 3` / `PRINT I` | prints `3` | Range with equal bounds (1 iteration) | |
| T16.3 | `REPEAT FOR I = 5 TO 3` / `PRINT I` | prints nothing (or error — document interpreter behavior) | Range with inverted bounds | |
| T16.4 | `REPEAT FOR I IN [10 20 30]` / `PRINT I` | prints `10 20 30` | List iteration | |
| T16.5 | `REPEAT FOR I IN []` / `PRINT I` | prints nothing | Empty list iteration | |
| T16.6 | `REPEAT FOR I IN [1 2 3 7 12]` / `PRINT I` | prints `1 2 3 7 12` | Non-contiguous list | |
| T16.7 | Nested: `REPEAT FOR I = 1 TO 3` / `REPEAT FOR J = 1 TO 3` / `PRINT I*10+J` | prints 9 values: 11 12 13 21 22 23 31 32 33 | Nested FOR loops | |

---

## T17 — Turtle Movement Commands

*PRD §8.1*

State after each test assumes starting from `CLEARSCREEN` (position `(0,0)`, heading `0`, pen DOWN).

| ID | Input | Expected Turtle State | Expected Lines | Validates | ✓ |
|---|---|---|---|---|---|
| T17.1 | `FORWARD 100` | pos=(0,100), heading=0 | 1 segment: (0,0)→(0,100) | FORWARD moves north | |
| T17.2 | `FORWARD 0` | pos=(0,0), heading=0 | 0 segments (or 1 degenerate) | FORWARD 0 is a no-op for movement | |
| T17.3 | `FORWARD -50` | pos=(0,-50), heading=0 | 1 segment: (0,0)→(0,-50) | Negative FORWARD moves backward | |
| T17.4 | `BACK 100` | pos=(0,-100), heading=0 | 1 segment: (0,0)→(0,-100) | BACK moves south (opposite heading) | |
| T17.5 | `RIGHT 90` | pos=(0,0), heading=90 | 0 segments (turn only) | RIGHT rotates clockwise | |
| T17.6 | `LEFT 90` | pos=(0,0), heading=270 | 0 segments | LEFT rotates counter-clockwise | |
| T17.7 | `FORWARD 100` then `RIGHT 90` then `FORWARD 100` | pos=(100,100), heading=90 | 2 segments: (0,0)→(0,100) and (0,100)→(100,100) | Move, turn, move | |
| T17.8 | `REPEAT 4` / `FORWARD 100` / `RIGHT 90` | pos=(0,0) (closed), heading=0 | 4 segments forming square | Square returns to origin | |
| T17.9 | `RIGHT 360` | pos=(0,0), heading=0 | 0 segments | Full rotation = back to start | |
| T17.10 | `RIGHT 270` | pos=(0,0), heading=270 | 0 segments | 270° right = 90° left | |
| T17.11 | `LEFT 45` then `FORWARD 100` | pos=(−70.711…, 70.711…), heading=315 | 1 segment at 45° angle | Non-axis movement (trig check) | |
| T17.12 | `RIGHT 90` then `FORWARD 50` then `LEFT 90` then `FORWARD 50` | pos=(50,50), heading=0 | 2 segments: (0,0)→(50,0) and (50,0)→(50,50) | East then north movement | |

---

## T18 — Pen Commands

*PRD §8.2*

| ID | Input | Expected Lines | Validates | ✓ |
|---|---|---|---|---|
| T18.1 | (initial state) `FORWARD 100` | 1 line drawn | Initial pen state is DOWN | |
| T18.2 | `PENUP` then `FORWARD 100` | 0 lines drawn | PENUP stops drawing | |
| T18.3 | `PENUP` / `FORWARD 100` / `PENDOWN` / `FORWARD 100` | 1 line: (0,100)→(0,200) | PENDOWN resumes drawing; no line while UP | |
| T18.4 | `PENDOWN` on already-down pen then `FORWARD 50` | 1 line drawn normally | PENDOWN is idempotent | |
| T18.5 | `PENUP` on already-up pen then `FORWARD 50` | 0 lines drawn | PENUP is idempotent | |
| T18.6 | `PENUP` / `FORWARD 50` / `PENDOWN` / `PENUP` / `FORWARD 50` | 0 lines total | Double PENUP sequence | |

---

## T19 — Heading and Absolute Positioning

*PRD §8.3*

| ID | Input | Expected State | Validates | ✓ |
|---|---|---|---|---|
| T19.1 | `SETHEADING 90` | heading=90 (East), position unchanged | SETHEADING sets absolute heading | |
| T19.2 | `SETHEADING 90` then `FORWARD 100` | pos=(100,0), heading=90 | Move east after SETHEADING | |
| T19.3 | `SETHEADING 0` (already 0) | heading=0, no change | SETHEADING to current heading is a no-op | |
| T19.4 | `SETHEADING 180` then `FORWARD 100` | pos=(0,−100), heading=180 | SETHEADING south | |
| T19.5 | `SETXY 50 50` | pos=(50,50), heading=0 | SETXY moves to absolute coords | |
| T19.6 | `SETXY 50 50` then `SETXY 0 0` | pos=(0,0) | Second SETXY overrides first | |
| T19.7 | `SETXY 100 0` draws a line from (0,0) to (100,0) when pen is DOWN | 1 line: (0,0)→(100,0) | SETXY draws while pen DOWN | |
| T19.8 | `PENUP` then `SETXY 100 0` | pos=(100,0), 0 lines drawn | SETXY respects pen state | |
| T19.9 | `SETPOS [50 -50]` | pos=(50,−50) | SETPOS with list input | |

---

## T20 — State Query and Save/Restore

*PRD §8.4*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T20.1 | `PRINT XCOR` | `0.0` (initial) | XCOR initial value | |
| T20.2 | `PRINT YCOR` | `0.0` (initial) | YCOR initial value | |
| T20.3 | `PRINT HEADING` | `0.0` (initial, or `0`) | HEADING initial value | |
| T20.4 | `FORWARD 50` then `PRINT XCOR` `PRINT YCOR` | `0.0` and `50.0` | XCOR/YCOR after movement | |
| T20.5 | `RIGHT 90` then `PRINT HEADING` | `90.0` (or `90`) | HEADING after turn | |
| T20.6 | `PRINT TURTLE.STATE` | `[0.0 0.0 0.0]` (or equivalent) | TURTLE.STATE initial | |
| T20.7 | `FORWARD 30` / `RIGHT 45` / `S ← TURTLE.STATE` / `FORWARD 100` / `RIGHT 90` / `SETTURTLE S` / `PRINT XCOR` `PRINT YCOR` `PRINT HEADING` | returns to state before the extra moves | SETTURTLE restores state | |
| T20.8 | After SETTURTLE, `FORWARD 10` draws from the restored position | line starts from restored position | Movement after restore uses restored position | |
| T20.9 | `S ← TURTLE.STATE` / `PENUP` / `FORWARD 100` / `SETTURTLE S` / `PRINT XCOR` | `0.0` — SETTURTLE also restores position | State includes all components | |

---

## T21 — Display Commands

*PRD §8.5, §12.4*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T21.1 | `HIDETURTLE` | turtle indicator not visible on screen | HIDETURTLE hides indicator | |
| T21.2 | `HIDETURTLE` then `SHOWTURTLE` | turtle indicator visible again | SHOWTURTLE restores indicator | |
| T21.3 | `HIDETURTLE` then `FORWARD 100` | line still drawn (HIDETURTLE doesn't affect drawing) | Hidden turtle still draws | |
| T21.4 | `FORWARD 100` then `CLEARSCREEN` then `PRINT XCOR` `PRINT YCOR` `PRINT HEADING` | `0.0` `0.0` `0.0` | CLEARSCREEN resets state | |
| T21.5 | `FORWARD 100` then `CLEARSCREEN` | no lines visible on canvas | CLEARSCREEN erases all lines | |
| T21.6 | After `CLEARSCREEN`, `FORWARD 50` draws normally | 1 line: (0,0)→(0,50) | Drawing works after CLEARSCREEN | |
| T21.7 | `PENUP` then `CLEARSCREEN` then verify pen is DOWN | `FORWARD 50` after CLEARSCREEN draws a line | CLEARSCREEN resets pen to DOWN | |
| T21.8 | `HIDETURTLE` then `CLEARSCREEN` then verify turtle is shown | turtle indicator visible | CLEARSCREEN restores turtle visibility | |

---

## T22 — Built-In Math Functions

*PRD §9.1–9.2*

| ID | Input | Expected | Tolerance | Validates | ✓ |
|---|---|---|---|---|---|
| T22.1 | `PRINT SQRT 144` | `12.0` | exact | SQRT perfect square | |
| T22.2 | `PRINT SQRT 2` | `1.41421…` | ±1e-5 | SQRT irrational | |
| T22.3 | `PRINT SQRT 0` | `0.0` | exact | SQRT zero | |
| T22.4 | `PRINT ABS 5` | `5` | exact | ABS positive | |
| T22.5 | `PRINT ABS -5` | `5` | exact | ABS negative | |
| T22.6 | `PRINT ABS 0` | `0` | exact | ABS zero | |
| T22.7 | `PRINT SIN 0` | `0.0` | ±1e-9 | SIN(0°) | |
| T22.8 | `PRINT SIN 90` | `1.0` | ±1e-9 | SIN(90°) | |
| T22.9 | `PRINT SIN 30` | `0.5` | ±1e-9 | SIN(30°) | |
| T22.10 | `PRINT COS 0` | `1.0` | ±1e-9 | COS(0°) | |
| T22.11 | `PRINT COS 90` | `0.0` | ±1e-9 | COS(90°) | |
| T22.12 | `PRINT COS 60` | `0.5` | ±1e-9 | COS(60°) | |
| T22.13 | `PRINT ATAN 1 1` | `45.0` | ±1e-9 | ATAN (45° diagonal) | |
| T22.14 | `PRINT ATAN 0 1` | `0.0` | ±1e-9 | ATAN(0, 1) = 0° | |
| T22.15 | `PRINT INT 3.9` | `3` | exact | INT truncates toward zero | |
| T22.16 | `PRINT INT -3.9` | `-3` | exact | INT truncates toward zero (negative) | |
| T22.17 | `PRINT ROUND 3.5` | `4` | exact | ROUND half-up | |
| T22.18 | `PRINT ROUND 3.4` | `3` | exact | ROUND down | |

---

## T23 — REMAINDER Semantics

*PRD §9.1, §11.6*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T23.1 | `PRINT REMAINDER(720, 360)` | `0` | Exact multiple → 0 | |
| T23.2 | `PRINT REMAINDER(370, 360)` | `10` | Standard modulo | |
| T23.3 | `PRINT REMAINDER(360, 360)` | `0` | Divisor equals dividend | |
| T23.4 | `PRINT REMAINDER(0, 360)` | `0` | Zero dividend | |
| T23.5 | `PRINT REMAINDER(1, 360)` | `1` | Small positive | |
| T23.6 | `PRINT REMAINDER(359, 360)` | `359` | One below divisor | |
| T23.7 | `PRINT REMAINDER(540, 360)` | `180` | One-and-a-half cycles | |
| T23.8 | `PRINT REMAINDER(7, 3)` | `1` | Non-angle usage | |
| T23.9 | `PRINT REMAINDER(10.5, 3.5)` | `0.0` (or within ±1e-9) | Real-number modulo | |

---

## T24 — RAND Function

*PRD §9.1*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T24.1 | Run `PRINT RAND(0, 10)` 100 times; collect results | All values in [0, 10] | RAND stays in range | |
| T24.2 | Run `PRINT RAND(5, 5)` | `5.0` | RAND with equal bounds returns that value | |
| T24.3 | Run `PRINT RAND(0, 1)` 1000 times; compute mean | Mean ≈ 0.5 (within ±0.1) | Approximately uniform distribution | |
| T24.4 | Run `PRINT RAND(-50, 50)` 100 times | All values in [−50, 50], both negative and positive observed | RAND works with negative bounds | |
| T24.5 | Two calls to `RAND(0,100)` without fixed seed | Values differ (not constant) | RAND is non-deterministic (or seeded differently each run) | |

---

## T25 — List Operations

*PRD §4.4.1*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T25.1 | `PRINT ITEM([10 20 30], 1)` | `10` | ITEM 1-indexed, first element | |
| T25.2 | `PRINT ITEM([10 20 30], 2)` | `20` | ITEM second element | |
| T25.3 | `PRINT ITEM([10 20 30], 3)` | `30` | ITEM third element | |
| T25.4 | `PRINT ITEM([1 2 [3 4 5]], 3)` | `[3 4 5]` | ITEM returns nested list | |
| T25.5 | `PRINT ITEM(ITEM([1 2 [3 4 5]], 3), 2)` | `4` | Chained ITEM on nested list | |
| T25.6 | `PRINT FIRST([5 6 7])` | `5` | FIRST = ITEM with N=1 | |
| T25.7 | `PRINT REST([1 2 3])` | `[2 3]` | REST removes first element | |
| T25.8 | `PRINT REST([2 3])` | `[3]` | REST of 2-element list | |
| T25.9 | `PRINT REST([5])` | `[]` | REST of 1-element list = empty | |
| T25.10 | `PRINT FIRST(REST([1 2 3]))` | `2` | FIRST of REST = second element | |
| T25.11 | `L ← [10 20 30]` / `PRINT ITEM(L, 2)` | `20` | ITEM on list in variable | |

---

## T26 — EXECUTE Command

*PRD §9.3*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T26.1 | `EXECUTE "PRINT 3 + 5"` | prints `8` | EXECUTE evaluates arithmetic | |
| T26.2 | `EXECUTE "FORWARD 100"` | turtle moves 100 units | EXECUTE runs turtle command | |
| T26.3 | `CMD ← "PRINT 42"` then `EXECUTE CMD` | prints `42` | EXECUTE on string variable | |
| T26.4 | `TO ALTERNATE (C1, C2)` / `REPEAT FOREVER` / `EXECUTE C1` / `EXECUTE C2` then `ALTERNATE("FORWARD 10", "RIGHT 20")` — stop after several iterations | turtle traces a spiral | EXECUTE with procedure string inputs | |
| T26.5 | `EXECUTE "X ← 99"` then `PRINT X` | prints `99` | EXECUTE can assign to variables in current scope | |
| T26.6 | `EXECUTE "TO FOO" + ...` (if concatenation supported) or pass a multi-command string | defines FOO; `FOO` runs correctly | EXECUTE can define procedures | |

---

## T27 — Angle Normalization and Floating-Point

*PRD §11.3, §11.4, §15.3–15.4*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T27.1 | `RIGHT 360` then `PRINT HEADING` | `0.0` (or `0`) | 360° right = back to 0 | |
| T27.2 | `RIGHT 450` then `PRINT HEADING` | `90.0` | 450° normalizes to 90 | |
| T27.3 | `LEFT 90` then `PRINT HEADING` | `270.0` (or equivalent, e.g. 270) | LEFT from 0 wraps to 270 | |
| T27.4 | `RIGHT 90` / `RIGHT 90` / `RIGHT 90` / `RIGHT 90` then `PRINT HEADING` | `0.0` | Four 90° rights = full rotation | |
| T27.5 | `REPEAT 360` / `RIGHT 1` then `PRINT HEADING` | `0.0` | 360 × 1° = full rotation, must normalize | |
| T27.6 | `POLYSTOP 100 90` terminates | turtle draws complete square and stops | REMAINDER(360,360)=0 terminates the loop | |
| T27.7 | `POLYSTOP 100 120` terminates | complete equilateral triangle | 3 × 120 = 360 terminates | |
| T27.8 | `POLYSTOP 100 144` terminates | 5-pointed star (5 × 144 = 720 = 2 × 360) | Multi-cycle REMAINDER | |
| T27.9 | `POLYSTOP 100 1` terminates after 360 steps | 360-gon (circle approximation), then stops | 360 × 1° = 360 | |
| T27.10 | Accumulate 360 × `TURN ← TURN + 1` and check `REMAINDER(TURN, 360) = 0` is TRUE | condition is met | No floating-point escape for integer accumulation | |

---

## T28 — PRINT and I/O

*PRD §9.3*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T28.1 | `PRINT 42` | `42` | Print integer | |
| T28.2 | `PRINT 3.14` | `3.14` | Print real | |
| T28.3 | `PRINT "HELLO"` | `HELLO` | Print string (no surrounding quotes) | |
| T28.4 | `PRINT TRUE` | `TRUE` | Print boolean | |
| T28.5 | `PRINT [1 2 3]` | `[1 2 3]` | Print list | |
| T28.6 | `PRINT SQRT 144` | `12.0` (or `12`) | Print result of function call | |
| T28.7 | `PRINT 5 + 3` | `8` | Print expression result | |
| T28.8 | Multiple `PRINT` statements | each prints on its own line | Output is line-separated | |

---

## T29 — Case Insensitivity and Comments

*PRD §3.1, §3.3*

| ID | Input | Expected | Validates | ✓ |
|---|---|---|---|---|
| T29.1 | `forward 100` | turtle moves forward 100 | lowercase keyword | |
| T29.2 | `Forward 100` | turtle moves forward 100 | mixed-case keyword | |
| T29.3 | `FORWARD 100` | turtle moves forward 100 | ALL-CAPS (canonical form) | |
| T29.4 | `right 90` | turtle turns right 90° | lowercase `right` | |
| T29.5 | `to square size` / `repeat 4` / `forward size` / `right 90` then `square 50` | draws a square | All lowercase procedure definition | |
| T29.6 | `PRINT 5 ; this text is ignored` | prints `5` | Inline comment stripped | |
| T29.7 | `; comment only line` then `PRINT 1` | prints `1` | Full-line comment | |
| T29.8 | `PRINT 5 ; comment` / `PRINT 6` | prints `5` then `6` | Comment doesn't consume next line | |

---

## T30 — Integration: Reference Programs

*PRD §13*

These tests validate complete programs from the book. Compare geometric output against the figures described in *Turtle Geometry*.

| ID | Program | Run Conditions | Expected Geometry | Validates | ✓ |
|---|---|---|---|---|---|
| T30.1 | `SQUARE 100` | Run once | Closed square: 4 sides of 100 units, right angles, starts and ends at (0,0) heading 0 | §13.1 |  |
| T30.2 | `TRIANGLE 100` (equilateral) | Run once | Closed equilateral triangle: 3 sides of 100 units, 120° exterior turns | §13.1 |  |
| T30.3 | `CIRCLE` | Run once | 360-gon approximating a circle; turtle returns to near-(0,0) heading ≈ 0 | §13.1 |  |
| T30.4 | `ARCR 1 180` | Run once | Semicircular arc (right); 180 segments of 1 unit, 1° right each | §13.1 |  |
| T30.5 | `ARCL 1 90` | Run once | Quarter-circle arc (left); 90 segments | §13.1 |  |
| T30.6 | `POLY 100 90` | Stop after 2 full revolutions | Square traced twice; turtle returns to origin each 4 steps | §13.2 |  |
| T30.7 | `POLY 100 72` | Stop after 5 sides | Regular pentagon | §13.2 |  |
| T30.8 | `POLY 100 144` | Stop after 5 sides | 5-pointed star | §13.2 |  |
| T30.9 | `POLY 10 1` | Stop after several revolutions | Approximate circle | §13.2 |  |
| T30.10 | `POLYSPI(2, 90, 1)` | Stop after 40 steps | Outward square spiral; each forward segment 1 unit longer than last | §13.2 |  |
| T30.11 | `POLYSPI(10, 120, 2)` | Stop after 30 steps | Outward triangular spiral | §13.2 |  |
| T30.12 | `INSPI(10, 10, 5)` | Stop when visually closed | Inward-then-outward symmetrical figure | §13.2 |  |
| T30.13 | `POLYSTOP 100 90` | Runs to completion | Exact square, stops after 4 segments | §13.2, §15.4 |  |
| T30.14 | `POLYSTOP 100 120` | Runs to completion | Equilateral triangle, stops after 3 segments | §13.2 |  |
| T30.15 | `POLYSTOP 100 144` | Runs to completion | 5-pointed star, stops after 5 segments | §13.2 |  |
| T30.16 | `NEWPOLY(50, 90)` | Stop after 8 steps | Rotated square pattern | §13.2 |  |
| T30.17 | `NESTED.TRIANGLE 80` | Runs to completion | Nested triangles recursively halving; terminates when SIZE < 10 | §13.3 |  |
| T30.18 | `RANDOM.MOVE(1, 5, -30, 30)` | Stop after 100 steps | Random walk; no assertions on position, but no crash | §13.4 |  |

### T30 Geometric Tolerance

For all geometry tests, a position tolerance of **±0.001 units** is acceptable for floating-point rounding. A segment is "present" if its endpoints fall within tolerance of the expected coordinates.

---

## T31 — Error and Edge Cases

*PRD §11, general robustness*

| ID | Input | Expected Behavior | Validates | ✓ |
|---|---|---|---|---|
| T31.1 | `PRINT UNDEFINED.VAR` (variable never assigned) | Error: unbound variable (graceful message, no crash) | Undefined variable access | |
| T31.2 | `NOTACOMMAND` | Error: unknown command (graceful message) | Unknown procedure | |
| T31.3 | `FORWARD` (no argument) | Error: wrong number of arguments | Missing required input | |
| T31.4 | `FORWARD 10 20` | Error: too many arguments, OR first arg used (document behavior) | Extra arguments | |
| T31.5 | `SQRT -1` | Error: domain error (or NaN) — must not crash interpreter | SQRT of negative | |
| T31.6 | `ITEM([], 1)` | Error: index out of bounds (graceful) | ITEM on empty list | |
| T31.7 | `ITEM([1 2], 5)` | Error: index out of range | ITEM beyond list length | |
| T31.8 | `REST([])` | Error or `[]` — document behavior | REST of empty list | |
| T31.9 | `TO FOO` / `FOO` (self-reference without base case) | Stack overflow error (graceful); interpreter recovers | Unbounded recursion | |
| T31.10 | `REMAINDER(5, 0)` | Error: division by zero (graceful) | REMAINDER by zero | |
| T31.11 | `5 / 0` | Error: division by zero (graceful, no crash) | Arithmetic divide by zero | |
| T31.12 | `TO SQUARE SIZE` defined twice | Second definition replaces first (or error — document) | Procedure redefinition | |
| T31.13 | `IF 42 THEN PRINT "X"` (non-boolean test) | Error or truthy evaluation (document) | Non-boolean in IF condition | |
| T31.14 | `REPEAT -1` / `PRINT "X"` | Error or 0 iterations (document behavior) | Negative REPEAT count | |
| T31.15 | `REPEAT 3.7` / `PRINT "X"` | Truncates to 3 (or error — document) | Non-integer REPEAT count | |
| T31.16 | Very long string literal `"AAAAAA...` (1000 chars) | Accepted without error | Long string literal | |
| T31.17 | Procedure with 10 parameters | Accepted and works correctly | Many parameters | |
| T31.18 | Program with deeply nested IF blocks (10 levels) | Runs correctly | Deep nesting | |

---

## Appendix A — Test Harness Recommendations

### A.1 State Inspector API

To make many of these tests automatable, the interpreter should expose a test API:

```
XCOR              → current x as float
YCOR              → current y as float
HEADING           → current heading as float (degrees)
PEN_STATE         → "UP" or "DOWN"
LINE_LOG          → list of {x1, y1, x2, y2} drawn since last CLEARSCREEN
TURTLE_VISIBLE    → boolean
```

### A.2 Floating-Point Comparison

All position and angle comparisons should use `abs(actual - expected) < 1e-6` unless otherwise noted.

### A.3 Suggested Test Execution Order

```
T29 (lexer/comments)
T1  (tokenization)
T2  (data types)
T3  (arithmetic)
T4  (logical)
T5  (assignment)
T25 (lists)
T6  (procedures)
T7  (return/stop)
T8  (scope)
T9  (destructuring)
T10 (recursion)
T11–T16 (control flow)
T17–T21 (turtle commands)
T22–T24 (builtins)
T26 (execute)
T27 (angle/float edge cases)
T28 (print/io)
T30 (integration)
T31 (error handling)
```

### A.4 Regression Suite

After all tests pass, the following programs from *Turtle Geometry* should run without errors and produce visually recognizable output. These are smoke tests only — no automated comparison:

- `POLY 100 72` (pentagon)
- `POLY 10 144` (5-pointed star)
- `POLYSPI 2 90 1` (square spiral)
- `INSPI 10 10 5` (symmetrical inward spiral)
- `NESTED.TRIANGLE 128` (fractal triangles)
- `RANDOM.MOVE 2 5 -20 20` (random walk, 200 steps)
