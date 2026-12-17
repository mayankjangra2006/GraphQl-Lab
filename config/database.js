const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');

// in-memory SQLite database
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false
});

async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

async function initializeDatabase() {
    try {
        const User = require('../models/User');
        const Server = require('../models/Server');
        const Room = require('../models/Room');
        const Message = require('../models/Message');

        await sequelize.sync({ force: true });

        const hashedPassword = await bcrypt.hash('admin123', 10);
        const users = await User.bulkCreate([
            {
                username: 'admin',
                email: 'admin@admin.com',
                password: hashedPassword,
                role: 'admin'
            },
            {
                username: 'jessamy',
                email: 'jessamy@jessamy.com',
                password: hashedPassword,
                role: 'user'
            },
            {
                username: 'jeremy',
                email: 'jeremy@jeremy.com',
                password: hashedPassword,
                role: 'user'
            }
        ], {
            individualHooks: false
        });

        const servers = await Server.bulkCreate([
            {
                name: 'General',
                ownerId: users[0].id
            },
            {
                name: 'Gaming',
                ownerId: users[1].id
            }
        ]);

        await servers[0].addMembers([users[0].id, users[1].id, users[2].id]);
        await servers[1].addMembers([users[1].id, users[2].id]);

        const rooms = await Room.bulkCreate([
            {
                name: 'General',
                serverId: servers[0].id
            },
            {
                name: 'Off-topic',
                serverId: servers[0].id
            },
            {
                name: 'Diablo2',
                serverId: servers[1].id
            },
            {
                name: 'RedAlert2',
                serverId: servers[1].id
            }
        ]);

        await Message.bulkCreate([
            {
                content: 'Welcome to the server!',
                senderId: users[0].id,
                roomId: rooms[0].id
            },
            {
                content: 'Thanks for having me!',
                senderId: users[1].id,
                roomId: rooms[0].id
            },
            {
                content: 'Who wants to play?',
                senderId: users[1].id,
                roomId: rooms[2].id
            },
            {
                content: 'I\'m in!',
                senderId: users[2].id,
                roomId: rooms[2].id
            }
        ]);

        console.log('Sample data initialized successfully.');
        console.log('Admin credentials:');
        console.log('Email: admin@example.com');
        console.log('Password: admin123');
    } catch (error) {
        console.error('Error initializing sample data:', error);
    }
}

module.exports = {
    sequelize,
    testConnection,
    initializeDatabase
};
