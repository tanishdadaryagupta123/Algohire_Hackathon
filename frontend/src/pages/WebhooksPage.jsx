import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { formatDate, getStatusColor } from '../lib/utils';

const WebhooksPage = () => {
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWebhook, setNewWebhook] = useState({
    name: '',
    url: '',
    eventTypes: [],
    description: '',
    retryCount: 3,
    retryInterval: 60,
    headers: {}
  });

  // Mock data for demonstration
  useEffect(() => {
    // In a real application, this would be an API call
    setTimeout(() => {
      setWebhooks([
        {
          id: '1',
          name: 'HRMS Integration',
          url: 'https://hrms.example.com/webhooks/algohire',
          eventTypes: ['job.created', 'candidate.status.updated'],
          active: true,
          description: 'Webhook for HRMS integration',
          createdAt: '2023-05-15T10:30:00Z',
          lastDelivery: {
            status: 'success',
            time: '2023-05-16T14:22:10Z'
          }
        },
        {
          id: '2',
          name: 'CRM Sync',
          url: 'https://crm.example.org/api/webhooks',
          eventTypes: ['interview.scheduled', 'interview.completed'],
          active: true,
          description: 'Sync interview data with CRM',
          createdAt: '2023-04-20T08:15:00Z',
          lastDelivery: {
            status: 'failed',
            time: '2023-05-16T13:45:30Z'
          }
        },
        {
          id: '3',
          name: 'Analytics Platform',
          url: 'https://analytics.example.net/ingest',
          eventTypes: ['job.created', 'job.updated', 'candidate.applied'],
          active: false,
          description: 'Send events to analytics platform',
          createdAt: '2023-03-10T16:45:00Z',
          lastDelivery: {
            status: 'pending',
            time: null
          }
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const handleCreateWebhook = (e) => {
    e.preventDefault();
    // In a real application, this would be an API call
    const webhook = {
      ...newWebhook,
      id: Date.now().toString(),
      active: true,
      createdAt: new Date().toISOString(),
      lastDelivery: {
        status: 'pending',
        time: null
      }
    };
    setWebhooks([...webhooks, webhook]);
    setShowCreateModal(false);
    setNewWebhook({
      name: '',
      url: '',
      eventTypes: [],
      description: '',
      retryCount: 3,
      retryInterval: 60,
      headers: {}
    });
  };

  const toggleWebhookStatus = (id) => {
    setWebhooks(webhooks.map(webhook => {
      if (webhook.id === id) {
        return { ...webhook, active: !webhook.active };
      }
      return webhook;
    }));
  };

  const deleteWebhook = (id) => {
    if (window.confirm('Are you sure you want to delete this webhook?')) {
      setWebhooks(webhooks.filter(webhook => webhook.id !== id));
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
        <h2 className="text-2xl font-bold text-gray-900">Webhook Subscriptions</h2>
        <Button onClick={() => setShowCreateModal(true)}>Create Webhook</Button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">URL</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event Types</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Delivery</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {webhooks.map((webhook) => (
              <tr key={webhook.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{webhook.name}</div>
                  <div className="text-sm text-gray-500">{webhook.description}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 truncate max-w-xs">{webhook.url}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-wrap gap-1">
                    {webhook.eventTypes.map((type) => (
                      <span key={type} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                        {type}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${webhook.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {webhook.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {webhook.lastDelivery.time ? (
                    <div>
                      <div className={`text-sm ${getStatusColor(webhook.lastDelivery.status)}`}>
                        {webhook.lastDelivery.status.charAt(0).toUpperCase() + webhook.lastDelivery.status.slice(1)}
                      </div>
                      <div className="text-sm text-gray-500">{formatDate(webhook.lastDelivery.time)}</div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">No deliveries yet</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={() => toggleWebhookStatus(webhook.id)}>
                      {webhook.active ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => window.location.href = `/webhooks/${webhook.id}/logs`}>
                      Logs
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => deleteWebhook(webhook.id)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Webhook</h3>
            <form onSubmit={handleCreateWebhook}>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    value={newWebhook.name}
                    onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">URL</label>
                  <input
                    type="url"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    value={newWebhook.url}
                    onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Event Types</label>
                  <select
                    multiple
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    value={newWebhook.eventTypes}
                    onChange={(e) => setNewWebhook({ ...newWebhook, eventTypes: Array.from(e.target.selectedOptions, option => option.value) })}
                    required
                  >
                    <option value="job.created">Job Created</option>
                    <option value="job.updated">Job Updated</option>
                    <option value="candidate.applied">Candidate Applied</option>
                    <option value="candidate.status.updated">Candidate Status Updated</option>
                    <option value="interview.scheduled">Interview Scheduled</option>
                    <option value="interview.completed">Interview Completed</option>
                    <option value="assessment.created">Assessment Created</option>
                    <option value="assessment.completed">Assessment Completed</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple event types</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    value={newWebhook.description}
                    onChange={(e) => setNewWebhook({ ...newWebhook, description: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Retry Count</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      value={newWebhook.retryCount}
                      onChange={(e) => setNewWebhook({ ...newWebhook, retryCount: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Retry Interval (seconds)</label>
                    <input
                      type="number"
                      min="10"
                      max="3600"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      value={newWebhook.retryInterval}
                      onChange={(e) => setNewWebhook({ ...newWebhook, retryInterval: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <Button variant="outline" type="button" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                <Button type="submit">Create Webhook</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebhooksPage;