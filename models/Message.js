const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

class Message extends Model {}

Message.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    senderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    roomId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Rooms',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'Message'
});

const setupAssociations = () => {
    const User = require('./User');
    const Room = require('./Room');

    Message.belongsTo(User, {
        as: 'sender',
        foreignKey: 'senderId'
    });

    Message.belongsTo(Room, {
        as: 'room',
        foreignKey: 'roomId'
    });
};

module.exports = Message;
module.exports.setupAssociations = setupAssociations;
