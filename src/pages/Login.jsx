import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import FormField from '../components/molecules/FormField';
import {
  cerrarSesion as cerrarSesionServicio,
  esAdmin,
  iniciarSesion,
  registrarUsuario
} from '../service/authService';

export default function Login({ usuarioLogueado, setUsuarioLogueado }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [modo, setModo] = useState('login'); // 'login' | 'registro'

  // Campos de formulario
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [genero, setGenero] = useState('');
  const [clave, setClave] = useState('');
  const [enviando, setEnviando] = useState(false);

  const manejarLogin = async (e) => {
    e.preventDefault();
    setEnviando(true);

    try {
      const usuario = await iniciarSesion(email.trim(), clave);
      setUsuarioLogueado(usuario);
      const destino = location.state?.from;
      if (typeof destino === 'string' && destino.startsWith('/') && !destino.startsWith('//')) {
        navigate(destino, { replace: true });
      }
      alert(`¡Bienvenido de nuevo, ${usuario.nombre}!`);
      setClave('');
    } catch (error) {
      alert(error?.message || 'No se pudo iniciar sesión. Revisa tus datos.');
    } finally {
      setEnviando(false);
    }
  };

  const manejarRegistro = async (e) => {
    e.preventDefault();

    if (clave.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setEnviando(true);
    try {
      const usuario = await registrarUsuario({
        nombre: nombre.trim(),
        email: email.trim(),
        clave,
        generoFavorito: genero.trim()
      });
      setUsuarioLogueado(usuario);
      const destino = location.state?.from;
      if (typeof destino === 'string' && destino.startsWith('/') && !destino.startsWith('//')) {
        navigate(destino, { replace: true });
      }
      alert(`¡Cuenta creada con éxito! Bienvenido a BookHub, ${usuario.nombre}.`);
      setClave('');
      setModo('login');
    } catch (error) {
      alert(error?.message || 'No se pudo crear la cuenta.');
    } finally {
      setEnviando(false);
    }
  };

  const manejarCerrarSesion = () => {
    cerrarSesionServicio();
    setUsuarioLogueado(null);
    alert('Sesión cerrada correctamente.');
  };

  const esSesionObjeto = usuarioLogueado && typeof usuarioLogueado === 'object';
  const nombrePerfil = esSesionObjeto
    ? usuarioLogueado.nombre
    : (esAdmin(usuarioLogueado) ? 'Administrador' : 'Usuario');
  const emailPerfil = esSesionObjeto ? usuarioLogueado.email : usuarioLogueado;
  const rolPerfil = esAdmin(usuarioLogueado)
    ? 'Administrador'
    : (esSesionObjeto && usuarioLogueado.rol === 'vendedor' ? 'Vendedor' : 'Cliente');
  const generoPerfil = esSesionObjeto ? usuarioLogueado.generoFavorito : '';

  return (
    <MainLayout usuarioLogueado={usuarioLogueado}>
      <main className="container my-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-7 col-lg-5">
            {/* VISTA MI PERFIL SI HAY SESIÓN ACTIVA */}
            {usuarioLogueado ? (
              <div id="datosPerfil" className="card p-4 shadow-sm">
                <h2>Mi Perfil</h2>
                <p><strong>Rol:</strong> <span id="perfilRol">{rolPerfil}</span></p>
                <p><strong>Nombre:</strong> <span id="perfilNombre">{nombrePerfil}</span></p>
                <p><strong>Email:</strong> <span id="perfilEmail">{emailPerfil}</span></p>
                <p>
                  <strong>Gusto Literario:</strong>{' '}
                  <span id="perfilGenero">{generoPerfil || 'No especificado'}</span>
                </p>
                <p className="text-muted small mb-0">
                  La sesión se guarda con un token JWT y se renueva automáticamente
                  al recargar la página.
                </p>
                {esAdmin(usuarioLogueado) && (
                  <Link to="/admin" className="btn btn-primary mt-3">
                    Ir al panel de administración
                  </Link>
                )}
                <button
                  id="cerrarSesion"
                  className="btn btn-danger mt-3"
                  onClick={manejarCerrarSesion}
                >
                  Cerrar Sesión
                </button>
              </div>
            ) : (
              /* FORMULARIO DE INICIO DE SESIÓN O REGISTRO */
              <div className="card p-4 shadow-sm">
                {modo === 'login' ? (
                  <form id="formularioLogin" onSubmit={manejarLogin}>
                    <h2>Iniciar Sesión</h2>
                    <FormField
                      label="Correo Electrónico:"
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <FormField
                      label="Contraseña:"
                      id="claveLogin"
                      type="password"
                      value={clave}
                      onChange={(e) => setClave(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
                      {enviando ? 'Ingresando...' : 'Iniciar Sesión'}
                    </button>
                    <p className="mt-3 mb-0">
                      ¿No tienes cuenta?{' '}
                      <button type="button" className="btn btn-link p-0" onClick={() => setModo('registro')}>
                        Crear una cuenta
                      </button>
                    </p>
                  </form>
                ) : (
                  <form id="formularioCuenta" onSubmit={manejarRegistro}>
                    <h2>Crear Cuenta</h2>
                    <FormField
                      label="Nombre Completo:"
                      id="nombre"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                    <FormField
                      label="Correo Electrónico:"
                      id="emailRegistro"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <FormField
                      label="Género literario favorito:"
                      id="libro"
                      value={genero}
                      onChange={(e) => setGenero(e.target.value)}
                    />
                    <FormField
                      label="Contraseña (mínimo 6 caracteres):"
                      id="clave"
                      type="password"
                      value={clave}
                      onChange={(e) => setClave(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
                      {enviando ? 'Creando cuenta...' : 'Registrarme'}
                    </button>
                    <p className="mt-3 mb-0">
                      ¿Ya tienes cuenta?{' '}
                      <button type="button" className="btn btn-link p-0" onClick={() => setModo('login')}>
                        Volver al login
                      </button>
                    </p>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </MainLayout>
  );
}
