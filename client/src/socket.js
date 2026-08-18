import { io } from 'socket.io-client';

const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';

// autoConnect is false so we only connect once the user has entered a username
export const socket = io(SERVER_URL, {
  autoConnect: false,
});
