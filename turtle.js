(function() {
  "use strict";

  function createCanvasPen(canvas) {
    const ctx = canvas.getContext("2d"),
      width = canvas.width,
      height = canvas.height;

    let actualDrawing = ctx.createImageData(canvas.width, canvas.height);
    let dataURL;

    function restoreBackground() {
      ctx.putImageData(actualDrawing, 0, 0);
    }

    function saveBackground() {
      dataURL = canvas.toDataURL('image/png');
      actualDrawing = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }

    function drawLine(x1, y1, x2, y2) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    function drawLinePermanent(x1, y1, x2, y2) {
      restoreBackground();
      drawLine(x1, y1, x2, y2);
      saveBackground();
    }

    function clear() {
      ctx.putImageData(ctx.createImageData(canvas.width, canvas.height), 0, 0);
      saveBackground();
    }

    function getDataURL() {
      return dataURL;
    }

    ctx.strokeStyle = "#47D794";
    ctx.lineWidth = 2;

    return Object.freeze({
      width: width,
      height: height,
      drawLine: drawLine,
      drawLinePermanent: drawLinePermanent,
      restoreBackground: restoreBackground,
      clear: clear,
      getDataURL
    });
  }

  function createTurtleGraphics(canvasPen, downloadLink) {
    const width = canvasPen.width,
      height = canvasPen.height;

    // Internal state uses canvas coordinates.
    // Canvas: (0,0) top-left; TPN: (0,0) center, y-up
    // TPN x = canvas_x - width/2; TPN y = height/2 - canvas_y
    // rotation: internal angle where 90=North, 0=East (canvas math convention)
    // TPN heading: 0=North, 90=East
    // Conversion: rotation = 90 - heading; heading = 90 - rotation (mod 360)

    let point = {
        x: width / 2,
        y: height / 2
      },
      rotation = 90,
      is_up = false,
      is_shown = true;

    function radians(r) {
      return 2 * Math.PI * (r / 360);
    }

    function normalizeAngle(a) {
      a = a % 360;
      if (a < 0) a += 360;
      return a;
    }

    function addAngle(currentRotation, angle) {
      return normalizeAngle(currentRotation + angle);
    }

    function transform(point, rotation, distance) {
      return {
        x: point.x + Math.cos(radians(rotation)) * distance,
        y: point.y - Math.sin(radians(rotation)) * distance
      };
    }

    function drawTurtle(point) {
      canvasPen.restoreBackground();
      if (is_shown) {
        const TURTLE_SIZE = 5;
        const TURTLE_WING_SIZE = 11;
        const TURTLE_WING_ANGLE = 160;

        const pointA = transform(point, rotation, TURTLE_SIZE),
          pointB = transform(pointA, addAngle(rotation, -TURTLE_WING_ANGLE), TURTLE_WING_SIZE),
          pointC = transform(pointA, addAngle(rotation, TURTLE_WING_ANGLE), TURTLE_WING_SIZE);
        canvasPen.drawLine(pointA.x, pointA.y, pointB.x, pointB.y);
        canvasPen.drawLine(pointB.x, pointB.y, pointC.x, pointC.y);
        canvasPen.drawLine(pointC.x, pointC.y, pointA.x, pointA.y);
      }
    }

    function drawTo(newPoint) {
      if (!is_up) {
        canvasPen.drawLinePermanent(point.x, point.y, newPoint.x, newPoint.y);
      }
      point = newPoint;
    }

    function clearScreen() {
      canvasPen.clear();
      point = { x: width / 2, y: height / 2 };
      rotation = 90;
      is_up = false;
      is_shown = true;
      drawTurtle(point);
    }

    function penUp() {
      is_up = true;
    }

    function penDown() {
      is_up = false;
    }

    function showTurtle() {
      is_shown = true;
      drawTurtle(point);
    }

    function hideTurtle() {
      is_shown = false;
      drawTurtle(point);
    }

    function getNextPoint(point, rotation, distance, doWrap) {
      let stepDistance = distance;
      let drawToPoint = transform(point, rotation, distance);
      let newPoint = {};
      let hadToWrap = false;

      if (doWrap) {
        const maxX = canvasPen.width - 1,
              minX = 0,
              maxY = canvasPen.height - 1,
              minY = 0;
        if  (drawToPoint.x > maxX) {
          const cosRotation = Math.cos(radians(rotation));
          if (Math.abs(cosRotation) > 0.001) {
            stepDistance = Math.abs(maxX - point.x) / Math.abs(cosRotation);
            drawToPoint = transform(point, rotation, stepDistance);
            let wrapY = drawToPoint.y;
            while (wrapY > maxY) wrapY -= (maxY - minY + 1);
            while (wrapY < minY) wrapY += (maxY - minY + 1);
            newPoint = { y: wrapY, x: minX };
            hadToWrap = true;
          }
        }
        else if (drawToPoint.x < minX) {
          const cosRotation = Math.cos(radians(rotation));
          if (Math.abs(cosRotation) > 0.001) {
            stepDistance = Math.abs(minX - point.x) / Math.abs(cosRotation);
            drawToPoint = transform(point, rotation, stepDistance);
            let wrapY = drawToPoint.y;
            while (wrapY > maxY) wrapY -= (maxY - minY + 1);
            while (wrapY < minY) wrapY += (maxY - minY + 1);
            newPoint = { y: wrapY, x: maxX };
            hadToWrap = true;
          }
        }
        else if (drawToPoint.y > maxY) {
          const sinRotation = Math.sin(radians(rotation));
          if (Math.abs(sinRotation) > 0.001) {
            stepDistance = Math.abs(maxY - point.y) / Math.abs(sinRotation);
            drawToPoint = transform(point, rotation, stepDistance);
            let wrapX = drawToPoint.x;
            while (wrapX > maxX) wrapX -= (maxX - minX + 1);
            while (wrapX < minX) wrapX += (maxX - minX + 1);
            newPoint = { x: wrapX, y: minY };
            hadToWrap = true;
          }
        }
        else if (drawToPoint.y < minY) {
          const sinRotation = Math.sin(radians(rotation));
          if (Math.abs(sinRotation) > 0.001) {
            stepDistance = Math.abs(minY - point.y) / Math.abs(sinRotation);
            drawToPoint = transform(point, rotation, stepDistance);
            let wrapX = drawToPoint.x;
            while (wrapX > maxX) wrapX -= (maxX - minX + 1);
            while (wrapX < minX) wrapX += (maxX - minX + 1);
            newPoint = { x: wrapX, y: maxY };
            hadToWrap = true;
          }
        }
      }

      return Object.freeze({
        distanceTraveled: stepDistance,
        drawTo: drawToPoint,
        wrap: hadToWrap,
        goTo: newPoint
      });
    }

    function forward(distance, offset) {
      if (!offset) {
        offset = 0;
      }

      // Handle negative distance by reversing direction
      var actualOffset = offset;
      var actualDist = distance;
      if (distance < 0) {
        actualDist = -distance;
        actualOffset = offset + 180;
      }

      let distanceLeft = actualDist;
      let iterations = 0;
      const maxIterations = 1000;

      while (distanceLeft > 0.1 && iterations < maxIterations) {
        const nextStep = getNextPoint(point, rotation + actualOffset, distanceLeft, true);
        drawTo(nextStep.drawTo);
        if (nextStep.wrap) {
          point = nextStep.goTo;
        }
        distanceLeft = distanceLeft - nextStep.distanceTraveled;
        iterations++;
        if (nextStep.distanceTraveled <= 0) {
          break;
        }
      }
      drawTurtle(point);
    }

    function backward(distance) {
      forward(distance, 180);
    }

    function left(angle) {
      rotation = addAngle(rotation, angle);
      drawTurtle(point);
    }

    function right(angle) {
      left(angle * -1);
    }

    // TPN heading = (90 - rotation + 360) % 360
    function getHeading() {
      return normalizeAngle(90 - rotation);
    }

    // Set TPN heading: rotation = (90 - heading + 360) % 360
    function setHeading(heading) {
      rotation = normalizeAngle(90 - heading);
      drawTurtle(point);
    }

    // TPN coords: x = canvas_x - width/2, y = height/2 - canvas_y
    function getX() {
      return point.x - width / 2;
    }

    function getY() {
      return height / 2 - point.y;
    }

    // Set position from TPN coords
    function setXY(tx, ty) {
      var newPoint = {
        x: width / 2 + tx,
        y: height / 2 - ty
      };
      drawTo(newPoint);
      drawTurtle(point);
    }

    // Save/restore full state [x, y, heading]
    function setTurtleState(state) {
      point = {
        x: width / 2 + state[0],
        y: height / 2 - state[1]
      };
      rotation = normalizeAngle(90 - state[2]);
      drawTurtle(point);
    }

    drawTurtle(point);

    // Command dispatcher
    function execute(command) {
      switch (command.kind) {
        case "clearScreen":
          clearScreen();
          break;
        case "penDown":
          penDown();
          break;
        case "penUp":
          penUp();
          break;
        case "showTurtle":
          showTurtle();
          break;
        case "hideTurtle":
          hideTurtle();
          break;
        case "forward":
          forward(command.distance);
          break;
        case "backward":
          backward(command.distance);
          break;
        case "left":
          left(command.angle);
          break;
        case "right":
          right(command.angle);
          break;
        case "setHeading":
          setHeading(command.angle);
          break;
        case "setXY":
          setXY(command.x, command.y);
          break;
        case "setTurtle":
          setTurtleState(command.state);
          break;
        case "print":
          // Handled by the console integration, not the turtle
          break;
        case "error":
          // Handled by the console integration
          break;
        default:
          return false;
      }

      downloadLink.href = canvasPen.getDataURL();
      downloadLink.download = "tryturtle.png";

      return true;
    }

    return Object.freeze({
      execute: execute,
      getX: getX,
      getY: getY,
      getHeading: getHeading
    });
  }

  // ============================================================
  // Bootstrap — Wire interpreter to console UI
  // ============================================================
  var turtleGfx = createTurtleGraphics(
      createCanvasPen(document.getElementById("turtle")),
      document.getElementById("download")
    );

  var evaluator = tpnInterpreter.createEvaluator(turtleGfx);
  var cancelFlag = false;
  var execWait = 1;
  var printBuffer = [];

  function envExec(stepper, report) {
    setTimeout(function() {
      if (cancelFlag === true) {
        cancelFlag = false;
        evaluator.requestStop();
        finishWithPrint(report, "Cancelled.");
      } else {
        var result = stepper();

        if (typeof result.kind === "undefined" || result.kind === "unknown") {
          finishWithPrint(report, "Unknown Command");
        } else if (result.kind === "done") {
          finishWithPrint(report, "");
        } else if (result.kind === "error") {
          finishWithPrint(report, result.message);
        } else if (result.kind === "print") {
          printBuffer.push(String(result.value));
          envExec(stepper, report);
        } else {
          turtleGfx.execute(result);
          envExec(stepper, report);
        }
      }
    }, execWait);
  }

  function finishWithPrint(report, finalMsg) {
    if (printBuffer.length > 0) {
      var msgs = printBuffer.map(function(msg) {
        return { msg: msg, className: "jquery-console-message-value" };
      });
      if (finalMsg) {
        msgs.push({ msg: finalMsg, className: "jquery-console-message-error" });
      }
      printBuffer = [];
      report(msgs);
    } else {
      report(finalMsg);
    }
  }

  // Determine if a line starts a block command (for continued prompt)
  function isBlockCommand(line) {
    var trimmed = line.trim().toUpperCase();
    if (trimmed.match(/^TO\s/)) return true;
    if (trimmed.match(/^REPEAT\s/) || trimmed === 'REPEAT') return true;
    if (trimmed.match(/^IF\s/) || trimmed === 'IF') return true;
    return false;
  }

  var controller = $("#console").console({
    promptLabel: "? ",
    continuedPromptLabel: "    ",
    continuedPrompt: false,
    cancelHandle: function() {
      cancelFlag = true;
      evaluator.requestStop();
    },
    commandHandle: function(line, report) {
      // Handle continued prompt for block commands
      if (
        (controller.continuedPrompt === false ||
          controller.continuedPrompt === undefined) &&
        isBlockCommand(line)
      ) {
        controller.continuedPrompt = true;
        return;
      }

      if (controller.continuedPrompt === true) {
        const lines = line.split(/\n/);
        if (lines[lines.length - 1].trim().length !== 0) {
          return;
        }
        controller.continuedPrompt = false;
      }

      printBuffer = [];
      var stepper = evaluator.createStepper(line);
      envExec(stepper, report);
    },
    autofocus: true,
    animateScroll: true,
    promptHistory: true,
    welcomeMessage: ""
  });
})();
