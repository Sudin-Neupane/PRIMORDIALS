/**
 * CivicFlow — ReportContext.
 * Central store for reports + impact stories: loads from the api adapter,
 * exposes create/update/reaction/comment actions, and triggers the AI
 * classification stub on submission. Also drives the gov queue mutations.
 */

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import * as api from '../services/api.js';
import { classifyReport } from '../services/aiClient.js';
import { realtimeClient } from '../services/realtimeClient.js';
import { toast } from '../components/Toast.jsx';
import { useAuth } from './AuthContext.jsx';

const ReportContext = createContext(null);


export function ReportProvider({ children }) {
  const { profile } = useAuth();
  const [reports, setReports] = useState([]);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, s] = await Promise.all([api.fetchReports(), api.fetchImpactStories()]);
      setReports(r);
      setStories(s);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => load(), [load]);

  /** Full submission flow: create report → AI classify → persist ai payload. */
  const submitReport = useCallback(
    async (payload) => {
      // 1) Run AI classification stub (POST /api/ai/classify)
      const ai = await classifyReport({
        title: payload.title,
        text: payload.description,
        category: payload.type,
        lat: payload.lat,
        lng: payload.lng,
      });
      // 2) Persist report with AI metadata
      const res = await api.createReport({
        ...payload,
        author: profile,
        ai,
      });
      refresh(); // reload from the api adapter (fresh report now at the top)
      return { ...res, ai };
    },
    [profile, refresh]
  );

  const updateStatus = useCallback(
    async (id, patch) => {
      const res = await api.updateReportStatus(id, patch);
      refresh();
      realtimeClient.emit(`report:${id}`, { type: 'status', payload: { status: res.report.status } });
      return res;
    },
    [refresh]
  );

  const react = useCallback(
    async (id, kind, value) => {
      const res = await api.addReaction(id, kind, value);
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...res.counts } : r))
      );
      realtimeClient.simulateIncoming(`report:${id}`, 'reactions', res.counts);
      return res;
    },
    []
  );

  const comment = useCallback(
    async (id, text, author) => {
      const res = await api.addComment(id, text, author);
      refresh();
      return res;
    },
    [refresh]
  );

  /** Citizen edit — re-runs the AI classifier stub, resets to pending. */
  const editReport = useCallback(
    async (id, { title, description, category }) => {
      const ai = await classifyReport({ title, text: description, category });
      const res = await api.updateReportText(id, { title, description, category, ai });
      refresh();
      return res;
    },
    [refresh]
  );

  /** Soft delete — hidden from public feeds, kept for audit. */
  const deleteReport = useCallback(
    async (id, byName) => {
      const res = await api.softDeleteReport(id, byName);
      refresh();
      return res;
    },
    [refresh]
  );

  /** Flag → existing moderation/verifier queue. */
  const flagReportForModeration = useCallback(
    async (id, reason, by) => {
      const res = await api.flagReport(id, { reason, by });
      refresh();
      return res;
    },
    [refresh]
  );

  const approveImpact = useCallback(
    async (id, badges) => {
      const res = await api.approveStory(id, { awardBadges: badges });
      refresh();
      toast('Impact story approved & published', 'success');
      return res;
    },
    [refresh]
  );

  const value = useMemo(
    () => ({
      reports,
      /** Public view — excludes soft-deleted reports. */
      publicReports: reports.filter((r) => !r.deleted),
      stories,
      loading,
      error,
      refresh,
      submitReport,
      updateStatus,
      react,
      comment,
      editReport,
      deleteReport,
      flagReportForModeration,
      approveImpact,
      getReport: (id) => reports.find((r) => r.id.toLowerCase() === String(id).toLowerCase()),
      myReports: reports.filter((r) => r.author?.id === profile.id && !r.deleted),
    }),
    [reports, stories, loading, error, refresh, submitReport, updateStatus, react, comment, editReport, deleteReport, flagReportForModeration, approveImpact, profile.id]
  );

  return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
}

export const useReports = () => {
  const ctx = useContext(ReportContext);
  if (!ctx) throw new Error('useReports must be used inside ReportProvider');
  return ctx;
};
