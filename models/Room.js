const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

class Room extends Model {}

Room.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            len: [1, 100]
        }
    },
    serverId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Servers',
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'Room'
});

const setupAssociations = () => {
    const Server = require('./Server');
    const Message = require('./Message');

    Room.belongsTo(Server, {
        as: 'server',
        foreignKey: 'serverId'
    });

    Room.hasMany(Message, {
        as: 'messages',
        foreignKey: 'roomId'
    });
};

module.exports = Room;
module.exports.setupAssociations = setupAssociations;
