# Turtle Procedure Notation (TPN)
## 2D Interpreter Specification — Product Requirements Document

> **Source:** *Turtle Geometry* by Harold Abelson & Andrea diSessa (MIT Press, 1981)  
> **Covers:** Appendix A: Turtle Procedure Notation | Version 1.0

---

## Table of Contents

1. [Purpose and Scope](#1-purpose-and-scope)
2. [Turtle State Model](#2-turtle-state-model)
3. [Lexical Conventions](#3-lexical-conventions)
4. [Data Types](#4-data-types)
5. [Operators and Expressions](#5-operators-and-expressions)
6. [Procedures](#6-procedures)
7. [Control Flow](#7-control-flow)
8. [Core 2D Turtle Commands](#8-core-2d-turtle-commands)
9. [Built-In Functions](#9-built-in-functions)
10. [Formal Grammar (EBNF)](#10-formal-grammar-ebnf)
11. [Runtime Semantics](#11-runtime-semantics)
12. [Display and Rendering Requirements](#12-display-and-rendering-requirements)
13. [Reference Programs](#13-reference-programs)
14. [Complete Command Reference](#14-complete-command-reference)
15. [Interpreter Implementation Notes](#15-interpreter-implementation-notes)

[Appendix A: Quick Syntax Summary](#appendix-a-quick-syntax-summary)

---

## 1. Purpose and Scope

This document is a complete specification of **Turtle Procedure Notation (TPN)**, the programming language used throughout *Turtle Geometry* by Harold Abelson and Andrea diSessa (MIT Press, 1981). The specification covers the **2D subset** of TPN — i.e., all language constructs, turtle commands, data types, operators, control structures, and built-in functions required to run every 2D program that appears in the book.

The intended audience is an engineering team building a TPN interpreter. This document provides sufficient detail about syntax, grammar, semantics, and runtime behavior to implement a fully-functional interpreter without reference to the original book.

### 1.1 What Is Included (2D Scope)

- All turtle movement and drawing commands for the 2D plane
- Full procedure definition, parameters, recursion, and return values
- All control flow constructs: IF/THEN/ELSE, REPEAT variants, RETURN, STOP
- All data types: integers, real numbers, character strings, lists
- All arithmetic and logical operators
- All built-in functions used in 2D programs (SQRT, ABS, COS, SIN, REMAINDER, RAND, etc.)
- Turtle-state query and restore operations (XCOR, YCOR, HEADING, TURTLE.STATE, SETTURTLE)
- Display control (PENUP, PENDOWN, HIDETURTLE, SHOWTURTLE, CLEARSCREEN)
- I/O (PRINT, EXECUTE, INPUT)

### 1.2 What Is Excluded (3D Scope)

- 3D rotation operators: YAW, PITCH, ROLL
- 3D position vectors (H, L, U basis)
- Projection / perspective display for 3D coordinates
- Piecewise-flat surface and cube-walking programs (Chapters 6–9)

---

## 2. Turtle State Model

The turtle is an agent that maintains a state and draws on a 2D plane. At any point in time the complete turtle state consists of four components:

| State Component | Type | Initial Value | Description |
|---|---|---|---|
| Position X (P.x) | Real number | 0.0 | X-coordinate of the turtle's current location |
| Position Y (P.y) | Real number | 0.0 | Y-coordinate of the turtle's current location |
| Heading (H) | Real number (degrees) | 0.0 | Direction the turtle faces, measured in degrees clockwise from North (up). 0° = up, 90° = right, 180° = down, 270° = left. |
| Pen State | Boolean | DOWN | When DOWN, movement commands trace lines. When UP, movement leaves no trace. |

The heading convention: 0° points toward the top of the screen ("North"). Positive RIGHT turns rotate clockwise; positive LEFT turns rotate counter-clockwise.

### 2.1 Coordinate System

The turtle lives in an unbounded 2D Cartesian plane. The origin (0, 0) is the center of the display. The x-axis increases to the right; the y-axis increases upward (standard math orientation). `FORWARD 1` in heading 0° (North) moves the turtle from (x, y) to (x, y+1).

### 2.2 Vector Representation (Internal)

The position is maintained as real-number coordinates (P.x, P.y). The heading may be stored as a floating-point angle (degrees) or as a unit vector H = (cos θ, sin θ) measured clockwise from North. From Chapter 3:

```
FORWARD d:    P ← P + d × H
LEFT α:       H ← ROTATE(H, α)     ; rotates counter-clockwise by α°
RIGHT α:      H ← ROTATE(H, -α)    ; rotates clockwise by α°

ROTATE([vx, vy], α) = [vx·cosα - vy·sinα,  vx·sinα + vy·cosα]
```

---

## 3. Lexical Conventions

### 3.1 Character Set

TPN is **case-insensitive** for keywords and identifiers. The book uses ALL-CAPS by convention. Whitespace (spaces, tabs) separates tokens. Newlines are significant as statement separators within procedure bodies.

### 3.2 Tokens

| Token Type | Pattern | Examples |
|---|---|---|
| Integer literal | One or more decimal digits | `0`  `42`  `360`  `100` |
| Real literal | Digits with a required decimal point | `3.14`  `0.5`  `-1.0`  `90.0` |
| String literal | Text enclosed in double-quotes | `"HELLO"`  `"TURTLE, RAR"` |
| Identifier / Name | Any non-numeric string with no spaces. Letters, digits (not first), underscores, dots allowed. | `FORWARD`  `MY.PROC`  `SIDE1`  `TOTAL.TURN` |
| Operators | `+ - * / ^ < > = ( ) [ ] , ;` | See Section 5 |
| Assignment arrow | `←` (may also accept `:=` as alternative) | `X ← 10` |
| Comment | Semicolon to end-of-line | `; this is ignored` |

### 3.3 Comments

Anything following a semicolon (`;`) on a line is ignored.

```
FORWARD 100    ; move forward 100 units
; this entire line is a comment
```

### 3.4 Identifiers

An identifier is any non-whitespace sequence that does not parse as a numeric literal. Dots (`.`) and trailing `?` are allowed and used by the book (e.g., `TURTLE.STATE`, `OUT.OF.BOUNDS?`, `POLY1`). Trailing `?` is a naming convention for predicate procedures with no special syntactic status.

---

## 4. Data Types

### 4.1 Numbers

TPN distinguishes two numeric subtypes:

- **Integer**: a whole number with no decimal point (e.g., `5`, `-7`, `360`).
- **Real**: includes a decimal point (e.g., `3.14`, `0.5`, `-1.0`). Also called "floating point."

Promotion rules:
- Addition, subtraction, multiplication of two integers → integer
- Any operand is real → result is real
- Division (`/`) **always** produces a real
- Exponentiation (`^`) follows the same real/integer promotion rule

Turtle state coordinates are maintained as reals. `FORWARD`, `LEFT`, `RIGHT`, etc. accept either integer or real inputs.

### 4.2 Character Strings

A string is a sequence of characters enclosed in double quotes. Unquoted text is treated as commands or identifiers.

```
PRINT SQRT 144        ; prints 12 (the number)
PRINT "SQRT 144"      ; prints the 8-character string: SQRT 144
PRINT "HELLO WORLD"
```

Strings are first-class: they can be stored in variables, passed as inputs, and passed to `EXECUTE` for dynamic evaluation.

### 4.3 Boolean Values

Booleans are represented as the strings `TRUE` and `FALSE` (as character string values internally). Predicates return these values. `IF` accepts them as its test condition.

### 4.4 Lists

A list is a sequence of zero or more data objects enclosed in square brackets, separated by whitespace. Lists are first-class.

```
[1 2 3]            ; a list of three integers
[1 (3+5) 7]        ; evaluates to [1 8 7]
[A B C]            ; list of three identifiers/strings
[1 2 [3 4 5]]      ; nested list: 3 items, third is itself a list
[]                 ; empty list
```

#### 4.4.1 List Operations

| Operation | Syntax | Description | Example |
|---|---|---|---|
| `ITEM` | `ITEM(L, N)` | Returns the Nth element of list L (1-indexed) | `ITEM([1 2 3], 2)` → `2` |
| `FIRST` | `FIRST(L)` | Returns the first element (same as ITEM with N=1) | `FIRST([5 6 7])` → `5` |
| `REST` | `REST(L)` | Returns list without its first element | `REST([1 2 3])` → `[2 3]` |

---

## 5. Operators and Expressions

### 5.1 Arithmetic Operators

| Operator | Notation | Precedence | Description |
|---|---|---|---|
| `+` | `A + B` | Low | Addition |
| `-` | `A - B` | Low | Subtraction. Also unary negation: `-X` |
| `*` | `A * B` | High | Multiplication |
| `/` | `A / B` | High | Division (always returns real) |
| `^` | `A ^ B` | Highest | Exponentiation: A raised to the power B |

Standard precedence: `^` binds tightest, then `*` and `/`, then `+` and `-`. Parentheses override. Example: `5 + 2 * 3 - 7 = 4`; `(5 + 2) * (3 - 7) = -28`.

### 5.2 Comparison Operators (Predicates)

| Operator | Notation | Returns | Description |
|---|---|---|---|
| Greater than | `A > B` | TRUE or FALSE | True if A is greater than B |
| Less than | `A < B` | TRUE or FALSE | True if A is less than B |
| Equal | `A = B` | TRUE or FALSE | True if A equals B. Works for numbers and strings. |

### 5.3 Logical Operators

| Operator | Syntax | Description |
|---|---|---|
| `BOTH` | `BOTH(A, B)` | Logical AND. Returns TRUE only if both A and B are TRUE. |
| `EITHER` | `EITHER(A, B)` | Logical OR. Returns TRUE if at least one of A or B is TRUE. |
| `NOT` | `NOT(A)` | Logical NOT. Returns TRUE if A is FALSE, and vice versa. |

### 5.4 Assignment Operator

The assignment operator binds a name to a value, written as `←` in the book. Implementors may additionally support `:=`.

```
BIG ← 10000          ; assigns 10000 to BIG
SMALL ← 0.005
CHEER ← "TURTLE, TURTLE, RAR"
HEADING.SAVE ← HEADING   ; store current turtle heading
```

### 5.5 Parentheses and Commas

Parentheses and commas are **optional** in procedure calls but encouraged for readability with multiple inputs. Both forms are equivalent:

```
AVERAGE X 3 AVERAGE 3 Y          ; harder to read
AVERAGE (X, AVERAGE (3, Y))      ; preferred
```

---

## 6. Procedures

### 6.1 Definition Syntax

A procedure definition begins with `TO`, followed by the name and optional parameters on the title line. The body follows on indented lines. There is no explicit `END` keyword (the next `TO` or end of input closes the body).

```
TO <name>
    <body>

TO <name> <param1> <param2> ...
    <body>

; Parenthesized/comma form (equivalent):
TO <name> (<param1>, <param2>)
    <body>
```

#### 6.1.1 Examples

```
TO DASH
    FORWARD 20
    BACK 20

TO SQUARE SIZE
    REPEAT 4
        FORWARD SIZE
        RIGHT 90

TO RECTANGLE (SIDE1, SIDE2)
    REPEAT 2
        FORWARD SIDE1
        RIGHT 90
        FORWARD SIDE2
        RIGHT 90
```

### 6.2 Invocation

Write the procedure name followed by its inputs (separated by whitespace). User-defined procedures are called identically to built-in commands.

```
DASH                  ; no inputs
SQUARE 100            ; one input
RECTANGLE 100 50      ; two inputs
RECTANGLE (100, 50)   ; same, with optional parens/commas
```

### 6.3 Return Values

`RETURN <expr>` terminates the procedure immediately and produces a value. `RETURN` with no argument (or `STOP`) terminates without a value.

```
TO AVERAGE (X, Y)
    RETURN (X + Y) / 2

TO GREATER (X, Y)
    IF X > Y THEN RETURN X ELSE RETURN Y

; Early exit without a value
TO LAZY.FORWARD DISTANCE
    IF DISTANCE > 50 THEN RETURN
    FORWARD DISTANCE
```

`STOP` is a synonym for bare `RETURN`.

### 6.4 Local Variables

Procedure input parameters are **local** to each invocation. Each call gets its own private copy, which is especially important for recursion.

```
TO ABS X
    IF X > 0 THEN RETURN X ELSE RETURN -X

X ← 10
PRINT ABS (X + 3)   ; X inside ABS is 13; X outside ABS is still 10
```

### 6.5 Structure-Directed Inputs

A procedure may specify a list pattern in its title line. The actual input is destructured to bind each element.

```
TO SUM ([V1 V2], [W1 W2])
    RETURN [(V1 + W1) (V2 + W2)]

; Usage:
A ← [1 3]
B ← [5 -1]
SUM (A, B)   ; returns [6 2]
```

Structure-directed assignment also works in regular statements:

```
[A B C] ← [10 20 30]   ; A=10, B=20, C=30
```

### 6.6 Recursion

A procedure may call itself (direct recursion) or call another procedure that eventually calls it (mutual recursion). No depth limit is imposed by the language; implementations are limited by stack memory.

```
; Direct (tail) recursion
TO POLY (SIDE, ANGLE)
    FORWARD SIDE
    RIGHT ANGLE
    POLY (SIDE, ANGLE)

; Mutual recursion
TO DUOPOLY (SIDE1, ANGLE1, SIDE2, ANGLE2)
    POLY1 (SIDE1, ANGLE1, SIDE2, ANGLE2, 0, 0)

TO POLY1 (SIDE1, ANGLE1, SIDE2, ANGLE2, H1, H2)
    SETHEADING H1
    FORWARD SIDE1
    LEFT ANGLE1
    POLY2 (SIDE1, ANGLE1, SIDE2, ANGLE2, HEADING, H2)

TO POLY2 (SIDE1, ANGLE1, SIDE2, ANGLE2, H1, H2)
    SETHEADING H2
    FORWARD SIDE2
    LEFT ANGLE2
    POLY1 (SIDE1, ANGLE1, SIDE2, ANGLE2, H1, HEADING)
```

---

## 7. Control Flow

### 7.1 Conditional: IF / THEN / ELSE

The `ELSE` branch is optional. Each branch can be a single inline command or an indented block.

```
; Single-command form
IF X > Y THEN RETURN X ELSE RETURN Y

; Multi-command indented block
IF DISC < 0
    THEN
        PRINT "NO REAL SOLUTIONS"
    ELSE
        PRINT (-B + DISC) / (2 * A)
        PRINT (-B - DISC) / (2 * A)

; Without ELSE
IF DISTANCE > 50 THEN RETURN
```

### 7.2 REPEAT — Definite Loop

`REPEAT N` executes the indented body exactly N times (N must be a non-negative integer).

```
TO SQUARE SIZE
    REPEAT 4
        FORWARD SIZE
        RIGHT 90
```

### 7.3 REPEAT FOREVER — Infinite Loop

Loops indefinitely until the user presses the stop key or `RETURN`/`STOP` is executed inside the loop.

```
TO POLY (SIDE, ANGLE)
    REPEAT FOREVER
        FORWARD SIDE
        RIGHT ANGLE
```

### 7.4 REPEAT UNTIL — Pre-condition Loop (While)

Tests the condition **before** each iteration. If the condition is initially TRUE, the body never executes.

```
TO POLYSTOP (SIDE, ANGLE)
    TURN ← 0
    REPEAT UNTIL REMAINDER(TURN, 360) = 0
        FORWARD SIDE
        LEFT ANGLE
        TURN ← TURN + ANGLE
```

### 7.5 REPEAT … UNTIL — Post-condition Loop (Do-While)

Executes the body **at least once**, then tests the condition.

```
TO POLYSTOP (SIDE, ANGLE)
    TURN ← 0
    REPEAT
        FORWARD SIDE
        LEFT ANGLE
        TURN ← TURN + ANGLE
    UNTIL REMAINDER(TURN, 360) = 0
```

### 7.6 REPEAT FOR — Range Loop (For)

Steps a variable from X to Y inclusive (by 1), executing the body each step.

```
TO PRINT.SEQUENCE (X, Y)
    REPEAT FOR I = X TO Y
        PRINT I
```

An extended form iterates over an explicit list:

```
REPEAT FOR I IN [1 2 3 7 12]
    PRINT I
```

### 7.7 RETURN and STOP

| Command | Effect |
|---|---|
| `RETURN <expr>` | Immediately terminates the current procedure and returns the given value to the caller. |
| `RETURN` | Immediately terminates the current procedure without returning a value. |
| `STOP` | Terminates the current procedure immediately (no return value). Synonym for bare `RETURN`. |

---

## 8. Core 2D Turtle Commands

### 8.1 Movement Commands

| Command | Syntax | Description | Notes |
|---|---|---|---|
| `FORWARD` | `FORWARD dist` | Move forward dist units in the current heading direction. Draws a line if pen is DOWN. | Accepts integer or real. Negative value moves backward. |
| `BACK` | `BACK dist` | Move backward (opposite heading) by dist units. | Equivalent to `FORWARD (-dist)`. |
| `LEFT` | `LEFT angle` | Rotate counter-clockwise by angle degrees. | Does not change the turtle's position. |
| `RIGHT` | `RIGHT angle` | Rotate clockwise by angle degrees. | Does not change the turtle's position. |

#### 8.1.1 Movement Semantics

```
FORWARD d:
  new_pos.x ← pos.x + d × sin(heading_in_radians)
  new_pos.y ← pos.y + d × cos(heading_in_radians)
  if PEN = DOWN: draw line from (pos.x, pos.y) to (new_pos.x, new_pos.y)
  pos ← new_pos

LEFT a:   heading ← (heading - a) mod 360   ; counter-clockwise
RIGHT a:  heading ← (heading + a) mod 360   ; clockwise

; Heading convention: 0 = North (up), 90 = East (right),
;                    180 = South (down), 270 = West (left)
```

### 8.2 Pen Commands

| Command | Syntax | Description |
|---|---|---|
| `PENDOWN` | `PENDOWN` | Lower the pen. Subsequent FORWARD and BACK commands draw lines. |
| `PENUP` | `PENUP` | Raise the pen. Subsequent movement commands do not draw lines. |

Initial pen state is **DOWN**. Both commands take no inputs.

### 8.3 Absolute Positioning Commands

| Command | Syntax | Description | Notes |
|---|---|---|---|
| `SETHEADING` | `SETHEADING angle` | Set the turtle's heading to the absolute angle (degrees). 0 = North, 90 = East. | Does not move the turtle. |
| `SETXY` | `SETXY x y` | Move the turtle to absolute coordinates (x, y). Draws a line if pen is DOWN. | Also sometimes written `SETPOS`. Takes two numeric inputs. |
| `SETPOS` | `SETPOS [x y]` | Move the turtle to the position given by a two-element list. | Alternative form of SETXY; takes a list input. |

### 8.4 State Query Operations

| Operation | Syntax | Returns | Description |
|---|---|---|---|
| `XCOR` | `XCOR` | Real | The x-coordinate of the turtle's current position. |
| `YCOR` | `YCOR` | Real | The y-coordinate of the turtle's current position. |
| `HEADING` | `HEADING` | Number (degrees) | The turtle's current heading in degrees. |
| `TURTLE.STATE` | `TURTLE.STATE` | List `[x y heading]` | Returns the complete turtle state. Used to save and restore state. |
| `SETTURTLE` | `SETTURTLE state` | none | Restores the turtle to a previously saved state (a list as produced by TURTLE.STATE). |

#### 8.4.1 Save and Restore Pattern

```
TO CHECK.FORWARD DISTANCE
    OLD.POS ← TURTLE.STATE
    PENUP
    HIDETURTLE
    FORWARD DISTANCE
    FORWARD.FAILED ← OUT.OF.BOUNDS?
    SETTURTLE OLD.POS
    PENDOWN
    SHOWTURTLE
    IF NOT FORWARD.FAILED THEN FORWARD DISTANCE
```

### 8.5 Display Commands

| Command | Syntax | Description |
|---|---|---|
| `HIDETURTLE` | `HIDETURTLE` | Hide the triangular turtle indicator. Does not affect drawing. |
| `SHOWTURTLE` | `SHOWTURTLE` | Restore the turtle indicator. |
| `CLEARSCREEN` | `CLEARSCREEN` | Clear all lines from the display and reset the turtle to position (0,0), heading 0, pen DOWN. |

---

## 9. Built-In Functions

### 9.1 Mathematical Functions

| Function | Syntax | Returns | Description |
|---|---|---|---|
| `SQRT` | `SQRT x` | Real | Positive square root of x. x must be ≥ 0. |
| `ABS` | `ABS x` | Same type as x | Absolute value. |
| `SIN` | `SIN angle` | Real | Sine of angle in **degrees**. |
| `COS` | `COS angle` | Real | Cosine of angle in **degrees**. |
| `ATAN` | `ATAN y x` | Real (degrees) | Arctangent of y/x, handling all quadrants (atan2). |
| `REMAINDER` | `REMAINDER(n, d)` | Same type as n | n modulo d. Non-negative when d > 0. Example: `REMAINDER(720, 360)` = 0. |
| `RAND` | `RAND(low, high)` | Real | Pseudo-random number uniformly distributed in [low, high]. |

### 9.2 Type Conversion

| Function | Syntax | Returns | Description |
|---|---|---|---|
| `INT` | `INT x` | Integer | Truncates x toward zero. Useful when display routines require integer coordinates. |
| `ROUND` | `ROUND x` | Integer | Rounds x to the nearest integer. |

### 9.3 I/O

| Command | Syntax | Description |
|---|---|---|
| `PRINT` | `PRINT value` | Output value to the console. Works with numbers, strings, and lists. |
| `INPUT` | `INPUT "prompt" varname` | Prompt the user for input and assign the result to varname. |
| `EXECUTE` | `EXECUTE string` | Evaluate and execute a character string as TPN code. Enables metaprogramming. |

#### 9.3.1 EXECUTE Example

```
TO ALTERNATE (COMMAND1, COMMAND2)
    REPEAT FOREVER
        EXECUTE COMMAND1
        EXECUTE COMMAND2

; Called as:
ALTERNATE ("FORWARD 10", "RIGHT 20")
```

---

## 10. Formal Grammar (EBNF)

Terminals are in `UPPER CASE` or in quotes. `[ X ]` = optional. `{ X }` = zero or more repetitions.

```ebnf
program         ::= { definition | statement } ;

definition      ::= 'TO' ident { param } newline { statement } ;

param           ::= ident | '[' ident { ident } ']' ;

statement       ::= assignment
                  | if_stmt
                  | repeat_stmt
                  | return_stmt
                  | stop_stmt
                  | command_call
                  | comment
                  ;

assignment      ::= ident '←' expr
                  | '[' ident { ident } ']' '←' expr ;

if_stmt         ::= 'IF' expr 'THEN' clause [ 'ELSE' clause ] ;

clause          ::= statement               (* inline single statement *)
                  | newline { statement }   (* indented block *) ;

repeat_stmt     ::= 'REPEAT' number newline { statement }
                  | 'REPEAT' 'FOREVER' newline { statement }
                  | 'REPEAT' 'UNTIL' expr newline { statement }
                  | 'REPEAT' newline { statement } 'UNTIL' expr
                  | 'REPEAT' 'FOR' ident '=' expr 'TO' expr newline { statement }
                  | 'REPEAT' 'FOR' ident 'IN' list newline { statement }
                  ;

return_stmt     ::= 'RETURN' [ expr ] ;

stop_stmt       ::= 'STOP' ;

command_call    ::= ident { arg } ;

arg             ::= expr | '(' expr { ',' expr } ')' ;

expr            ::= term { ( '+' | '-' ) term } ;

term            ::= power { ( '*' | '/' ) power } ;

power           ::= unary [ '^' power ] ;

unary           ::= '-' unary | primary ;

primary         ::= number | string | ident | list
                  | '(' expr ')' | command_call ;

list            ::= '[' { expr } ']' ;

number          ::= integer | real ;
integer         ::= digit { digit } ;
real            ::= digit { digit } '.' { digit } ;
string          ::= '"' { any_char } '"' ;
ident           ::= non_numeric_char { non_space_char } ;
comment         ::= ';' { any_char } newline ;
```

---

## 11. Runtime Semantics

### 11.1 Evaluation Order

Procedure arguments are evaluated left-to-right before the procedure is called. Standard arithmetic precedence applies (Section 5.1). Parentheses override.

### 11.2 Variable Scope

- Procedure input parameters are **local** to each invocation. Two concurrent calls to the same procedure have independent copies of all parameters.
- Variables assigned with `←` outside procedure parameters are **global** by default. All procedures share access to globals unless shadowed by a local parameter of the same name.
- Inside recursive procedures, each level of recursion has its own private set of parameter variables. Globals modified inside a recursive procedure are shared across all levels.

### 11.3 Procedure Namespace

User-defined procedure names extend the set of built-in commands. Once defined with `TO`, a procedure name can be used anywhere a built-in command can. There is no distinction between "functions" (which return values) and "subroutines" (which do not) — both are just procedures.

### 11.4 Stopping and Interruption

- `RETURN` exits the current procedure with or without a value.
- `STOP` exits the current procedure without a value.
- `REPEAT FOREVER` loops until the user presses the stop key, or until `RETURN`/`STOP` is executed inside the loop.
- The interpreter must support a user-initiated interrupt (e.g., Ctrl-C or a stop button) that halts any running program and cleanly unwinds the call stack.

### 11.5 Arithmetic Precision

The book does not specify required precision. Programs use trigonometric calculations (SIN, COS) and cumulative angle sums. The interpreter should use **IEEE 754 double-precision floating point** for all real arithmetic.

### 11.6 REMAINDER Behavior

`REMAINDER(n, d)` computes n mod d. The result should always be **non-negative** when d is positive:

```
REMAINDER(720, 360) = 0
REMAINDER(370, 360) = 10
REMAINDER(360, 360) = 0
REMAINDER(0,   360) = 0
```

---

## 12. Display and Rendering Requirements

### 12.1 Coordinate Mapping

- The origin (0, 0) maps to the **center** of the display area.
- The x-axis increases to the right; the y-axis increases **upward** (standard math orientation, not screen orientation where y increases downward).
- The scale (units per pixel) is implementation-defined but must be consistent.

### 12.2 Line Drawing

When `FORWARD` or `BACK` is executed with the pen DOWN, the interpreter must draw a straight line segment from the previous position to the new position. Default: high-contrast color on a light background.

### 12.3 Turtle Indicator

A visible marker (typically a small triangle pointing in the heading direction) shows the turtle's current position and orientation. It must:

- Be visible by default.
- Be hidden when `HIDETURTLE` is called; restored when `SHOWTURTLE` is called.
- Move/rotate with each turtle command.
- Not leave a permanent mark on the canvas.

### 12.4 CLEARSCREEN Behavior

`CLEARSCREEN` must:

1. Erase all drawn lines from the display.
2. Reset turtle position to (0, 0).
3. Reset turtle heading to 0 (North).
4. Set pen state to DOWN.
5. Show the turtle indicator (implicit `SHOWTURTLE`).

---

## 13. Reference Programs

A correct interpreter must produce visually matching output for each of these canonical examples from the book.

### 13.1 Geometric Primitives

**Square**
```
TO SQUARE SIZE
    REPEAT 4
        FORWARD SIZE
        RIGHT 90
```

**Equilateral Triangle**
```
TO TRIANGLE SIZE
    REPEAT 3
        FORWARD SIZE
        RIGHT 120
```

**Circle Approximation**
```
TO CIRCLE
    REPEAT 360
        FORWARD 1
        RIGHT 1
```

**Arc (right / left)**
```
TO ARCR R DEG
    REPEAT DEG
        FORWARD R
        RIGHT 1

TO ARCL R DEG
    REPEAT DEG
        FORWARD R
        LEFT 1
```

### 13.2 Looping and Spiral Programs

**POLY — Regular Polygon / Star**
```
TO POLY (SIDE, ANGLE)
    REPEAT FOREVER
        FORWARD SIDE
        RIGHT ANGLE
```

**POLYSPI — Growing Spiral**
```
TO POLYSPI (SIDE, ANGLE, INC)
    FORWARD SIDE
    RIGHT ANGLE
    POLYSPI (SIDE + INC, ANGLE, INC)
```

**INSPI — Inward Spiral with Increasing Angle**
```
TO INSPI (SIDE, ANGLE, INC)
    FORWARD SIDE
    RIGHT ANGLE
    INSPI (SIDE, ANGLE + INC, INC)
```

**POLYSTOP — POLY with Termination Condition**
```
TO POLYSTOP (SIDE, ANGLE)
    TURN ← 0
    REPEAT
        FORWARD SIDE
        LEFT ANGLE
        TURN ← TURN + ANGLE
    UNTIL REMAINDER(TURN, 360) = 0
```

**NEWPOLY Variant**
```
TO NEWPOLY (SIDE, ANGLE)
    REPEAT FOREVER
        FORWARD SIDE
        RIGHT ANGLE
        FORWARD SIDE
        RIGHT (2 * ANGLE)
```

### 13.3 Recursive Designs

**Nested Triangles**
```
TO NESTED.TRIANGLE SIZE
    IF SIZE < 10 THEN STOP
    REPEAT 3
        NESTED.TRIANGLE SIZE / 2
        FORWARD SIZE
        RIGHT 120
```

### 13.4 Random Motion

```
TO RANDOM.MOVE (D1, D2, A1, A2)
    REPEAT FOREVER
        LEFT RAND(A1, A2)
        FORWARD RAND(D1, D2)
```

---

## 14. Complete Command Reference

| Command / Operation | Inputs | Returns | Description |
|---|---|---|---|
| `FORWARD` | dist: number | none | Move forward dist units, drawing if pen is down. |
| `BACK` | dist: number | none | Move backward dist units. Equiv. to `FORWARD(-dist)`. |
| `LEFT` | angle: number | none | Turn counter-clockwise by angle degrees. |
| `RIGHT` | angle: number | none | Turn clockwise by angle degrees. |
| `PENUP` | none | none | Raise pen. Movement no longer draws. |
| `PENDOWN` | none | none | Lower pen. Movement draws lines. |
| `SETHEADING` | angle: number | none | Set absolute heading (0=North, 90=East). |
| `SETXY` | x, y: numbers | none | Move to absolute (x, y), drawing if pen down. |
| `SETPOS` | pos: `[x y]` list | none | Move to absolute position from a list. |
| `SETTURTLE` | state: list | none | Restore saved turtle state from `TURTLE.STATE`. |
| `HIDETURTLE` | none | none | Hide the turtle indicator. |
| `SHOWTURTLE` | none | none | Show the turtle indicator. |
| `CLEARSCREEN` | none | none | Clear screen; reset turtle to (0,0), heading 0, pen down. |
| `XCOR` | none | real | Current x-coordinate of turtle. |
| `YCOR` | none | real | Current y-coordinate of turtle. |
| `HEADING` | none | number | Current heading in degrees. |
| `TURTLE.STATE` | none | list | Returns `[x y heading]` as a list. |
| `PRINT` | value: any | none | Print value to output. |
| `EXECUTE` | cmd: string | none | Evaluate and execute a string as TPN code. |
| `INPUT` | prompt: string | (assigns var) | Prompt user and assign entered value. |
| `SQRT` | x: number | real | Positive square root. |
| `ABS` | x: number | number | Absolute value. |
| `SIN` | angle: degrees | real | Sine of angle in degrees. |
| `COS` | angle: degrees | real | Cosine of angle in degrees. |
| `ATAN` | y, x: numbers | real | Arctangent (atan2), result in degrees. |
| `REMAINDER` | n, d: numbers | number | n mod d. Non-negative when d > 0. |
| `RAND` | low, high: numbers | real | Random number in [low, high]. |
| `BOTH` | a, b: booleans | boolean | TRUE if both inputs are TRUE. |
| `EITHER` | a, b: booleans | boolean | TRUE if at least one input is TRUE. |
| `NOT` | a: boolean | boolean | Logical NOT. |
| `ITEM` | list, n: integer | any | The Nth element of list (1-indexed). |
| `FIRST` | list | any | First element of list. |
| `REST` | list | list | List without its first element. |
| `RETURN` | [value: any] | exits proc | Return from current procedure, optionally with value. |
| `STOP` | none | exits proc | Stop current procedure. Synonym for bare `RETURN`. |
| `TO` | name + params | defines proc | Define a new procedure. |
| `IF…THEN…ELSE` | cond + clauses | none | Conditional execution. |
| `REPEAT n` | n: integer + body | none | Execute body n times. |
| `REPEAT FOREVER` | body | none | Loop forever until interrupted. |
| `REPEAT UNTIL cond` | cond + body | none | Pre-test loop: repeat while cond is FALSE. |
| `REPEAT…UNTIL cond` | body + cond | none | Post-test loop: always executes body at least once. |
| `REPEAT FOR i=X TO Y` | range + body | none | Iterate i from X to Y inclusive. |
| `REPEAT FOR i IN list` | list + body | none | Iterate over each element in the list. |

---

## 15. Interpreter Implementation Notes

### 15.1 Suggested Architecture

- **Lexer:** Tokenize input into keywords, identifiers, number literals, string literals, operators, and punctuation. Handle indentation as block delimiters.
- **Parser:** Build an AST using a recursive-descent or Pratt parser. The grammar in Section 10 provides the production rules.
- **Environment:** A linked-chain of frames for nested scopes. Global variables live in the outermost frame; local procedure parameters create new inner frames.
- **Evaluator:** Tree-walk the AST, dispatching on node type. Turtle commands are special forms that directly update turtle state and trigger display callbacks.
- **Display Backend:** An abstract interface for drawing lines, clearing the screen, moving the turtle indicator, and handling user interrupts. The interpreter core should be independent of this backend.

### 15.2 Handling REPEAT FOREVER / User Interrupt

`REPEAT FOREVER` and tail-recursive programs like `POLY` run indefinitely. The interpreter must support a user-initiated stop mechanism (keyboard interrupt or stop button) that raises an exception or sets a flag checked after each command. Catching the interrupt should cleanly unwind the call stack and return to a ready state.

### 15.3 Angle Normalization

Heading values should be kept in `[0, 360)` after each `LEFT` or `RIGHT`:

```
heading = ((heading + delta) % 360 + 360) % 360
```

For `REMAINDER(n, 360)` used in `POLYSTOP`, the function must return 0 when n is an exact multiple of 360.

### 15.4 Floating-Point Accumulation

Programs that accumulate angles (e.g., `POLYSTOP`) may fail to terminate if floating-point errors prevent `REMAINDER(TURN, 360)` from reaching exactly 0. An implementation may apply a small epsilon tolerance (e.g., `|REMAINDER(TURN, 360)| < 1e-9`) or use integer arithmetic when all inputs are integers.

### 15.5 EXECUTE Command

`EXECUTE` takes a character string and evaluates it as a complete TPN program fragment in the current scope. The string is lexed, parsed, and evaluated at runtime. This enables metaprogramming as used in the predator-prey simulation in Chapter 2.

---

## Appendix A: Quick Syntax Summary

| Construct | Syntax |
|---|---|
| Procedure definition | `TO NAME [params]` *(indented body)* |
| Procedure call (no args) | `NAME` |
| Procedure call (with args) | `NAME arg1 arg2` or `NAME(arg1, arg2)` |
| Return a value | `RETURN expr` |
| Stop (no return value) | `STOP` or `RETURN` |
| Assignment | `VAR ← expr` |
| List assignment | `[A B C] ← expr` |
| Comment | `; anything after semicolon` |
| Integer literal | `42`  `0`  `-7`  `360` |
| Real literal | `3.14`  `0.5`  `-1.0` |
| String literal | `"TEXT HERE"` |
| List literal | `[1 2 3]`  `[A B]`  `[]` |
| Arithmetic | `A + B`  `A - B`  `A * B`  `A / B`  `A ^ B` |
| Unary negate | `-X` |
| Comparison | `A > B`  `A < B`  `A = B` |
| Logical | `BOTH(A,B)`  `EITHER(A,B)`  `NOT(A)` |
| If-then | `IF cond THEN cmd` |
| If-then-else | `IF cond THEN cmd1 ELSE cmd2` |
| If-then block | `IF cond` / `THEN` / *(indented)* / `ELSE` / *(indented)* |
| Repeat N times | `REPEAT n` / *(indented body)* |
| Repeat forever | `REPEAT FOREVER` / *(indented body)* |
| Pre-test loop | `REPEAT UNTIL cond` / *(indented body)* |
| Post-test loop | `REPEAT` / *(body)* / `UNTIL cond` |
| For loop (range) | `REPEAT FOR I = X TO Y` / *(body)* |
| For loop (list) | `REPEAT FOR I IN [list]` / *(body)* |
