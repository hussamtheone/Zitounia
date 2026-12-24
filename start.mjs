import { server } from './serve.mjs';

const port = Number(process.env.PORT || 4173);
server.listen(port, '127.0.0.1', () => {
  console.log('Zitounia est disponible sur http://127.0.0.1:' + server.address().port);
});
