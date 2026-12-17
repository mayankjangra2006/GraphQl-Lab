const { gql } = require('apollo-server-express');

const adminTypeDefs = gql`
  type User {
    id: ID!
    username: String!
    email: String!
    password: String!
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

  type Query {
    users: [User!]!
    user(id: ID!): User
    
    allServers: [Server!]!
    serverById(id: ID!): Server
    
    allRooms: [Room!]!
    roomById(id: ID!): Room
  }

  type Mutation {
    createUser(username: String!, email: String!, password: String!): User!
    updateUser(id: ID!, username: String, email: String, password: String): User!
    deleteUser(id: ID!): Boolean!
    
    createServer(name: String!, ownerId: ID!): Server!
    updateServer(id: ID!, name: String): Server!
    deleteServer(id: ID!): Boolean!
    
    createRoom(name: String!, serverId: ID!): Room!
    updateRoom(id: ID!, name: String): Room!
    deleteRoom(id: ID!): Boolean!
  }
`;

module.exports = adminTypeDefs;
