const express = require('express');
const path = require('path');
const { pool, inicializarBD } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- CONSULTAR TODOS LOS REGISTROS ----------
app.get('/', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM contactos ORDER BY id ASC');
    res.render('index', { contactos: resultado.rows });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al consultar los contactos.');
  }
});

// ---------- MOSTRAR FORMULARIO PARA AGREGAR ----------
app.get('/agregar', (req, res) => {
  res.render('agregar');
});

// ---------- AGREGAR REGISTRO ----------
app.post('/contactos', async (req, res) => {
  try {
    const { nombre, telefono, correo } = req.body;
    await pool.query(
      'INSERT INTO contactos (nombre, telefono, correo) VALUES ($1, $2, $3)',
      [nombre, telefono, correo]
    );
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al agregar el contacto.');
  }
});

// ---------- CONSULTAR REGISTRO INDIVIDUAL ----------
app.get('/contactos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await pool.query('SELECT * FROM contactos WHERE id = $1', [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).send('Contacto no encontrado.');
    }
    res.render('detalle', { contacto: resultado.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al consultar el contacto.');
  }
});

// ---------- MOSTRAR FORMULARIO PARA EDITAR ----------
app.get('/contactos/:id/editar', async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await pool.query('SELECT * FROM contactos WHERE id = $1', [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).send('Contacto no encontrado.');
    }
    res.render('editar', { contacto: resultado.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar el formulario de edicion.');
  }
});

// ---------- EDITAR REGISTRO ----------
app.post('/contactos/:id/editar', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, telefono, correo } = req.body;
    await pool.query(
      'UPDATE contactos SET nombre = $1, telefono = $2, correo = $3 WHERE id = $4',
      [nombre, telefono, correo, id]
    );
    res.redirect('/contactos/' + id);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al editar el contacto.');
  }
});

// ---------- ELIMINAR REGISTRO ----------
app.post('/contactos/:id/eliminar', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM contactos WHERE id = $1', [id]);
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al eliminar el contacto.');
  }
});

// Inicializar base de datos y luego levantar el servidor
inicializarBD()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en el puerto ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error al inicializar la base de datos:', error);
  });
