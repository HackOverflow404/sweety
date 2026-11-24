import { getReports, resolveReportDate } from './reports.service.js';

export async function getMyReports(req, res) {
  const date = resolveReportDate(req.query.date, req.timeZone);
  res.json(await getReports(req.user.id, date));
}
