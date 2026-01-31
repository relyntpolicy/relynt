import { config } from './config.js';
import { buildServer } from './server.js';

const server = buildServer();

server.listen({ port: config.PORT, host: config.HOST }, (err, address) => {
  if (err) {
    server.log.error(err);
    process.exit(1);
  }
  server.log.info(`Relynt gateway running at ${address}`);
});
