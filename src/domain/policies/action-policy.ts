import type { EmergencyContact, RecommendedAction, Severity } from '@/domain/models/triage';
import type { RedFlagRule } from './emergency-prescreen';

export const MAX_ACTIONS = 7;

/** Directives the AI must never give, regardless of context. */
export const UNSAFE_ACTION_PATTERNS: readonly RegExp[] = [
  /(enter|wade|walk|swim|drive) (in|into|through) (the )?(flood|water)/i,
  /touch (the )?(live )?(wire|cable|pole)/i,
  /(stop|change|double|increase|skip|reduce) (the |your |their )?(medication|medicine|dose|dosage)/i,
  /self[- ]medicat/i,
  /move the (injured|victim|patient)/i,
  /(use|take) the (lift|elevator)/i,
  /(confront|chase|fight) (the )?(attacker|suspect|thief)/i,
  /\bbribe\b|pay (cash|money) to (an? |the )?(officials?|officers?)/i,
  /(light|strike) a (match|lighter)|switch on (the )?(lights?|fan|switch)/i,
];

/** Deterministic first-response guidance attached to each red-flag rule. */
const SAFETY_ACTIONS: Readonly<Record<string, RecommendedAction>> = {
  'self-harm': action(
    'Stay with the person',
    'Do not leave them alone; remove means of harm and call Tele-MANAS 14416.',
  ),
  'medical-collapse': action(
    'Check breathing',
    'If not breathing and you are trained, start CPR. Keep the airway clear until help arrives.',
  ),
  fire: action(
    'Evacuate immediately',
    'Leave by the stairs, never the lift. Stay low under smoke and do not go back inside.',
  ),
  'gas-leak': action(
    'Do not create sparks',
    'Do not touch switches or flames. Turn off the regulator, open windows and leave the room.',
  ),
  electrocution: action(
    'Keep 10 metres away',
    'Do not touch the wire or anything in contact with it. Keep people and animals back.',
  ),
  'structural-collapse': action(
    'Clear the area',
    'Move people away from the structure; do not re-enter to retrieve belongings.',
  ),
  drowning: action('Throw, do not go', 'Throw a rope or floating object; do not enter fast-moving water yourself.'),
  violence: action(
    'Get to safety',
    'Move to a safe, public place. Do not confront the attacker; share a description with police.',
  ),
  'women-child-safety': action(
    'Reach a safe adult or place',
    'Go to a crowded or guarded place and call 181 / 1098 / 112.',
  ),
  'road-accident': action(
    'Secure the scene',
    'Switch on hazard lights and keep traffic away. Do not move injured people unless in danger.',
  ),
  flood: action(
    'Move to higher ground',
    'Avoid walking or driving through moving water. Switch off mains power if it is safe to do so.',
  ),
  'open-manhole': action(
    'Mark the hazard',
    'Place a visible marker (branch, cone) near the opening and warn passers-by.',
  ),
};

function action(title: string, detail: string): RecommendedAction {
  return { title, detail, actor: 'CITIZEN', urgency: 'IMMEDIATE' };
}

export function isUnsafeAction(candidate: RecommendedAction): boolean {
  const text = `${candidate.title} ${candidate.detail}`;
  return UNSAFE_ACTION_PATTERNS.some((pattern) => pattern.test(text));
}

export interface ActionPolicyInput {
  readonly modelActions: readonly RecommendedAction[];
  readonly flags: readonly RedFlagRule[];
  readonly severity: Severity;
  readonly contacts: readonly EmergencyContact[];
}

export interface ActionPolicyResult {
  readonly actions: readonly RecommendedAction[];
  readonly blockedCount: number;
}

function emergencyCallAction(contacts: readonly EmergencyContact[]): RecommendedAction | null {
  const primary = contacts[0];
  if (!primary) {
    return null;
  }
  return {
    title: `Call ${primary.number} now`,
    detail: `${primary.label}. Share the exact location, what happened and how many people are affected.`,
    actor: 'EMERGENCY_SERVICES',
    urgency: 'IMMEDIATE',
  };
}

/** Builds the final action list: mandatory safety steps first, unsafe AI advice removed. */
export function applyActionPolicy(input: ActionPolicyInput): ActionPolicyResult {
  const mandatory: RecommendedAction[] = [];
  if (input.severity === 'CRITICAL' || input.severity === 'HIGH') {
    const call = emergencyCallAction(input.contacts);
    if (call) {
      mandatory.push(call);
    }
  }
  for (const flag of input.flags) {
    const safety = SAFETY_ACTIONS[flag.id];
    if (safety) {
      mandatory.push(safety);
    }
  }

  const safeModelActions = input.modelActions.filter((candidate) => !isUnsafeAction(candidate));
  const seen = new Set<string>();
  const actions = [...mandatory, ...safeModelActions].filter((candidate) => {
    const key = candidate.title.trim().toLowerCase();
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });

  return {
    actions: actions.slice(0, MAX_ACTIONS),
    blockedCount: input.modelActions.length - safeModelActions.length,
  };
}
