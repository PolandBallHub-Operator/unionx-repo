# Sus Code — License and Third-Party Notices

Sus Code itself is licensed under the MIT License. See `LICENSE`.

Sus Code bundles or integrates the following third-party components.
Each component remains under its own license; this notice does not
replace or modify those licenses. When redistributing Sus Code
(including as `suscode.wpk`), keep this notice and the license texts
of the bundled components.

## VS Code Web Workbench

The user interface is the VS Code web workbench (`vs/workbench`),
the same UI served by coder/code-server, packaged for the browser
with `@codingame/monaco-vscode-api` and shipped inside this package
as `/usr/lib/suscode/workbench.js.gz`.

- Visual Studio Code / VS Code: Copyright (c) Microsoft Corporation.
  Licensed under the MIT License.
  https://github.com/microsoft/vscode
- code-server: Copyright (c) Coder Technologies, Inc.
  Licensed under the MIT License.
  https://github.com/coder/code-server
- @codingame/monaco-vscode-api: Copyright (c) CodinGame.
  Licensed under the MIT License.
  https://github.com/CodinGame/monaco-vscode-api
- Monaco Editor: Copyright (c) Microsoft Corporation.
  Licensed under the MIT License.
  https://github.com/microsoft/monaco-editor

Note: "Visual Studio Code" and "VS Code" are trademarks of Microsoft.
Sus Code is not affiliated with or endorsed by Microsoft or Coder.
Do not use Microsoft's product icons or branding for Sus Code;
Sus Code uses its own name and icon.

## UnionX / OnionX

Sus Code runs on UnionX and integrates with the OnionX desktop
(headerbar API and file dialogs API).

- UnionX: see the license of the UnionX runtime you distribute it with.
- OnionX (onionx package): MIT License, as declared in the package
  manifest (`"license": "MIT"`).

## Icon

The Sus Code icon (`/usr/share/pixmaps/suscode.png`) is provided by
the project author and is distributed under the same MIT License as
Sus Code, unless replaced by the redistributor.

## Optional runtime packages

Execution backends such as `python-unionx` (Skulpt) and `unode` are
separate UnionX packages, installed on demand via `pkg install`.
They are not bundled in `suscode.wpk` and remain under their own
licenses.
