import { createList } from './list.js';
import { allTasks, chips, dueDate, movingStages, otherDates, questions, stages, validAnswers } from './moving-tasks.js';

export const moving = {
  title: 'Moving here', hash: '#first-steps', taskHash: (stage, id) => `#first-steps/${stages[stage].id}/${id}`,
  questions, chips, otherDates, stages, stagesFor: movingStages, allTasks, validAnswers, dueDate,
  // After arrival, what belongs before the move folds away, unless it still has a date.
  isPast: (task, {arrival}, now) => Boolean(arrival) && arrival <= now && task.stage === 0 && !task.deadline,
  // What still has a date then belongs to settling in.
  stageOf: ({stage, deadline}, {arrival}, now) => stage === 0 && deadline && arrival && arrival <= now ? 2 : stage,
  pastLabel: 'Before you moved',
};

/** Everything is on one page. A route can point at a stage or a task in it. */
export function movingRoute(hash) {
  const [root, kind, item, extra] = hash.split('/');
  if (root !== 'first-steps' || extra !== undefined) return;
  // The five screens of the first version now lead to the list.
  if (!kind) return hash === root ? {} : undefined;
  if (kind === 'check') return /^[1-5]$/.test(item) ? {} : undefined;
  if (!stages.some(stage => stage.id === kind)) return;
  if (item !== undefined && !allTasks.some(task => task.id === item)) return;
  return {stage: kind, task: item};
}

// The first checklist used the same key and task IDs, so old progress counts.
export const createMoving = options => createList(moving, {...options, hub: document.querySelector('#moving-hub'), answerKey: 'nlhacks-moving-answers', doneKey: 'nlhacks-checklist'});
