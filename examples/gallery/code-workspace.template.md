# Code workspace template

Open `#example-code-workspace`. Somebody wants to weave three tea towels and programs the pattern
first. The code calculates which thread lies on top at every crossing and draws the cloth beside it.

- In `towel.js`, change `goose-eye` in the second line to `herringbone` or `basket`. Swap a yarn
  inside the stripes. The picture and the amounts of yarn follow after a short pause.
- Search all files on the left with Ctrl+Shift+F and jump to a match. Ctrl+K opens every file and
  command. Command replaces Ctrl on a Mac.
- Make a mistake. It appears at its line, in the list below the code and beside the last picture that
  worked. F8 jumps to it. An endless loop stops after three seconds, or earlier with **Stop**, and the
  list names the loop.
- Create, rename and delete files with **+**, the menu next to it, a right click or F2 and Delete.
  Imports follow a new name. **Undo** takes back the last of these steps.

Changes stay in this browser across reloads, also before you save. Saving marks a version to return
to. **File**, **Restore original project** starts over, and **Undo** brings your version back.
Below 52rem the app shows files, code, issues and result one at a time.

## How the code runs

[treadle-sandbox](treadle-sandbox.ts) runs the project in a worker inside an iframe with
`sandbox="allow-scripts"` and a content policy without network access. The code cannot read the page,
its storage or cookies. The page stays usable during an endless loop because the worker has its own
thread. Keep all of these layers if you run code that people share with each other.

## Copy it

Copy [CodeWorkspace](code-workspace.tsx), the `treadle-*` and `use-treadle*` files and
[tideline-zip](tideline-zip.ts) into your themed React app and install `acorn`, which finds syntax
errors and imports. Replace the project in [treadle-project](treadle-project.ts) and the storage key
in [use-treadle-project](use-treadle-project.ts). To draw something other than a canvas, change what
the worker sends back.
