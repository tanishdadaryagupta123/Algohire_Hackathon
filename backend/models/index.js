import { sequelize } from '../config/database.js';
import Event from './event.model.js';
import Webhook from './webhook.model.js';
import DeliveryLog from './deliveryLog.model.js';

// Define model associations
Webhook.hasMany(DeliveryLog, { foreignKey: 'webhookId', as: 'deliveryLogs' });
DeliveryLog.belongsTo(Webhook, { foreignKey: 'webhookId', as: 'webhook' });

Event.hasMany(DeliveryLog, { foreignKey: 'eventId', as: 'deliveryLogs' });
DeliveryLog.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

// Function to sync all models with the database
const syncModels = async () => {
  try {
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('All models were synchronized successfully.');
  } catch (error) {
    console.error('Error synchronizing models:', error);
  }
};

export {
  sequelize,
  Event,
  Webhook,
  DeliveryLog,
  syncModels
};