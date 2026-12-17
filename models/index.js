const User = require('./User');
const Server = require('./Server');
const Room = require('./Room');
const Message = require('./Message');

Server.setupAssociations();
Room.setupAssociations();
Message.setupAssociations();

module.exports = {
    User,
    Server,
    Room,
    Message
};
