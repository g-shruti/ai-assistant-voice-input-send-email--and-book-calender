import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 8080;

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
}).on('error', (err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
