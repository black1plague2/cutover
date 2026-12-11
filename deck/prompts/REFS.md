# Screenshots per prompt (pass with -i, in this order)
- 01-cover-A.txt, 01-cover-B.txt: deck/refs/05-board.png
- 07-gate-A.txt, 07-gate-B.txt: deck/refs/05-board.png (image 1), deck/refs/06-issue.png (image 2)
All refs are real screenshots from the development site (fictional sample study), with pointers and scrollbars painted out.
Run from the repo root, one call per prompt, codex exec with --sandbox workspace-write; check the returned pixel size is 16:9.
