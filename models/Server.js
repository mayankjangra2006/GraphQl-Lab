const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const crypto = require('crypto');

class Server extends Model {
    generateInviteCode() {
        return crypto.randomBytes(4).toString('hex');
    }
}

Server.init({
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
    ownerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    inviteCode: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
        defaultValue: () => crypto.randomBytes(4).toString('hex')
    }
}, {
    sequelize,
    modelName: 'Server'
});

const setupAssociations = () => {
    const User = require('./User');
    const Room = require('./Room');

    Server.belongsTo(User, {
        as: 'owner',
        foreignKey: 'ownerId'
    });

    Server.hasMany(Room, {
        as: 'rooms',
        foreignKey: 'serverId'
    });

    Server.belongsToMany(User, {
        through: 'ServerMembers',
        as: 'members',
        foreignKey: 'serverId',
        otherKey: 'userId'
    });

    User.belongsToMany(Server, {
        through: 'ServerMembers',
        as: 'joinedServers',
        foreignKey: 'userId',
        otherKey: 'serverId'
    });
};

module.exports = Server;
module.exports.setupAssociations = setupAssociations;
