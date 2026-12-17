import { useState } from 'react';
import { useStored } from './useStored';
import { repositories } from '../services/repositories';

/** The CV a page works on. Defaults to the first CV in CV Studio, and can be changed by the user. */
export function useResumeChoice() {
  const resumes = useStored(() => repositories.resumes.list());
  const [chosenId, setChosenId] = useState('');
  const resume = resumes.find((r) => r.id === chosenId) ?? resumes[0] ?? null;
  return { resumes, resume, selectedId: resume?.id ?? '', setChosenId };
}
