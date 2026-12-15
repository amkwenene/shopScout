import { asyncHandler } from '../utils/asyncHandler.js';
import { getClicksReport, getSummary, getViewsReport } from '../services/analytics.service.js';

export const analyticsSummary = asyncHandler(async (_req, res) => {
  const summary = await getSummary();
  res.json({ success: true, data: summary });
});

export const analyticsClicks = asyncHandler(async (req, res) => {
  const report = await getClicksReport(req.validatedQuery);
  res.json({ success: true, data: report });
});

export const analyticsViews = asyncHandler(async (req, res) => {
  const report = await getViewsReport(req.validatedQuery);
  res.json({ success: true, data: report });
});
