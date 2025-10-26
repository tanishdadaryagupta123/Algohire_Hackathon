import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

const Webhook = sequelize.define('Webhook', {
  id: {
    type: DataTypes.UUID,
    defaultValue: () => uuidv4(),
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Name of the webhook subscription'
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Endpoint URL to send events to'
  },
  eventTypes: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: false,
    defaultValue: [],
    comment: 'Array of event types this webhook subscribes to'
  },
  secretKey: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: () => crypto.randomBytes(32).toString('hex'),
    comment: 'Secret key used for HMAC signature generation'
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Whether the webhook is active'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Description of the webhook'
  },
  headers: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: {},
    comment: 'Custom headers to send with the webhook'
  },
  retryCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
    comment: 'Number of times to retry failed deliveries'
  },
  retryInterval: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 60, // seconds
    comment: 'Interval between retry attempts in seconds'
  },
  lastError: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Last error message if any'
  }
}, {
  tableName: 'webhooks',
  timestamps: true,
  indexes: [
    {
      fields: ['active'],
      name: 'webhooks_active_idx'
    },
    {
      fields: ['eventTypes'],
      name: 'webhooks_event_types_idx',
      using: 'gin'
    }
  ]
});

export default Webhook;