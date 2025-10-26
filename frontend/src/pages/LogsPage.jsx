import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { formatDate, getStatusColor } from '../lib/utils';

const LogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: '',
    webhookId: '',
    eventType: ''
  });
  const [webhooks, setWebhooks] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);

  // Mock data for demonstration
  useEffect(() => {
    // In a real application, this would be an API call
    setTimeout(() => {
      const mockLogs = [
        {
          id: '1',
          webhookId: '1',
          webhookName: 'HRMS Integration',
          eventId: '1',
          eventType: 'job.created',
          status: 'success',
          attemptCount: 1,
          responseStatus: 200,
          responseBody: '{"status":"received","message":"Event processed successfully"}',
          requestBody: JSON.stringify({
            id: 'job-123',
            title: 'Senior Software Engineer',
            company: 'AlgoHire',
            location: 'Remote',
            createdAt: '2023-05-15T10:30:00Z'
          }, null, 2),
          duration: 245,
          createdAt: '2023-05-15T10:30:05Z'
        },
        {
          id: '2',
          webhookId: '2',
          webhookName: 'CRM Sync',
          eventId: '2',
          eventType: 'candidate.status.updated',
          status: 'failed',
          attemptCount: 3,
          responseStatus: 500,
          responseBody: '{"error":"Internal server error"}',
          error: 'Server responded with 500 Internal Server Error',
          requestBody: JSON.stringify({
            candidateId: 'cand-456',
            jobId: 'job-123',
            oldStatus: 'applied',
            newStatus: 'screening',
            updatedAt: '2023-05-16T14:22:10Z'
          }, null, 2),
          duration: 1245,
          createdAt: '2023-05-16T14:22:15Z',
          nextAttemptAt: '2023-05-16T14:32:15Z'
        },
        {
          id: '3',
          webhookId: '1',
          webhookName: 'HRMS Integration',
          eventId: '3',
          eventType: 'interview.scheduled',
          status: 'pending',
          attemptCount: 0,
          requestBody: JSON.stringify({
            interviewId: 'int-789',
            candidateId: 'cand-456',
            jobId: 'job-123',
            scheduledTime: '2023-05-20T15:00:00Z',
            interviewers: ['user-111', 'user-222'],
            createdAt: '2023-05-17T09:45:30Z'
          }, null, 2),
          createdAt: '2023-05-17T09:45:30Z'
        }
      ];
      
      setLogs(mockLogs);
      
      // Extract unique webhooks and event types for filters
      const uniqueWebhooks = [...new Set(mockLogs.map(log => log.webhookId))].map(id => {
        const log = mockLogs.find(l => l.webhookId === id);
        return { id, name: log.webhookName };
      });
      
      const uniqueEventTypes = [...new Set(mockLogs.map(log => log.eventType))];
      
      setWebhooks(uniqueWebhooks);
      setEventTypes(uniqueEventTypes);
      setLoading(false);
    }, 1000);
  }, []);

  const handleRetry = (logId) => {
    // In a real application, this would be an API call
    alert(`Retrying delivery for log ID: ${logId}`);
    // Update the log status to 'retrying'
    setLogs(logs.map(log => {
      if (log.id === logId) {
        return { ...log, status: 'retrying' };
      }
      return log;
    }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilter({ ...filter, [name]: value });
  };

  const filteredLogs = logs.filter(log => {
    if (filter.status && log.status !== filter.status) return false;
    if (filter.webhookId && log.webhookId !== filter.webhookId) return false;
    if (filter.eventType && log.eventType !== filter.eventType) return false;
    return true;
  });

  const formatJson = (json) => {
    try {
      return typeof json === 'string' ? json : JSON.stringify(json, null, 2);
    } catch (error) {
      return json;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Webhook Delivery Logs</h2>
      </div>

      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Status</label>
          <select
            name="status"
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            value={filter.status}
            onChange={handleFilterChange}
          >
            <option value="">All Statuses</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
            <option value="retrying">Retrying</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Webhook</label>
          <select
            name="webhookId"
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            value={filter.webhookId}
            onChange={handleFilterChange}
          >
            <option value="">All Webhooks</option>
            {webhooks.map(webhook => (
              <option key={webhook.id} value={webhook.id}>{webhook.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Event Type</label>
          <select
            name="eventType"
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            value={filter.eventType}
            onChange={handleFilterChange}
          >
            <option value="">All Event Types</option>
            {eventTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-6">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-10 text-gray-500">No delivery logs match your filters</div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(log.status)} bg-opacity-10`}>
                      {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                    </span>
                    <span className="text-sm font-medium">{log.webhookName}</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      {log.eventType}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-gray-500">
                    Attempt: {log.attemptCount} | Created: {formatDate(log.createdAt)}
                  </div>
                  {log.responseStatus && (
                    <div className="mt-1 text-sm">
                      Response: <span className={log.responseStatus >= 200 && log.responseStatus < 300 ? 'text-green-500' : 'text-red-500'}>{log.responseStatus}</span>
                      {log.duration && <span className="text-gray-500"> | Duration: {log.duration}ms</span>}
                    </div>
                  )}
                  {log.nextAttemptAt && (
                    <div className="mt-1 text-sm text-gray-500">
                      Next attempt at: {formatDate(log.nextAttemptAt)}
                    </div>
                  )}
                </div>
                {log.status === 'failed' && (
                  <Button variant="outline" size="sm" onClick={() => handleRetry(log.id)}>
                    Retry Delivery
                  </Button>
                )}
              </div>
              
              {log.error && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-red-700 mb-2">Error:</h4>
                  <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-xs">
                    {log.error}
                  </div>
                </div>
              )}
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Request Payload:</h4>
                  <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-40">
                    {formatJson(log.requestBody)}
                  </pre>
                </div>
                
                {log.responseBody && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Response Body:</h4>
                    <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-40">
                      {formatJson(log.responseBody)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LogsPage;