import app from './src/app.js';
import { bootStore } from './src/services/storeService.js';

const PORT = process.env.PORT || 4000;

const start = async () => {
  await bootStore();
  app.listen(PORT, () => {
    console.log(`Worklane backend ${PORT} portunda dinleniyor.`);
  });
};

start().catch((error) => {
  console.error('Sunucu başlatılamadı:', error);
});
