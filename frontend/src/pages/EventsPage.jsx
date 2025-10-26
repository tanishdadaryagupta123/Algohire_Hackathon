import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { formatDate } from '../lib/utils';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    type: '',
    source: '',
    payload: '{}',
    idempotencyKey: ''
  });

  // Mock data for demonstration
  useEffect(() => {
    // In a real application, this would be an API call
    setTimeout(() => {
      setEvents([
        {
          id: '1',
          type: 'job.created',
          source: 'jobs-service',
          payload: JSON.stringify({
            id: 'job-123',
            title: 'Senior Software Engineer',
            company: 'AlgoHire',
            location: 'Remote',
            createdAt: '2023-05-15T10:30:00Z'
          }, null, 2),
          idempotencyKey: 'job-123-create-1684144200',
          processed: true,
          processedAt: '2023-05-15T10:30:05Z',
          createdAt: '2023-05-15T10:30:00Z'
        },
        {
          id: '2',
          type: 'candidate.status.updated',
          source: 'candidates-service',
          payload: JSON.stringify({
            candidateId: 'cand-456',
            jobId: 'job-123',
            oldStatus: 'applied',
            newStatus: 'screening',
            updatedAt: '2023-05-16T14:22:10Z'
          }, null, 2),
          idempotencyKey: 'cand-456-status-1684246930',
          processed: true,
          processedAt: '2023-05-16T14:22:15Z',
          createdAt: '2023-05-16T14:22:10Z'
        },
        {
          id: '3',
          type: 'interview.scheduled',
          source: 'interviews-service',
          payload: JSON.stringify({
            interviewId: 'int-789',
            candidateId: 'cand-456',
            jobId: 'job-123',
            scheduledTime: '2023-05-20T15:00:00Z',
            interviewers: ['user-111', 'user-222'],
            createdAt: '2023-05-17T09:45:30Z'
          }, null, 2),
          idempotencyKey: 'int-789-schedule-1684315530',
          processed: false,
          processedAt: null,
          createdAt: '2023-05-17T09:45:30Z'
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const handleCreateEvent = (e) => {
    e.preventDefault();
    // In a real application, this would be an API call
    try {
      // Validate JSON
      JSON.parse(newEvent.payload);
      
      const event = {
        ...newEvent,
        id: Date.now().toString(),
        processed: false,
        processedAt: null,
        createdAt: new Date().toISOString()
      };
      setEvents([event, ...events]);
      setShowCreateModal(false);
      setNewEvent({
        type: '',
        source: '',
        payload: '{}',
        idempotencyKey: ''
      });
    } catch (error) {
      alert('Invalid JSON payload: ' + error.message);
    }
  };

  const formatPayload = (payload) => {
    try {
      return typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2);
    } catch (error) {
      return payload;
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
        <h2 className="text-2xl font-bold text-gray-900">Events</h2>
        <Button onClick={() => setShowCreateModal(true)}>Create Test Event</Button>
      </div>

      <div className="space-y-6">
        {events.map((event) => (
          <div key={event.id} className="border rounded-lg p-4 bg-gray-50">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                    {event.type}
                  </span>
                  <span className="text-sm text-gray-500">{event.source}</span>
                </div>
                <div className="mt-1 text-sm text-gray-500">
                  Created: {formatDate(event.createdAt)}
                </div>
                <div className="mt-1 text-sm text-gray-500">
                  Status: {event.processed ? (
                    <span className="text-green-500">Processed at {formatDate(event.processedAt)}</span>
                  ) : (
                    <span className="text-yellow-500">Pending</span>
                  )}
                </div>
                <div className="mt-1 text-sm text-gray-500">
                  Idempotency Key: <code className="bg-gray-100 px-1 py-0.5 rounded">{event.idempotencyKey}</code>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => window.location.href = `/events/${event.id}`}>
                View Details
              </Button>
            </div>
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Payload:</h4>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-40">
                {formatPayload(event.payload)}
              </pre>
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create Test Event</h3>
            <form onSubmit={handleCreateEvent}>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Event Type</label>
                  <select
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    value={newEvent.type}
                    onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                    required
                  >
                    <option value="">Select Event Type</option>
                    <option value="job.created">Job Created</option>
                    <option value="job.updated">Job Updated</option>
                    <option value="candidate.applied">Candidate Applied</option>
                    <option value="candidate.status.updated">Candidate Status Updated</option>
                    <option value="interview.scheduled">Interview Scheduled</option>
                    <option value="interview.completed">Interview Completed</option>
                    <option value="assessment.created">Assessment Created</option>
                    <option value="assessment.completed">Assessment Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Source</label>
                  <select
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    value={newEvent.source}
                    onChange={(e) => setNewEvent({ ...newEvent, source: e.target.value })}
                    required
                  >
                    <option value="">Select Source</option>
                    <option value="jobs-service">Jobs Service</option>
                    <option value="candidates-service">Candidates Service</option>
                    <option value="interviews-service">Interviews Service</option>
                    <option value="assessments-service">Assessments Service</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Idempotency Key</label>
                  <input
                    type="text"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    value={newEvent.idempotencyKey}
                    onChange={(e) => setNewEvent({ ...newEvent, idempotencyKey: e.target.value })}
                    placeholder="Unique identifier for this event"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Payload (JSON)</label>
                  <textarea
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm font-mono"
                    rows="10"
                    value={newEvent.payload}
                    onChange={(e) => setNewEvent({ ...newEvent, payload: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <Button variant="outline" type="button" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                <Button type="submit">Create Event</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;