import { useState, useEffect } from 'react';
import { Check, X, AlertCircle, Loader } from 'lucide-react';
import { documentShareApprovalAPI } from '../../services/api';

export default function AdminShareApprovals() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [approvalNote, setApprovalNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch pending approvals
  useEffect(() => {
    const fetchApprovals = async () => {
      try {
        setLoading(true);
        const data = await documentShareApprovalAPI.getAll();
        const pending = data.filter(a => a.approval_status === 'pending');
        setApprovals(pending);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch approvals:', err);
        setError('Failed to load pending approvals');
      } finally {
        setLoading(false);
      }
    };

    fetchApprovals();
    // Refresh every 30 seconds
    const interval = setInterval(fetchApprovals, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = async (approvalId) => {
    setActionLoading(true);
    try {
      await documentShareApprovalAPI.approve(approvalId, approvalNote);
      setApprovals(approvals.filter(a => a.approval_id !== approvalId));
      setSelectedApproval(null);
      setApprovalNote('');
      alert('Share request approved successfully!');
    } catch (err) {
      console.error('Failed to approve:', err);
      alert(`Failed to approve: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisapprove = async (approvalId) => {
    if (!window.confirm('Are you sure you want to reject this share request?')) return;
    
    setActionLoading(true);
    try {
      await documentShareApprovalAPI.disapprove(approvalId, approvalNote);
      setApprovals(approvals.filter(a => a.approval_id !== approvalId));
      setSelectedApproval(null);
      setApprovalNote('');
      alert('Share request rejected successfully!');
    } catch (err) {
      console.error('Failed to disapprove:', err);
      alert(`Failed to reject: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-6 h-6 text-blue-600 animate-spin" />
        <p className="ml-2 text-gray-600">Loading pending approvals...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <AlertCircle className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Share Approval Requests</h2>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {approvals.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <Check className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="text-gray-600">No pending share requests to review</p>
        </div>
      ) : (
        <div className="space-y-3">
          {approvals.map((approval) => (
            <div
              key={approval.approval_id}
              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                selectedApproval?.approval_id === approval.approval_id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-blue-300'
              }`}
              onClick={() => setSelectedApproval(approval)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{approval.doc_name}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-medium">{approval.shared_by}</span> requested approval to share
                  </p>
                  {approval.share_msg && (
                    <p className="text-sm text-gray-500 mt-2 italic">Message: {approval.share_msg}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    Requested: {new Date(approval.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="text-right ml-4">
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                    Pending Review
                  </span>
                </div>
              </div>

              {/* Action Buttons - Show when selected */}
              {selectedApproval?.approval_id === approval.approval_id && (
                <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Approval Note (optional)
                    </label>
                    <textarea
                      value={approvalNote}
                      onChange={(e) => setApprovalNote(e.target.value)}
                      placeholder="Add a note for your decision..."
                      rows="2"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(approval.approval_id)}
                      disabled={actionLoading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Check className="w-4 h-4" />
                      {actionLoading ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                      onClick={() => handleDisapprove(approval.approval_id)}
                      disabled={actionLoading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <X className="w-4 h-4" />
                      {actionLoading ? 'Processing...' : 'Reject'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
