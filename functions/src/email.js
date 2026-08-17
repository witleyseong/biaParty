function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function wrapEmail(title, bodyHtml) {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f7f2fb;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#2c2c26;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f2fb;padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 8px 24px rgba(91,47,142,0.14);">
            <tr>
              <td style="background:#5b2f8e;padding:24px;text-align:center;">
                <span style="font-size:28px;">👑🌴🦁</span>
                <h1 style="color:#ffffff;font-size:20px;margin:8px 0 0;">Bea's Birthday Party</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 24px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 24px;background:#f7f2fb;text-align:center;font-size:12px;color:#5a5a4f;">
                Sent automatically by Bea's Birthday Party website.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function detailRow(label, value) {
  if (value === null || value === undefined || value === '') return '';
  return `<tr>
    <td style="padding:6px 0;color:#5a5a4f;font-size:12px;text-transform:uppercase;letter-spacing:0.04em;font-weight:700;">${escapeHtml(label)}</td>
  </tr>
  <tr>
    <td style="padding:0 0 14px;font-size:16px;font-weight:700;color:#2c2c26;">${escapeHtml(value)}</td>
  </tr>`;
}

export function buildGuestEmailHtml({ dear, childName, attending, sandwich, bread, crisps, allergies }) {
  const intro = attending
    ? `<p style="font-size:15px;line-height:1.6;margin:0 0 16px;">Thank you for responding to Bea's birthday invitation. We're so excited to celebrate with <strong>${escapeHtml(childName)}</strong>!</p>`
    : `<p style="font-size:15px;line-height:1.6;margin:0 0 16px;">Thank you for letting us know. We're sorry <strong>${escapeHtml(childName)}</strong> won't be able to make it, but we'll be thinking of you!</p>`;

  const foodRows = attending
    ? `${detailRow('Sandwich', sandwich)}${detailRow('Bread', bread)}${detailRow('Crisps', crisps)}${detailRow('Allergies', allergies || 'None')}`
    : '';

  const body = `
    <p style="font-size:15px;margin:0 0 16px;">Hi ${escapeHtml(dear)},</p>
    ${intro}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${detailRow('Child', childName)}
      ${detailRow('Attending', attending ? 'Yes' : 'No')}
      ${foodRows}
    </table>
    ${attending ? '<p style="font-size:15px;line-height:1.6;">We look forward to celebrating with you!</p>' : ''}
    <p style="font-size:15px;margin-top:20px;">Lots of Love,<br/><strong>Bea</strong></p>
  `;

  return wrapEmail("Bea's Birthday Party – Your Response", body);
}

export function buildAdminEmailHtml({ childName, parentName, parentEmail, attending, sandwich, bread, crisps, allergies, submittedAtText }) {
  const body = `
    <p style="font-size:15px;margin:0 0 16px;font-weight:700;">New response received</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${detailRow('Child', childName)}
      ${detailRow('Parent / Guardian', parentName)}
      ${detailRow('Email', parentEmail)}
      ${detailRow('Attending', attending ? 'Yes' : 'No')}
      ${attending ? detailRow('Sandwich', sandwich) : ''}
      ${attending ? detailRow('Bread', bread) : ''}
      ${attending ? detailRow('Crisps', crisps) : ''}
      ${detailRow('Allergies', allergies || 'None')}
      ${detailRow('Submitted', submittedAtText)}
    </table>
  `;

  return wrapEmail(`New Response – ${childName}`, body);
}
