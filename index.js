const express = require('express');
const mysql = require("mysql2");
const app = express();

// 1. Carpetas públicas (las 3 del profe + galeria de tu academia)
app.use("/css", express.static(__dirname + "/css"));
app.use("/img", express.static(__dirname + "/img"));
app.use("/js", express.static(__dirname + "/js"));
app.use("/galeria", express.static(__dirname + "/galeria"));

// 2. Motor de plantillas
app.set("view engine", "ejs");
app.set("views", __dirname + "/views");

// 3. Leer datos de los formularios
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 4. Conexión
let conexion = mysql.createConnection({
  host: process.env.MYSQLHOST || 'localhost',
  port: process.env.MYSQLPORT || 3307,
  database: process.env.MYSQLDATABASE || 'academia',
  user: process.env.MYSQLUSER || 'root',
  password: process.env.MYSQLPASSWORD || ''
});

// 5. Páginas HTML
app.get('/', function (req, res) {
  res.sendFile(__dirname + '/index.html');
});
app.get('/nosotros.html', function (req, res) {
  res.sendFile(__dirname + '/nosotros.html');
});
app.get('/galeria.html', function (req, res) {
  res.sendFile(__dirname + '/galeria.html');
});
app.get('/contacto.html', function (req, res) {
  res.sendFile(__dirname + '/contacto.html');
});
app.get('/login.html', function (req, res) {
  res.sendFile(__dirname + '/login.html');
});
app.get('/pagina', function (req, res) {
  res.sendFile(__dirname + '/pagina.html');
});

// 6. LOGIN
app.post('/login', function (req, res) {
  const { usuario, password } = req.body;
  conexion.query(
    'SELECT * FROM academia WHERE usuario = ? AND password = ?',
    [usuario, password],
    function (error, resultados) {
      if (error) {
        throw error;
      } else if (resultados.length === 1) {
        res.redirect('/pagina');
      } else {
        res.send(`
          <script>
            alert("Usuario incorrecto");
            window.location.href = "/login.html";
          </script>
        `);
      }
    }
  );
});

// 7. CRUD alumnos
// READ
app.get('/alumnos', function (req, res) {
  conexion.query('SELECT * FROM alumnos', function (error, resultados) {
    if (error) {
      throw error;
    } else {
      res.render('alumnos', { alumnos: resultados });
    }
  });
});

// CREATE
app.post('/alumnos/agregar', function (req, res) {
  const { nombres, apellidos, dni, codigo, carrera, ciclo } = req.body;
  conexion.query(
    'INSERT INTO alumnos (nombres, apellidos, dni, codigo, carrera, ciclo) VALUES (?, ?, ?, ?, ?, ?)',
    [nombres, apellidos, dni, codigo, carrera, ciclo],
    function (error) {
      if (error) {
        throw error;
      } else {
        res.redirect('/alumnos');
      }
    }
  );
});

// UPDATE: mostrar formulario
app.get('/alumnos/editar/:id', function (req, res) {
  conexion.query('SELECT * FROM alumnos WHERE id = ?', [req.params.id],
    function (error, resultados) {
      if (error) {
        throw error;
      } else {
        res.render('editar', { alumno: resultados[0] });
      }
    });
});


// UPDATE: guardar cambios
app.post('/alumnos/actualizar/:id', function (req, res) {
  const { nombres, apellidos, dni, codigo, carrera, ciclo } = req.body;
  conexion.query(
    'UPDATE alumnos SET nombres = ?, apellidos = ?, dni = ?, codigo = ?, carrera = ?, ciclo = ? WHERE id = ?',
    [nombres, apellidos, dni, codigo, carrera, ciclo, req.params.id],
    function (error) {
      if (error) {
        throw error;
      } else {
        res.redirect('/alumnos');
      }
    }
  );
});

// DELETE
app.post('/alumnos/eliminar/:id', function (req, res) {
  conexion.query('DELETE FROM alumnos WHERE id = ?', [req.params.id],
    function (error) {
      if (error) {
        throw error;
      } else {
        res.redirect('/alumnos');
      }
    });
});

app.post('/enviar', function (req, res) {
  const { nombres, direction, correo, comentarios } = req.body;
  conexion.query(
    'INSERT INTO datos VALUES (?, ?, ?, ?)',
    [nombres, direction, correo, comentarios],
    function (error) {
      if (error) {
        throw error;
      } else {
        res.send(`
          <script>
            alert("Datos enviados correctamente");
            window.location.href = "/";
          </script>
        `);
      }
    }
  );
});


app.listen(process.env.PORT || 3000, () => {
  console.log("Servidor creado en localhost");
});