export function getStatus(invitation, response) {
  if (!invitation.responded || !response) return 'awaiting';
  return response.attending ? 'attending' : 'not-attending';
}

export default function StatusBadge({ invitation, response }) {
  const status = getStatus(invitation, response);

  if (status === 'attending') {
    return <span className="badge badge-attending">Attending</span>;
  }
  if (status === 'not-attending') {
    return <span className="badge badge-not-attending">Not Attending</span>;
  }
  return <span className="badge badge-awaiting">Awaiting Response</span>;
}
