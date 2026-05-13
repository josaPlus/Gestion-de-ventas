import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginSuccess, setLoading } from '../redux/slices/auth.slice';
import { addNotification } from '../redux/slices/ui.slice';
import Button from '../components/Button';
import Input from '../components/Input';
import { authAPI } from '../services/api';
import { AlertCircle } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.auth);

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username) {
      newErrors.username = 'El usuario es requerido';
    } else if (formData.username.length < 3) {
      newErrors.username = 'El usuario debe tener al menos 3 caracteres';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    if (!isLogin && !formData.email) {
      newErrors.email = 'El email es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    dispatch(setLoading(true));

    try {
      let response;
      if (isLogin) {
        response = await authAPI.login(formData.username, formData.password);
      } else {
        response = await authAPI.register(formData.username, formData.password, formData.email);
      }

      dispatch(loginSuccess(response.data));
      dispatch(addNotification({
        type: 'success',
        title: 'Éxito',
        message: isLogin ? 'Sesión iniciada correctamente' : 'Cuenta creada correctamente'
      }));

      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.error || 'Error al procesar la solicitud';
      dispatch(addNotification({
        type: 'error',
        title: 'Error',
        message
      }));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🧵 Hilos</h1>
          <p className="text-slate-400">Gestión de ventas de hilo</p>
        </div>

        {/* Form Card */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-2xl p-8">
          <h2 className="text-2xl font-semibold text-white mb-2">
            {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            {isLogin
              ? 'Ingresa tus credenciales para acceder'
              : 'Crea una nueva cuenta para comenzar'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Usuario"
              type="text"
              name="username"
              placeholder="Ej: Pedro123"
              value={formData.username}
              onChange={handleChange}
              error={errors.username}
              disabled={loading}
              required
            />

            <Input
              label="Contraseña"
              type="password"
              name="password"
              placeholder="Mínimo 6 caracteres"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              disabled={loading}
              required
            />

            {!isLogin && (
              <Input
                label="Email"
                type="email"
                name="email"
                placeholder="tu@email.com"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                disabled={loading}
                required
              />
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={loading}
              disabled={loading}
            >
              {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </Button>
          </form>

          {/* Toggle form */}
          <div className="mt-6 pt-6 border-t border-slate-700 text-center">
            <p className="text-slate-400 text-sm">
              {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setFormData({ username: '', password: '', email: '' });
                  setErrors({});
                }}
                className="text-blue-400 hover:text-blue-300 ml-1 font-medium transition-colors"
              >
                {isLogin ? 'Crear una' : 'Inicia sesión'}
              </button>
            </p>
          </div>
        </div>

        {/* Demo notice */}
        <div className="mt-6 bg-blue-900/20 border border-blue-700 rounded-lg p-4 flex gap-3">
          <AlertCircle size={20} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-300">
            <p className="font-medium">Demo: Usuarios de prueba</p>
            <p className="text-xs mt-1 opacity-75">Puedes registrarte para crear una nueva cuenta o usar cualquier combinación usuario/contraseña.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
