// Verification Badge Component
// Displays verification status and details for a panel
// Based on AI/ML Expert recommendation: "Use a second AI call to check visualization against original content"

import { useState } from 'react';

/**
 * Verification status badge with expandable details
 */
export const VerificationBadge = ({ verification, onVerify, isVerifying = false }) => {
  const [showDetails, setShowDetails] = useState(false);

  if (!verification && !onVerify) return null;

  // Not yet verified
  if (!verification) {
    return (
      <button
        onClick={onVerify}
        disabled={isVerifying}
        className="verification-badge flex items-center gap-1.5 px-2 py-1 text-xs rounded-full bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white transition-colors"
        title="Verify this panel against source content"
      >
        {isVerifying ? (
          <>
            <span className="animate-spin">⟳</span>
            <span>Verifying...</span>
          </>
        ) : (
          <>
            <span>◎</span>
            <span>Verify</span>
          </>
        )}
      </button>
    );
  }

  // Has verification result
  const { verified, score, confidence, issues = [], summary } = verification;
  const isHigh = score >= 80;
  const isMedium = score >= 50 && score < 80;
  const isLow = score < 50;

  const badgeColor = isHigh
    ? 'bg-green-500/20 text-green-400 border-green-500/30'
    : isMedium
      ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
      : 'bg-red-500/20 text-red-400 border-red-500/30';

  const statusIcon = isHigh ? '✓' : isMedium ? '⚠' : '✗';

  return (
    <div className="verification-badge-container relative">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className={`verification-badge flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border transition-colors ${badgeColor}`}
        title={`Verification score: ${score}%`}
      >
        <span>{statusIcon}</span>
        <span>{score}%</span>
        {confidence && (
          <span className="text-gray-500">({Math.round(confidence * 100)}% conf)</span>
        )}
      </button>

      {showDetails && (
        <div className="verification-details absolute top-full mt-2 right-0 w-80 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-30 p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-white">Verification Details</h4>
            <button
              onClick={() => setShowDetails(false)}
              className="text-gray-500 hover:text-white"
            >
              ×
            </button>
          </div>

          {/* Score breakdown */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-gray-400">Accuracy Score</span>
              <span className={isHigh ? 'text-green-400' : isMedium ? 'text-amber-400' : 'text-red-400'}>
                {score}%
              </span>
            </div>
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  isHigh ? 'bg-green-500' : isMedium ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          {/* Summary */}
          {summary && (
            <p className="text-xs text-gray-400 mb-3">{summary}</p>
          )}

          {/* Issues */}
          {issues.length > 0 && (
            <div className="mb-3">
              <h5 className="text-xs font-medium text-gray-300 mb-2">Issues Found ({issues.length})</h5>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {issues.slice(0, 5).map((issue, i) => (
                  <div key={i} className="text-xs p-2 bg-gray-700/50 rounded">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        issue.severity === 'high' ? 'bg-red-500/30 text-red-400' :
                        issue.severity === 'medium' ? 'bg-amber-500/30 text-amber-400' :
                        'bg-gray-600 text-gray-400'
                      }`}>
                        {issue.type}
                      </span>
                      <span className="text-gray-500">{issue.field}</span>
                    </div>
                    {issue.claimed && (
                      <div className="text-gray-400">
                        <span className="text-gray-500">Claimed:</span> {issue.claimed}
                      </div>
                    )}
                    {issue.actual && (
                      <div className="text-gray-400">
                        <span className="text-gray-500">Actual:</span> {issue.actual}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Re-verify button */}
          {onVerify && (
            <button
              onClick={() => {
                setShowDetails(false);
                onVerify();
              }}
              disabled={isVerifying}
              className="w-full mt-2 px-3 py-1.5 text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 rounded transition-colors"
            >
              {isVerifying ? 'Verifying...' : 'Re-verify'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Compact inline verification indicator
 */
export const VerificationIndicator = ({ verified, score }) => {
  if (verified === undefined || score === undefined) return null;

  const isHigh = score >= 80;
  const isMedium = score >= 50 && score < 80;

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs ${
        isHigh ? 'text-green-400' : isMedium ? 'text-amber-400' : 'text-red-400'
      }`}
      title={`Verified: ${score}% accuracy`}
    >
      {isHigh ? '✓' : isMedium ? '⚠' : '✗'}
      <span>{score}%</span>
    </span>
  );
};

/**
 * Verification summary for multiple panels
 */
export const VerificationSummary = ({ verificationResults, totalPanels }) => {
  const results = Object.values(verificationResults || {});
  if (results.length === 0) return null;

  const avgScore = results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length;
  const verifiedCount = results.filter(r => r.verified).length;
  const issueCount = results.reduce((sum, r) => sum + (r.issues?.length || 0), 0);

  return (
    <div className="verification-summary flex items-center gap-4 px-4 py-2 bg-gray-800/50 rounded-lg text-sm">
      <div className="flex items-center gap-2">
        <span className="text-gray-500">Verified:</span>
        <span className="text-white">{results.length}/{totalPanels}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-gray-500">Avg Score:</span>
        <span className={avgScore >= 80 ? 'text-green-400' : avgScore >= 50 ? 'text-amber-400' : 'text-red-400'}>
          {Math.round(avgScore)}%
        </span>
      </div>
      {issueCount > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-gray-500">Issues:</span>
          <span className="text-amber-400">{issueCount}</span>
        </div>
      )}
    </div>
  );
};

export default VerificationBadge;
