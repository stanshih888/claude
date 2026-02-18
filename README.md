# claude

A small demo repo showing Claude Code's capabilities.

## analyze.py — Text Analysis Tool

A zero-dependency Python CLI that produces a readability report for any text.

**Metrics reported**

| Metric | Description |
|---|---|
| Lines / Sentences / Words | Basic counts |
| Unique words | Vocabulary size |
| Lexical diversity | unique / total words |
| Avg word length | Characters per word |
| Syllables | Estimated via heuristic |
| Flesch-Kincaid grade | US school-grade readability level |

**Usage**

```bash
# Analyze a file
python analyze.py book.txt

# Pipe text directly
echo "Call me Ishmael." | python analyze.py

# Analyze any command output
curl -s https://example.com | python analyze.py
```

**Example output**

```
==================================================
  TEXT ANALYSIS REPORT
==================================================

Metric                         Value
-------------------------------------
Lines                              1
Sentences                          4
Words                             72
Unique words                      45
Lexical diversity             62.50%
Flesch-Kincaid grade             6.8
Readability                     Easy

  Top 10 words
  ────────────────────────────────────
  to           ████████████████████     9
  the          ███████████░░░░░░░░░     5
  ...
```

**Requirements:** Python 3.6+, standard library only.
