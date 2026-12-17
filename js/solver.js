/**
 * Heaven's Vault glyph string segmentation solver.
 *
 * Breaks an unbroken string of atomic glyph characters into valid dictionary words,
 * allowing for an optional partial word at the start (suffix of a known word)
 * and/or an optional partial word at the end (prefix of a known word).
 */

export class GlyphSolver {
  constructor(dictionary) {
    this.wordMap = new Map();
    this.trie = { children: new Map(), isWord: false };
    this.allWords = [];

    for (const entry of dictionary.words) {
      const w = entry.word;
      if (!w) continue;
      if (!this.wordMap.has(w)) {
        this.wordMap.set(w, []);
        this.allWords.push(w);
        this._insertTrie(w);
      }
      this.wordMap.get(w).push({
        meaning: entry.meaning,
        subwords: entry.subwords || "",
        logic: entry.logic || "",
      });
    }
  }

  _insertTrie(word) {
    let node = this.trie;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, { children: new Map(), isWord: false });
      }
      node = node.children.get(ch);
    }
    node.isWord = true;
  }

  /**
   * Find all exact dictionary words starting at `startIdx` in `str`.
   */
  _exactMatchesAt(str, startIdx) {
    const matches = [];
    let node = this.trie;
    for (let i = startIdx; i < str.length; i++) {
      const ch = str[i];
      if (!node.children.has(ch)) break;
      node = node.children.get(ch);
      if (node.isWord) {
        matches.push(str.slice(startIdx, i + 1));
      }
    }
    return matches;
  }

  /**
   * Find dictionary words where `sub` is a proper suffix (partial start).
   */
  _partialStartCandidates(sub) {
    const candidates = [];
    for (const w of this.allWords) {
      if (w.length > sub.length && w.endsWith(sub)) {
        candidates.push({ word: w, entries: this.wordMap.get(w) });
      }
    }
    return candidates;
  }

  /**
   * Find dictionary words where `sub` is a proper prefix (partial end).
   */
  _partialEndCandidates(sub) {
    const candidates = [];
    for (const w of this.allWords) {
      if (w.length > sub.length && w.startsWith(sub)) {
        candidates.push({ word: w, entries: this.wordMap.get(w) });
      }
    }
    return candidates;
  }

  /**
   * Solve segmentation for `inputStr`.
   * Returns up to `maxResults` ranked segmentations.
   */
  solve(inputStr, maxResults = 15) {
    if (!inputStr || inputStr.length === 0) return [];

    const n = inputStr.length;
    const results = [];
    const MAX_RAW_PATHS = 200;

    // Memoize exact-word-only suffixes from index `i` to `n`
    const memoExact = new Map();

    const findExactFrom = (idx) => {
      if (idx === n) return [[]];
      if (memoExact.has(idx)) return memoExact.get(idx);

      const paths = [];
      const matches = this._exactMatchesAt(inputStr, idx);
      // Prefer longer matches first
      for (let m = matches.length - 1; m >= 0; m--) {
        const w = matches[m];
        const subPaths = findExactFrom(idx + w.length);
        for (const sp of subPaths) {
          paths.push([{ type: "exact", text: w, entries: this.wordMap.get(w) }, ...sp]);
          if (paths.length >= MAX_RAW_PATHS) break;
        }
        if (paths.length >= MAX_RAW_PATHS) break;
      }

      memoExact.set(idx, paths);
      return paths;
    };

    // Helper: try exact words from `startIdx` up to `endIdx` (for partial end)
    const findExactRange = (startIdx, endIdx) => {
      if (startIdx === endIdx) return [[]];
      const paths = [];
      const matches = this._exactMatchesAt(inputStr, startIdx);
      for (let m = matches.length - 1; m >= 0; m--) {
        const w = matches[m];
        if (startIdx + w.length > endIdx) continue;
        const subPaths = findExactRange(startIdx + w.length, endIdx);
        for (const sp of subPaths) {
          paths.push([{ type: "exact", text: w, entries: this.wordMap.get(w) }, ...sp]);
          if (paths.length >= 50) break;
        }
        if (paths.length >= 50) break;
      }
      return paths;
    };

    // 1. No partial start (startIdx = 0)
    // 1a. No partial end
    for (const path of findExactFrom(0)) {
      results.push({ segments: path, partialCount: 0 });
    }

    // 1b. With partial end (k from 0 to n-1)
    for (let k = n - 1; k >= 0; k--) {
      const endSub = inputStr.slice(k, n);
      const endCandidates = this._partialEndCandidates(endSub);
      if (endCandidates.length === 0) continue;

      const prefixPaths = findExactRange(0, k);
      for (const pp of prefixPaths) {
        results.push({
          segments: [
            ...pp,
            { type: "partial_end", text: endSub, candidates: endCandidates.slice(0, 10), totalCandidates: endCandidates.length },
          ],
          partialCount: 1,
        });
        if (results.length >= MAX_RAW_PATHS) break;
      }
      if (results.length >= MAX_RAW_PATHS) break;
    }

    // 2. With partial start (i from 1 to n)
    for (let i = 1; i <= n; i++) {
      const startSub = inputStr.slice(0, i);
      const startCandidates = this._partialStartCandidates(startSub);
      if (startCandidates.length === 0) continue;

      const startSeg = {
        type: "partial_start",
        text: startSub,
        candidates: startCandidates.slice(0, 10),
        totalCandidates: startCandidates.length,
      };

      // 2a. Partial start + exact words to end
      for (const sp of findExactFrom(i)) {
        results.push({
          segments: [startSeg, ...sp],
          partialCount: 1,
        });
        if (results.length >= MAX_RAW_PATHS) break;
      }

      // 2b. Partial start + exact words + partial end
      if (results.length < MAX_RAW_PATHS) {
        for (let k = n - 1; k > i; k--) {
          const endSub = inputStr.slice(k, n);
          const endCandidates = this._partialEndCandidates(endSub);
          if (endCandidates.length === 0) continue;

          const midPaths = findExactRange(i, k);
          for (const mp of midPaths) {
            results.push({
              segments: [
                startSeg,
                ...mp,
                { type: "partial_end", text: endSub, candidates: endCandidates.slice(0, 10), totalCandidates: endCandidates.length },
              ],
              partialCount: 2,
            });
            if (results.length >= MAX_RAW_PATHS) break;
          }
          if (results.length >= MAX_RAW_PATHS) break;
        }
      }
    }

    // Rank results: fewer partials first, then fewer segments, then shorter partial text
    results.sort((a, b) => {
      if (a.partialCount !== b.partialCount) return a.partialCount - b.partialCount;
      if (a.segments.length !== b.segments.length) return a.segments.length - b.segments.length;
      const aPartialLen = a.segments.reduce((s, seg) => s + (seg.type !== "exact" ? seg.text.length : 0), 0);
      const bPartialLen = b.segments.reduce((s, seg) => s + (seg.type !== "exact" ? seg.text.length : 0), 0);
      return aPartialLen - bPartialLen;
    });

    return results.slice(0, maxResults);
  }
}
