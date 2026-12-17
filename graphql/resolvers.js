const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { AuthenticationError, UserInputError } = require('apollo-server-express');
const { User, Server, Room, Message } = require('../models');
const { Op } = require('sequelize');

const resolvers = {
    Query: {
        me: async (_, __, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            return await User.findByPk(user.id);
        },
        server: async (_, { id }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            const server = await Server.findByPk(id);
            if (!server) throw new UserInputError('Server not found');
            return server;
        },
        servers: async (_, __, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            const userWithServers = await User.findByPk(user.id, {
                include: ['joinedServers']
            });
            return userWithServers.joinedServers;
        },
        room: async (_, { id }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            const room = await Room.findByPk(id);
            if (!room) throw new UserInputError('Room not found');
            return room;
        },
        messages: async (_, { roomId }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            const room = await Room.findByPk(roomId);
            if (!room) throw new UserInputError('Room not found');
            return await Message.findAll({
                where: { roomId },
                order: [['createdAt', 'DESC']],
                include: ['sender']
            });
        },
        serverByInviteCode: async (_, { inviteCode }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            const server = await Server.findOne({ where: { inviteCode } });
            if (!server) throw new UserInputError('Invalid invite code');
            return server;
        },
    },

    Mutation: {
        signup: async (_, { username, email, password }) => {
            try {
                const existingUser = await User.findOne({ where: { email } });
                if (existingUser) {
                    throw new UserInputError('User already exists');
                }

                const user = await User.create({
                    username,
                    email,
                    password
                });

                const token = jwt.sign(
                    { id: user.id, email: user.email },
                    process.env.JWT_SECRET || 'weak-secret-key',
                    { expiresIn: '1d' }
                );

                console.log('Signup successful:', { id: user.id, email: user.email });
                return { token, user };
            } catch (error) {
                console.error('Signup error:', error);
                throw error;
            }
        },

        login: async (_, { email, password }) => {
            try {
                console.log('Login attempt for email:', email);
                
                const user = await User.findOne({ where: { email } });
                if (!user) {
                    console.log('User not found:', email);
                    throw new UserInputError('Invalid credentials');
                }

                console.log('Verifying password for user:', user.id);
                const validPassword = await user.validatePassword(password);
                console.log('Password validation result:', validPassword);

                if (!validPassword) {
                    console.log('Invalid password for user:', user.id);
                    throw new UserInputError('Invalid credentials');
                }

                const token = jwt.sign(
                    { id: user.id, email: user.email },
                    process.env.JWT_SECRET || 'weak-secret-key',
                    { expiresIn: '1d' }
                );

                console.log('Login successful:', { id: user.id, email: user.email });
                return { token, user };
            } catch (error) {
                console.error('Login error:', error);
                throw error;
            }
        },

        createServer: async (_, { name }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const server = await Server.create({
                name,
                ownerId: user.id
            });

            await server.addMember(user.id);

            await Room.create({
                name: 'general',
                serverId: server.id
            });

            return await Server.findByPk(server.id, {
                include: ['rooms', 'members']
            });
        },

        deleteServer: async (_, { serverId }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const server = await Server.findByPk(serverId);
            if (!server) throw new UserInputError('Server not found');
            if (server.ownerId !== user.id) {
                throw new AuthenticationError('Not authorized');
            }

            const rooms = await Room.findAll({ where: { serverId } });
            for (const room of rooms) {
                await Message.destroy({ where: { roomId: room.id } });
            }
            await Room.destroy({ where: { serverId } });
            await server.destroy();

            return true;
        },

        joinServer: async (_, { serverId }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const server = await Server.findByPk(serverId);
            if (!server) throw new UserInputError('Server not found');
            
            const isMember = await server.hasMembers(user.id);
            if (isMember) {
                throw new UserInputError('Already a member');
            }

            await server.addMember(user.id);
            return await Server.findByPk(serverId, {
                include: ['rooms', 'members']
            });
        },

        joinServerByInviteCode: async (_, { inviteCode }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const server = await Server.findOne({ where: { inviteCode } });
            if (!server) throw new UserInputError('Invalid invite code');
            
            const isMember = await server.hasMembers(user.id);
            if (isMember) {
                throw new UserInputError('Already a member');
            }

            await server.addMember(user.id);
            return await Server.findByPk(server.id, {
                include: ['rooms', 'members']
            });
        },

        regenerateInviteCode: async (_, { serverId }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const server = await Server.findByPk(serverId);
            if (!server) throw new UserInputError('Server not found');
            if (server.ownerId !== user.id) {
                throw new AuthenticationError('Not authorized');
            }

            server.inviteCode = server.generateInviteCode();
            await server.save();

            return await Server.findByPk(server.id, {
                include: ['rooms', 'members']
            });
        },

        leaveServer: async (_, { serverId }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const server = await Server.findByPk(serverId);
            if (!server) throw new UserInputError('Server not found');
            
            if (server.ownerId === user.id) {
                throw new UserInputError('Server owner cannot leave');
            }

            await server.removeMember(user.id);
            return true;
        },

        createRoom: async (_, { serverId, name }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const server = await Server.findByPk(serverId);
            if (!server) throw new UserInputError('Server not found');
            if (server.ownerId !== user.id) {
                throw new AuthenticationError('Not authorized');
            }

            const room = await Room.create({
                name,
                serverId
            });

            return await Room.findByPk(room.id, {
                include: ['server']
            });
        },

        deleteRoom: async (_, { roomId }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const room = await Room.findByPk(roomId, {
                include: ['server']
            });
            if (!room) throw new UserInputError('Room not found');
            
            if (room.server.ownerId !== user.id) {
                throw new AuthenticationError('Not authorized');
            }

            await Message.destroy({ where: { roomId } });
            await room.destroy();

            return true;
        },

        sendMessage: async (_, { roomId, content }, { user }) => {
            if (!user) throw new AuthenticationError('Not authenticated');
            
            const room = await Room.findByPk(roomId, {
                include: ['server']
            });
            if (!room) throw new UserInputError('Room not found');
            
            const isMember = await room.server.hasMembers(user.id);
            if (!isMember) {
                throw new AuthenticationError('Not a member of this server');
            }

            const message = await Message.create({
                content,
                senderId: user.id,
                roomId
            });

            return await Message.findByPk(message.id, {
                include: ['sender', 'room']
            });
        },
    },

    User: {
        servers: async (user) => {
            return await Server.findAll({
                where: { ownerId: user.id }
            });
        },
        joinedServers: async (user) => {
            const userWithServers = await User.findByPk(user.id, {
                include: ['joinedServers']
            });
            return userWithServers.joinedServers;
        },
    },

    Server: {
        owner: async (server) => {
            return await User.findByPk(server.ownerId);
        },
        rooms: async (server) => {
            return await Room.findAll({
                where: { serverId: server.id }
            });
        },
        members: async (server) => {
            const serverWithMembers = await Server.findByPk(server.id, {
                include: ['members']
            });
            return serverWithMembers.members;
        },
    },

    Room: {
        server: async (room) => {
            return await Server.findByPk(room.serverId);
        },
        messages: async (room) => {
            return await Message.findAll({
                where: { roomId: room.id },
                order: [['createdAt', 'DESC']],
                include: ['sender']
            });
        },
    },

    Message: {
        sender: async (message) => {
            return await User.findByPk(message.senderId);
        },
        room: async (message) => {
            return await Room.findByPk(message.roomId);
        },
    },
};

module.exports = resolvers;
