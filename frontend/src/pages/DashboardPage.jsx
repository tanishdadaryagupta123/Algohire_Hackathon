import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentEvents, setRecentEvents] = useState([]);
  const [recentDeliveries, setRecentDeliveries] = useState([]);

  // Mock data for demonstration
  useEffect(() => {
    // In a real application, this would be an API call
    setTimeout(() => {
      setStats({
        totalEvents: 156,
        totalWebhooks: 8,
        activeWebhooks: 6,
        deliverySuccess: 89.7,
        totalDeliveries: 1245,
        pendingDeliveries: 12,
        failedDeliveries: 23
      });

      setRecentEvents([
        {
          id: '1',
          type: 'job.created',
          source: 'jobs-service',
          createdAt: '2023-05-17T15:30:00Z'
        },
        {
          id: '2',
          type: 'candidate.status.updated',
          source: 'candidates-service',
          createdAt: '2023-05-17T14:22:10Z'
        },
        {
          id: '3',
          type: 'interview.scheduled',
          source: 'interviews-service',
          createdAt: '2023-05-17T13:45:30Z'
        },
        {
          id: '4',
          type: 'assessment.completed',
          source: 'assessments-service',
          createdAt: '2023-05-17T12:15:45Z'
        },
        {
          id: '5',
          type: 'job.updated',
          source: 'jobs-service',
          createdAt: '2023-05-17T11:05:22Z'
        }
      ]);

      setRecentDeliveries([
        {
          id: '1',
          webhookName: 'HRMS Integration',
          eventType: 'job.created',
          status: 'success',
          createdAt: '2023-05-17T15:30:05Z'
        },
        {
          id: '2',
          webhookName: 'CRM Sync',
          eventType: 'candidate.status.updated',
          status: 'failed',
          createdAt: '2023-05-17T14:22:15Z'
        },
        {
          id: '3',
          webhookName: 'Analytics Platform',
          eventType: 'job.created',
          status: 'success',
          createdAt: '2023-05-17T13:10:30Z'
        },
        {
          id: '4',
          webhookName: 'HRMS Integration',
          eventType: 'interview.scheduled',
          status: 'pending',
          createdAt: '2023-05-17T12:45:30Z'
        },
        {
          id: '5',
          webhookName: 'CRM Sync',
          eventType: 'assessment.completed',
          status: 'success',
          createdAt: '2023-05-17T11:20:45Z'
        }
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900">Events</h3>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{stats.totalEvents}</p>
          <p className="text-sm text-gray-500 mt-1">Total events processed</p>
        </div>
        
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900">Webhooks</h3>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{stats.activeWebhooks} / {stats.totalWebhooks}</p>
          <p className="text-sm text-gray-500 mt-1">Active / Total webhooks</p>
        </div>
        
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900">Delivery Success</h3>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{stats.deliverySuccess}%</p>
          <p className="text-sm text-gray-500 mt-1">Success rate</p>
        </div>
        
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900">Pending Deliveries</h3>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{stats.pendingDeliveries}</p>
          <p className="text-sm text-gray-500 mt-1">Awaiting processing</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Events */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Events</h3>
            <Button variant="outline" size="sm" onClick={() => window.location.href = '/events'}>
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {recentEvents.map((event) => (
              <div key={event.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      {event.type}
                    </span>
                    <span className="text-sm text-gray-500">{event.source}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {formatDate(event.createdAt)}
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => window.location.href = `/events/${event.id}`}>
                  Details
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Deliveries */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Deliveries</h3>
            <Button variant="outline" size="sm" onClick={() => window.location.href = '/logs'}>
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {recentDeliveries.map((delivery) => (
              <div key={delivery.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(delivery.status)}`}>
                      {delivery.status.charAt(0).toUpperCase() + delivery.status.slice(1)}
                    </span>
                    <span className="text-sm font-medium">{delivery.webhookName}</span>
                    <span className="text-xs text-gray-500">{delivery.eventType}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {formatDate(delivery.createdAt)}
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => window.location.href = `/logs?id=${delivery.id}`}>
                  Details
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">System Health</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-medium text-green-800">Queue Status</h4>
            <p className="text-sm text-green-600 mt-1">Healthy - Processing normally</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-medium text-green-800">Database</h4>
            <p className="text-sm text-green-600 mt-1">Connected - Optimal performance</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-medium text-green-800">Redis Cache</h4>
            <p className="text-sm text-green-600 mt-1">Connected - 98% hit rate</p>
          </div>
        </div>
      </div>

      {/* Failed Deliveries Alert */}
      {stats.failedDeliveries > 0 && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                There are <span className="font-medium">{stats.failedDeliveries} failed deliveries</span> that require attention.
              </p>
            </div>
            <div className="ml-auto pl-3">
              <div className="-mx-1.5 -my-1.5">
                <Button variant="outline" size="sm" onClick={() => window.location.href = '/logs?status=failed'}>
                  View Failed Deliveries
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;