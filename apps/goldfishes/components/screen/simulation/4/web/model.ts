// A living web ranked by PageRank, in continuous time. Every page spreads its
// outgoing attention over a few candidate links with weights w_ij ≥ 0; a
// random surfer on page i follows link j with probability w_ij / Σ_k w_ik
// (with probability d), otherwise jumps to a uniformly random page:
//
//   PR(i) = (1 − d)/N + d Σ_j PR(j) · w_ji / W_j + d Σ_{dangling j} PR(j)/N
//
// Attention adapts continuously toward appeal: each weight relaxes as
//   dw_ij/dt = λ (a_j / Σ_{k ∈ C_i} a_k − w_ij),  a_j = (PR_j + floor/N) · e^{q_j − F_j},
// where C_i is page i's candidate set, q_j is page j's hidden quality and F_j
// its fatigue. Quality moves only from outside (`attend`, `setQuality`) and
// reverts to its group's mean. Candidates are discovered by appeal and enter
// at weight 0; the weakest candidate of a full set fades out before it is
// dropped. Rank shapes attention and attention shapes rank, and nothing
// changes in a jump. Pages are added from outside (`addPage`, `renewPage`).
//
// Sources: Brin & Page, Comput. Netw. ISDN Syst. 30, 107 (1998); Fortunato,
// Flammini & Menczer, PRL 96, 218701 (2006) "Scale-free network growth by
// ranking"; Bianconi & Barabási, Europhys. Lett. 54, 436 (2001) for fitness.
// The continuous attention weights, the quality and the fatigue are this
// route's extension. Positions are not part of this model. Its measures for
// the summary (concentration, leader) are in metrics.ts.
//
// Fatigue: a page that grows past `burstAt` times its fair share 1/N tires.
// F_j builds at FATIGUE_GAIN · ln(1 + N·PR_j − burstAt) per second for as long
// as it stays there, and its appeal is divided by e^F_j, so it bursts; below,
// F_j rests over `recovery` seconds.

//
// The parts: types.ts (shapes, limits, defaults), random.ts, groups.ts, rank.ts, edits.ts (changes from outside),
// step.ts; scratch.ts is the arrays rank.ts and step.ts share.

export { concentration, leader } from "./metrics.ts";
export { addCandidate, addPage, attend, createRankedWeb, renewPage, setDamping } from "./edits.ts";
export { groupProfiles } from "./groups.ts";
export { computeRank, outWeight } from "./rank.ts";
export { stepRankedWeb } from "./step.ts";
export {
  ATTENDED_QUALITY,
  DAMPING_RANGE,
  DEFAULT_DAMPING,
  DEFAULT_DIVERSITY,
  DEFAULT_PAGES,
  DEFAULT_PARAMETERS,
  FLOOR_RANGE,
  MAX_CANDIDATES,
  MAX_GROUPS,
  MAX_PAGES,
} from "./types.ts";
export type { Candidate, GroupProfile, RankedWeb, WebParameters } from "./types.ts";
