// Shared definitions drive forms, lists, and relational tables.
const f = (name, label, type = 'text', extra = {}) => ({ name, label, type, ...extra });
const select = (name, label, options) => f(name, label, 'select', { options });
const ref = (name, label, table, required = false) => f(name, label, 'ref', { table, required });
const num = (name, label, required = false, max) => f(name, label, 'number', { required, max });
const date = (name, label) => f(name, label, 'date');
const title = () => f('name', 'Name', 'text', { required: true });
const project = () => ref('project_id', 'Project', 'projects', true);
const milestone = () => ref('milestone_id', 'Milestone', 'milestones');
const notes = () => f('notes', 'Notes', 'textarea');
const status = (...options) => select('status', 'Status', options);

export { f, select, ref, num, date, title, project, milestone, notes, status };
