import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.UUID,
    defaultValue: () => uuidv4(),
    primaryKey: true
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Type of event (e.g., job.created, candidate.updated)'
  },
  source: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Source module that generated the event'
  },
  payload: {
    type: DataTypes.JSONB,
    allowNull: false,
    comment: 'Event data payload'
  },
  idempotencyKey: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    comment: 'Unique key to ensure event is processed only once'
  },
  processed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether the event has been processed'
  },
  processedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'When the event was processed'
  }
}, {
  tableName: 'events',
  timestamps: true,
  indexes: [
    {
      fields: ['type'],
      name: 'events_type_idx'
    },
    {
      fields: ['idempotencyKey'],
      name: 'events_idempotency_key_idx',
      unique: true
    },
    {
      fields: ['processed'],
      name: 'events_processed_idx'
    }
  ]
});

export default Event;