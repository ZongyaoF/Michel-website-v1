/* Infer a focus from recorded sets, without assuming every session is a split. */
const TrainingModel = (() => {
  function focus(entries, exercises, builtinCount) {
    const counts = new Map();
    let total = 0;
    for (const entry of entries || []) {
      const sets = entry.sets.filter(set => set.reps > 0).length;
      if (!sets) continue;
      total += sets;
      const exercise = Number.isInteger(entry.key) && entry.key >= 0 && entry.key < builtinCount
        ? exercises[entry.key]
        : exercises.find(row => row[0].toLowerCase() === entry.name.toLowerCase() || row[1].toLowerCase() === entry.name.toLowerCase());
      const group = exercise ? exercise[2] : null;
      counts.set(group, (counts.get(group) || 0) + sets);
    }
    if (!total) return null;
    if (counts.size === 1 && counts.has(null)) return 'workout';
    const primary = [...counts].sort((a, b) => b[1] - a[1])[0];
    return primary[0] && primary[1] > total / 2 ? primary[0] : 'mixed';
  }
  return { focus };
})();
if (typeof module !== 'undefined') module.exports = TrainingModel;
