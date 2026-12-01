// Times are this process's CPU time, not the wall clock: the suite runs files in parallel, so on a busy machine the
// wall clock also counts the wait for a core. A test's own limit is raised for the same reason.
export const cpuMs = () => {
  const { user, system } = process.cpuUsage()
  return (user + system) / 1000
}
export const slow = { timeout: 60_000 }

// How much longer run(4) takes than run(1), with no absolute budget: a slow or busy machine slows both sizes alike.
// The sizes take turns and each keeps its best of five; a ratio over the limit is measured again (three rounds at most),
// so a garbage collection or a busy core does not decide it, while real quadratic work fails every round.
// Four times the input: linear work is about 4 (up to 7 where allocation makes collections grow), quadratic about 16.
export const GROWTH_LIMIT = 10
export const growth = (run: (scale: number) => void) => {
  run(1)
  run(4)
  let best = Infinity
  for (let round = 0; round < 3 && best >= GROWTH_LIMIT; round++) {
    let one = Infinity
    let four = Infinity
    for (let k = 0; k < 5; k++) {
      let t = cpuMs()
      run(1)
      one = Math.min(one, cpuMs() - t)
      t = cpuMs()
      run(4)
      four = Math.min(four, cpuMs() - t)
    }
    best = Math.min(best, four / Math.max(one, 0.01))
  }
  return best
}
