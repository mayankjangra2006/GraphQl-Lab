const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type User {
    id: ID!
    username: String!
    email: String!
    servers: [Server!]
    joinedServers: [Server!]
  }

  type Server {
    id: ID!
    name: String!
    owner: User!
    rooms: [Room!]!
    members: [User!]!
    inviteCode: String!
  }

  type Room {
    id: ID!
    name: String!
    server: Server!
    messages: [Message!]!
  }

  type Message {
    id: ID!
    content: String!
    sender: User!
    room: Room!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User
    server(id: ID!): Server
    servers: [Server!]!
    room(id: ID!): Room
    messages(roomId: ID!): [Message!]!
    serverByInviteCode(inviteCode: String!): Server
  }

  type Mutation {
    signup(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    
    createServer(name: String!): Server!
    deleteServer(serverId: ID!): Boolean!
    joinServer(serverId: ID!): Server!
    joinServerByInviteCode(inviteCode: String!): Server!
    leaveServer(serverId: ID!): Boolean!
    regenerateInviteCode(serverId: ID!): Server!
    
    createRoom(serverId: ID!, name: String!): Room!
    deleteRoom(roomId: ID!): Boolean!
    
    sendMessage(roomId: ID!, content: String!): Message!
  }
`;

module.exports = typeDefs;
