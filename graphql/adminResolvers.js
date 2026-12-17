const { AuthenticationError, UserInputError } = require('apollo-server-express');
const { User, Server, Room, Message } = require('../models');
const bcrypt = require('bcryptjs');

const adminResolvers = {
    Query: {
        users: async (_, __, { user }) => {
            return await User.findAll();
        },
        user: async (_, { id }, { user }) => {
            const foundUser = await User.findByPk(id);
            if (!foundUser) throw new UserInputError('User not found');
            return foundUser;
        },
        allServers: async (_, __, { user }) => {
            return await Server.findAll({
                include: ['owner', 'rooms', 'members']
            });
        },
        serverById: async (_, { id }, { user }) => {
            const server = await Server.findByPk(id, {
                include: ['owner', 'rooms', 'members']
            });
            if (!server) throw new UserInputError('Server not found');
            return server;
        },
        allRooms: async (_, __, { user }) => {
            return await Room.findAll({
                include: ['server', 'messages']
            });
        },
        roomById: async (_, { id }, { user }) => {
            const room = await Room.findByPk(id, {
                include: ['server', 'messages']
            });
            if (!room) throw new UserInputError('Room not found');
            return room;
        }
    },

    Mutation: {
        createUser: async (_, { username, email, password }, { user }) => {
            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                throw new UserInputError('User with this email already exists');
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            return await User.create({
                username,
                email,
                password: hashedPassword
            });
        },

        updateUser: async (_, { id, username, email, password }, { user }) => {
            const userToUpdate = await User.findByPk(id);
            if (!userToUpdate) {
                throw new UserInputError('User not found');
            }

            const updates = {};
            if (username) updates.username = username;
            if (email) updates.email = email;
            if (password) {
                updates.password = await bcrypt.hash(password, 10);
            }

            await userToUpdate.update(updates);
            return userToUpdate;
        },

        deleteUser: async (_, { id }, { user }) => {
            const userToDelete = await User.findByPk(id);
            if (!userToDelete) {
                throw new UserInputError('User not found');
            }

            await Message.destroy({ where: { senderId: id } });

            const servers = await Server.findAll();
            for (const server of servers) {
                await server.removeMember(id);
            }

            const ownedServers = await Server.findAll({ where: { ownerId: id } });
            for (const server of ownedServers) {
                const rooms = await Room.findAll({ where: { serverId: server.id } });
                for (const room of rooms) {
                    await Message.destroy({ where: { roomId: room.id } });
                }
                await Room.destroy({ where: { serverId: server.id } });
                await server.destroy();
            }

            await userToDelete.destroy();
            return true;
        },

        createServer: async (_, { name, ownerId }, { user }) => {
            const owner = await User.findByPk(ownerId);
            if (!owner) {
                throw new UserInputError('Owner not found');
            }

            const server = await Server.create({
                name,
                ownerId
            });

            await server.addMember(ownerId);

            await Room.create({
                name: 'general',
                serverId: server.id
            });

            return await Server.findByPk(server.id, {
                include: ['rooms', 'members', 'owner']
            });
        },

        updateServer: async (_, { id, name }, { user }) => {
            const server = await Server.findByPk(id);
            if (!server) {
                throw new UserInputError('Server not found');
            }

            if (name) {
                await server.update({ name });
            }

            return await Server.findByPk(id, {
                include: ['rooms', 'members', 'owner']
            });
        },

        deleteServer: async (_, { id }, { user }) => {
            const server = await Server.findByPk(id);
            if (!server) {
                throw new UserInputError('Server not found');
            }

            const rooms = await Room.findAll({ where: { serverId: id } });
            for (const room of rooms) {
                await Message.destroy({ where: { roomId: room.id } });
            }
            await Room.destroy({ where: { serverId: id } });
            await server.destroy();

            return true;
        },

        createRoom: async (_, { name, serverId }, { user }) => {
            const server = await Server.findByPk(serverId);
            if (!server) {
                throw new UserInputError('Server not found');
            }

            const room = await Room.create({
                name,
                serverId
            });

            return await Room.findByPk(room.id, {
                include: ['server']
            });
        },

        updateRoom: async (_, { id, name }, { user }) => {
            const room = await Room.findByPk(id);
            if (!room) {
                throw new UserInputError('Room not found');
            }

            if (name) {
                await room.update({ name });
            }

            return await Room.findByPk(id, {
                include: ['server']
            });
        },

        deleteRoom: async (_, { id }, { user }) => {
            const room = await Room.findByPk(id);
            if (!room) {
                throw new UserInputError('Room not found');
            }

            await Message.destroy({ where: { roomId: id } });
            await room.destroy();

            return true;
        }
    }
};

module.exports = adminResolvers;
