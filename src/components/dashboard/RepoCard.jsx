import React from 'react';
import { Star, GitFork, AlertCircle, ArrowUpRight } from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';

export function RepoCard({ repo, onInspect }) {
  return (
    <Card hover className="flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {repo.htmlUrl ? (
              <a
                href={repo.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-white hover:text-[var(--accent-secondary)] truncate font-mono block transition-colors"
              >
                {repo.name}
              </a>
            ) : (
              <h4 className="text-sm font-semibold text-white truncate font-mono">{repo.name}</h4>
            )}
            <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
              {repo.description}
            </p>
          </div>
          <Badge tone={repo.visibility === 'Public' ? 'cyan' : 'slate'} className="shrink-0">
            {repo.visibility}
          </Badge>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-slate-200">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: repo.languageColor }}
            />
            {repo.language}
          </span>
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-amber-400" />
            {repo.stars}
          </span>
          <span className="inline-flex items-center gap-1">
            <GitFork className="h-3.5 w-3.5 text-slate-400" />
            {repo.forks}
          </span>
          <span className="inline-flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5 text-slate-500" />
            {repo.issues}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
        <span className="text-slate-500">Updated {repo.updated}</span>
        {repo.htmlUrl ? (
          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--accent-secondary)] hover:underline"
          >
            GitHub
            <ArrowUpRight className="h-3 w-3" />
          </a>
        ) : onInspect ? (
          <button
            type="button"
            onClick={() => onInspect(repo)}
            className="inline-flex items-center gap-1 font-medium text-[var(--accent-secondary)] hover:underline"
          >
            Inspect
            <ArrowUpRight className="h-3 w-3" />
          </button>
        ) : null}
      </div>
    </Card>
  );
}
