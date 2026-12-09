import { showFlag } from '@forge/bridge';

let next = 0;

/** Show a short Jira flag after an inline save. Ignored where the host cannot show flags. */
export function flagResult(result, okTitle) {
  next += 1;
  try {
    if (result) showFlag({ id: `cutover-${next}`, title: okTitle, type: 'success', isAutoDismiss: true });
    else showFlag({ id: `cutover-${next}`, title: 'That did not save', type: 'error', isAutoDismiss: true });
  } catch {
    // the board's own error notice still shows the failure
  }
}
