import { LEVEL } from '../config.ts';
import { LEVEL_NAME, levelAdvice, type Level, type OfficialLevel } from '../core/level.ts';

/** The three-step label, small enough to sit above the sentence. */
export function LevelChip({ level }: { level: Level }) {
  return (
    <span className={`level l${level}`} data-testid="level" aria-label={`${LEVEL_NAME[level]}: step ${level} of 3`}>
      <span className="level-bars" aria-hidden="true"><i /><i /><i /></span>
      {LEVEL_NAME[level]}
    </span>
  );
}

interface DetailProps {
  level: Level;
  official: OfficialLevel;
  tense: 'past' | 'future';
  onHow?: () => void;
}

/** What the step means, what to do, and the rule that picked it. */
export function LevelDetail({ level, official, tense, onHow }: DetailProps) {
  return (
    <div className="stack" data-testid="level-detail">
      <h2 className="label">How serious is this?</h2>
      <p>
        <strong>{LEVEL_NAME[level]} (step {level} of 3).</strong> {levelAdvice(level, official, tense)}
      </p>
      {level > 1 && (
        <p>
          Any flash flood can kill. Fast water 15 cm deep can knock an adult over, and 30 cm can carry away most cars (US National Weather Service).
        </p>
      )}
      <p className="caption">
        A label picked by fixed rules, not a forecast of a flood. Step 3: an official flood warning, or {LEVEL.seriousMm} mm or more at the wettest point.
        Step 2: an official flood watch, {LEVEL.heavyMm} mm or more, or most of the rain upstream of you. Dry Sky cannot tell you that you are out of
        danger. {onHow && <button className="link" onClick={onHow}>How we tested this</button>}
      </p>
    </div>
  );
}
