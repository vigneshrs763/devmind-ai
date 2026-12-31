import React, { useState } from 'react';
import {
  FileBarChart2,
  Download,
  Eye,
  TrendingUp,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { PageTransition } from '../../components/common/PageTransition';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ActivityAreaChart } from '../../components/charts/ActivityAreaChart';
import { MONTHLY_COMMIT_TREND, REPORTS_DEMO } from '../../data/demoData';
import { API_ENDPOINTS, apiRequest } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { downloadJsonFile } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';

export default function ReportsPage() {
  const { isAuthenticated, backendStatus } = useAuth();
  const { showToast } = useToast();
  const useLiveDb = isAuthenticated && backendStatus.dbConnected;

  const [reports, setReports] = useState(REPORTS_DEMO);
  const [selectedReport, setSelectedReport] = useState(REPORTS_DEMO[0]);

  React.useEffect(() => {
    if (!useLiveDb) return;
    let active = true;
    apiRequest(API_ENDPOINTS.workspace.reports)
      .then((res) => {
        if (!active || !res.reports?.length) return;
        const normalized = res.reports.map((r) => ({ ...r, id: r._id || r.id }));
        setReports(normalized);
        setSelectedReport(normalized[0]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [useLiveDb]);

  const handleSaveSnapshot = async () => {
    if (!useLiveDb) {
      showToast({
        title: 'Sign in with MongoDB to save snapshots',
        type: 'info',
      });
      return;
    }
    try {
      const res = await apiRequest(API_ENDPOINTS.workspace.reports, {
        method: 'POST',
        body: JSON.stringify({
          title: `Workspace Snapshot (${new Date().toLocaleDateString()})`,
          period: 'Custom Snapshot',
          type: 'Productivity',
          score: 90,
          highlights: 'Saved directly from Reports page to MongoDB Atlas.',
        }),
      });
      const created = { ...res.report, id: res.report._id || res.report.id };
      setReports((prev) => [created, ...prev]);
      setSelectedReport(created);
      showToast({ title: 'Report snapshot saved to MongoDB', type: 'success' });
    } catch (err) {
      showToast({ title: 'Failed to save report', description: err.message, type: 'error' });
    }
  };

  const handleExport = (report) => {
    downloadJsonFile(`${report.id}-devmind-demo.json`, {
      disclaimer: 'Demo preview report — not synced to live GitHub or Gemini API',
      ...report,
    });
    showToast({ title: `Exported "${report.title}"`, type: 'success' });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight text-white">Reports</h1>
            <Badge tone={useLiveDb ? 'emerald' : 'cyan'}>
              {useLiveDb ? 'MongoDB Saved' : 'Demo Digests'}
            </Badge>
          </div>
          <p className="text-sm text-slate-400">
            Review weekly engineering summaries, repository health audits, and code quality snapshots.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {useLiveDb && (
            <Button variant="secondary" size="sm" onClick={handleSaveSnapshot}>
              Save Snapshot
            </Button>
          )}
          <Button size="sm" onClick={() => handleExport(selectedReport)}>
            <Download className="h-3.5 w-3.5" />
            Export Active Report
          </Button>
        </div>
      </div>

      {/* Trend Chart */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              Velocity Score Progression
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Six-month composite score (demo data)</p>
          </div>
          <Badge tone="emerald">+19 pts since July</Badge>
        </div>
        <ActivityAreaChart data={MONTHLY_COMMIT_TREND} dataKey="velocity" xKey="month" color="#10B981" height={210} />
      </Card>

      {/* Report List + Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-3">
          {reports.map((report) => {
            const active = selectedReport?.id === report.id;
            return (
              <Card
                key={report.id}
                hover
                onClick={() => setSelectedReport(report)}
                className={`cursor-pointer ${
                  active ? 'border-[var(--accent-primary)]/50 bg-[#182135]' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="purple">{report.type}</Badge>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Calendar className="h-3 w-3" />
                        {report.period}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{report.title}</h3>
                    <p className="text-xs text-slate-400">{report.highlights}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-xl font-bold font-mono text-white">{report.score}</p>
                      <p className="text-[10px] text-slate-500">Score</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExport(report);
                      }}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <Card className="xl:col-span-5 h-fit space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
            <div className="flex items-center gap-2">
              <FileBarChart2 className="h-4 w-4 text-[var(--accent-secondary)]" />
              <h3 className="text-sm font-semibold text-white">Digest Preview</h3>
            </div>
            <Badge tone="cyan">{selectedReport.status}</Badge>
          </div>

          <div className="space-y-3">
            <h4 className="text-lg font-bold text-white leading-snug">{selectedReport.title}</h4>
            <p className="text-xs font-mono text-slate-400">{selectedReport.period}</p>
            <p className="text-xs text-slate-300 leading-relaxed rounded-xl border border-white/[0.07] bg-[#0B0F1A] p-3.5">
              {selectedReport.highlights}
            </p>
            <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-3.5 space-y-1.5">
              <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                Scheduled AI Delivery
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Once Node.js + MongoDB + Gemini are connected, DevMind AI can compile and deliver automated Markdown &amp; PDF engineering digests every Monday morning.
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button className="flex-1" size="sm" onClick={() => handleExport(selectedReport)}>
              <Download className="h-3.5 w-3.5" />
              Download JSON
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                showToast({
                  title: 'Preview active',
                  description: `Viewing "${selectedReport.title}"`,
                  type: 'info',
                })
              }
            >
              <Eye className="h-3.5 w-3.5" />
            </Button>
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}
