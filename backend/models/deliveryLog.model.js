import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const DeliveryLog = sequelize.define('DeliveryLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: () => uuidv4(),
    primaryKey: true
  },
  webhookId: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: 'Reference to the webhook subscription'
  },
  eventId: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: 'Reference to the event being delivered'
  },
  status: {
    type: DataTypes.ENUM('pending', 'success', 'failed', 'retrying'),
    allowNull: false,
    defaultValue: 'pending',
    comment: 'Status of the delivery attempt'
  },
  attemptCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Number of delivery attempts made'
  },
  nextAttemptAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'When the next retry attempt is scheduled'
  },
  responseStatus: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'HTTP status code of the response'
  },
  responseBody: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Response body from the webhook endpoint'
  },
  error: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Error message if delivery failed'
  },
  requestHeaders: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Headers sent with the request'
  },
  requestBody: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Body sent with the request'
  },
  signature: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'HMAC signature sent with the request'
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Duration of the request in milliseconds'
  }
}, {
  tableName: 'delivery_logs',
  timestamps: true,
  indexes: [
    {
      fields: ['webhookId'],
      name: 'delivery_logs_webhook_id_idx'
    },
    {
      fields: ['eventId'],
      name: 'delivery_logs_event_id_idx'
    },
    {
      fields: ['status'],
      name: 'delivery_logs_status_idx'
    },
    {
      fields: ['nextAttemptAt'],
      name: 'delivery_logs_next_attempt_at_idx'
    }
  ]
});

export default DeliveryLog;