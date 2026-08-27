import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`🚀 GG VMS API listening on http://localhost:${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});
