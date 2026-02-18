#!/usr/bin/env python3
"""
Text Analysis Tool - demonstrates Claude's code generation capabilities.

Usage:
    python analyze.py <file>
    echo "some text" | python analyze.py
"""

import sys
import re
import math
from collections import Counter
from string import punctuation


def load_text(path=None):
    if path:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    if not sys.stdin.isatty():
        return sys.stdin.read()
    print("Usage: python analyze.py <file>  OR  echo 'text' | python analyze.py")
    sys.exit(1)


def tokenize(text):
    words = re.findall(r"\b[a-zA-Z']+\b", text.lower())
    return [w.strip("'") for w in words if w.strip("'")]


def count_syllables(word):
    word = word.lower()
    vowels = "aeiouy"
    count = 0
    prev_vowel = False
    for ch in word:
        is_vowel = ch in vowels
        if is_vowel and not prev_vowel:
            count += 1
        prev_vowel = is_vowel
    if word.endswith("e") and count > 1:
        count -= 1
    return max(1, count)


def flesch_kincaid_grade(words, sentences, syllables):
    if sentences == 0 or len(words) == 0:
        return 0.0
    asl = len(words) / sentences          # average sentence length
    asw = syllables / len(words)          # average syllables per word
    return 0.39 * asl + 11.8 * asw - 15.59


def analyze(text):
    lines = text.splitlines()
    sentences = len(re.findall(r"[.!?]+", text)) or 1
    words = tokenize(text)
    chars = len(text)
    unique_words = set(words)
    syllable_count = sum(count_syllables(w) for w in words)
    freq = Counter(words)
    top10 = freq.most_common(10)
    fk_grade = flesch_kincaid_grade(words, sentences, syllable_count)
    avg_word_len = sum(len(w) for w in words) / len(words) if words else 0

    return {
        "lines": len(lines),
        "sentences": sentences,
        "words": len(words),
        "unique_words": len(unique_words),
        "characters": chars,
        "syllables": syllable_count,
        "avg_word_length": avg_word_len,
        "lexical_diversity": len(unique_words) / len(words) if words else 0,
        "fk_grade": fk_grade,
        "top10": top10,
    }


def bar(value, max_value, width=20):
    filled = int(round(value / max_value * width)) if max_value else 0
    return "█" * filled + "░" * (width - filled)


def render(stats):
    print("\n" + "=" * 50)
    print("  TEXT ANALYSIS REPORT")
    print("=" * 50)

    print(f"\n{'Metric':<25} {'Value':>10}")
    print("-" * 37)
    print(f"{'Lines':<25} {stats['lines']:>10,}")
    print(f"{'Sentences':<25} {stats['sentences']:>10,}")
    print(f"{'Words':<25} {stats['words']:>10,}")
    print(f"{'Unique words':<25} {stats['unique_words']:>10,}")
    print(f"{'Characters':<25} {stats['characters']:>10,}")
    print(f"{'Syllables':<25} {stats['syllables']:>10,}")
    print(f"{'Avg word length':<25} {stats['avg_word_length']:>10.2f}")
    print(f"{'Lexical diversity':<25} {stats['lexical_diversity']:>10.2%}")
    print(f"{'Flesch-Kincaid grade':<25} {stats['fk_grade']:>10.1f}")

    grade = stats["fk_grade"]
    if grade < 6:
        level = "Very Easy"
    elif grade < 9:
        level = "Easy"
    elif grade < 12:
        level = "Moderate"
    elif grade < 16:
        level = "Difficult"
    else:
        level = "Very Difficult"
    print(f"{'Readability':<25} {level:>10}")

    print(f"\n  Top 10 words\n  {'─' * 36}")
    max_count = stats["top10"][0][1] if stats["top10"] else 1
    for word, count in stats["top10"]:
        b = bar(count, max_count)
        print(f"  {word:<12} {b}  {count:>4}")

    print("\n" + "=" * 50 + "\n")


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else None
    text = load_text(path)
    stats = analyze(text)
    render(stats)


if __name__ == "__main__":
    main()
