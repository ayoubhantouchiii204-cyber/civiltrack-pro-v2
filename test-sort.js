const tasksList = [
  { id: '1', name: 'Task B', startDate: '2024-05-15', endDate: '2024-05-20' },
  { id: '2', name: 'Task A', startDate: '2024-05-10', endDate: '2024-05-12' },
  { id: '3', name: 'Task C', startDate: '2024-05-15', endDate: '2024-05-18' },
];
const sortAndRenumberTasks = (list) => {
  return [...list].sort((a, b) => {
    const aStart = new Date(a.startDate || 0).getTime() || 0;
    const bStart = new Date(b.startDate || 0).getTime() || 0;
    if (aStart !== bStart) return aStart - bStart;

    const aEnd = new Date(a.endDate || 0).getTime() || 0;
    const bEnd = new Date(b.endDate || 0).getTime() || 0;
    if (aEnd !== bEnd) return aEnd - bEnd;

    return (a.name || '').localeCompare(b.name || '');
  }).map((task, index) => ({
    ...task,
    displayNumber: index + 1
  }));
};
console.log(sortAndRenumberTasks(tasksList));
