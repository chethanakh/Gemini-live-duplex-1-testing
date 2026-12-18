import { createServer } from 'node:http';
import { config } from './src/config.js';
import { route } from './src/router.js';

const { host, port } = config;

createServer(route).listen(port, host, () => console.log(`http://${host}:${port}`));
