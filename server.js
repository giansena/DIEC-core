import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8080;

// Servir archivos estáticos desde dist/
app.use(express.static(path.join(__dirname, 'dist')));

// Ruta por defecto para SPA - redirige a index.html para todas las rutas
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Serving SPA from: ${path.join(__dirname, 'dist')}`);
});
