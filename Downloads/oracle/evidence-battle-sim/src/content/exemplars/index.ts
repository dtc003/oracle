import { ExaminationType, WitnessArchetype } from '../../types';

/**
 * Sample examinations used as STYLE models for the generator (structure,
 * pacing, question form). Facts are never copied. Add one per file as a
 * string export and register it below; the generator picks the closest match
 * by witness type and examination type.
 */
export interface Exemplar {
  title: string;
  archetype: WitnessArchetype;
  examType: ExaminationType;
  text: string;
}

export const EXEMPLARS: Exemplar[] = [];

export function findExemplar(a: WitnessArchetype, t: ExaminationType): Exemplar | undefined {
  return (
    EXEMPLARS.find(e => e.archetype === a && e.examType === t) ||
    EXEMPLARS.find(e => e.examType === t)
  );
}
